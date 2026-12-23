import https from 'https';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import QRCode from 'qrcode';
import { sendOperationEmailsAsync } from './mailer.js';

// Read Payway configuration dynamically from environment variables (never hardcoded)
function getPaywayConfig() {
  const environment = (process.env.PAYWAY_ENV || 'sandbox').toLowerCase() === 'production'
    ? 'production'
    : 'sandbox';
  const apiHost = environment === 'production'
    ? 'ventasonline.payway.com.ar'
    : 'developers-ventasonline.payway.com.ar';

  return {
    publicKey: (process.env.PAYWAY_PUBLIC_KEY || '').trim(),
    privateKey: (process.env.PAYWAY_PRIVATE_KEY || '').trim(),
    siteId: (process.env.PAYWAY_SITE_ID || '').trim(),
    templateId: process.env.PAYWAY_TEMPLATE_ID ? Number(process.env.PAYWAY_TEMPLATE_ID) : null,
    environment,
    apiHost,
    apiUrl: `https://${apiHost}/api/v2`,
    v1Url: `https://${apiHost}/api/v1`,
    decidirJsUrl: `https://${apiHost}/static/v2.6.4/decidir.js`
  };
}

// Helper for HTTPS requests with strict timeout
function httpsRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed, raw: data });
        } catch {
          resolve({ status: res.statusCode, data: null, raw: data });
        }
      });
    });

    req.on('error', (err) => reject(err));
    req.setTimeout(15000, () => {
      req.destroy();
      reject(new Error('Tiempo de espera agotado al conectar con Payway'));
    });

    if (postData) {
      const body = typeof postData === 'string' ? postData : JSON.stringify(postData);
      req.write(body);
    }
    req.end();
  });
}

// Resolve candidate Payway numeric payment_method_ids and human-readable brand from BIN, cardType & environment
// Payway Argentina (Prisma Production) uses 104 (Mastercard Credit), 105 (Mastercard Debit), 106 (Maestro),
// 108 (Cabal Debit), 63 (Cabal Credit), 111 (Amex Prisma), 1 (Visa Credit), 31 (Visa Debit), 24 (Naranja).
// Sandbox/legacy Decidir often uses 15 (Mastercard), 66 (Mastercard Debit), 65 (Amex), 27/67 (Cabal).
function resolvePaymentMethod(bin, cardType = 'credit', environment = 'sandbox') {
  const cleanBin = String(bin || '').replace(/\D/g, '');
  const isDebit = String(cardType).toLowerCase() === 'debit';
  const isProd = environment === 'production';

  if (cleanBin.startsWith('4')) {
    return isDebit
      ? { id: 31, ids: [31, 1], brand: 'Visa Débito' }
      : { id: 1, ids: [1, 31], brand: 'Visa' };
  }
  if (/^(5[1-5]|2[2-7])/.test(cleanBin)) {
    return isDebit
      ? { id: isProd ? 105 : 66, ids: isProd ? [105, 66, 106, 104] : [66, 105, 106, 15], brand: 'Mastercard Débito' }
      : { id: isProd ? 104 : 15, ids: isProd ? [104, 15, 105] : [15, 104], brand: 'Mastercard' };
  }
  if (/^3[47]/.test(cleanBin)) {
    return { id: isProd ? 111 : 65, ids: isProd ? [111, 65] : [65, 111], brand: 'American Express' };
  }
  if (/^(589562|6043)/.test(cleanBin)) {
    return { id: 24, ids: [24], brand: 'Tarjeta Naranja' };
  }
  if (/^(6042|5041|589657|5896)/.test(cleanBin)) {
    return isDebit
      ? { id: isProd ? 108 : 67, ids: isProd ? [108, 67, 63, 27] : [67, 108, 27], brand: 'Cabal Débito' }
      : { id: isProd ? 63 : 27, ids: isProd ? [63, 27, 108] : [27, 63], brand: 'Cabal' };
  }
  return isDebit
    ? { id: 31, ids: isProd ? [31, 105, 66, 106] : [31, 66, 105], brand: 'Débito' }
    : { id: 1, ids: isProd ? [1, 104, 15] : [1, 15, 104], brand: 'Crédito' };
}

function isInvalidPaymentMethodIdError(resStatus, resData) {
  if (resStatus !== 400 || !resData || !Array.isArray(resData.validation_errors)) {
    return false;
  }
  return resData.validation_errors.some(
    (e) => String(e.param || '').toLowerCase() === 'payment_method_id'
  );
}

// Step 1: Tokenize card against Payway API v2 using Public Key
async function tokenizeCard(cardDetails, cfg) {
  const payload = {
    card_number: String(cardDetails.cardNumber || '').replace(/\s+/g, ''),
    card_expiration_month: String(cardDetails.cardExpirationMonth || '').padStart(2, '0'),
    card_expiration_year: String(cardDetails.cardExpirationYear || '').slice(-2),
    security_code: String(cardDetails.securityCode || '').trim(),
    card_holder_name: String(cardDetails.cardHolderName || '').toUpperCase().trim(),
    card_holder_identification: {
      type: String(cardDetails.docType || 'dni').toLowerCase(),
      number: String(cardDetails.docNumber || '').replace(/\D+/g, '')
    }
  };

  const payloadStr = JSON.stringify(payload);
  const options = {
    hostname: cfg.apiHost,
    port: 443,
    path: '/api/v2/tokens',
    method: 'POST',
    headers: {
      apikey: cfg.publicKey,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
      'Content-Length': Buffer.byteLength(payloadStr)
    }
  };

  const res = await httpsRequest(options, payloadStr);
  if (res.status === 201 && res.data && res.data.id) {
    return { success: true, token: res.data };
  }
  return { success: false, error: res.data || res.raw, status: res.status };
}

// Step 2: Execute real payment transaction against Payway API v2 using Private Key
async function executePayment(paymentPayload, cfg) {
  const payloadStr = JSON.stringify(paymentPayload);
  const options = {
    hostname: cfg.apiHost,
    port: 443,
    path: '/api/v2/payments',
    method: 'POST',
    headers: {
      apikey: cfg.privateKey,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
      'Content-Length': Buffer.byteLength(payloadStr)
    }
  };

  return httpsRequest(options, payloadStr);
}

