import https from 'https';

// Dynamic Resend mail configuration from environment variables (never hardcoded)
function getMailerConfig() {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const enabledFlag = String(process.env.MAIL_ENABLED ?? 'true').toLowerCase();
  const enabled = enabledFlag !== 'false' && enabledFlag !== '0' && Boolean(apiKey);

  const from = (process.env.MAIL_FROM || 'Grupo Visión Bariloche <onboarding@resend.dev>').trim();
  const adminTo = (process.env.MAIL_ADMIN_TO || '')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);
  const replyTo = (process.env.MAIL_REPLY_TO || '').trim();
  const appUrl = (process.env.PUBLIC_APP_URL || 'https://gv-pay.iatomica.com').replace(/\/$/, '');

  return {
    apiKey,
    enabled,
    from,
    adminTo,
    replyTo,
    appUrl
  };
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (!trimmed || trimmed.endsWith('@mostrador.com')) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

// Low-level Resend REST API call (zero external npm dependencies)
function sendViaResend({ to, subject, html, text, headers }, cfg) {
  return new Promise((resolve) => {
    const recipients = Array.isArray(to) ? to : [to];
    const payload = {
      from: cfg.from,
      to: recipients,
      subject,
      html,
      text,
      ...(cfg.replyTo ? { reply_to: cfg.replyTo } : {}),
      ...(headers && typeof headers === 'object' ? { headers } : {})
    };

    const bodyStr = JSON.stringify(payload);
    const req = https.request(
      {
        hostname: 'api.resend.com',
        port: 443,
        path: '/emails',
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.apiKey}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(bodyStr)
        }
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => { raw += chunk; });
        res.on('end', () => {
          let parsed = null;
          try { parsed = JSON.parse(raw); } catch {}
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve({ ok: true, id: parsed?.id || null, status: res.statusCode });
          } else {
            resolve({
              ok: false,
              status: res.statusCode,
              error: parsed?.message || parsed?.name || raw || `HTTP ${res.statusCode}`
            });
          }
        });
      }
    );

    req.on('error', (err) => resolve({ ok: false, error: err.message }));
    req.setTimeout(12000, () => {
      req.destroy();
      resolve({ ok: false, error: 'Resend API timeout' });
    });

    req.write(bodyStr);
    req.end();
  });
}

