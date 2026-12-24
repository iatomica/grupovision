import crypto from 'crypto';
import { validateShiftCapacity, refundPaywayPayment } from './payway.js';
import {
  sendCustomerVoucherEmail,
  sendRescheduleEmailsAsync,
  sendRefundRequestedEmailsAsync,
  sendRefundResolvedEmailsAsync,
  evaluateVoucherResendQuota,
  appendVoucherResendTimestamp
} from './mailer.js';

const GUEST_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchesLastName(customerName, inputLastName) {
  const normInput = normalizeText(inputLastName);
  const normName = normalizeText(customerName);
  if (!normInput || normInput.length < 2 || !normName) return false;
  if (normInput === normName) return true;

  const nameTokens = normName.split(' ').filter(Boolean);
  const inputTokens = normInput.split(' ').filter(Boolean);
  if (inputTokens.length === 0 || nameTokens.length === 0) return false;

  // Prefer matching against surname tokens (everything after the first given name)
  // If the customerName only has 1 word, allow matching against that single token.
  const surnameTokens = nameTokens.length > 1 ? nameTokens.slice(1) : nameTokens;
  return inputTokens.every((t) => surnameTokens.includes(t));
}

function parseShiftTime(shiftTimeStr) {
  let hours = 9;
  let minutes = 0;
  if (shiftTimeStr) {
    const m = String(shiftTimeStr).match(/(\d{1,2}):(\d{2})/);
    if (m) {
      hours = Math.min(23, Math.max(0, parseInt(m[1], 10)));
      minutes = Math.min(59, Math.max(0, parseInt(m[2], 10)));
    }
  }
  return { hours, minutes };
}

// Compute hours remaining until departure in Argentina Time (UTC-3, no DST)
function computeHoursUntilDeparture(dateStr, shiftTimeStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return -1;
  const [y, m, d] = dateStr.split('-').map(Number);
  const { hours, minutes } = parseShiftTime(shiftTimeStr);
  const departureUtcMs = Date.UTC(y, m - 1, d, hours + 3, minutes, 0, 0);
  return Math.round(((departureUtcMs - Date.now()) / (1000 * 60 * 60)) * 10) / 10;
}

function resolveVoucherStatus(booking) {
  if (booking?.voucherStatus) return booking.voucherStatus;
  const st = String(booking?.status || '').toUpperCase();
  if (st === 'CANCELADA' || st === 'CANCELADO') return 'CANCELADA';
  if (st === 'COMPLETADA') return 'COMPLETADA';
  return 'ACTIVA';
}

function findExcursionForBooking(booking, excursions) {
  if (!Array.isArray(excursions)) return null;
  const bId = booking?.excursionId;
  const bTitle = normalizeText(booking?.excursionTitle);
  return (
    excursions.find((e) => bId && e.id === bId) ||
    excursions.find((e) => bTitle && normalizeText(e.title) === bTitle) ||
    excursions.find((e) => {
      const eTitle = normalizeText(e.title);
      return bTitle && eTitle && (bTitle.includes(eTitle) || eTitle.includes(bTitle));
    }) ||
    null
  );
}

function getExcursionPolicies(booking, excursions) {
  const excursion = findExcursionForBooking(booking, excursions);
  const rescheduleMinHours =
    typeof excursion?.rescheduleMinHours === 'number' && excursion.rescheduleMinHours >= 0
      ? excursion.rescheduleMinHours
      : 24;
  const maxReschedules =
    typeof excursion?.maxReschedules === 'number' && excursion.maxReschedules >= 0
      ? excursion.maxReschedules
      : 2;
  const refundMinHours =
    typeof excursion?.refundMinHours === 'number' && excursion.refundMinHours >= 0
      ? excursion.refundMinHours
      : 48;
  const minBookingAdvanceHours =
    typeof excursion?.minBookingAdvanceHours === 'number' && excursion.minBookingAdvanceHours >= 0
      ? excursion.minBookingAdvanceHours
      : 24;

  return {
    excursion,
    rescheduleMinHours,
    maxReschedules,
    refundMinHours,
    minBookingAdvanceHours
  };
}