// Create Official Payway Checkout Link (used to render scannable Payway QR in Web & Kiosk)
async function createCheckoutLink(checkoutPayload, cfg) {
  const payloadStr = JSON.stringify(checkoutPayload);
  const options = {
    hostname: cfg.apiHost,
    port: 443,
    path: '/api/v1/checkout-payment-button/link',
    method: 'POST',
    headers: {
      apikey: cfg.privateKey,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
      'Content-Length': Buffer.byteLength(payloadStr)
    }
  };
  return httpsRequest(options, payloadStr);
}

// Query Payway API v2 for payments matching a siteOperationId / operation_id
async function fetchPaymentsByOperationId(operationId, cfg) {
  const options = {
    hostname: cfg.apiHost,
    port: 443,
    path: `/api/v2/payments?siteOperationId=${encodeURIComponent(operationId)}`,
    method: 'GET',
    headers: {
      apikey: cfg.privateKey,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache'
    }
  };
  return httpsRequest(options);
}

// Extract readable Spanish error from Payway API responses
function extractPaywayErrorMessage(resData, statusCode) {
  if (statusCode === 401) {
    return 'Credenciales de Payway inválidas o vencidas (401). Verificá PAYWAY_PRIVATE_KEY en el servidor.';
  }
  if (!resData) {
    return `La pasarela Payway rechazó la operación (HTTP ${statusCode || 500}).`;
  }
  const reasonDesc = resData?.status_details?.error?.reason?.description;
  if (reasonDesc) {
    return `Pago rechazado por el emisor: ${reasonDesc}`;
  }
  if (Array.isArray(resData.validation_errors) && resData.validation_errors.length > 0) {
    const first = resData.validation_errors[0];
    const param = String(first.param || '').toLowerCase();
    if (param.includes('card') || param.includes('expiration') || param.includes('security')) {
      return 'Datos de tarjeta inválidos o fecha de vencimiento expirada. Verificá número, vencimiento futuro (ej. 09/28) y CVV.';
    }
    return `Datos inválidos para Payway (${first.code || 'validación'}): ${first.param || first.description || 'verificá los datos de la tarjeta'}`;
  }
  const fdErrors = resData?.fraud_detection?.status?.details?.validation_errors;
  if (Array.isArray(fdErrors) && fdErrors.length > 0) {
    return `Validación antifraude Payway: ${fdErrors[0].param || fdErrors[0].code}`;
  }
  if (resData.message) {
    return `Payway: ${resData.message}`;
  }
  if (resData.status && resData.status !== 'approved') {
    return `Operación no aprobada por Payway (estado: ${resData.status}).`;
  }
  return 'No se pudo completar el cobro con Payway.';
}

// Server-side catalog price validation to prevent client-side amount tampering
function validateBookingAmount(bookingData, clientAmount, isAdvisor, getExcursions) {
  const amountNum = Number(clientAmount);
  if (!Number.isFinite(amountNum) || amountNum <= 0) {
    return { valid: false, error: 'El monto a cobrar debe ser mayor a $0 ARS.' };
  }

  if (typeof getExcursions !== 'function') {
    return { valid: true, verifiedAmount: Math.round(amountNum) };
  }

  const excursions = getExcursions() || [];
  const excursion = excursions.find(
    (e) => (bookingData.excursionId && e.id === bookingData.excursionId) ||
           (bookingData.excursionTitle && e.title === bookingData.excursionTitle)
  );

  if (!excursion) {
    return { valid: true, verifiedAmount: Math.round(amountNum) };
  }

  const pax = bookingData.paxBreakdown || {};
  const adults = Number(pax.adults ?? bookingData.guests ?? 1);
  const children = Number(pax.children ?? 0);
  const seniors = Number(pax.seniors ?? 0);

  const discountFactor = excursion.discountPercent
    ? (1 - Number(excursion.discountPercent) / 100)
    : 1;
  const adultUnit = Number(excursion.priceNum || 0) * discountFactor;
  const childUnit = excursion.childPriceNum !== undefined && excursion.childPriceNum !== null
    ? Number(excursion.childPriceNum)
    : adultUnit;
  const seniorUnit = excursion.seniorPriceNum !== undefined && excursion.seniorPriceNum !== null
    ? Number(excursion.seniorPriceNum)
    : adultUnit;

  const expectedTotal = Math.round(adults * adultUnit + children * childUnit + seniors * seniorUnit);

  if (expectedTotal > 0) {
    // Public web tourists must match the catalog price (within 1% rounding tolerance)
    // Advisors may apply commercial discounts up to 50%
    const minAllowed = isAdvisor ? Math.floor(expectedTotal * 0.5) : Math.floor(expectedTotal * 0.99);
    if (amountNum < minAllowed) {
      return {
        valid: false,
        error: `El importe enviado ($${amountNum.toLocaleString('es-AR')} ARS) no coincide con la tarifa vigente ($${expectedTotal.toLocaleString('es-AR')} ARS).`
      };
    }
  }

  return { valid: true, verifiedAmount: Math.round(amountNum) };
}