// =========================================================================
// HTML TEMPLATE 1: VOUCHER OFICIAL PARA EL PASAJERO / COMPRADOR
// =========================================================================
function buildCustomerVoucherHtml(booking, appUrl = 'https://gv-pay.iatomica.com') {
  const amountARS = Number(booking.totalPriceUSD || booking.paymentDetails?.amount || 0);
  const formattedAmount = `$${amountARS.toLocaleString('es-AR')} ARS`;
  const pd = booking.paymentDetails || {};
  const lastFour = pd.lastFourDigits || pd.lastFour || '';
  const isPayway = pd.gateway === 'Payway' || String(booking.paymentMethod || '').toLowerCase().includes('payway');

  const passengerRows = Array.isArray(booking.passengerList) && booking.passengerList.length > 0
    ? booking.passengerList
        .map(
          (p, i) =>
            `<tr>
              <td style="padding:6px 10px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#0f172a;">${i + 1}. ${escapeHtml(p.name)}</td>
              <td style="padding:6px 10px;border-bottom:1px solid #e2e8f0;font-size:12px;color:#475569;text-align:right;">${escapeHtml(p.type || 'Adulto')}${p.dni ? ` · DNI ${escapeHtml(p.dni)}` : ''}</td>
            </tr>`
        )
        .join('')
    : '';

  const waText = encodeURIComponent(
    `¡Hola Grupo Visión! Tengo mi reserva confirmada ${booking.code} para "${booking.excursionTitle}" el ${booking.date}.`
  );

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><title>Voucher Oficial ${escapeHtml(booking.code)} - Grupo Visión</title></head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 10px 25px rgba(15,23,42,0.08);">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0f172a 0%,#028090 100%);padding:28px 32px;color:#ffffff;">
              <table width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#5eead4;font-weight:700;">VOUCHER DIGITAL OFICIAL</div>
                    <div style="font-size:22px;font-weight:900;margin-top:4px;letter-spacing:-0.3px;">GRUPO VISIÓN BARILOCHE</div>
                    <div style="font-size:12px;color:#cbd5e1;margin-top:2px;">EVT · Legajo 12044 · San Martín 398, Bariloche</div>
                  </td>
                  <td align="right" valign="middle">
                    <div style="display:inline-block;background:rgba(255,255,255,0.14);border:1px solid rgba(94,234,212,0.45);border-radius:12px;padding:8px 14px;text-align:center;">
                      <div style="font-size:10px;color:#cbd5e1;letter-spacing:1px;">TICKET</div>
                      <div style="font-size:16px;font-weight:900;color:#5eead4;font-family:monospace;">${escapeHtml(booking.code)}</div>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Confirmation Banner -->
          <tr>
            <td style="padding:24px 32px 12px 32px;">
              <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;padding:14px 18px;color:#065f46;font-size:14px;">
                <strong>¡Hola ${escapeHtml(booking.customerName)}!</strong> Tu reserva y pago han sido <strong>confirmados</strong>. Presentá este voucher digital desde tu celular al momento del embarque.
              </div>
            </td>
          </tr>

          <!-- Excursion Card -->
          <tr>
            <td style="padding:12px 32px;">
              <div style="background:#0f172a;border-radius:16px;padding:22px;color:#ffffff;">
                <div style="font-size:11px;color:#5eead4;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Excursión Contratada</div>
                <div style="font-size:20px;font-weight:900;margin-top:4px;line-height:1.3;">${escapeHtml(booking.excursionTitle)}</div>

                <table width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;border-top:1px solid rgba(255,255,255,0.12);padding-top:14px;">
                  <tr>
                    <td width="50%" style="padding:6px 4px;">
                      <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;">Fecha de Salida</div>
                      <div style="font-size:14px;font-weight:700;color:#ffffff;margin-top:2px;">${escapeHtml(booking.date)}</div>
                    </td>
                    <td width="50%" style="padding:6px 4px;">
                      <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;">Turno / Horario</div>
                      <div style="font-size:14px;font-weight:700;color:#ffffff;margin-top:2px;">${escapeHtml(booking.shiftTime || 'Salida programada')}</div>
                    </td>
                  </tr>
                  <tr>
                    <td width="50%" style="padding:6px 4px;">
                      <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;">Pasajeros</div>
                      <div style="font-size:14px;font-weight:700;color:#ffffff;margin-top:2px;">${escapeHtml(booking.guests)} pax</div>
                    </td>
                    <td width="50%" style="padding:6px 4px;">
                      <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;">Total Abonado</div>
                      <div style="font-size:15px;font-weight:900;color:#34d399;margin-top:2px;">${escapeHtml(formattedAmount)}</div>
                    </td>
                  </tr>
                </table>

                <div style="margin-top:14px;padding:12px 14px;background:rgba(255,255,255,0.07);border-radius:10px;font-size:12px;">
                  <span style="color:#94a3b8;">Punto de Pick-up / Encuentro:</span><br />
                  <strong style="color:#5eead4;font-size:13px;">${escapeHtml(booking.pickupLocation || 'Oficina Central — San Martín 398, Bariloche')}</strong>
                </div>
              </div>
            </td>
          </tr>

          ${passengerRows ? `
          <!-- Passenger List -->
          <tr>
            <td style="padding:8px 32px;">
              <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px;">Nómina de Pasajeros</div>
              <table width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
                ${passengerRows}
              </table>
            </td>
          </tr>` : ''}

          ${isPayway ? `
          <!-- Payway Receipt -->
          <tr>
            <td style="padding:12px 32px;">
              <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;font-size:12px;color:#334155;">
                <div style="font-weight:800;color:#0f172a;margin-bottom:6px;">Comprobante de Pago Electrónico (Payway)</div>
                <div>Medio: <strong>${escapeHtml(pd.cardBrand || 'Tarjeta')}${lastFour ? ` •••• ${escapeHtml(lastFour)}` : ''}</strong> (${escapeHtml(pd.installments || 1)} ${Number(pd.installments) === 1 ? 'pago' : 'cuotas'})</div>
                ${pd.transactionId ? `<div>ID Transacción Payway: <strong style="font-family:monospace;">${escapeHtml(pd.transactionId)}</strong></div>` : ''}
                ${pd.authorizationCode ? `<div>Código de Autorización: <strong style="font-family:monospace;">${escapeHtml(pd.authorizationCode)}</strong></div>` : ''}
              </div>
            </td>
          </tr>` : ''}

          <!-- Self-service & WhatsApp CTAs -->
          <tr>
            <td align="center" style="padding:16px 32px 24px 32px;">
              <a href="${escapeHtml(appUrl)}/?voucher=${encodeURIComponent(booking.code || '')}" style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;font-weight:800;font-size:13px;padding:12px 24px;border-radius:12px;margin:0 6px 10px 6px;">
                Gestionar / Reprogramar mi Reserva
              </a>
              <a href="https://wa.me/5492944712818?text=${waText}" style="display:inline-block;background:#00A896;color:#ffffff;text-decoration:none;font-weight:800;font-size:13px;padding:12px 24px;border-radius:12px;margin:0 6px 10px 6px;">
                Coordinar Pick-up por WhatsApp
              </a>
              <p style="font-size:12px;color:#64748b;margin:10px 0 0 0;line-height:1.5;">
                Para autogestionar tu reserva ingresá tu código <strong style="font-family:monospace;">${escapeHtml(booking.code)}</strong> y tu apellido en nuestra web.<br />
                Nuestro equipo receptivo te confirmará el horario exacto de búsqueda por tu alojamiento.<br />
                Oficina Central: Av. San Martín 398, San Carlos de Bariloche · Tel: +54 9 2944 71-2818
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:14px 32px;text-align:center;font-size:11px;color:#94a3b8;">
              Grupo Visión EVT · Legajo 12044 · Patagonia Argentina
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// =========================================================================
// HTML TEMPLATE 2: ALERTA OPERATIVA PARA ADMIN / RECEPCIÓN
// =========================================================================
function buildAdminAlertHtml(booking, appUrl) {
  const amountARS = Number(booking.totalPriceUSD || booking.paymentDetails?.amount || 0);
  const formattedAmount = `$${amountARS.toLocaleString('es-AR')} ARS`;
  const pd = booking.paymentDetails || {};
  const lastFour = pd.lastFourDigits || pd.lastFour || '';
  const isPayway = pd.gateway === 'Payway' || String(booking.paymentMethod || '').toLowerCase().includes('payway');
  const cleanPhone = String(booking.customerPhone || '').replace(/\D/g, '');

  const channelLabel = booking.source === 'mostrador-san-martin-payway'
    ? 'Mostrador Payway'
    : booking.source === 'mostrador-san-martin'
      ? 'Mostrador Caja'
      : isPayway
        ? 'Web Payway Online'
        : 'Web';

  const passengersHtml = Array.isArray(booking.passengerList) && booking.passengerList.length > 0
    ? booking.passengerList
        .map((p, idx) => `<li>${idx + 1}. <strong>${escapeHtml(p.name)}</strong> (${escapeHtml(p.type || 'Adulto')}${p.dni ? ` · DNI ${escapeHtml(p.dni)}` : ''})</li>`)
        .join('')
    : `<li>1. ${escapeHtml(booking.customerName)}</li>`;

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><title>Nueva Operación ${escapeHtml(booking.code)}</title></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:20px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #cbd5e1;">
          <tr>
            <td style="background:#0f172a;padding:20px 26px;color:#ffffff;">
              <div style="font-size:11px;color:#34d399;font-weight:800;text-transform:uppercase;letter-spacing:1px;">
                ${isPayway ? '💳 NUEVO PAGO APROBADO VÍA PAYWAY' : '📋 NUEVA RESERVA CONFIRMADA'} · ${escapeHtml(channelLabel)}
              </div>
              <div style="font-size:20px;font-weight:900;margin-top:4px;">
                Ticket ${escapeHtml(booking.code)} — ${escapeHtml(formattedAmount)}
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding:22px 26px;">
              <table width="100%" cellspacing="0" cellpadding="6" style="font-size:13px;border-collapse:collapse;">
                <tr>
                  <td style="color:#64748b;width:36%;border-bottom:1px solid #f1f5f9;">Excursión</td>
                  <td style="font-weight:800;color:#0f172a;border-bottom:1px solid #f1f5f9;">${escapeHtml(booking.excursionTitle)}</td>
                </tr>
                <tr>
                  <td style="color:#64748b;border-bottom:1px solid #f1f5f9;">Fecha y Turno</td>
                  <td style="font-weight:700;border-bottom:1px solid #f1f5f9;">${escapeHtml(booking.date)} · ${escapeHtml(booking.shiftTime || 'Salida fija')} (${escapeHtml(booking.guests)} pax)</td>
                </tr>
                <tr>
                  <td style="color:#64748b;border-bottom:1px solid #f1f5f9;">Titular</td>
                  <td style="font-weight:700;border-bottom:1px solid #f1f5f9;">${escapeHtml(booking.customerName)}</td>
                </tr>
                <tr>
                  <td style="color:#64748b;border-bottom:1px solid #f1f5f9;">Email</td>
                  <td style="border-bottom:1px solid #f1f5f9;"><a href="mailto:${escapeHtml(booking.customerEmail)}" style="color:#028090;">${escapeHtml(booking.customerEmail || '-')}</a></td>
                </tr>
                <tr>
                  <td style="color:#64748b;border-bottom:1px solid #f1f5f9;">Teléfono / WhatsApp</td>
                  <td style="border-bottom:1px solid #f1f5f9;">
                    ${escapeHtml(booking.customerPhone || '-')}
                    ${cleanPhone ? ` · <a href="https://wa.me/${cleanPhone}" style="color:#16a34a;font-weight:700;">Abrir WhatsApp</a>` : ''}
                  </td>
                </tr>
                <tr>
                  <td style="color:#64748b;border-bottom:1px solid #f1f5f9;">Pick-up / Hotel</td>
                  <td style="font-weight:700;color:#0f766e;border-bottom:1px solid #f1f5f9;">${escapeHtml(booking.pickupLocation || 'A confirmar')}</td>
                </tr>
                <tr>
                  <td style="color:#64748b;border-bottom:1px solid #f1f5f9;">Emisor / Canal</td>
                  <td style="border-bottom:1px solid #f1f5f9;">${escapeHtml(booking.emittedBy || 'Web')} (${escapeHtml(channelLabel)})</td>
                </tr>
                <tr>
                  <td style="color:#64748b;border-bottom:1px solid #f1f5f9;">Pago</td>
                  <td style="font-weight:700;border-bottom:1px solid #f1f5f9;">
                    ${escapeHtml(formattedAmount)} · ${escapeHtml(booking.paymentMethod || 'Confirmado')}
                    ${isPayway ? `<br /><span style="font-family:monospace;font-size:11px;color:#475569;">Payway ID: ${escapeHtml(pd.transactionId || '-')} | Auth: ${escapeHtml(pd.authorizationCode || '-')} | ${escapeHtml(pd.cardBrand || 'Tarjeta')} ${lastFour ? `•••• ${escapeHtml(lastFour)}` : ''} (${escapeHtml(pd.environment || 'sandbox')})</span>` : ''}
                  </td>
                </tr>
              </table>

              <div style="margin-top:16px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:12px;">
                <strong style="color:#475569;">Nómina de Pasajeros:</strong>
                <ul style="margin:6px 0 0 18px;padding:0;line-height:1.6;">${passengersHtml}</ul>
              </div>

              ${booking.operatorNotes ? `
              <div style="margin-top:12px;padding:10px 14px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;font-size:12px;color:#78350f;">
                <strong>Notas Operativas:</strong> ${escapeHtml(booking.operatorNotes)}
              </div>` : ''}

              <div style="margin-top:20px;text-align:center;">
                <a href="${escapeHtml(appUrl)}" style="display:inline-block;background:#00A896;color:#ffffff;text-decoration:none;font-weight:800;font-size:13px;padding:11px 22px;border-radius:10px;">
                  Ver Reserva en Panel de Operaciones
                </a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function getMailerStatus() {
  const cfg = getMailerConfig();
  return {
    enabled: cfg.enabled,
    configured: Boolean(cfg.apiKey),
    from: cfg.from,
    adminRecipientsCount: cfg.adminTo.length,
    hasReplyTo: Boolean(cfg.replyTo)
  };
}

export const RESEND_COOLDOWN_MS = 60 * 1000; // 1 minute between resends
export const RESEND_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours sliding window
export const RESEND_MAX_PER_24H = 3; // Maximum 3 resends per 24 hours per booking

export function evaluateVoucherResendQuota(booking, now = Date.now()) {
  const rawHistory = Array.isArray(booking?.voucherResendHistory)
    ? booking.voucherResendHistory
    : [];
  const validMs = rawHistory
    .map((ts) => new Date(ts).getTime())
    .filter((ms) => Number.isFinite(ms) && now - ms >= 0 && now - ms < RESEND_WINDOW_MS)
    .sort((a, b) => a - b);

  const sentLast24h = validMs.length;
  const remainingIn24h = Math.max(0, RESEND_MAX_PER_24H - sentLast24h);
  const lastSentMs = validMs.length > 0 ? validMs[validMs.length - 1] : null;
  const cooldownMsRemaining = lastSentMs ? Math.max(0, RESEND_COOLDOWN_MS - (now - lastSentMs)) : 0;
  const cooldownSecondsRemaining = Math.ceil(cooldownMsRemaining / 1000);
  const nextAllowedAt =
    cooldownMsRemaining > 0
      ? new Date(lastSentMs + RESEND_COOLDOWN_MS).toISOString()
      : remainingIn24h === 0 && validMs.length > 0
        ? new Date(validMs[0] + RESEND_WINDOW_MS).toISOString()
        : null;

  let blockedReason = null;
  if (remainingIn24h <= 0) {
    blockedReason = `Alcanzaste el límite máximo de ${RESEND_MAX_PER_24H} reenvíos en 24 horas para este voucher.`;
  } else if (cooldownSecondsRemaining > 0) {
    blockedReason = `Esperá ${cooldownSecondsRemaining}s antes de volver a reenviar el voucher.`;
  }

  return {
    allowed: !blockedReason,
    blockedReason,
    cooldownSecondsRemaining,
    nextAllowedAt,
    sentLast24h,
    maxPer24h: RESEND_MAX_PER_24H,
    remainingIn24h,
    lastResentAt: lastSentMs ? new Date(lastSentMs).toISOString() : null
  };
}

export function appendVoucherResendTimestamp(booking, now = Date.now()) {
  const rawHistory = Array.isArray(booking?.voucherResendHistory)
    ? booking.voucherResendHistory
    : [];
  const kept = rawHistory.filter((ts) => {
    const ms = new Date(ts).getTime();
    return Number.isFinite(ms) && now - ms < RESEND_WINDOW_MS;
  });
  return [...kept, new Date(now).toISOString()];
}

export async function sendCustomerVoucherEmail(booking, overrideEmail = null, options = {}) {
  const cfg = getMailerConfig();
  if (!cfg.enabled) {
    return { ok: false, skipped: true, reason: 'Mailer disabled or RESEND_API_KEY not set' };
  }

  const recipient = (overrideEmail || booking.customerEmail || '').trim();
  if (!isValidEmail(recipient)) {
    return { ok: false, skipped: true, reason: 'Email de pasajero inválido o no provisto' };
  }

  const isResend = Boolean(options?.isResend);
  const subjectPrefix = isResend ? '[Reenvío] ' : '';
  const subject = `${subjectPrefix}Voucher Confirmado ${booking.code} — ${booking.excursionTitle} (${booking.date}) | Grupo Visión`;
  const html = buildCustomerVoucherHtml(booking, cfg.appUrl);
  const text = `¡Hola ${booking.customerName}! Tu reserva ${booking.code} para "${booking.excursionTitle}" el ${booking.date} (${booking.shiftTime || 'Salida programada'}, ${booking.guests} pax) está CONFIRMADA. Pick-up: ${booking.pickupLocation}. Total abonado: $${Number(booking.totalPriceUSD || 0).toLocaleString('es-AR')} ARS.`;
  const headers = {
    'X-Entity-Ref-ID': `${isResend ? 'resend' : 'voucher'}-${booking.code || booking.id}-${Date.now()}`
  };

  const res = await sendViaResend({ to: recipient, subject, html, text, headers }, cfg);
  if (res.ok) {
    console.log(`[Mailer] Customer voucher ${isResend ? 're-sent' : 'sent'} to ${recipient} for ticket ${booking.code} (Resend ID: ${res.id})`);
  } else {
    console.warn(`[Mailer] Failed sending customer voucher to ${recipient} for ticket ${booking.code}: ${res.error}`);
  }
  return { ...res, to: recipient };
}

export async function sendAdminBookingEmail(booking) {
  const cfg = getMailerConfig();
  if (!cfg.enabled) {
    return { ok: false, skipped: true, reason: 'Mailer disabled or RESEND_API_KEY not set' };
  }
  if (cfg.adminTo.length === 0) {
    return { ok: false, skipped: true, reason: 'MAIL_ADMIN_TO not configured' };
  }

  const amountARS = Number(booking.totalPriceUSD || booking.paymentDetails?.amount || 0);
  const isPayway = booking.paymentDetails?.gateway === 'Payway' || String(booking.paymentMethod || '').toLowerCase().includes('payway');
  const prefix = isPayway ? '[PAYWAY APROBADO]' : '[NUEVA RESERVA]';
  const subject = `${prefix} ${booking.code} · ${booking.excursionTitle} (${booking.date}) — $${amountARS.toLocaleString('es-AR')} ARS`;
  const html = buildAdminAlertHtml(booking, cfg.appUrl);
  const text = `${prefix} Ticket ${booking.code} | Pasajero: ${booking.customerName} (${booking.customerEmail} / ${booking.customerPhone}) | Excursión: ${booking.excursionTitle} | Fecha: ${booking.date} | Pax: ${booking.guests} | Pick-up: ${booking.pickupLocation} | Total: $${amountARS.toLocaleString('es-AR')} ARS.`;

  const res = await sendViaResend({ to: cfg.adminTo, subject, html, text }, cfg);
  if (res.ok) {
    console.log(`[Mailer] Admin alert sent to ${cfg.adminTo.join(', ')} for ticket ${booking.code} (Resend ID: ${res.id})`);
  } else {
    console.warn(`[Mailer] Failed sending admin alert for ticket ${booking.code}: ${res.error}`);
  }
  return { ...res, to: cfg.adminTo };
}

// Fire-and-forget dispatcher: NEVER throws or blocks payment approval.
// Sends sequentially with a short 650ms spacing to respect Resend free-tier 2 req/sec rate limit.
export function sendOperationEmailsAsync(booking, onComplete = null) {
  (async () => {
    let customerResult = { ok: false, skipped: true, error: null };
    let adminResult = { ok: false, skipped: true, error: null };

    try {
      customerResult = await sendCustomerVoucherEmail(booking);
    } catch (err) {
      customerResult = { ok: false, error: err?.message || 'Customer email error' };
    }

    await new Promise((r) => setTimeout(r, 650));

    try {
      adminResult = await sendAdminBookingEmail(booking);
    } catch (err) {
      adminResult = { ok: false, error: err?.message || 'Admin email error' };
    }

    const summary = {
      customerSent: Boolean(customerResult.ok),
      customerTo: customerResult.to || booking.customerEmail || null,
      customerError: customerResult.ok || customerResult.skipped ? null : customerResult.error,
      adminSent: Boolean(adminResult.ok),
      adminError: adminResult.ok || adminResult.skipped ? null : adminResult.error,
      lastSentAt: new Date().toISOString()
    };

    if (typeof onComplete === 'function') {
      try {
        onComplete(summary);
      } catch (cbErr) {
        console.warn('[Mailer] onComplete callback error:', cbErr.message);
      }
    }
  })().catch((err) => {
    console.error('[Mailer] Unexpected error in async email dispatch:', err);
  });
}

export function registerMailerRoutes(app, { getBookings, saveBookings, requireAuth }) {
  const authStaff = typeof requireAuth === 'function'
    ? requireAuth(['admin', 'operador', 'asesor'])
    : (_req, _res, next) => next();
  // 1. Mailer health diagnostic (no secrets exposed)
  app.get('/api/mail/health', (req, res) => {
    const status = getMailerStatus();
    res.status(status.enabled ? 200 : 503).json({
      ok: status.enabled,
      provider: 'Resend',
      ...status
    });
  });

  // 2. Resend voucher email for an existing booking (from Admin/Advisor Ticket Modal)
  app.post('/api/bookings/:id/resend-voucher', authStaff, async (req, res) => {
    try {
      const { id } = req.params;
      const overrideEmail = req.body?.email ? String(req.body.email).trim() : null;
      const bookings = getBookings();
      const idx = bookings.findIndex((b) => b.id === id || b.code === id);
      if (idx < 0) {
        return res.status(404).json({ ok: false, error: 'Reserva no encontrada' });
      }

      const booking = bookings[idx];
      const quota = evaluateVoucherResendQuota(booking);
      if (!quota.allowed) {
        return res.status(429).json({
          ok: false,
          error: quota.blockedReason,
          resendStatus: quota
        });
      }

      const result = await sendCustomerVoucherEmail(booking, overrideEmail, { isResend: true });
      if (!result.ok) {
        return res.status(result.skipped ? 400 : 502).json({
          ok: false,
          error: result.error || result.reason || 'No se pudo enviar el correo'
        });
      }

      const now = Date.now();
      const updated = {
        ...booking,
        ...(overrideEmail ? { customerEmail: overrideEmail } : {}),
        voucherResendHistory: appendVoucherResendTimestamp(booking, now),
        emailNotifications: {
          ...(booking.emailNotifications || {}),
          customerSent: true,
          customerTo: result.to,
          customerError: null,
          lastSentAt: new Date(now).toISOString()
        }
      };
      bookings[idx] = updated;
      saveBookings(bookings);

      res.json({
        ok: true,
        id: result.id,
        to: result.to,
        resendStatus: evaluateVoucherResendQuota(updated, now),
        booking: updated
      });
    } catch (err) {
      console.error('[Mailer] Resend voucher error:', err);
      res.status(500).json({ ok: false, error: 'Error al reenviar el voucher por correo' });
    }
  });

  // 3. Test email endpoint (sends a test message to MAIL_ADMIN_TO or provided email)
  app.post('/api/mail/test', authStaff, async (req, res) => {
    const cfg = getMailerConfig();
    if (!cfg.enabled) {
      return res.status(503).json({
        ok: false,
        error: 'RESEND_API_KEY no configurada o MAIL_ENABLED=false.'
      });
    }
    const target = req.body?.to || (cfg.adminTo.length > 0 ? cfg.adminTo : null);
    if (!target) {
      return res.status(400).json({
        ok: false,
        error: 'Indicá un correo en "to" o configurá MAIL_ADMIN_TO en Coolify.'
      });
    }

    const result = await sendViaResend(
      {
        to: target,
        subject: 'Prueba de Notificaciones — Grupo Visión Bariloche (Resend OK)',
        html: `<div style="font-family:sans-serif;padding:20px;"><h2>✅ Conexión Resend operativa</h2><p>El servidor de <strong>Grupo Visión Bariloche</strong> está enviando correos correctamente desde <code>${escapeHtml(cfg.from)}</code>.</p><p style="color:#64748b;font-size:12px;">Enviado el ${new Date().toLocaleString('es-AR')}</p></div>`,
        text: `Conexión Resend operativa en Grupo Visión Bariloche (${cfg.from}).`
      },
      cfg
    );

    res.status(result.ok ? 200 : 502).json(result);
  });
}

// =========================================================================
// SELF-SERVICE NOTIFICATIONS: RESCHEDULE & REFUND FLOWS (Non-blocking)
// =========================================================================
export function sendRescheduleEmailsAsync(booking, entry) {
  const cfg = getMailerConfig();
  if (!cfg.enabled) return;

  const manageUrl = `${cfg.appUrl}/?voucher=${encodeURIComponent(booking.code || '')}`;
  const customerHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
      <div style="background:#0f172a;color:#ffffff;padding:24px 28px;">
        <div style="font-size:11px;letter-spacing:1.2px;color:#5eead4;font-weight:700;text-transform:uppercase;">Grupo Visión Bariloche · Reprogramación Confirmada</div>
        <h2 style="margin:6px 0 0 0;font-size:20px;">Tu reserva ${escapeHtml(booking.code)} fue reprogramada</h2>
      </div>
      <div style="padding:24px 28px;color:#334155;font-size:14px;line-height:1.6;">
        <p style="margin-top:0;">Hola <strong>${escapeHtml(booking.customerName)}</strong>,</p>
        <p>Confirmamos el cambio de fecha/turno para tu excursión <strong>${escapeHtml(booking.excursionTitle)}</strong>:</p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin:14px 0;">
          <div style="font-size:12px;color:#64748b;text-decoration:line-through;">Anterior: ${escapeHtml(entry.fromDate)} · ${escapeHtml(entry.fromShift || 'Salida programada')}</div>
          <div style="font-size:15px;color:#0f172a;font-weight:800;margin-top:4px;">Nueva salida: ${escapeHtml(entry.toDate)} · ${escapeHtml(entry.toShift || 'Salida programada')}</div>
          <div style="font-size:12px;color:#475569;margin-top:4px;">Pasajeros: ${escapeHtml(booking.guests)} pax · Voucher: <strong>${escapeHtml(booking.code)}</strong></div>
        </div>
        <div style="text-align:center;margin-top:20px;">
          <a href="${escapeHtml(manageUrl)}" style="display:inline-block;background:#00A896;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:10px;">Ver mi Reserva Actualizada</a>
        </div>
      </div>
    </div>
  `;

  if (isValidEmail(booking.customerEmail)) {
    sendViaResend(
      {
        to: booking.customerEmail.trim(),
        subject: `Reprogramación confirmada · Voucher ${booking.code} — ${booking.excursionTitle}`,
        html: customerHtml,
        text: `Reserva ${booking.code} reprogramada para ${entry.toDate} (${entry.toShift || ''}).`
      },
      cfg
    ).catch(() => {});
  }

  if (cfg.adminTo.length > 0) {
    sendViaResend(
      {
        to: cfg.adminTo,
        subject: `[Reprogramación] ${booking.code} · ${booking.customerName} (${entry.fromDate} → ${entry.toDate})`,
        html: `<div style="font-family:sans-serif;padding:16px;"><h3>🔄 Reprogramación de Voucher ${escapeHtml(booking.code)}</h3><p><strong>Pasajero:</strong> ${escapeHtml(booking.customerName)} (${escapeHtml(booking.customerEmail || '-')})</p><p><strong>Excursión:</strong> ${escapeHtml(booking.excursionTitle)} (${escapeHtml(booking.guests)} pax)</p><p><strong>Cambio:</strong> ${escapeHtml(entry.fromDate)} (${escapeHtml(entry.fromShift || '-')}) → <strong>${escapeHtml(entry.toDate)} (${escapeHtml(entry.toShift || '-')})</strong></p><p><strong>Realizado por:</strong> ${escapeHtml(entry.by === 'admin' ? 'Administrador' : 'Turista (Autogestión)')}</p>${entry.reason ? `<p><strong>Motivo:</strong> ${escapeHtml(entry.reason)}</p>` : ''}</div>`,
        text: `Reprogramación ${booking.code}: ${entry.fromDate} -> ${entry.toDate}.`
      },
      cfg
    ).catch(() => {});
  }
}

export function sendRefundRequestedEmailsAsync(booking, refundReq) {
  const cfg = getMailerConfig();
  if (!cfg.enabled) return;

  const amountStr = `$${Number(refundReq.amountARS || booking.totalPriceUSD || 0).toLocaleString('es-AR')} ARS`;

  if (isValidEmail(booking.customerEmail)) {
    sendViaResend(
      {
        to: booking.customerEmail.trim(),
        subject: `Recibimos tu solicitud de reembolso · Voucher ${booking.code}`,
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;"><div style="background:#0f172a;color:#fff;padding:22px 26px;"><h2 style="margin:0;font-size:19px;">Solicitud de reembolso registrada (${escapeHtml(booking.code)})</h2></div><div style="padding:22px 26px;color:#334155;font-size:14px;line-height:1.6;"><p>Hola <strong>${escapeHtml(booking.customerName)}</strong>,</p><p>Recibimos tu solicitud de reembolso para <strong>${escapeHtml(booking.excursionTitle)}</strong> (${escapeHtml(booking.date)}) por <strong>${escapeHtml(amountStr)}</strong>.</p><p>Nuestro equipo administrativo la revisará a la brevedad y te notificaremos por este mismo correo una vez procesada.</p></div></div>`,
        text: `Recibimos tu solicitud de reembolso para ${booking.code} (${booking.excursionTitle}).`
      },
      cfg
    ).catch(() => {});
  }

  if (cfg.adminTo.length > 0) {
    sendViaResend(
      {
        to: cfg.adminTo,
        subject: `[URGENTE · Solicitud de Reembolso] ${booking.code} · ${booking.customerName} (${amountStr})`,
        html: `<div style="font-family:sans-serif;padding:16px;"><h3>💸 Nueva Solicitud de Reembolso — ${escapeHtml(booking.code)}</h3><p><strong>Pasajero:</strong> ${escapeHtml(booking.customerName)} (${escapeHtml(booking.customerEmail || '-')})</p><p><strong>Excursión:</strong> ${escapeHtml(booking.excursionTitle)} · Salida ${escapeHtml(booking.date)} (${escapeHtml(booking.guests)} pax)</p><p><strong>Monto:</strong> ${escapeHtml(amountStr)}</p><p><strong>Motivo:</strong> ${escapeHtml(refundReq.reason || 'Sin especificar')}</p><p>Ingresá al Panel Admin → Operaciones → <strong>Vouchers &amp; Reembolsos</strong> para aprobar (vía Payway) o rechazar la solicitud.</p></div>`,
        text: `Solicitud de reembolso ${booking.code} por ${amountStr}. Motivo: ${refundReq.reason || '-'}`
      },
      cfg
    ).catch(() => {});
  }
}