function evaluateGuestEligibility(booking, excursions) {
  const policies = getExcursionPolicies(booking, excursions);
  const voucherStatus = resolveVoucherStatus(booking);
  const statusUpper = String(booking?.status || '').toUpperCase();
  const hoursUntilDeparture = computeHoursUntilDeparture(
    booking.date,
    booking.shiftTime || policies.excursion?.departureTime
  );
  const history = Array.isArray(booking.rescheduleHistory) ? booking.rescheduleHistory : [];
  const touristReschedules = history.filter((h) => h.by !== 'admin').length;
  const reschedulesRemaining = Math.max(0, policies.maxReschedules - touristReschedules);

  const isClosed =
    statusUpper === 'CANCELADA' ||
    statusUpper === 'CANCELADO' ||
    statusUpper === 'COMPLETADA' ||
    voucherStatus === 'REEMBOLSADA' ||
    voucherStatus === 'CANCELADA' ||
    voucherStatus === 'COMPLETADA';

  const hasPendingRefund =
    voucherStatus === 'REEMBOLSO_SOLICITADO' ||
    booking?.refundRequest?.status === 'PENDING';

  // Reschedule check
  let canReschedule = true;
  let rescheduleBlockedReason = null;
  if (isClosed) {
    canReschedule = false;
    rescheduleBlockedReason = 'Esta reserva ya se encuentra cerrada o cancelada.';
  } else if (hasPendingRefund) {
    canReschedule = false;
    rescheduleBlockedReason = 'Tenés una solicitud de reembolso en revisión para este voucher.';
  } else if (policies.maxReschedules <= 0) {
    canReschedule = false;
    rescheduleBlockedReason = 'Esta excursión no admite reprogramación online. Contactanos por WhatsApp.';
  } else if (reschedulesRemaining <= 0) {
    canReschedule = false;
    rescheduleBlockedReason = `Ya alcanzaste el máximo de ${policies.maxReschedules} reprogramación(es) online permitidas para esta excursión.`;
  } else if (hoursUntilDeparture < policies.rescheduleMinHours) {
    canReschedule = false;
    rescheduleBlockedReason =
      hoursUntilDeparture <= 0
        ? 'La fecha de salida de esta reserva ya transcurrió.'
        : `La reprogramación online requiere al menos ${policies.rescheduleMinHours} horas de anticipación (faltan ${Math.max(0, Math.floor(hoursUntilDeparture))} hs). Contactanos por WhatsApp.`;
  }

  // Refund request check
  let canRequestRefund = true;
  let refundBlockedReason = null;
  if (isClosed) {
    canRequestRefund = false;
    refundBlockedReason = 'Esta reserva ya se encuentra cerrada o reembolsada.';
  } else if (hasPendingRefund) {
    canRequestRefund = false;
    refundBlockedReason = 'Ya existe una solicitud de reembolso pendiente de revisión administrativa.';
  } else if (policies.refundMinHours <= 0) {
    canRequestRefund = false;
    refundBlockedReason = 'Esta excursión no admite solicitudes de reembolso online. Contactanos por WhatsApp.';
  } else if (hoursUntilDeparture < policies.refundMinHours) {
    canRequestRefund = false;
    refundBlockedReason =
      hoursUntilDeparture <= 0
        ? 'La fecha de salida de esta reserva ya transcurrió.'
        : `Las solicitudes de reembolso requieren al menos ${policies.refundMinHours} horas de anticipación (faltan ${Math.max(0, Math.floor(hoursUntilDeparture))} hs). Contactanos por WhatsApp.`;
  }

  return {
    ...policies,
    voucherStatus,
    hoursUntilDeparture,
    reschedulesUsed: touristReschedules,
    reschedulesRemaining,
    canReschedule,
    rescheduleBlockedReason,
    canRequestRefund,
    refundBlockedReason
  };
}

