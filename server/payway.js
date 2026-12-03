import https from 'https';
import crypto from 'crypto';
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

// Resolve Payway numeric payment_method_id and human-readable brand from BIN & cardType
function resolvePaymentMethod(bin, cardType = 'credit') {
  const cleanBin = String(bin || '').replace(/\D/g, '');
  const isDebit = String(cardType).toLowerCase() === 'debit';

  if (cleanBin.startsWith('4')) {
    return isDebit
      ? { id: 31, brand: 'Visa Débito' }
      : { id: 1, brand: 'Visa' };
  }
  if (/^(5[1-5]|2[2-7])/.test(cleanBin)) {
    return isDebit
      ? { id: 66, brand: 'Mastercard Débito' }
      : { id: 15, brand: 'Mastercard' };
  }
  if (/^3[47]/.test(cleanBin)) {
    return { id: 65, brand: 'American Express' };
  }
  if (/^(589562|6043)/.test(cleanBin)) {
    return { id: 24, brand: 'Tarjeta Naranja' };
  }
  if (/^(6042|5041|589657)/.test(cleanBin)) {
    return isDebit
      ? { id: 67, brand: 'Cabal Débito' }
      : { id: 27, brand: 'Cabal' };
  }
  return isDebit
    ? { id: 31, brand: 'Débito' }
    : { id: 1, brand: 'Crédito' };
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

// Server-side anti-overbooking capacity validation before charging the customer's card
function validateShiftCapacity(bookingData, existingBookings, getExcursions) {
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
      if (b.status === 'CANCELADO') return false;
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

export function registerPaywayRoutes(app, { getBookings, saveBookings, getExcursions }) {
  // 1. GET Payway Public Config (never exposes privateKey)
  app.get('/api/payway/config', (req, res) => {
    const cfg = getPaywayConfig();
    res.json({
      configured: Boolean(cfg.publicKey && cfg.privateKey),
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
  app.post('/api/payway/tokenize', async (req, res) => {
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
  app.post('/api/payway/process-payment', async (req, res) => {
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

      const method = resolvePaymentMethod(tokenBin, cardType);
      const effectiveInstallments = String(cardType).toLowerCase() === 'debit'
        ? 1
        : Math.max(1, Number(installments) || 1);

      // Payway API v2 expects integer amount in cents (e.g. 15000 ARS -> 1500000)
      const amountInCents = Math.round(chargedAmount * 100);
      const safeUserId = String(bookingData.customerEmail || bookingData.customerName || 'guest')
        .replace(/[^a-zA-Z0-9_@.-]/g, '')
        .slice(0, 40) || 'guest';

      const paymentPayload = {
        site_transaction_id: siteTransactionId,
        token: activeToken,
        user_id: safeUserId,
        payment_method_id: method.id,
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

      // STEP 2: Execute REAL charge against Payway API v2 using Private Key
      const paymentRes = await executePayment(paymentPayload, cfg);
      const payData = paymentRes.data;

      // Strict approval check: NEVER issue a voucher unless Payway returns HTTP 201 + status === 'approved' + id
      const isStrictlyApproved =
        paymentRes.status === 201 &&
        payData &&
        String(payData.status).toLowerCase() === 'approved' &&
        Boolean(payData.id);

      if (!isStrictlyApproved) {
        const errMsg = extractPaywayErrorMessage(payData, paymentRes.status);
        console.warn(`[Payway] Payment NOT approved (HTTP ${paymentRes.status}, status=${payData?.status}): ${errMsg}`);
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

      const ticketCode = `GV-${crypto.randomInt(1000, 9999)}`;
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
}