export function sendRefundResolvedEmailsAsync(booking, refundReq) {
  const cfg = getMailerConfig();
  if (!cfg.enabled || !isValidEmail(booking.customerEmail)) return;

  const isApproved = refundReq.status === 'REFUNDED' || refundReq.status === 'APPROVED';
  const amountStr = `$${Number(refundReq.amountARS || booking.totalPriceUSD || 0).toLocaleString('es-AR')} ARS`;

  const subject = isApproved
    ? `Reembolso aprobado y procesado · Voucher ${booking.code}`
    : `Actualización sobre tu solicitud de reembolso · Voucher ${booking.code}`;

  const html = isApproved
    ? `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;"><div style="background:#065f46;color:#fff;padding:22px 26px;"><h2 style="margin:0;font-size:19px;">✅ Reembolso Aprobado · ${escapeHtml(booking.code)}</h2></div><div style="padding:22px 26px;color:#334155;font-size:14px;line-height:1.6;"><p>Hola <strong>${escapeHtml(booking.customerName)}</strong>,</p><p>Tu solicitud de reembolso por <strong>${escapeHtml(amountStr)}</strong> correspondiente a <strong>${escapeHtml(booking.excursionTitle)}</strong> fue aprobada y procesada.</p>${refundReq.paywayRefundId ? `<p>ID de devolución Payway: <strong style="font-family:monospace;">${escapeHtml(refundReq.paywayRefundId)}</strong> (la acreditación en el resumen de tu tarjeta depende del banco emisor).</p>` : ''}${refundReq.adminNote ? `<p><strong>Nota de Grupo Visión:</strong> ${escapeHtml(refundReq.adminNote)}</p>` : ''}</div></div>`
    : `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;"><div style="background:#7f1d1d;color:#fff;padding:22px 26px;"><h2 style="margin:0;font-size:19px;">Resolución sobre tu solicitud · ${escapeHtml(booking.code)}</h2></div><div style="padding:22px 26px;color:#334155;font-size:14px;line-height:1.6;"><p>Hola <strong>${escapeHtml(booking.customerName)}</strong>,</p><p>No pudimos aprobar la solicitud de reembolso para tu reserva <strong>${escapeHtml(booking.code)}</strong> (${escapeHtml(booking.excursionTitle)}). Tu voucher continúa activo.</p>${refundReq.adminNote ? `<p><strong>Detalle del equipo:</strong> ${escapeHtml(refundReq.adminNote)}</p>` : ''}<p>Si necesitás asistencia adicional, escribinos por WhatsApp.</p></div></div>`;

  sendViaResend(
    {
      to: booking.customerEmail.trim(),
      subject,
      html,
      text: isApproved
        ? `Tu reembolso de ${booking.code} (${amountStr}) fue aprobado.${refundReq.paywayRefundId ? ` ID Payway: ${refundReq.paywayRefundId}` : ''}`
        : `Tu solicitud de reembolso de ${booking.code} no pudo ser aprobada. ${refundReq.adminNote || ''}`
    },
    cfg
  ).catch(() => {});
}