function sanitizeBookingForGuest(booking, excursions) {
  const evalInfo = evaluateGuestEligibility(booking, excursions);
  const exc = evalInfo.excursion;
  const pd = booking.paymentDetails || null;

  return {
    id: booking.id,
    code: booking.code,
    excursionId: booking.excursionId || exc?.id || null,
    excursionTitle: booking.excursionTitle,
    excursionImage: exc?.image || null,
    date: booking.date,
    shiftId: booking.shiftId || null,
    shiftTime: booking.shiftTime || exc?.departureTime || null,
    shiftName: booking.shiftName || null,
    guests: Number(booking.guests) || 1,
    paxBreakdown: booking.paxBreakdown || null,
    customerName: booking.customerName,
    customerEmail: booking.customerEmail || '',
    customerPhone: booking.customerPhone || '',
    pickupLocation: booking.pickupLocation || '',
    totalPriceUSD: Number(booking.totalPriceUSD || pd?.amount || 0),
    status: booking.status,
    voucherStatus: evalInfo.voucherStatus,
    paymentMethod: booking.paymentMethod || null,
    paymentSummary: pd
      ? {
          gateway: pd.gateway || null,
          cardBrand: pd.cardBrand || null,
          lastFour: pd.lastFourDigits || pd.lastFour || null,
          installments: pd.installments || 1,
          transactionId: pd.transactionId || null,
          authorizationCode: pd.authorizationCode || null,
          status: pd.status || null
        }
      : null,
    passengerList: Array.isArray(booking.passengerList)
      ? booking.passengerList.map((p) => ({
          name: p?.name || '',
          type: p?.type || 'Adulto',
          dni: p?.dni || ''
        }))
      : [],
    createdAt: booking.createdAt || '',
    rescheduleHistory: Array.isArray(booking.rescheduleHistory) ? booking.rescheduleHistory : [],
    refundRequest: booking.refundRequest
      ? {
          status: booking.refundRequest.status,
          requestedAt: booking.refundRequest.requestedAt,
          reason: booking.refundRequest.reason || '',
          amountARS: booking.refundRequest.amountARS,
          reviewedAt: booking.refundRequest.reviewedAt || null,
          adminNote: booking.refundRequest.adminNote || null,
          paywayRefundId: booking.refundRequest.paywayRefundId || null
        }
      : null,
    policies: {
      rescheduleMinHours: evalInfo.rescheduleMinHours,
      maxReschedules: evalInfo.maxReschedules,
      reschedulesUsed: evalInfo.reschedulesUsed,
      reschedulesRemaining: evalInfo.reschedulesRemaining,
      refundMinHours: evalInfo.refundMinHours,
      minBookingAdvanceHours: evalInfo.minBookingAdvanceHours,
      hoursUntilDeparture: evalInfo.hoursUntilDeparture,
      canReschedule: evalInfo.canReschedule,
      rescheduleBlockedReason: evalInfo.rescheduleBlockedReason,
      canRequestRefund: evalInfo.canRequestRefund,
      refundBlockedReason: evalInfo.refundBlockedReason
    },
    resendStatus: evaluateVoucherResendQuota(booking),
    excursionConfig: exc
      ? {
          id: exc.id,
          title: exc.title,
          departureTime: exc.departureTime || '09:00 hs',
          operatingDays: Array.isArray(exc.operatingDays) && exc.operatingDays.length > 0 ? exc.operatingDays : [0, 1, 2, 3, 4, 5, 6],
          blockedDates: Array.isArray(exc.blockedDates) ? exc.blockedDates : [],
          minBookingAdvanceHours: evalInfo.minBookingAdvanceHours,
          shifts: Array.isArray(exc.shifts) ? exc.shifts.filter((s) => s.enabled) : []
        }
      : null
  };
}