// Generate a unique, hard-to-guess voucher code (GV-XXXXXX) without ambiguous chars (0/O/1/I)
const VOUCHER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function generateUniqueBookingCode(existingBookings = []) {
  const used = new Set((existingBookings || []).map((b) => String(b.code || '').toUpperCase()));
  for (let attempt = 0; attempt < 25; attempt++) {
    let suffix = '';
    for (let i = 0; i < 6; i++) {
      suffix += VOUCHER_ALPHABET[crypto.randomInt(0, VOUCHER_ALPHABET.length)];
    }
    const candidate = `GV-${suffix}`;
    if (!used.has(candidate)) return candidate;
  }
  return `GV-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

// Execute full or partial refund against official Payway API v2
// POST /api/v2/payments/{payment_id}/refunds
export async function refundPaywayPayment(paymentId, amountARS = null) {
  const cfg = getPaywayConfig();
  if (!cfg.privateKey) {
    return {
      ok: false,
      error: 'PAYWAY_PRIVATE_KEY no configurada en el servidor.'
    };
  }
  const cleanId = String(paymentId || '').trim();
  if (!cleanId) {
    return {
      ok: false,
      error: 'Esta reserva no tiene un ID de transacción Payway válido para reembolsar.'
    };
  }

  const payload =
    amountARS !== null && amountARS !== undefined && Number(amountARS) > 0
      ? { amount: Math.round(Number(amountARS) * 100) }
      : {};
  const payloadStr = JSON.stringify(payload);

  const options = {
    hostname: cfg.apiHost,
    port: 443,
    path: `/api/v2/payments/${encodeURIComponent(cleanId)}/refunds`,
    method: 'POST',
    headers: {
      apikey: cfg.privateKey,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
      'Content-Length': Buffer.byteLength(payloadStr)
    }
  };

  try {
    const res = await httpsRequest(options, payloadStr);
    const data = res.data || {};
    const statusStr = String(data.status || '').toLowerCase();
    const ok = res.status >= 200 && res.status < 300 && (statusStr === 'approved' || statusStr === 'annulled' || Boolean(data.id));
    if (!ok) {
      return {
        ok: false,
        status: res.status,
        error: extractPaywayErrorMessage(data, res.status),
        raw: data
      };
    }
    return {
      ok: true,
      refundId: data.id ? String(data.id) : null,
      status: data.status || 'approved',
      amount: data.amount ? Number(data.amount) / 100 : null,
      environment: cfg.environment,
      raw: data
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || 'Error de conexión con la API de reembolsos de Payway.'
    };
  }
}

// Server-side anti-overbooking capacity validation before charging or rescheduling
export function validateShiftCapacity(bookingData, existingBookings, getExcursions, excludeBookingId = null) {
  const requestedGuests = Number(bookingData.guests) || 1;
  if (requestedGuests <= 0) {
    return { available: false, error: 'La cantidad de pasajeros debe ser al menos 1.' };
  }
  if (typeof getExcursions !== 'function' || !bookingData.date) {
    return { available: true };
  }

  const excursions = getExcursions() || [];
  const excursion = excursions.find(
    (e) => (bookingData.excursionId && e.id === bookingData.excursionId) ||
           (bookingData.excursionTitle && e.title === bookingData.excursionTitle)
  );
  if (!excursion) return { available: true };

  // Check if date is blocked in excursion calendar
  if (Array.isArray(excursion.blockedDates) && excursion.blockedDates.includes(bookingData.date)) {
    return { available: false, error: `La fecha ${bookingData.date} no está habilitada para salidas de esta excursión.` };
  }

  const enabledShifts = Array.isArray(excursion.shifts)
    ? excursion.shifts.filter((s) => s.enabled)
    : [];

  let matchedShift = null;
  if (enabledShifts.length > 0) {
    matchedShift = enabledShifts.find((s) => bookingData.shiftId && s.id === bookingData.shiftId) ||
      enabledShifts.find((s) => bookingData.shiftTime && (s.time === bookingData.shiftTime || s.time.includes(bookingData.shiftTime) || bookingData.shiftTime.includes(s.time))) ||
      enabledShifts[0];
  }

  const totalCapacity = matchedShift && Number(matchedShift.totalCapacity) > 0
    ? Number(matchedShift.totalCapacity)
    : 16;

  const normTitle = String(excursion.title || '').toLowerCase().trim();
  const bookedPax = (existingBookings || [])
    .filter((b) => {
      if (!b) return false;
      if (excludeBookingId && (b.id === excludeBookingId || b.code === excludeBookingId)) return false;
      const st = String(b.status || '').toUpperCase();
      if (st === 'CANCELADO' || st === 'CANCELADA') return false;
      if (b.date !== bookingData.date) return false;
      const bTitle = String(b.excursionTitle || '').toLowerCase().trim();
      const matchesTitle = bTitle === normTitle || bTitle.includes(normTitle) || normTitle.includes(bTitle);
      if (!matchesTitle) return false;

      if (matchedShift) {
        if (b.shiftId && b.shiftId === matchedShift.id) return true;
        if (b.shiftTime && matchedShift.time && (b.shiftTime === matchedShift.time || matchedShift.time.includes(b.shiftTime) || b.shiftTime.includes(matchedShift.time))) return true;
        if (!b.shiftId && !b.shiftTime) {
          return String(matchedShift.name || '').toLowerCase().includes('mañana') || String(matchedShift.name || '').toLowerCase().includes('principal');
        }
        return false;
      }
      return true;
    })
    .reduce((sum, b) => sum + (Number(b.guests) || 1), 0);

  const availableSpots = Math.max(0, totalCapacity - bookedPax);
  if (requestedGuests > availableSpots) {
    return {
      available: false,
      error: availableSpots === 0
        ? `No quedan cupos disponibles para "${excursion.title}" el ${bookingData.date} en ese turno.`
        : `Solo quedan ${availableSpots} lugares disponibles para "${excursion.title}" el ${bookingData.date} (solicitaste ${requestedGuests}).`
    };
  }

  return { available: true };
}

// Fetch supported payment methods from Payway
let cachedPaymentMethods = null;
let lastCacheTime = 0;

async function getPaymentMethods(cfg) {
  const now = Date.now();
  if (cachedPaymentMethods && (now - lastCacheTime < 3600000)) {
    return cachedPaymentMethods;
  }

  try {
    const options = {
      hostname: cfg.apiHost,
      port: 443,
      path: '/api/v1/payment-methods',
      method: 'GET',
      headers: {
        apikey: cfg.privateKey || cfg.publicKey,
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache'
      }
    };
    const res = await httpsRequest(options);
    if (res.status === 200 && res.data && Array.isArray(res.data.data)) {
      cachedPaymentMethods = res.data.data;
      lastCacheTime = now;
      return cachedPaymentMethods;
    }
  } catch (err) {
    console.warn('[Payway] Could not fetch payment methods from gateway:', err.message);
  }

  return [
    { id: 1, brand: 'VISA', type: 'CREDIT' },
    { id: 15, brand: 'MASTERCARD', type: 'CREDIT' },
    { id: 31, brand: 'VISA DÉBITO', type: 'DEBIT' },
    { id: 66, brand: 'MASTERCARD DÉBITO', type: 'DEBIT' },
    { id: 24, brand: 'TARJETA NARANJA', type: 'CREDIT' },
    { id: 27, brand: 'CABAL', type: 'CREDIT' },
    { id: 65, brand: 'AMERICAN EXPRESS', type: 'CREDIT' }
  ];
}

export function registerPaywayRoutes(app, { getBookings, saveBookings, getExcursions, dataDir, paymentLimiter }) {
  const applyPayLimit = typeof paymentLimiter === 'function' ? paymentLimiter : (_req, _res, next) => next();
  const QR_SESSIONS_FILE = dataDir ? path.join(dataDir, 'payway-qr-sessions.json') : null;
  let memoryQrSessions = {};

  function loadQrSessions() {
    if (!QR_SESSIONS_FILE) return memoryQrSessions;
    try {
      if (fs.existsSync(QR_SESSIONS_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(QR_SESSIONS_FILE, 'utf8'));
        if (parsed && typeof parsed === 'object') {
          memoryQrSessions = parsed;
          return parsed;
        }
      }
    } catch (err) {
      console.warn('[Payway QR] Error reading sessions file:', err.message);
    }
    return memoryQrSessions;
  }

  function persistQrSessions(sessions) {
    // Prune sessions older than 48h to keep file compact
    const cutoff = Date.now() - 48 * 60 * 60 * 1000;
    const pruned = {};
    for (const [k, v] of Object.entries(sessions || {})) {
      if (v && (!v.createdAtMs || v.createdAtMs >= cutoff)) {
        pruned[k] = v;
      }
    }
    memoryQrSessions = pruned;
    if (!QR_SESSIONS_FILE) return;
    try {
      const tmp = `${QR_SESSIONS_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(pruned, null, 2), 'utf8');
      fs.renameSync(tmp, QR_SESSIONS_FILE);
    } catch (err) {
      console.warn('[Payway QR] Error persisting sessions file:', err.message);
    }
  }

  function resolvePublicBaseUrl(req) {
    if (process.env.PUBLIC_BASE_URL) {
      return process.env.PUBLIC_BASE_URL.replace(/\/$/, '');
    }
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'gv-pay.iatomica.com').split(',')[0].trim();
    return `${proto}://${host}`;
  }

  function finalizeQrSessionBooking(session, payData, cfg) {
    const existingBookings = getBookings();
    const alreadyCreated = existingBookings.find(
      (b) =>
        b.paymentDetails?.operationId === session.operationId ||
        b.paymentDetails?.siteTransactionId === session.operationId ||
        (session.bookingId && b.id === session.bookingId)
    );
    if (alreadyCreated) {
      return alreadyCreated;
    }

    const bookingData = session.bookingData || {};
    const chargedAmount = Number(session.amount) || Number(bookingData.totalPriceUSD) || 0;
    const transactionId = String(payData?.id || session.operationId);
    const authorizationCode = String(
      payData?.status_details?.card_authorization_code ||
      payData?.status_details?.ticket ||
      transactionId
    );
    const ticketNumber = payData?.status_details?.ticket ? String(payData.status_details.ticket) : null;
    const cardBrand = payData?.card_brand || 'Payway QR';
    const installments = Math.max(1, Number(payData?.installments) || 1);
    const lastFour = payData?.last_four_digits || '';

    const ticketCode = generateUniqueBookingCode(getBookings());
    const bookingId = `b-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const createdAt = new Date().toLocaleString('es-AR', {
      dateStyle: 'short',
      timeStyle: 'medium'
    });

    const paymentDetails = {
      gateway: 'Payway',
      channel: 'QR',
      environment: cfg.environment,
      siteId: cfg.siteId || null,
      operationId: session.operationId,
      siteTransactionId: session.operationId,
      transactionId,
      authorizationCode,
      ticketNumber,
      paymentLink: session.paymentLink,
      amount: chargedAmount,
      currency: 'ARS',
      installments,
      cardBrand,
      lastFour,
      lastFourDigits: lastFour,
      status: 'APROBADO',
      timestamp: payData?.date || new Date().toISOString()
    };

    const notesParts = [
      `[Cobrado vía Payway QR (${cfg.environment})]: Op #${session.operationId} | Tx #${transactionId} | Auth: ${authorizationCode} (${cardBrand}${lastFour ? ` ****${lastFour}` : ''}). Cuotas: ${installments}. Emisor: ${session.emittedBy}. Pick-up: ${bookingData.pickupLocation || 'A confirmar'}`,
      bookingData.notes ? bookingData.notes : null
    ].filter(Boolean);

    const newBooking = {
      id: bookingId,
      code: ticketCode,
      excursionId: bookingData.excursionId,
      customerName: bookingData.customerName || 'Pasajero Web',
      customerEmail: bookingData.customerEmail || '',
      customerPhone: bookingData.customerPhone || '',
      excursionTitle: bookingData.excursionTitle || 'Excursión Grupo Visión',
      date: bookingData.date || new Date().toISOString().split('T')[0],
      guests: Number(bookingData.guests) || 1,
      totalPriceUSD: chargedAmount,
      pickupLocation: bookingData.pickupLocation || 'Oficina Central (San Martín 398)',
      status: 'CONFIRMADA',
      voucherStatus: 'ACTIVA',
      ticketType: 'Reserva',
      priority: session.isAdvisor ? 'ALTA' : 'NORMAL',
      shiftId: bookingData.shiftId,
      shiftTime: bookingData.shiftTime,
      shiftName: bookingData.shiftName,
      source: session.isAdvisor ? 'mostrador-san-martin-payway' : 'web',
      paymentMethod: `Payway QR (${installments === 1 ? '1 pago' : `${installments} cuotas`} - Auth: ${authorizationCode})`,
      paymentDetails,
      assignedGuide: session.isAdvisor ? 'Asignación Comercial Mostrador' : 'Asignación Automática',
      assignedVehicle: session.isAdvisor ? 'Minibus Habilitado' : 'Van Receptiva Grupo Visión',
      operatorNotes: notesParts.join(' | '),
      emittedBy: session.emittedBy,
      createdAt,
      paxBreakdown: bookingData.paxBreakdown || { adults: bookingData.guests || 1 },
      passengerList: bookingData.passengerList || [
        { name: bookingData.customerName || 'Titular', type: 'Adulto', dni: '' }
      ],
      comments: [
        {
          id: `cmt-${Date.now()}`,
          authorName: 'Pasarela Payway QR',
          authorEmail: 'pagos@grupovision.tur.ar',
          avatar: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=100&h=100&fit=crop',
          content: `Pago aprobado vía QR Payway (${cfg.environment}). Auth: ${authorizationCode} | ID Payway: ${transactionId} | Op: ${session.operationId} | Monto: $${chargedAmount.toLocaleString('es-AR')} ARS (${installments} ${installments === 1 ? 'pago' : 'cuotas'}).`,
          createdAt: 'Justo ahora'
        }
      ],
      attachments: []
    };

    const latestBookings = getBookings();
    saveBookings([newBooking, ...latestBookings]);

    const sessions = loadQrSessions();
    if (sessions[session.operationId]) {
      sessions[session.operationId] = {
        ...sessions[session.operationId],
        status: 'approved',
        bookingId: newBooking.id,
        bookingCode: newBooking.code,
        approvedAt: new Date().toISOString()
      };
      persistQrSessions(sessions);
    }

    console.log(`[Payway QR] Approved payment #${transactionId} (op=${session.operationId}) & booking ${ticketCode} for ${newBooking.customerName} ($${chargedAmount} ARS)`);

    sendOperationEmailsAsync(newBooking, (emailStatus) => {
      const currentList = getBookings();
      const bIdx = currentList.findIndex((b) => b.id === newBooking.id);
      if (bIdx >= 0) {
        currentList[bIdx] = { ...currentList[bIdx], emailNotifications: emailStatus };
        saveBookings(currentList);
      }
    });

    return newBooking;
  }

  // 1. GET Payway Public Config (never exposes privateKey)
  app.get('/api/payway/config', (req, res) => {
    const cfg = getPaywayConfig();
    res.json({
      configured: Boolean(cfg.publicKey && cfg.privateKey),
      qrEnabled: Boolean(cfg.publicKey && cfg.privateKey && cfg.siteId),
      hasPublicKey: Boolean(cfg.publicKey),
      hasPrivateKey: Boolean(cfg.privateKey),
      siteId: cfg.siteId || null,
      templateId: cfg.templateId,
      environment: cfg.environment,
      apiUrl: cfg.apiUrl,
      decidirJsUrl: cfg.decidirJsUrl
    });
  });

  // 2. GET Payway Health & Credential Verification (safe diagnostic, no secrets returned)
  app.get('/api/payway/health', async (req, res) => {
    const cfg = getPaywayConfig();
    if (!cfg.publicKey || !cfg.privateKey) {
      return res.status(503).json({
        ok: false,
        environment: cfg.environment,
        apiHost: cfg.apiHost,
        configured: false,
        hasPublicKey: Boolean(cfg.publicKey),
        hasPrivateKey: Boolean(cfg.privateKey),
        message: 'Faltan configurar PAYWAY_PUBLIC_KEY y/o PAYWAY_PRIVATE_KEY en las variables de entorno.'
      });
    }

    try {
      const checkRes = await httpsRequest({
        hostname: cfg.apiHost,
        port: 443,
        path: '/api/v2/payments?pageSize=1',
        method: 'GET',
        headers: {
          apikey: cfg.privateKey,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache'
        }
      });

      const privateKeyValid = checkRes.status >= 200 && checkRes.status < 300;
      res.status(privateKeyValid ? 200 : 502).json({
        ok: privateKeyValid,
        environment: cfg.environment,
        apiHost: cfg.apiHost,
        siteId: cfg.siteId || null,
        configured: true,
        privateKeyStatus: privateKeyValid ? 'valid' : `rejected (HTTP ${checkRes.status})`,
        gatewayResponse: privateKeyValid ? 'Authenticated' : (checkRes.data?.message || checkRes.raw?.slice(0, 120))
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        environment: cfg.environment,
        apiHost: cfg.apiHost,
        configured: true,
        error: err.message
      });
    }
  });

  // 3. GET Available Payment Methods
  app.get('/api/payway/payment-methods', async (req, res) => {
    try {
      const cfg = getPaywayConfig();
      const methods = await getPaymentMethods(cfg);
      res.json({ success: true, paymentMethods: methods });
    } catch {
      res.status(500).json({ error: 'Error al consultar medios de pago de Payway' });
    }
  });

  // 4. POST Tokenize Card
  app.post('/api/payway/tokenize', applyPayLimit, async (req, res) => {
    try {
      const cfg = getPaywayConfig();
      if (!cfg.publicKey) {
        return res.status(503).json({ error: 'Payway no está configurado en el servidor (falta PAYWAY_PUBLIC_KEY).' });
      }
      const cardDetails = req.body;
      if (!cardDetails || !cardDetails.cardNumber || !cardDetails.cardExpirationMonth) {
        return res.status(400).json({ error: 'Faltan datos de la tarjeta para tokenizar' });
      }
      const result = await tokenizeCard(cardDetails, cfg);
      if (result.success) {
        res.json(result);
      } else {
        res.status(result.status || 400).json(result);
      }
    } catch (err) {
      console.error('[Payway] Tokenize error:', err);
      res.status(500).json({ error: 'Error al tokenizar tarjeta en Payway' });
    }
  });

  // 5. POST Process Payment (Strict 2-Step Real Payway API v2 Charge -> Booking)
  app.post('/api/payway/process-payment', applyPayLimit, async (req, res) => {
    try {
      const cfg = getPaywayConfig();
      if (!cfg.publicKey || !cfg.privateKey) {
        return res.status(503).json({
          error: 'La pasarela de pagos Payway no está configurada en el servidor. Contactá a administración.'
        });
      }

      const {
        token,
        cardData,
        cardType = 'credit',
        bookingData,
        amount,
        installments = 1,
        emittedBy = 'Web (Turista)',
        siteTransactionId: clientSiteTxId
      } = req.body;

      if (!bookingData) {
        return res.status(400).json({ error: 'Faltan datos de la reserva' });
      }

      const isAdvisor = String(emittedBy).toLowerCase().includes('asesor');
      const rawAmount = amount ?? req.body.amountARS ?? bookingData.totalPriceUSD;
      const amountCheck = validateBookingAmount(bookingData, rawAmount, isAdvisor, getExcursions);
      if (!amountCheck.valid) {
        return res.status(400).json({ error: amountCheck.error });
      }
      const chargedAmount = amountCheck.verifiedAmount;

      // Idempotency guard: prevent duplicate charges/bookings for the same checkout attempt
      const siteTransactionId = (typeof clientSiteTxId === 'string' && clientSiteTxId.trim())
        ? clientSiteTxId.trim().slice(0, 40)
        : `GV-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const existingBookings = getBookings();
      const duplicate = existingBookings.find(
        (b) => b.paymentDetails?.siteTransactionId === siteTransactionId
      );
      if (duplicate) {
        return res.status(200).json({
          success: true,
          booking: duplicate,
          payment: duplicate.paymentDetails,
          idempotent: true
        });
      }

      // Server-side anti-overbooking check BEFORE touching the customer's card
      const capacityCheck = validateShiftCapacity(bookingData, existingBookings, getExcursions);
      if (!capacityCheck.available) {
        return res.status(409).json({
          success: false,
          error: capacityCheck.error
        });
      }

      let activeToken = token;
      let tokenBin = '';
      let lastFour = '';

      // STEP 1: Tokenize card with Payway Public Key
      if (!activeToken) {
        if (!cardData) {
          return res.status(400).json({ error: 'Faltan los datos de la tarjeta o el token de pago.' });
        }
        const tokenRes = await tokenizeCard(cardData, cfg);
        if (!tokenRes.success || !tokenRes.token?.id) {
          return res.status(tokenRes.status && tokenRes.status >= 400 ? tokenRes.status : 400).json({
            error: extractPaywayErrorMessage(tokenRes.error, tokenRes.status),
            details: tokenRes.error
          });
        }
        activeToken = tokenRes.token.id;
        tokenBin = tokenRes.token.bin || String(cardData.cardNumber || '').replace(/\D/g, '').slice(0, 6);
        lastFour = tokenRes.token.last_four_digits || String(cardData.cardNumber || '').replace(/\D/g, '').slice(-4);
      } else {
        tokenBin = String(req.body.bin || cardData?.cardNumber || '').replace(/\D/g, '').slice(0, 6);
        lastFour = String(req.body.lastFour || cardData?.cardNumber || '').replace(/\D/g, '').slice(-4);
      }

      const method = resolvePaymentMethod(tokenBin, cardType, cfg.environment);
      const candidateMethodIds = Array.isArray(method.ids) && method.ids.length > 0 ? method.ids : [method.id];
      const effectiveInstallments = String(cardType).toLowerCase() === 'debit'
        ? 1
        : Math.max(1, Number(installments) || 1);

      // Payway API v2 expects integer amount in cents (e.g. 15000 ARS -> 1500000)
      const amountInCents = Math.round(chargedAmount * 100);
      const safeUserId = String(bookingData.customerEmail || bookingData.customerName || 'guest')
        .replace(/[^a-zA-Z0-9_@.-]/g, '')
        .slice(0, 40) || 'guest';

      // STEP 2: Execute REAL charge against Payway API v2 using Private Key.
      // Only if Payway returns HTTP 400 validation_error on payment_method_id (before touching the card),
      // safely retry with the next candidate Prisma/Decidir payment_method_id.
      let paymentRes = null;
      let payData = null;
      let usedMethodId = candidateMethodIds[0];

      for (let attemptIdx = 0; attemptIdx < candidateMethodIds.length; attemptIdx++) {
        usedMethodId = candidateMethodIds[attemptIdx];
        let attemptToken = activeToken;

        if (attemptIdx > 0 && cardData) {
          const reToken = await tokenizeCard(cardData, cfg);
          if (reToken.success && reToken.token?.id) {
            attemptToken = reToken.token.id;
          }
        }

        const paymentPayload = {
          site_transaction_id: attemptIdx === 0 ? siteTransactionId : `${siteTransactionId.slice(0, 36)}-${attemptIdx}`,
          token: attemptToken,
          user_id: safeUserId,
          payment_method_id: usedMethodId,
          bin: tokenBin,
          amount: amountInCents,
          currency: 'ARS',
          installments: effectiveInstallments,
          description: String(bookingData.excursionTitle || 'Excursion Grupo Vision').slice(0, 60),
          payment_type: 'single',
          sub_payments: [],
          fraud_detection: {
            send_to_cs: String(process.env.PAYWAY_SEND_TO_CS || 'false').toLowerCase() === 'true'
          }
        };

        paymentRes = await executePayment(paymentPayload, cfg);
        payData = paymentRes.data;

        if (isInvalidPaymentMethodIdError(paymentRes.status, payData) && attemptIdx < candidateMethodIds.length - 1) {
          console.warn(`[Payway] payment_method_id=${usedMethodId} rejected (400 invalid_param) for brand=${method.brand} env=${cfg.environment}; retrying next candidate...`);
          continue;
        }
        break;
      }

      // Strict approval check: NEVER issue a voucher unless Payway returns HTTP 201 + status === 'approved' + id
      const isStrictlyApproved =
        paymentRes.status === 201 &&
        payData &&
        String(payData.status).toLowerCase() === 'approved' &&
        Boolean(payData.id);

      if (!isStrictlyApproved) {
        const errMsg = extractPaywayErrorMessage(payData, paymentRes.status);
        console.warn(`[Payway] Payment NOT approved (HTTP ${paymentRes.status}, method=${usedMethodId}, brand=${method.brand}, status=${payData?.status}): ${errMsg}`);
        return res.status(paymentRes.status === 401 ? 502 : 402).json({
          success: false,
          error: errMsg,
          paywayStatus: payData?.status || 'error',
          details: payData?.status_details || payData || null
        });
      }

      // STEP 3: Build canonical Booking record ONLY with verified Payway transaction identifiers
      const transactionId = String(payData.id);
      const authorizationCode = String(
        payData.status_details?.card_authorization_code ||
        payData.status_details?.ticket ||
        transactionId
      );
      const ticketNumber = payData.status_details?.ticket ? String(payData.status_details.ticket) : null;
      const cardBrand = payData.card_brand || method.brand;

      const ticketCode = generateUniqueBookingCode(getBookings());
      const bookingId = `b-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
      const createdAt = new Date().toLocaleString('es-AR', {
        dateStyle: 'short',
        timeStyle: 'medium'
      });

      const paymentDetails = {
        gateway: 'Payway',
        environment: cfg.environment,
        siteId: cfg.siteId || null,
        templateId: cfg.templateId,
        siteTransactionId,
        transactionId,
        authorizationCode,
        ticketNumber,
        amount: chargedAmount,
        currency: 'ARS',
        installments: effectiveInstallments,
        cardBrand,
        cardType: String(cardType).toLowerCase() === 'debit' ? 'DEBIT' : 'CREDIT',
        lastFour,
        lastFourDigits: lastFour,
        status: 'APROBADO',
        timestamp: payData.date || new Date().toISOString()
      };

      const notesParts = [
        `[Cobrado vía Payway (${cfg.environment})]: Transacción #${transactionId} | Auth: ${authorizationCode} (${cardBrand} terminada en ${lastFour || '****'}). Cuotas: ${effectiveInstallments}. Emisor: ${emittedBy}. Pick-up: ${bookingData.pickupLocation || 'A confirmar'}`,
        bookingData.notes ? bookingData.notes : null
      ].filter(Boolean);

      const newBooking = {
        id: bookingId,
        code: ticketCode,
        excursionId: bookingData.excursionId,
        customerName: bookingData.customerName || 'Pasajero Web',
        customerEmail: bookingData.customerEmail || '',
        customerPhone: bookingData.customerPhone || '',
        excursionTitle: bookingData.excursionTitle || 'Excursión Grupo Visión',
        date: bookingData.date || new Date().toISOString().split('T')[0],
        guests: Number(bookingData.guests) || 1,
        totalPriceUSD: chargedAmount,
        pickupLocation: bookingData.pickupLocation || 'Oficina Central (San Martín 398)',
        status: 'CONFIRMADA',
        voucherStatus: 'ACTIVA',
        ticketType: 'Reserva',
        priority: isAdvisor ? 'ALTA' : 'NORMAL',
        shiftId: bookingData.shiftId,
        shiftTime: bookingData.shiftTime,
        shiftName: bookingData.shiftName,
        source: isAdvisor ? 'mostrador-san-martin-payway' : 'web',
        paymentMethod: `Payway Online (${effectiveInstallments === 1 ? '1 pago' : `${effectiveInstallments} cuotas`} - Auth: ${authorizationCode})`,
        paymentDetails,
        assignedGuide: isAdvisor ? 'Asignación Comercial Mostrador' : 'Asignación Automática',
        assignedVehicle: isAdvisor ? 'Minibus Habilitado' : 'Van Receptiva Grupo Visión',
        operatorNotes: notesParts.join(' | '),
        emittedBy,
        createdAt,
        paxBreakdown: bookingData.paxBreakdown || { adults: bookingData.guests || 1 },
        passengerList: bookingData.passengerList || [
          { name: bookingData.customerName || 'Titular', type: 'Adulto', dni: cardData?.docNumber || '' }
        ],
        comments: [
          {
            id: `cmt-${Date.now()}`,
            authorName: 'Pasarela Payway',
            authorEmail: 'pagos@grupovision.tur.ar',
            avatar: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=100&h=100&fit=crop',
            content: `Pago aprobado por Payway (${cfg.environment}). Auth: ${authorizationCode} | ID Payway: ${transactionId} | Op: ${siteTransactionId} | Monto: $${chargedAmount.toLocaleString('es-AR')} ARS (${effectiveInstallments} ${effectiveInstallments === 1 ? 'pago' : 'cuotas'}).`,
            createdAt: 'Justo ahora'
          }
        ],
        attachments: []
      };

      // Atomically persist booking in data/bookings.json
      const latestBookings = getBookings();
      saveBookings([newBooking, ...latestBookings]);

      console.log(`[Payway] Approved payment #${transactionId} & booking created: Ticket ${ticketCode} for ${newBooking.customerName} ($${chargedAmount} ARS via Payway ${cfg.environment})`);

      // Fire-and-forget email notifications (Customer Voucher + Admin Alert)
      sendOperationEmailsAsync(newBooking, (emailStatus) => {
        const currentList = getBookings();
        const bIdx = currentList.findIndex((b) => b.id === newBooking.id);
        if (bIdx >= 0) {
          currentList[bIdx] = { ...currentList[bIdx], emailNotifications: emailStatus };
          saveBookings(currentList);
        }
      });

      res.status(201).json({
        success: true,
        booking: newBooking,
        payment: paymentDetails
      });
    } catch (err) {
      console.error('[Payway] Process payment error:', err);
      res.status(500).json({ error: err.message || 'Error al procesar el pago con Payway' });
    }
  });

  // 6. POST Create Payway QR Checkout Session (generates official Payway checkout link + local QR)
  app.post('/api/payway/create-qr-checkout', applyPayLimit, async (req, res) => {
    try {
      const cfg = getPaywayConfig();
      if (!cfg.publicKey || !cfg.privateKey || !cfg.siteId) {
        return res.status(503).json({
          success: false,
          error: 'Payway QR no está configurado en el servidor (faltan credenciales o PAYWAY_SITE_ID).'
        });
      }

      const {
        bookingData,
        amount,
        installmentsOptions = [1, 3, 6],
        emittedBy = 'Web (Turista)'
      } = req.body || {};

      if (!bookingData) {
        return res.status(400).json({ success: false, error: 'Faltan datos de la reserva.' });
      }

      const isAdvisor = String(emittedBy).toLowerCase().includes('asesor') || String(emittedBy).toLowerCase().includes('kiosco');
      const rawAmount = amount ?? req.body.amountARS ?? bookingData.totalPriceUSD;
      const amountCheck = validateBookingAmount(bookingData, rawAmount, isAdvisor, getExcursions);
      if (!amountCheck.valid) {
        return res.status(400).json({ success: false, error: amountCheck.error });
      }
      const chargedAmount = amountCheck.verifiedAmount;

      const existingBookings = getBookings();
      const capacityCheck = validateShiftCapacity(bookingData, existingBookings, getExcursions);
      if (!capacityCheck.available) {
        return res.status(409).json({ success: false, error: capacityCheck.error });
      }

      const publicBaseUrl = resolvePublicBaseUrl(req);
      const safeTitle = String(bookingData.excursionTitle || 'Excursion Grupo Vision')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9 -]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 30) || 'Excursion Grupo Vision';
      const productDesc = `${safeTitle} - ${bookingData.guests || 1} pax`.slice(0, 45);

      const envInstallments = process.env.PAYWAY_CHECKOUT_INSTALLMENTS
        ? process.env.PAYWAY_CHECKOUT_INSTALLMENTS.split(',').map(n => Number(n.trim())).filter(n => Number.isInteger(n) && n >= 1 && n <= 12)
        : null;
      const safeInstallments = (envInstallments && envInstallments.length > 0) ? envInstallments : [1];

      const checkoutPayload = {
        origin_platform: 'SDK-Node',
        products: [
          {
            id: 1,
            value: chargedAmount,
            description: productDesc,
            quantity: 1
          }
        ],
        total_price: chargedAmount,
        site: cfg.siteId,
        public_apikey: cfg.publicKey,
        success_url: `${publicBaseUrl}/?payway_qr=success`,
        cancel_url: `${publicBaseUrl}/?payway_qr=cancel`,
        notifications_url: `${publicBaseUrl}/api/payway/webhook`,
        template_id: Number(process.env.PAYWAY_CHECKOUT_TEMPLATE_ID || 1),
        installments: safeInstallments,
        plan_gobierno: false,
        currency: 'ARS',
        life_time: '00:30'
      };

      const linkRes = await createCheckoutLink(checkoutPayload, cfg);
      const linkData = linkRes.data;

      if (linkRes.status < 200 || linkRes.status >= 300 || !linkData?.payment_link || !linkData?.operation_id) {
        const errMsg = extractPaywayErrorMessage(linkData, linkRes.status);
        console.warn(`[Payway QR] Failed to create checkout link (HTTP ${linkRes.status}):`, linkData || linkRes.raw);
        return res.status(linkRes.status >= 400 ? linkRes.status : 502).json({
          success: false,
          error: errMsg,
          details: linkData || null
        });
      }

      const operationId = String(linkData.operation_id);
      const paymentLink = String(linkData.payment_link);
      const qrDataUrl = await QRCode.toDataURL(paymentLink, {
        width: 320,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: { dark: '#0F172A', light: '#FFFFFF' }
      });

      const createdAtMs = Date.now();
      const expiresAtMs = createdAtMs + 30 * 60 * 1000;

      const sessions = loadQrSessions();
      sessions[operationId] = {
        operationId,
        paymentLink,
        bookingData,
        amount: chargedAmount,
        emittedBy,
        isAdvisor,
        environment: cfg.environment,
        status: 'pending',
        createdAtMs,
        expiresAtMs,
        createdAt: new Date(createdAtMs).toISOString(),
        expiresAt: new Date(expiresAtMs).toISOString()
      };
      persistQrSessions(sessions);

      console.log(`[Payway QR] Created QR checkout op=${operationId} ($${chargedAmount} ARS, env=${cfg.environment})`);

      res.status(201).json({
        success: true,
        operationId,
        paymentLink,
        qrDataUrl,
        amount: chargedAmount,
        environment: cfg.environment,
        expiresAt: new Date(expiresAtMs).toISOString(),
        expiresInSeconds: 1800
      });
    } catch (err) {
      console.error('[Payway QR] Error creating QR checkout:', err);
      res.status(500).json({ success: false, error: err.message || 'Error al generar el código QR de Payway.' });
    }
  });

  // 7. GET Poll Payway QR Payment Status (auto-confirms booking & triggers emails when approved)
  app.get('/api/payway/qr-status/:operationId', async (req, res) => {
    try {
      const cfg = getPaywayConfig();
      const operationId = String(req.params.operationId || '').trim();
      if (!operationId) {
        return res.status(400).json({ status: 'error', error: 'operationId requerido' });
      }

      const sessions = loadQrSessions();
      const session = sessions[operationId];
      if (!session) {
        return res.status(404).json({ status: 'not_found', error: 'Sesión de pago QR no encontrada.' });
      }

      if (session.status === 'approved') {
        const existing = getBookings().find(
          (b) => b.id === session.bookingId || b.paymentDetails?.operationId === operationId
        );
        return res.json({ status: 'approved', operationId, booking: existing || null });
      }

      if (session.expiresAtMs && Date.now() > session.expiresAtMs) {
        sessions[operationId] = { ...session, status: 'expired' };
        persistQrSessions(sessions);
        return res.json({ status: 'expired', operationId });
      }

      // Query Payway API v2 for real payment confirmation
      if (cfg.privateKey) {
        const queryRes = await fetchPaymentsByOperationId(operationId, cfg);
        const results = Array.isArray(queryRes.data?.results) ? queryRes.data.results : [];

        if (results.length > 0) {
          const approvedPayment = results.find(p => String(p.status || '').toLowerCase() === 'approved');
          if (approvedPayment) {
            const booking = finalizeQrSessionBooking(session, approvedPayment, cfg);
            return res.json({ status: 'approved', operationId, booking, payment: booking.paymentDetails });
          }

          const latest = results[0];
          const latestStatus = String(latest.status || '').toLowerCase();
          if (latestStatus === 'rejected' || latestStatus === 'annulled' || latestStatus === 'cancelled') {
            return res.json({
              status: 'rejected',
              operationId,
              error: extractPaywayErrorMessage(latest, 402)
            });
          }
        }
      }

      return res.json({
        status: 'pending',
        operationId,
        expiresAt: session.expiresAt
      });
    } catch (err) {
      console.error('[Payway QR] Status polling error:', err);
      res.status(500).json({ status: 'error', error: 'Error consultando estado del pago QR.' });
    }
  });

  // 8. POST Payway Checkout Webhook (verifies status against Payway API before finalizing)
  app.post('/api/payway/webhook', async (req, res) => {
    try {
      const cfg = getPaywayConfig();
      const body = req.body || {};
      const operationId = String(
        body.operation_id ||
        body.site_transaction_id ||
        body.siteOperationId ||
        ''
      ).trim();

      console.log(`[Payway QR Webhook] Received notification for op=${operationId || 'unknown'}`);

      if (operationId && cfg.privateKey) {
        const sessions = loadQrSessions();
        const session = sessions[operationId];
        if (session && session.status !== 'approved') {
          const queryRes = await fetchPaymentsByOperationId(operationId, cfg);
          const results = Array.isArray(queryRes.data?.results) ? queryRes.data.results : [];
          const approvedPayment = results.find(p => String(p.status || '').toLowerCase() === 'approved');
          if (approvedPayment) {
            finalizeQrSessionBooking(session, approvedPayment, cfg);
          }
        }
      }

      res.status(200).json({ ok: true });
    } catch (err) {
      console.error('[Payway QR Webhook] Error:', err);
      res.status(200).json({ ok: true });
    }
  });
}