export function registerSelfServiceRoutes(
  app,
  {
    getBookings,
    saveBookings,
    getExcursions,
    getOperationsState,
    saveOperationsState,
    requireAuth,
    createRateLimiter,
    authSecret
  }
) {
  function signGuestToken(booking) {
    const payload = Buffer.from(
      JSON.stringify({
        scope: 'guest_booking',
        bookingId: booking.id,
        code: booking.code,
        exp: Date.now() + GUEST_TOKEN_TTL_MS
      })
    ).toString('base64url');
    const sig = crypto.createHmac('sha256', authSecret).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  }

  function verifyGuestToken(token) {
    if (!token || typeof token !== 'string' || !token.includes('.')) return null;
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return null;
    const expected = crypto.createHmac('sha256', authSecret).update(payload).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    try {
      const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      if (data.scope !== 'guest_booking' || !data.bookingId) return null;
      if (!data.exp || Date.now() > data.exp) return null;
      return data;
    } catch {
      return null;
    }
  }

  function requireGuestBooking(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
    const parsed = verifyGuestToken(token);
    if (!parsed) {
      return res.status(401).json({
        ok: false,
        error: 'Tu sesión de consulta expiró. Volvé a ingresar tu código de voucher y apellido.'
      });
    }
    req.guestBooking = parsed;
    next();
  }

  function recordOpsEvent({ notification, activityLog }) {
    try {
      const state = getOperationsState() || {};
      if (notification) {
        state.notifications = [notification, ...(state.notifications || [])].slice(0, 250);
      }
      if (activityLog) {
        state.activityLogs = [activityLog, ...(state.activityLogs || [])].slice(0, 500);
      }
      saveOperationsState(state);
    } catch (err) {
      console.warn('[SelfService] Could not persist operations event:', err.message);
    }
  }

  const lookupLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 15,
    keyPrefix: 'voucher-lookup',
    message: 'Demasiadas consultas de voucher. Esperá unos minutos antes de volver a intentar.'
  });

  const guestActionLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 15,
    keyPrefix: 'voucher-action',
    message: 'Demasiadas operaciones sobre la reserva. Esperá unos minutos.'
  });

  // =========================================================================
  // 1. PUBLIC LOOKUP (Check-in style: Voucher Code + Last Name, zero login)
  // =========================================================================
  app.post('/api/public/bookings/lookup', lookupLimiter, (req, res) => {
    try {
      const rawCode = String(req.body?.code || '').trim().toUpperCase();
      const rawLastName = String(req.body?.lastName || '').trim();

      if (!rawCode || !rawLastName) {
        return res.status(400).json({
          ok: false,
          error: 'Ingresá tu código de voucher (ej. GV-8492) y el apellido del titular.'
        });
      }

      const normalizedCode = rawCode.startsWith('GV-') ? rawCode : `GV-${rawCode}`;
      const bookings = getBookings();
      const found = bookings.find((b) => {
        const bCode = String(b.code || '').trim().toUpperCase();
        return (bCode === rawCode || bCode === normalizedCode) && matchesLastName(b.customerName, rawLastName);
      });

      if (!found) {
        return res.status(404).json({
          ok: false,
          error: 'No encontramos ninguna reserva con ese código de voucher y apellido. Verificá los datos del correo de confirmación.'
        });
      }

      const excursions = getExcursions();
      const guestToken = signGuestToken(found);
      return res.json({
        ok: true,
        guestToken,
        booking: sanitizeBookingForGuest(found, excursions)
      });
    } catch (err) {
      console.error('[SelfService] Lookup error:', err);
      res.status(500).json({ ok: false, error: 'Error al consultar la reserva.' });
    }
  });

  // =========================================================================
  // 2. PUBLIC GET CURRENT BOOKING (Scoped guest token)
  // =========================================================================
  app.get('/api/public/bookings/current', requireGuestBooking, (req, res) => {
    const bookings = getBookings();
    const found = bookings.find((b) => b.id === req.guestBooking.bookingId);
    if (!found) {
      return res.status(404).json({ ok: false, error: 'Reserva no encontrada.' });
    }
    return res.json({
      ok: true,
      booking: sanitizeBookingForGuest(found, getExcursions())
    });
  });

  // =========================================================================
  // 3. PUBLIC RESEND VOUCHER (Scoped guest token + 1 min cooldown + max 3 / 24h)
  // =========================================================================
  app.post('/api/public/bookings/resend-voucher', requireGuestBooking, guestActionLimiter, async (req, res) => {
    try {
      const bookings = getBookings();
      const idx = bookings.findIndex((b) => b.id === req.guestBooking.bookingId);
      if (idx < 0) {
        return res.status(404).json({ ok: false, error: 'Reserva no encontrada.' });
      }

      const found = bookings[idx];
      const quota = evaluateVoucherResendQuota(found);
      if (!quota.allowed) {
        return res.status(429).json({
          ok: false,
          error: quota.blockedReason,
          resendStatus: quota
        });
      }

      const result = await sendCustomerVoucherEmail(found, null, { isResend: true });
      if (!result.ok) {
        return res.status(result.skipped ? 400 : 502).json({
          ok: false,
          error: result.error || result.reason || 'No se pudo reenviar el voucher por correo.'
        });
      }

      const now = Date.now();
      const updated = {
        ...found,
        voucherResendHistory: appendVoucherResendTimestamp(found, now),
        emailNotifications: {
          ...(found.emailNotifications || {}),
          customerSent: true,
          customerTo: result.to,
          customerError: null,
          lastSentAt: new Date(now).toISOString()
        }
      };
      bookings[idx] = updated;
      saveBookings(bookings);

      const excursions = getExcursions();
      const resendStatus = evaluateVoucherResendQuota(updated, now);
      return res.json({
        ok: true,
        id: result.id,
        to: result.to,
        resendStatus,
        booking: sanitizeBookingForGuest(updated, excursions)
      });
    } catch (err) {
      console.error('[SelfService] Guest resend error:', err);
      res.status(500).json({ ok: false, error: 'Error al reenviar el voucher.' });
    }
  });

  // =========================================================================
  // 4. PUBLIC RESCHEDULE (Enforces excursion rescheduleMinHours, maxReschedules & live capacity)
  // =========================================================================
  app.post('/api/public/bookings/reschedule', requireGuestBooking, guestActionLimiter, (req, res) => {
    try {
      const newDate = String(req.body?.date || '').trim();
      const newShiftId = req.body?.shiftId ? String(req.body.shiftId).trim() : null;
      const newShiftTime = req.body?.shiftTime ? String(req.body.shiftTime).trim() : null;
      const newShiftName = req.body?.shiftName ? String(req.body.shiftName).trim() : null;
      const reason = String(req.body?.reason || '').trim().slice(0, 300);

      if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
        return res.status(400).json({ ok: false, error: 'Seleccioná una nueva fecha válida (YYYY-MM-DD).' });
      }

      const bookings = getBookings();
      const idx = bookings.findIndex((b) => b.id === req.guestBooking.bookingId);
      if (idx < 0) {
        return res.status(404).json({ ok: false, error: 'Reserva no encontrada.' });
      }

      const booking = bookings[idx];
      const excursions = getExcursions();
      const evalInfo = evaluateGuestEligibility(booking, excursions);

      if (!evalInfo.canReschedule) {
        return res.status(400).json({ ok: false, error: evalInfo.rescheduleBlockedReason });
      }

      // Prevent no-op reschedule to exact same date & shift
      if (
        newDate === booking.date &&
        (!newShiftId || newShiftId === booking.shiftId) &&
        (!newShiftTime || newShiftTime === booking.shiftTime)
      ) {
        return res.status(400).json({ ok: false, error: 'Seleccioná una fecha o turno distinto al actual.' });
      }

      // Check new date operating day & advance cutoff
      const exc = evalInfo.excursion;
      if (exc) {
        const dObj = new Date(`${newDate}T12:00:00`);
        const dow = dObj.getDay();
        const opDays = Array.isArray(exc.operatingDays) && exc.operatingDays.length > 0 ? exc.operatingDays : [0, 1, 2, 3, 4, 5, 6];
        if (!opDays.includes(dow)) {
          return res.status(400).json({ ok: false, error: 'La excursión no opera el día de la semana seleccionado.' });
        }
        if (Array.isArray(exc.blockedDates) && exc.blockedDates.includes(newDate)) {
          return res.status(400).json({ ok: false, error: `La fecha ${newDate} no está habilitada para salidas.` });
        }
      }

      const hoursToNew = computeHoursUntilDeparture(newDate, newShiftTime || exc?.departureTime);
      if (hoursToNew < evalInfo.minBookingAdvanceHours) {
        return res.status(400).json({
          ok: false,
          error: `La nueva fecha elegida debe tener al menos ${evalInfo.minBookingAdvanceHours} horas de anticipación.`
        });
      }

      // Live shift capacity validation (excluding this booking's own existing slot)
      const capCheck = validateShiftCapacity(
        {
          excursionId: booking.excursionId || exc?.id,
          excursionTitle: booking.excursionTitle,
          date: newDate,
          shiftId: newShiftId || booking.shiftId,
          shiftTime: newShiftTime || booking.shiftTime,
          guests: booking.guests
        },
        bookings,
        getExcursions,
        booking.id
      );

      if (!capCheck.available) {
        return res.status(409).json({ ok: false, error: capCheck.error });
      }

      const entry = {
        id: `rs-${Date.now()}`,
        fromDate: booking.date,
        fromShift: booking.shiftName || booking.shiftTime || 'Salida programada',
        toDate: newDate,
        toShift: newShiftName || newShiftTime || booking.shiftTime || 'Salida programada',
        requestedAt: new Date().toISOString(),
        by: 'tourist',
        reason: reason || 'Reprogramación solicitada desde Mi Reserva'
      };

      const systemComment = {
        id: `c-rs-${Date.now()}`,
        authorName: `${booking.customerName} (Autogestión)`,
        authorEmail: booking.customerEmail || 'autogestion@grupovision.tur.ar',
        avatar: '🔄',
        content: `Reprogramó su salida del ${entry.fromDate} (${entry.fromShift}) al ${entry.toDate} (${entry.toShift}).${reason ? ` Motivo: ${reason}` : ''}`,
        createdAt: new Date().toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })
      };

      const updated = {
        ...booking,
        date: newDate,
        ...(newShiftId ? { shiftId: newShiftId } : {}),
        ...(newShiftTime ? { shiftTime: newShiftTime } : {}),
        ...(newShiftName ? { shiftName: newShiftName } : {}),
        voucherStatus: 'REPROGRAMADA',
        rescheduleHistory: [entry, ...(Array.isArray(booking.rescheduleHistory) ? booking.rescheduleHistory : [])],
        comments: [...(Array.isArray(booking.comments) ? booking.comments : []), systemComment]
      };

      bookings[idx] = updated;
      saveBookings(bookings);

      recordOpsEvent({
        notification: {
          id: `n-rs-${Date.now()}`,
          recipientEmail: 'admin@grupovision.tur.ar',
          senderName: booking.customerName,
          ticketCode: booking.code,
          ticketId: booking.id,
          message: `reprogramó online el voucher ${booking.code} ("${booking.excursionTitle}") del ${entry.fromDate} al ${entry.toDate} (${entry.toShift}).`,
          createdAt: 'Recién',
          isRead: false
        },
        activityLog: {
          id: `log-rs-${Date.now().toString().slice(-6)}`,
          timestamp: new Date().toLocaleString('es-AR'),
          user: `${booking.customerName} (Autogestión)`,
          action: `Reprogramó voucher ${booking.code}: ${entry.fromDate} → ${entry.toDate} (${entry.toShift})`,
          type: 'ticket'
        }
      });

      sendRescheduleEmailsAsync(updated, entry);

      return res.json({
        ok: true,
        booking: sanitizeBookingForGuest(updated, excursions)
      });
    } catch (err) {
      console.error('[SelfService] Reschedule error:', err);
      res.status(500).json({ ok: false, error: 'Error al reprogramar la reserva.' });
    }
  });

  // =========================================================================
  // 5. PUBLIC REFUND REQUEST (Enforces excursion refundMinHours; Admin approves via Payway)
  // =========================================================================
  app.post('/api/public/bookings/refund-request', requireGuestBooking, guestActionLimiter, (req, res) => {
    try {
      const reason = String(req.body?.reason || '').trim().slice(0, 500);
      const bookings = getBookings();
      const idx = bookings.findIndex((b) => b.id === req.guestBooking.bookingId);
      if (idx < 0) {
        return res.status(404).json({ ok: false, error: 'Reserva no encontrada.' });
      }

      const booking = bookings[idx];
      const excursions = getExcursions();
      const evalInfo = evaluateGuestEligibility(booking, excursions);

      if (!evalInfo.canRequestRefund) {
        return res.status(400).json({ ok: false, error: evalInfo.refundBlockedReason });
      }

      const refundRequest = {
        status: 'PENDING',
        requestedAt: new Date().toISOString(),
        reason: reason || 'Solicitud iniciada por el pasajero desde Mi Reserva',
        amountARS: Number(booking.totalPriceUSD || booking.paymentDetails?.amount || 0),
        reviewedBy: null,
        reviewedAt: null,
        adminNote: null,
        paywayRefundId: null
      };

      const systemComment = {
        id: `c-rf-${Date.now()}`,
        authorName: `${booking.customerName} (Autogestión)`,
        authorEmail: booking.customerEmail || 'autogestion@grupovision.tur.ar',
        avatar: '💸',
        content: `Solicitó reembolso por $${refundRequest.amountARS.toLocaleString('es-AR')} ARS. Motivo: ${refundRequest.reason}`,
        createdAt: new Date().toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })
      };

      const updated = {
        ...booking,
        voucherStatus: 'REEMBOLSO_SOLICITADO',
        refundRequest,
        comments: [...(Array.isArray(booking.comments) ? booking.comments : []), systemComment]
      };

      bookings[idx] = updated;
      saveBookings(bookings);

      recordOpsEvent({
        notification: {
          id: `n-rf-${Date.now()}`,
          recipientEmail: 'admin@grupovision.tur.ar',
          senderName: booking.customerName,
          ticketCode: booking.code,
          ticketId: booking.id,
          message: `solicitó REEMBOLSO del voucher ${booking.code} ("${booking.excursionTitle}" · ${booking.date}) por $${refundRequest.amountARS.toLocaleString('es-AR')} ARS.`,
          createdAt: 'Recién',
          isRead: false
        },
        activityLog: {
          id: `log-rf-${Date.now().toString().slice(-6)}`,
          timestamp: new Date().toLocaleString('es-AR'),
          user: `${booking.customerName} (Autogestión)`,
          action: `Solicitó reembolso del voucher ${booking.code} ($${refundRequest.amountARS.toLocaleString('es-AR')} ARS)`,
          type: 'ticket'
        }
      });

      sendRefundRequestedEmailsAsync(updated, refundRequest);

      return res.json({
        ok: true,
        booking: sanitizeBookingForGuest(updated, excursions)
      });
    } catch (err) {
      console.error('[SelfService] Refund request error:', err);
      res.status(500).json({ ok: false, error: 'Error al registrar la solicitud de reembolso.' });
    }
  });

  // =========================================================================
  // 6. ADMIN: APPROVE & EXECUTE PAYWAY REFUND (or Manual Refund fallback)
  // =========================================================================
  app.post('/api/bookings/:id/refund/approve', requireAuth(['admin']), async (req, res) => {
    try {
      const { id } = req.params;
      const usePayway = req.body?.usePayway !== false;
      const adminNote = String(req.body?.adminNote || '').trim().slice(0, 500);
      const customAmount = req.body?.amountARS ? Number(req.body.amountARS) : null;

      const bookings = getBookings();
      const idx = bookings.findIndex((b) => b.id === id || b.code === id);
      if (idx < 0) {
        return res.status(404).json({ ok: false, error: 'Reserva no encontrada.' });
      }

      const booking = bookings[idx];
      if (booking.voucherStatus === 'REEMBOLSADA' || booking.refundRequest?.status === 'REFUNDED') {
        return res.status(409).json({ ok: false, error: 'Esta reserva ya fue reembolsada anteriormente.' });
      }

      const hasPaywayTx =
        booking.paymentDetails?.gateway === 'Payway' &&
        Boolean(booking.paymentDetails?.transactionId);

      let paywayResult = null;
      if (usePayway && hasPaywayTx) {
        const totalPaid = Number(booking.paymentDetails?.amount || booking.totalPriceUSD || 0);
        const isPartial = customAmount && customAmount > 0 && customAmount < totalPaid;
        paywayResult = await refundPaywayPayment(
          booking.paymentDetails.transactionId,
          isPartial ? customAmount : null
        );
        if (!paywayResult.ok) {
          return res.status(502).json({
            ok: false,
            paywayError: true,
            error: `Payway rechazó el reembolso: ${paywayResult.error}`
          });
        }
      }

      const resolvedAmount =
        customAmount && customAmount > 0
          ? customAmount
          : Number(booking.refundRequest?.amountARS || booking.totalPriceUSD || booking.paymentDetails?.amount || 0);

      const nextRefund = {
        ...(booking.refundRequest || {}),
        status: 'REFUNDED',
        requestedAt: booking.refundRequest?.requestedAt || new Date().toISOString(),
        reason: booking.refundRequest?.reason || 'Reembolso aprobado por Administración',
        amountARS: resolvedAmount,
        reviewedBy: req.authUser?.name || 'Administrador',
        reviewedAt: new Date().toISOString(),
        adminNote: adminNote || (paywayResult?.ok ? `Reembolso ejecutado en Payway (${paywayResult.environment}).` : 'Reembolso administrativo registrado.'),
        paywayRefundId: paywayResult?.refundId || null,
        paywayRefundStatus: paywayResult?.status || null,
        method: paywayResult?.ok ? 'PAYWAY_API' : 'MANUAL'
      };

      const adminComment = {
        id: `c-rfa-${Date.now()}`,
        authorName: req.authUser?.name || 'Administrador',
        authorEmail: req.authUser?.email || 'admin@grupovision.tur.ar',
        avatar: '✅',
        content: paywayResult?.ok
          ? `Aprobó y ejecutó REEMBOLSO vía Payway (ID devolución: ${paywayResult.refundId || 'OK'}) por $${resolvedAmount.toLocaleString('es-AR')} ARS. Cupos liberados.${adminNote ? ` Nota: ${adminNote}` : ''}`
          : `Aprobó REEMBOLSO administrativo/manual por $${resolvedAmount.toLocaleString('es-AR')} ARS. Cupos liberados.${adminNote ? ` Nota: ${adminNote}` : ''}`,
        createdAt: new Date().toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })
      };

      const updated = {
        ...booking,
        status: 'CANCELADA',
        voucherStatus: 'REEMBOLSADA',
        refundRequest: nextRefund,
        paymentDetails: booking.paymentDetails
          ? {
              ...booking.paymentDetails,
              status: 'REEMBOLSADO',
              refundId: paywayResult?.refundId || booking.paymentDetails.refundId || null,
              refundedAt: new Date().toISOString()
            }
          : booking.paymentDetails,
        comments: [...(Array.isArray(booking.comments) ? booking.comments : []), adminComment]
      };

      bookings[idx] = updated;
      saveBookings(bookings);

      recordOpsEvent({
        activityLog: {
          id: `log-rfa-${Date.now().toString().slice(-6)}`,
          timestamp: new Date().toLocaleString('es-AR'),
          user: req.authUser?.name || 'Administrador',
          action: `Aprobó reembolso ${paywayResult?.ok ? 'vía Payway ' : 'manual '}del voucher ${booking.code} ($${resolvedAmount.toLocaleString('es-AR')} ARS)`,
          type: 'ticket'
        }
      });

      sendRefundResolvedEmailsAsync(updated, nextRefund);

      return res.json({
        ok: true,
        paywayRefund: paywayResult,
        booking: updated
      });
    } catch (err) {
      console.error('[SelfService] Admin approve refund error:', err);
      res.status(500).json({ ok: false, error: 'Error al procesar el reembolso.' });
    }
  });

  // =========================================================================
  // 7. ADMIN: REJECT REFUND REQUEST
  // =========================================================================
  app.post('/api/bookings/:id/refund/reject', requireAuth(['admin']), (req, res) => {
    try {
      const { id } = req.params;
      const adminNote = String(req.body?.adminNote || '').trim().slice(0, 500);
      const bookings = getBookings();
      const idx = bookings.findIndex((b) => b.id === id || b.code === id);
      if (idx < 0) {
        return res.status(404).json({ ok: false, error: 'Reserva no encontrada.' });
      }

      const booking = bookings[idx];
      const nextRefund = {
        ...(booking.refundRequest || {}),
        status: 'REJECTED',
        reviewedBy: req.authUser?.name || 'Administrador',
        reviewedAt: new Date().toISOString(),
        adminNote: adminNote || 'Solicitud rechazada según política vigente de la excursión.'
      };

      const restoredVoucherStatus =
        Array.isArray(booking.rescheduleHistory) && booking.rescheduleHistory.length > 0
          ? 'REPROGRAMADA'
          : 'ACTIVA';

      const adminComment = {
        id: `c-rfr-${Date.now()}`,
        authorName: req.authUser?.name || 'Administrador',
        authorEmail: req.authUser?.email || 'admin@grupovision.tur.ar',
        avatar: '❌',
        content: `Rechazó solicitud de reembolso. Nota: ${nextRefund.adminNote}`,
        createdAt: new Date().toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })
      };

      const updated = {
        ...booking,
        voucherStatus: restoredVoucherStatus,
        refundRequest: nextRefund,
        comments: [...(Array.isArray(booking.comments) ? booking.comments : []), adminComment]
      };

      bookings[idx] = updated;
      saveBookings(bookings);

      recordOpsEvent({
        activityLog: {
          id: `log-rfr-${Date.now().toString().slice(-6)}`,
          timestamp: new Date().toLocaleString('es-AR'),
          user: req.authUser?.name || 'Administrador',
          action: `Rechazó solicitud de reembolso del voucher ${booking.code}`,
          type: 'ticket'
        }
      });

      sendRefundResolvedEmailsAsync(updated, nextRefund);

      return res.json({ ok: true, booking: updated });
    } catch (err) {
      console.error('[SelfService] Admin reject refund error:', err);
      res.status(500).json({ ok: false, error: 'Error al rechazar la solicitud de reembolso.' });
    }
  });

  // =========================================================================
  // 8. ADMIN: RESCHEDULE BOOKING (Override without advance-hours restriction)
  // =========================================================================
  app.post('/api/bookings/:id/reschedule', requireAuth(['admin', 'operador']), (req, res) => {
    try {
      const { id } = req.params;
      const newDate = String(req.body?.date || '').trim();
      const newShiftId = req.body?.shiftId ? String(req.body.shiftId).trim() : null;
      const newShiftTime = req.body?.shiftTime ? String(req.body.shiftTime).trim() : null;
      const newShiftName = req.body?.shiftName ? String(req.body.shiftName).trim() : null;
      const reason = String(req.body?.reason || '').trim().slice(0, 300);

      if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
        return res.status(400).json({ ok: false, error: 'Fecha inválida (YYYY-MM-DD).' });
      }

      const bookings = getBookings();
      const idx = bookings.findIndex((b) => b.id === id || b.code === id);
      if (idx < 0) {
        return res.status(404).json({ ok: false, error: 'Reserva no encontrada.' });
      }

      const booking = bookings[idx];
      const entry = {
        id: `rs-adm-${Date.now()}`,
        fromDate: booking.date,
        fromShift: booking.shiftName || booking.shiftTime || 'Salida programada',
        toDate: newDate,
        toShift: newShiftName || newShiftTime || booking.shiftTime || 'Salida programada',
        requestedAt: new Date().toISOString(),
        by: 'admin',
        reason: reason || `Reprogramado por ${req.authUser?.name || 'Admin'}`
      };

      const adminComment = {
        id: `c-rsa-${Date.now()}`,
        authorName: req.authUser?.name || 'Administrador',
        authorEmail: req.authUser?.email || 'admin@grupovision.tur.ar',
        avatar: '🔄',
        content: `Reprogramó la salida del ${entry.fromDate} (${entry.fromShift}) al ${entry.toDate} (${entry.toShift}).${reason ? ` Motivo: ${reason}` : ''}`,
        createdAt: new Date().toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })
      };

      const updated = {
        ...booking,
        date: newDate,
        ...(newShiftId ? { shiftId: newShiftId } : {}),
        ...(newShiftTime ? { shiftTime: newShiftTime } : {}),
        ...(newShiftName ? { shiftName: newShiftName } : {}),
        voucherStatus: booking.voucherStatus === 'REEMBOLSADA' ? 'REEMBOLSADA' : 'REPROGRAMADA',
        rescheduleHistory: [entry, ...(Array.isArray(booking.rescheduleHistory) ? booking.rescheduleHistory : [])],
        comments: [...(Array.isArray(booking.comments) ? booking.comments : []), adminComment]
      };

      bookings[idx] = updated;
      saveBookings(bookings);

      recordOpsEvent({
        activityLog: {
          id: `log-rsa-${Date.now().toString().slice(-6)}`,
          timestamp: new Date().toLocaleString('es-AR'),
          user: req.authUser?.name || 'Administrador',
          action: `Reprogramó voucher ${booking.code}: ${entry.fromDate} → ${entry.toDate}`,
          type: 'ticket'
        }
      });

      sendRescheduleEmailsAsync(updated, entry);

      return res.json({ ok: true, booking: updated });
    } catch (err) {
      console.error('[SelfService] Admin reschedule error:', err);
      res.status(500).json({ ok: false, error: 'Error al reprogramar la reserva.' });
    }
  });
}
