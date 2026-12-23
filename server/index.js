import express from 'express';
import cors from 'cors';
import multer from 'multer';
import sharp from 'sharp';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { registerPaywayRoutes } from './payway.js';
import { registerMailerRoutes, sendOperationEmailsAsync } from './mailer.js';
import { registerSelfServiceRoutes } from './selfService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local .env file if present (never overrides environment variables injected by Coolify/Docker)
(function loadLocalEnv() {
  const envPath = path.resolve(__dirname, '../.env');
  if (!fs.existsSync(envPath)) return;
  try {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key && process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  } catch (err) {
    console.warn('[Server] Could not read local .env file:', err.message);
  }
})();

const app = express();
const PORT = process.env.PORT || 3001;

// Storage directories configuration
const DATA_DIR = process.env.DATA_DIR || path.resolve(__dirname, '../data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const ATTACHMENTS_DIR = path.join(DATA_DIR, 'attachments');
const EXCURSIONS_FILE = path.join(DATA_DIR, 'excursions.json');
const DEFAULT_EXCURSIONS_FILE = path.join(__dirname, 'defaultExcursions.json');
const SITE_CONTENT_FILE = path.join(DATA_DIR, 'site-content.json');
const DEFAULT_SITE_CONTENT_FILE = path.join(__dirname, 'defaultSiteContent.json');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const DEFAULT_BOOKINGS_FILE = path.join(__dirname, 'defaultBookings.json');
const KIOSK_PINS_FILE = path.join(DATA_DIR, 'kiosk-pins.json');
const DEFAULT_KIOSK_PINS = {
  'thomas@grupovision.tur.ar': '1234',
  'asesor@grupovision.tur.ar': '1234',
  'luis@grupovision.tur.ar': '1234',
  'santiago@grupovision.tur.ar': '1234'
};
const OPERATIONS_STATE_FILE = path.join(DATA_DIR, 'operations-state.json');
const AUTH_SECRET_FILE = path.join(DATA_DIR, '.auth-secret');
const PUBLIC_EXCURSIONS_DIR = path.resolve(__dirname, '../public/images/excursiones');
const DIST_DIR = path.resolve(__dirname, '../dist');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(ATTACHMENTS_DIR)) {
  fs.mkdirSync(ATTACHMENTS_DIR, { recursive: true });
}

// ==========================================
// SERVER-SIDE AUTHENTICATION (HMAC-SHA256)
// ==========================================
function loadOrCreateAuthSecret() {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    return process.env.AUTH_SECRET;
  }
  try {
    if (fs.existsSync(AUTH_SECRET_FILE)) {
      const existing = fs.readFileSync(AUTH_SECRET_FILE, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(AUTH_SECRET_FILE, generated, { mode: 0o600 });
    return generated;
  } catch (err) {
    console.warn('[Auth] Could not persist .auth-secret, using runtime secret:', err.message);
    return crypto.randomBytes(32).toString('hex');
  }
}

const AUTH_SECRET = loadOrCreateAuthSecret();
const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

const SERVER_AUTH_USERS = [
  {
    id: 'usr-admin-01',
    username: 'admin',
    email: 'luis@grupovision.tur.ar',
    name: 'Luis González',
    role: 'admin',
    roleLabel: 'Administrador General',
    password: process.env.GV_ADMIN_PASSWORD || 'VisionAdmin2026!',
    defaultView: 'admin-board',
    branch: 'San Martín 398 (Casa Central)',
    avatar: 'LG',
    description: 'Acceso total: tarifas, descuentos globales, CMS, analítica, auditoría y control de retroceso en tickets.'
  },
  {
    id: 'usr-asesor-02',
    username: 'asesor',
    email: 'thomas@grupovision.tur.ar',
    name: 'Thomas González',
    role: 'asesor',
    roleLabel: 'Asesor Comercial Senior',
    password: process.env.GV_ASESOR_PASSWORD || 'VisionAsesor2026!',
    defaultView: 'advisor-board',
    branch: 'Operativa de Montaña',
    avatar: 'TG',
    description: 'Directorio de viajeros, emisión de presupuestos rápidos y asignación de % de descuento discrecional.'
  },
  {
    id: 'usr-operador-03',
    username: 'operador',
    email: 'santiago@grupovision.tur.ar',
    name: 'Santiago González',
    role: 'operador',
    roleLabel: 'Jefe de Logística & Operador Mostrador',
    password: process.env.GV_OPERADOR_PASSWORD || 'VisionOperador2026!',
    defaultView: 'admin-board',
    branch: 'San Martín 398 (Casa Central)',
    avatar: 'SG',
    description: 'Carga manual de tickets por mostrador, validación anti-sobreventas, asignación de flota y avance operativo.'
  },
  {
    id: 'usr-traveler-04',
    username: 'viajero',
    email: 'carolina.gonzalez@gmail.com',
    name: 'Carolina González',
    role: 'traveler',
    roleLabel: 'Viajera VIP',
    password: process.env.GV_VIAJERO_PASSWORD || 'VisionViajero2026!',
    defaultView: 'traveler-board',
    branch: 'Buenos Aires (Cliente VIP)',
    avatar: 'CG',
    description: 'Portal de autoservicio: seguimiento de reservas, itinerarios, descarga de vouchers PDF y chat con asesor.'
  }
];

function signAuthToken(user) {
  const payload = {
    id: user.id,
    username: user.username,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload || !payload.role || (payload.exp && Date.now() > payload.exp)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function requireAuth(allowedRoles) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
    const session = verifyAuthToken(token);
    if (!session) {
      return res.status(401).json({ error: 'Sesión requerida o expirada. Iniciá sesión nuevamente.' });
    }
    if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
      return res.status(403).json({ error: 'No tenés permisos suficientes para realizar esta acción.' });
    }
    req.authUser = session;
    next();
  };
}

// Initialize excursions, site-content and bookings data if not present
function initializeDataFiles() {
  if (!fs.existsSync(EXCURSIONS_FILE)) {
    console.log('[Server] excursions.json not found in data/. Initializing from default catalog...');
    if (fs.existsSync(DEFAULT_EXCURSIONS_FILE)) {
      fs.copyFileSync(DEFAULT_EXCURSIONS_FILE, EXCURSIONS_FILE);
      console.log('[Server] Successfully initialized excursions.json');
    } else {
      fs.writeFileSync(EXCURSIONS_FILE, JSON.stringify([], null, 2));
    }
  }

  if (!fs.existsSync(SITE_CONTENT_FILE)) {
    console.log('[Server] site-content.json not found in data/. Initializing from defaults...');
    if (fs.existsSync(DEFAULT_SITE_CONTENT_FILE)) {
      fs.copyFileSync(DEFAULT_SITE_CONTENT_FILE, SITE_CONTENT_FILE);
      console.log('[Server] Successfully initialized site-content.json');
    } else {
      fs.writeFileSync(SITE_CONTENT_FILE, JSON.stringify({}, null, 2));
    }
  }

  if (!fs.existsSync(BOOKINGS_FILE)) {
    console.log('[Server] bookings.json not found in data/. Initializing from defaults...');
    if (fs.existsSync(DEFAULT_BOOKINGS_FILE)) {
      fs.copyFileSync(DEFAULT_BOOKINGS_FILE, BOOKINGS_FILE);
      console.log('[Server] Successfully initialized bookings.json');
    } else {
      fs.writeFileSync(BOOKINGS_FILE, JSON.stringify([], null, 2));
    }
  }

  if (!fs.existsSync(KIOSK_PINS_FILE)) {
    fs.writeFileSync(KIOSK_PINS_FILE, JSON.stringify(DEFAULT_KIOSK_PINS, null, 2), 'utf8');
  }
}
initializeDataFiles();

function getKioskPins() {
  try {
    const raw = fs.readFileSync(KIOSK_PINS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_KIOSK_PINS, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  } catch {
    return { ...DEFAULT_KIOSK_PINS };
  }
}

function saveKioskPins(pinsMap) {
  writeJsonAtomic(KIOSK_PINS_FILE, pinsMap);
}

// Helper to read excursions
function getExcursions() {
  try {
    const raw = fs.readFileSync(EXCURSIONS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[Server] Error reading excursions.json:', err);
    return [];
  }
}

// Atomic JSON writer with rolling .bak snapshot
function writeJsonAtomic(filePath, data) {
  try {
    if (fs.existsSync(filePath)) {
      fs.copyFileSync(filePath, `${filePath}.bak`);
    }
  } catch (bakErr) {
    console.warn(`[Server] Could not create .bak for ${path.basename(filePath)}:`, bakErr.message);
  }
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, filePath);
}

// Helper to write excursions atomically
function saveExcursions(data) {
  writeJsonAtomic(EXCURSIONS_FILE, data);
}

// Helpers for site content
function getSiteContent() {
  try {
    const raw = fs.readFileSync(SITE_CONTENT_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[Server] Error reading site-content.json:', err);
    if (fs.existsSync(DEFAULT_SITE_CONTENT_FILE)) {
      return JSON.parse(fs.readFileSync(DEFAULT_SITE_CONTENT_FILE, 'utf8'));
    }
    return {};
  }
}

function saveSiteContent(data) {
  writeJsonAtomic(SITE_CONTENT_FILE, data);
}

// Helpers for bookings
function getBookings() {
  try {
    if (fs.existsSync(BOOKINGS_FILE)) {
      const raw = fs.readFileSync(BOOKINGS_FILE, 'utf8');
      return JSON.parse(raw);
    }
    if (fs.existsSync(DEFAULT_BOOKINGS_FILE)) {
      return JSON.parse(fs.readFileSync(DEFAULT_BOOKINGS_FILE, 'utf8'));
    }
    return [];
  } catch (err) {
    console.error('[Server] Error reading bookings.json:', err);
    return [];
  }
}

function saveBookings(data) {
  writeJsonAtomic(BOOKINGS_FILE, data);
}

// Helpers for operations state (staff permissions, travelers discounts, notifications, activity logs)
function getOperationsState() {
  try {
    if (fs.existsSync(OPERATIONS_STATE_FILE)) {
      return JSON.parse(fs.readFileSync(OPERATIONS_STATE_FILE, 'utf8'));
    }
  } catch (err) {
    console.error('[Server] Error reading operations-state.json:', err);
  }
  return {};
}

function saveOperationsState(state) {
  writeJsonAtomic(OPERATIONS_STATE_FILE, state);
}

// Middleware
app.set('trust proxy', 1);

const ALLOWED_ORIGINS = new Set([
  'https://grupovision.tur.ar',
  'https://www.grupovision.tur.ar',
  'https://grupovision.iatomica.com',
  'https://gv-pay.iatomica.com',
  'https://gv-uat.iatomica.com',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  ...(process.env.PUBLIC_APP_URL ? [process.env.PUBLIC_APP_URL.replace(/\/$/, '')] : []),
  ...(process.env.PUBLIC_BASE_URL ? [process.env.PUBLIC_BASE_URL.replace(/\/$/, '')] : []),
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean) : [])
]);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), geolocation=(self), microphone=()');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS.has(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Lightweight in-memory rate limiter (proxy-aware via trust proxy, zero extra deps)
function createRateLimiter({ windowMs, max, maxFn, keyPrefix, message }) {
  const buckets = new Map();
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [k, b] of buckets.entries()) {
      if (now >= b.resetAt) buckets.delete(k);
    }
  }, Math.min(windowMs, 5 * 60 * 1000));
  if (cleanupTimer.unref) cleanupTimer.unref();

  return (req, res, next) => {
    const ip = String(req.ip || req.socket?.remoteAddress || 'unknown');
    const limit = typeof maxFn === 'function' ? maxFn(req) : max;
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    let bucket = buckets.get(key);
    if (!bucket || now >= bucket.resetAt) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;
    res.setHeader('X-RateLimit-Limit', String(limit));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, limit - bucket.count)));
    if (bucket.count > limit) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        success: false,
        error: message || 'Demasiados intentos. Esperá unos minutos antes de volver a intentar.'
      });
    }
    next();
  };
}

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  keyPrefix: 'auth',
  message: 'Demasiados intentos de inicio de sesión. Esperá 15 minutos.'
});

const pinVerifyLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 12,
  keyPrefix: 'kiosk-pin',
  message: 'Demasiados intentos de PIN. Esperá unos minutos.'
});

const paymentLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 10,
  maxFn: (req) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
    const session = verifyAuthToken(token);
    if (session && ['admin', 'operador', 'asesor'].includes(session.role)) {
      return 40; // Generous limit for shared office / Kiosk tablet Wi-Fi
    }
    return 10; // Anti-carding protection for anonymous web checkout
  },
  keyPrefix: 'payway',
  message: 'Demasiados intentos de pago desde esta conexión. Esperá unos minutos o consultá por WhatsApp.'
});

// Prevent browsers or reverse proxies from caching API responses (prices, CMS, bookings)
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Static file hosting
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/attachments', express.static(ATTACHMENTS_DIR));
app.use('/images', express.static(path.resolve(__dirname, '../public/images')));

// Multer in-memory storage for instant Sharp processing (images)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max before WebP compression
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos de imagen'));
    }
  }
});

// Multer disk/memory storage for ticket attachments (PDF, images, docs)
const ALLOWED_ATTACHMENT_EXTS = new Set([
  '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif',
  '.doc', '.docx', '.xls', '.xlsx', '.txt', '.csv'
]);

const uploadAttachment = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB max
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ALLOWED_ATTACHMENT_EXTS.has(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Formato de adjunto no permitido. Usá PDF, imagen, Word, Excel, TXT o CSV.'));
    }
  }
});

// ==========================================
// AUTH API
// ==========================================
app.post('/api/auth/login', authLimiter, (req, res) => {
  const { identifier, password } = req.body || {};
  const cleanId = typeof identifier === 'string' ? identifier.trim().toLowerCase() : '';
  const cleanPass = typeof password === 'string' ? password.trim() : '';

  if (!cleanId || !cleanPass) {
    return res.status(400).json({ error: 'Ingresá usuario o email y contraseña.' });
  }

  const found = SERVER_AUTH_USERS.find(
    u => (u.username.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId) && u.password === cleanPass
  );

  if (!found) {
    return res.status(401).json({ error: 'Credenciales incorrectas.' });
  }

  const { password: _pw, ...safeUser } = found;
  const token = signAuthToken(safeUser);
  res.json({ success: true, user: safeUser, token });
});

app.get('/api/auth/me', requireAuth(), (req, res) => {
  const found = SERVER_AUTH_USERS.find(u => u.id === req.authUser.id);
  if (!found) {
    return res.status(401).json({ error: 'Usuario no encontrado.' });
  }
  const { password: _pw, ...safeUser } = found;
  res.json({ ok: true, user: safeUser });
});

// Demo quick-login endpoint STRICTLY restricted to test/localhost hostnames (never prod)
app.post('/api/auth/demo-login', authLimiter, (req, res) => {
  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(':')[0].toLowerCase();
  const isAllowedTestHost =
    hostHeader === 'gv-pay.iatomica.com' ||
    hostHeader === 'localhost' ||
    hostHeader === '127.0.0.1';

  if (!isAllowedTestHost) {
    return res.status(403).json({ error: 'Acceso demo no disponible en este entorno.' });
  }

  const role = String(req.body?.role || '').trim().toLowerCase();
  const found = SERVER_AUTH_USERS.find(u => u.role === role && (role === 'asesor' || role === 'admin'));
  if (!found) {
    return res.status(400).json({ error: 'Rol demo inválido.' });
  }

  const { password: _pw, ...safeUser } = found;
  const token = signAuthToken(safeUser);
  res.json({ success: true, user: safeUser, token });
});

// ==========================================
// HEALTH CHECK (Used by Tablet Kiosk Heartbeat)
// ==========================================
app.get('/api/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, timestamp: Date.now() });
});

// ==========================================
// KIOSK STAFF PINS API (Admin-only list, server-side verify)
// ==========================================
app.get('/api/kiosk-pins', requireAuth(['admin']), (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    res.json(getKioskPins());
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener PINs de kiosco' });
  }
});

app.post('/api/kiosk-pins/verify', requireAuth(['admin', 'operador', 'asesor']), pinVerifyLimiter, (req, res) => {
  try {
    const targetEmail = String(req.body?.email || req.authUser?.email || '').trim().toLowerCase();
    const attempt = String(req.body?.pin ?? '').replace(/\D/g, '');
    if (!/^\d{4}$/.test(attempt)) {
      return res.status(400).json({ ok: false, error: 'El PIN debe tener 4 dígitos numéricos.' });
    }
    const pins = getKioskPins();
    const expected = (targetEmail && pins[targetEmail] && /^\d{4}$/.test(pins[targetEmail]))
      ? pins[targetEmail]
      : '1234';
    const aBuf = Buffer.from(attempt);
    const eBuf = Buffer.from(expected);
    const matches = aBuf.length === eBuf.length && crypto.timingSafeEqual(aBuf, eBuf);
    if (!matches) {
      return res.status(401).json({ ok: false, error: 'PIN incorrecto.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error('[Server] Error verifying kiosk PIN:', err);
    return res.status(500).json({ ok: false, error: 'Error al verificar PIN de kiosco.' });
  }
});

app.put('/api/kiosk-pins/:email', requireAuth(['admin', 'operador', 'asesor']), (req, res) => {
  try {
    const emailKey = decodeURIComponent(String(req.params.email || '')).trim().toLowerCase();
    const cleanPin = String(req.body?.pin ?? '').replace(/\D/g, '');
    if (!emailKey) {
      return res.status(400).json({ error: 'Email de usuario inválido' });
    }
    if (!/^\d{4}$/.test(cleanPin)) {
      return res.status(400).json({ error: 'El PIN debe tener exactamente 4 dígitos numéricos' });
    }
    const pins = getKioskPins();
    pins[emailKey] = cleanPin;
    // Keep legacy test alias in sync with primary advisor account
    if (emailKey === 'thomas@grupovision.tur.ar') {
      pins['asesor@grupovision.tur.ar'] = cleanPin;
    }
    saveKioskPins(pins);
    res.json({ ok: true, email: emailKey, pin: cleanPin, pins });
  } catch (err) {
    console.error('[Server] Error saving kiosk PIN:', err);
    res.status(500).json({ error: 'Error al guardar PIN de kiosco' });
  }
});

// ==========================================
// EXCURSIONS API
// ==========================================

// GET all excursions
app.get('/api/excursions', (req, res) => {
  try {
    const excursions = getExcursions();
    res.json(excursions);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener excursiones' });
  }
});

// PUT replace all excursions (bulk sync)
app.put('/api/excursions', requireAuth(['admin', 'operador']), (req, res) => {
  try {
    const data = req.body;
    if (!Array.isArray(data) || data.length === 0) {
      return res.status(400).json({ error: 'El cuerpo debe ser una lista no vacía de excursiones' });
    }
    saveExcursions(data);
    res.json({ success: true, count: data.length });
  } catch (err) {
    res.status(500).json({ error: 'Error al guardar excursiones' });
  }
});

// POST save or update single excursion
app.post('/api/excursions', requireAuth(['admin', 'operador']), (req, res) => {
  try {
    const item = req.body;
    if (!item || !item.id) {
      return res.status(400).json({ error: 'Se requiere ID de excursión' });
    }
    const current = getExcursions();
    const index = current.findIndex(e => e.id === item.id);
    if (index >= 0) {
      current[index] = { ...current[index], ...item };
    } else {
      current.unshift(item);
    }
    saveExcursions(current);
    res.json({ success: true, excursion: item });
  } catch (err) {
    res.status(500).json({ error: 'Error al guardar excursión' });
  }
});

// PATCH reorder excursions by ID list only (Admin only - never overwrites prices/photos)
app.patch('/api/excursions/reorder', requireAuth(['admin']), (req, res) => {
  try {
    const { orderedIds } = req.body || {};
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ error: 'Se requiere una lista válida de orderedIds' });
    }
    const current = getExcursions();
    const byId = new Map(current.map(e => [e.id, e]));
    const seen = new Set();
    const reordered = [];

    for (const id of orderedIds) {
      if (typeof id === 'string' && byId.has(id) && !seen.has(id)) {
        reordered.push(byId.get(id));
        seen.add(id);
      }
    }
    // Preserve any excursion not listed in orderedIds at the end so nothing is ever lost
    for (const item of current) {
      if (!seen.has(item.id)) {
        reordered.push(item);
      }
    }

    saveExcursions(reordered);
    res.json({ success: true, count: reordered.length, excursions: reordered });
  } catch (err) {
    console.error('[Server] Error reordering excursions:', err);
    res.status(500).json({ error: 'Error al reordenar excursiones' });
  }
});

// DELETE single excursion
app.delete('/api/excursions/:id', requireAuth(['admin', 'operador']), (req, res) => {
  try {
    const { id } = req.params;
    const current = getExcursions();
    const updated = current.filter(e => e.id !== id);
    saveExcursions(updated);
    res.json({ success: true, remaining: updated.length });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar excursión' });
  }
});

// POST reset to factory catalog
app.post('/api/excursions/reset', requireAuth(['admin']), (req, res) => {
  try {
    if (fs.existsSync(DEFAULT_EXCURSIONS_FILE)) {
      const defaultData = JSON.parse(fs.readFileSync(DEFAULT_EXCURSIONS_FILE, 'utf8'));
      saveExcursions(defaultData);
      res.json({ success: true, excursions: defaultData });
    } else {
      res.status(500).json({ error: 'Catálogo de fábrica no disponible' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Error al restablecer catálogo' });
  }
});

// ==========================================
// SITE CONTENT CMS API (Editable Sections)
// ==========================================

// GET current site content
app.get('/api/site-content', (req, res) => {
  try {
    const content = getSiteContent();
    res.json(content);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener contenido del sitio' });
  }
});

// PUT update site content
app.put('/api/site-content', requireAuth(['admin', 'operador']), (req, res) => {
  try {
    const data = req.body;
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ error: 'Formato de contenido inválido' });
    }
    saveSiteContent(data);
    res.json({ success: true, content: data });
  } catch (err) {
    res.status(500).json({ error: 'Error al guardar contenido del sitio' });
  }
});

// POST reset site content to defaults
app.post('/api/site-content/reset', requireAuth(['admin']), (req, res) => {
  try {
    if (fs.existsSync(DEFAULT_SITE_CONTENT_FILE)) {
      const defaultData = JSON.parse(fs.readFileSync(DEFAULT_SITE_CONTENT_FILE, 'utf8'));
      saveSiteContent(defaultData);
      res.json({ success: true, content: defaultData });
    } else {
      res.status(500).json({ error: 'Contenido por defecto no disponible' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Error al restablecer contenido del sitio' });
  }
});

// ==========================================
// BOOKINGS API (Persistent storage across redeploys & clients)
// ==========================================

// ==========================================
// PUBLIC AVAILABILITY API (Zero PII - capacity calculation only)
// ==========================================
app.get('/api/availability', (_req, res) => {
  try {
    const bookings = getBookings();
    const slots = bookings
      .filter(b => b && b.status !== 'CANCELADO' && b.status !== 'CANCELADA')
      .map(b => ({
        id: b.id,
        excursionId: b.excursionId,
        excursionTitle: b.excursionTitle,
        date: b.date,
        shiftId: b.shiftId,
        shiftTime: b.shiftTime,
        guests: Number(b.guests) || 1,
        status: b.status
      }));
    res.json(slots);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener disponibilidad' });
  }
});

// GET all bookings (Authenticated only - travelers see only their own bookings)
app.get('/api/bookings', requireAuth(['admin', 'operador', 'asesor', 'traveler']), (req, res) => {
  try {
    const bookings = getBookings();
    if (req.authUser.role === 'traveler') {
      const userEmail = String(req.authUser.email || '').trim().toLowerCase();
      return res.json(bookings.filter(b => String(b.customerEmail || '').trim().toLowerCase() === userEmail));
    }
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener reservas' });
  }
});

// POST create or upsert a booking
app.post('/api/bookings', requireAuth(['admin', 'operador', 'asesor', 'traveler']), (req, res) => {
  try {
    const newBooking = req.body;
    if (!newBooking || !newBooking.id) {
      return res.status(400).json({ error: 'Reserva inválida o sin ID' });
    }
    const bookings = getBookings();
    const existingIndex = bookings.findIndex(b => b.id === newBooking.id);
    const isNewBooking = existingIndex < 0;
    if (existingIndex >= 0) {
      bookings[existingIndex] = { ...bookings[existingIndex], ...newBooking };
    } else {
      bookings.unshift({
        voucherStatus: newBooking.status === 'CANCELADA' ? 'CANCELADA' : 'ACTIVA',
        ...newBooking
      });
    }
    saveBookings(bookings);
    console.log(`[Server] Saved booking ${newBooking.id} (Total: ${bookings.length})`);

    // Send operation emails asynchronously for newly created confirmed non-Payway bookings (Payway triggers its own emails)
    if (isNewBooking && newBooking.status === 'CONFIRMADA' && newBooking.paymentDetails?.gateway !== 'Payway') {
      sendOperationEmailsAsync(newBooking, (emailStatus) => {
        const latest = getBookings();
        const bIdx = latest.findIndex((b) => b.id === newBooking.id);
        if (bIdx >= 0) {
          latest[bIdx] = { ...latest[bIdx], emailNotifications: emailStatus };
          saveBookings(latest);
        }
      });
    }

    res.json({ success: true, booking: newBooking });
  } catch (err) {
    console.error('[Server] Error saving booking:', err);
    res.status(500).json({ error: 'Error al guardar reserva' });
  }
});

// PUT update all bookings in bulk
app.put('/api/bookings', requireAuth(['admin', 'operador', 'asesor']), (req, res) => {
  try {
    const data = req.body;
    if (!Array.isArray(data)) {
      return res.status(400).json({ error: 'El cuerpo debe ser un array de reservas' });
    }
    saveBookings(data);
    console.log(`[Server] Bulk updated ${data.length} bookings`);
    res.json({ success: true, count: data.length });
  } catch (err) {
    console.error('[Server] Error updating bookings:', err);
    res.status(500).json({ error: 'Error al actualizar reservas' });
  }
});

// DELETE booking by ID (Admin only)
app.delete('/api/bookings/:id', requireAuth(['admin']), (req, res) => {
  try {
    const { id } = req.params;
    const bookings = getBookings();
    const filtered = bookings.filter(b => b.id !== id && b.code !== id);
    if (filtered.length === bookings.length) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }
    saveBookings(filtered);
    console.log(`[Server] Deleted booking ${id} (Remaining: ${filtered.length})`);
    res.json({ success: true, id, remaining: filtered.length });
  } catch (err) {
    console.error('[Server] Error deleting booking:', err);
    res.status(500).json({ error: 'Error al eliminar reserva' });
  }
});

// ==========================================
// PAYWAY PAYMENT GATEWAY API (Direct, Tokenized & QR Checkout)
// ==========================================
registerPaywayRoutes(app, { getBookings, saveBookings, getExcursions, dataDir: DATA_DIR, paymentLimiter });

// ==========================================
// EMAIL NOTIFICATIONS API (Resend)
// ==========================================
registerMailerRoutes(app, { getBookings, saveBookings, requireAuth });

// ==========================================
// PUBLIC SELF-SERVICE CHECK-IN & ADMIN REFUND/RESCHEDULE API
// ==========================================
registerSelfServiceRoutes(app, {
  getBookings,
  saveBookings,
  getExcursions,
  getOperationsState,
  saveOperationsState,
  requireAuth,
  createRateLimiter,
  authSecret: AUTH_SECRET
});

// ==========================================
// MEDIA LIBRARY API (WordPress Style)
// ==========================================

const MEDIA_FOLDERS_FILE = path.join(DATA_DIR, 'media-folders.json');

function getMediaFolders() {
  try {
    if (fs.existsSync(MEDIA_FOLDERS_FILE)) {
      return JSON.parse(fs.readFileSync(MEDIA_FOLDERS_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('[Media] Error reading media-folders.json:', e);
  }
  return {};
}

function saveMediaFolders(folders) {
  try {
    writeJsonAtomic(MEDIA_FOLDERS_FILE, folders);
  } catch (e) {
    console.error('[Media] Error saving media-folders.json:', e);
  }
}

function inferFolderFromFilename(filename) {
  const lower = filename.toLowerCase();
  if (lower.includes('roca-negra') || lower.includes('rocanegra') || lower.includes('raqueta')) return 'Refugio Roca Negra';
  if (lower.includes('7-lagos') || lower.includes('siete-lagos') || lower.includes('7lagos')) return 'Camino de los 7 Lagos';
  if (lower.includes('catedral')) return 'Cerro Catedral';
  if (lower.includes('tronador') || lower.includes('glaciar') || lower.includes('ventisquero')) return 'Cerro Tronador & Glaciares';
  if (lower.includes('circuito-chico') || lower.includes('campanario') || lower.includes('panoramico')) return 'Circuito Chico';
  if (lower.includes('victoria') || lower.includes('arrayanes')) return 'Isla Victoria & Arrayanes';
  if (lower.includes('blest') || lower.includes('cantaros')) return 'Puerto Blest & Cántaros';
  if (lower.includes('san-martin')) return 'San Martín de los Andes';
  if (lower.includes('angostura')) return 'Villa La Angostura';
  if (lower.includes('rafting') || lower.includes('manso')) return 'Rafting Río Manso';
  if (lower.includes('fragua') || lower.includes('cabalgata')) return 'Cabalgata La Fragua';
  if (lower.includes('kayak') || lower.includes('moreno')) return 'Kayak en Lagos Morenos';
  if (lower.includes('cerveza') || lower.includes('patagonia') || lower.includes('gastronom')) return 'Experiencias & Gastronomía';
  if (lower.includes('traslado') || lower.includes('aeropuerto') || lower.includes('flota') || lower.includes('sprinter')) return 'Traslados & Flota';
  if (lower.includes('hero') || lower.includes('banner') || lower.includes('portada')) return 'Banners & Portadas';
  return 'General';
}

// GET all media assets
app.get('/api/media', async (req, res) => {
  try {
    const mediaList = [];
    const customFolders = getMediaFolders();

    // 1. List user uploaded files in data/uploads/
    if (fs.existsSync(UPLOADS_DIR)) {
      const files = fs.readdirSync(UPLOADS_DIR);
      for (const file of files) {
        // Skip thumb files in top list, we link them
        if (file.includes('_thumb.')) continue;
        if (!file.endsWith('.webp')) continue;

        const filePath = path.join(UPLOADS_DIR, file);
        const stats = fs.statSync(filePath);
        const thumbName = file.replace('.webp', '_thumb.webp');
        const hasThumb = fs.existsSync(path.join(UPLOADS_DIR, thumbName));

        mediaList.push({
          id: file,
          name: file,
          url: `/uploads/${file}`,
          thumbUrl: hasThumb ? `/uploads/${thumbName}` : `/uploads/${file}`,
          sizeBytes: stats.size,
          updatedAt: stats.mtime,
          source: 'upload',
          folder: customFolders[file] || inferFolderFromFilename(file)
        });
      }
    }

    // 2. List pre-existing catalog images in public/images/excursiones/
    if (fs.existsSync(PUBLIC_EXCURSIONS_DIR)) {
      const catalogFiles = fs.readdirSync(PUBLIC_EXCURSIONS_DIR);
      for (const file of catalogFiles) {
        if (!file.endsWith('.webp')) continue;
        const filePath = path.join(PUBLIC_EXCURSIONS_DIR, file);
        const stats = fs.statSync(filePath);

        // Format clean label from filename
        const cleanName = file.replace('.webp', '').replace(/-/g, ' ').toUpperCase();

        mediaList.push({
          id: `catalog-${file}`,
          name: cleanName,
          url: `/images/excursiones/${file}`,
          thumbUrl: `/images/excursiones/${file}`,
          sizeBytes: stats.size,
          updatedAt: stats.mtime,
          source: 'catalog',
          folder: customFolders[`catalog-${file}`] || inferFolderFromFilename(file)
        });
      }
    }

    // Sort by recent upload/update first
    mediaList.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    res.json(mediaList);
  } catch (err) {
    console.error('[Server] Error fetching media library:', err);
    res.status(500).json({ error: 'Error al obtener biblioteca de medios' });
  }
});

// POST upload and normalize to WebP + generate thumbnail
app.post('/api/media/upload', requireAuth(['admin', 'operador']), upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se envió ningún archivo de imagen' });
    }

    const targetFolder = (req.body && req.body.folder) ? req.body.folder.trim() : 'General';
    const originalName = req.file.originalname || 'imagen';
    const baseSlug = path.parse(originalName).name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 50);

    const timestamp = Date.now();
    const mainFileName = `gv-${baseSlug}-${timestamp}.webp`;
    const thumbFileName = `gv-${baseSlug}-${timestamp}_thumb.webp`;

    const mainFilePath = path.join(UPLOADS_DIR, mainFileName);
    const thumbFilePath = path.join(UPLOADS_DIR, thumbFileName);

    // 1. Process Main Image with Sharp:
    // Resize down if too big (max 1920 width), convert to WebP quality 85, strip heavy metadata
    const mainMetadata = await sharp(req.file.buffer)
      .resize({ width: 1920, height: 1080, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85, effort: 4 })
      .toFile(mainFilePath);

    // 2. Generate Thumbnail (360x240 cover fit) for the media picker
    await sharp(req.file.buffer)
      .resize({ width: 360, height: 240, fit: 'cover' })
      .webp({ quality: 78, effort: 3 })
      .toFile(thumbFilePath);

    // Save folder mapping
    const customFolders = getMediaFolders();
    customFolders[mainFileName] = targetFolder;
    saveMediaFolders(customFolders);

    console.log(`[Media] Uploaded and normalized: ${mainFileName} (${mainMetadata.size} bytes) in folder "${targetFolder}"`);

    const mediaItem = {
      id: mainFileName,
      name: `${baseSlug}.webp`,
      url: `/uploads/${mainFileName}`,
      thumbUrl: `/uploads/${thumbFileName}`,
      sizeBytes: mainMetadata.size,
      width: mainMetadata.width,
      height: mainMetadata.height,
      updatedAt: new Date().toISOString(),
      source: 'upload',
      folder: targetFolder
    };

    res.json({ success: true, item: mediaItem });
  } catch (err) {
    console.error('[Media] Error processing image:', err);
    res.status(500).json({ error: 'Error al procesar y normalizar la imagen a WebP' });
  }
});

// PATCH move media item to another folder
app.patch('/api/media/:fileId/folder', requireAuth(['admin', 'operador']), (req, res) => {
  try {
    const { fileId } = req.params;
    const { folder } = req.body;
    if (!folder) {
      return res.status(400).json({ error: 'Carpeta requerida' });
    }
    const customFolders = getMediaFolders();
    customFolders[fileId] = folder;
    saveMediaFolders(customFolders);
    res.json({ success: true, fileId, folder });
  } catch (err) {
    console.error('[Media] Error updating media folder:', err);
    res.status(500).json({ error: 'Error al actualizar carpeta' });
  }
});

// DELETE media item
app.delete('/api/media/:filename', requireAuth(['admin', 'operador']), (req, res) => {
  try {
    const { filename } = req.params;
    // Security check: prevent directory traversal
    const safeName = path.basename(filename);
    const filePath = path.join(UPLOADS_DIR, safeName);
    const thumbName = safeName.replace('.webp', '_thumb.webp');
    const thumbPath = path.join(UPLOADS_DIR, thumbName);

    let deleted = false;
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      deleted = true;
    }
    if (fs.existsSync(thumbPath)) {
      fs.unlinkSync(thumbPath);
    }

    if (deleted) {
      res.json({ success: true, message: `Archivo ${safeName} eliminado` });
    } else {
      res.status(404).json({ error: 'Archivo no encontrado en biblioteca' });
    }
  } catch (err) {
    console.error('[Media] Error deleting media file:', err);
    res.status(500).json({ error: 'Error al eliminar archivo de imagen' });
  }
});

// ==========================================
// TICKET ATTACHMENTS API (Real persisted files)
// ==========================================
app.post('/api/attachments/upload', requireAuth(['admin', 'operador', 'asesor']), uploadAttachment.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se envió ningún archivo adjunto' });
    }
    const originalName = req.file.originalname || 'documento';
    const ext = path.extname(originalName).toLowerCase();
    const baseSlug = path.parse(originalName).name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 60) || 'adjunto';
    const storedName = `att-${baseSlug}-${Date.now()}${ext}`;
    const storedPath = path.join(ATTACHMENTS_DIR, storedName);
    fs.writeFileSync(storedPath, req.file.buffer);

    const sizeKB = req.file.size / 1024;
    const formattedSize = sizeKB >= 1024
      ? `${(sizeKB / 1024).toFixed(1)} MB`
      : `${Math.max(1, Math.round(sizeKB))} KB`;

    res.json({
      success: true,
      attachment: {
        name: originalName,
        storedName,
        url: `/attachments/${storedName}`,
        size: formattedSize
      }
    });
  } catch (err) {
    console.error('[Attachments] Error saving attachment:', err);
    res.status(500).json({ error: 'Error al guardar el archivo adjunto' });
  }
});

app.delete('/api/attachments/:filename', requireAuth(['admin', 'operador', 'asesor']), (req, res) => {
  try {
    const safeName = path.basename(req.params.filename);
    const filePath = path.join(ATTACHMENTS_DIR, safeName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    res.json({ success: true });
  } catch (err) {
    console.error('[Attachments] Error deleting attachment:', err);
    res.status(500).json({ error: 'Error al eliminar adjunto' });
  }
});

// ==========================================
// OPERATIONS STATE API (Staff, Travelers, Notifications, Logs)
// ==========================================
app.get('/api/operations-state', requireAuth(), (req, res) => {
  try {
    res.json(getOperationsState());
  } catch (err) {
    res.status(500).json({ error: 'Error al leer estado operativo' });
  }
});

app.put('/api/operations-state/staff', requireAuth(['admin']), (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Lista de personal inválida' });
    }
    const state = getOperationsState();
    state.staff = req.body;
    saveOperationsState(state);
    res.json({ success: true, count: req.body.length });
  } catch (err) {
    res.status(500).json({ error: 'Error al guardar permisos de personal' });
  }
});

app.put('/api/operations-state/travelers', requireAuth(['admin', 'operador', 'asesor']), (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Lista de viajeros inválida' });
    }
    const state = getOperationsState();
    state.travelers = req.body;
    saveOperationsState(state);
    res.json({ success: true, count: req.body.length });
  } catch (err) {
    res.status(500).json({ error: 'Error al guardar descuentos de viajeros' });
  }
});

app.post('/api/operations-state/notifications', requireAuth(), (req, res) => {
  try {
    const notif = req.body;
    if (!notif || !notif.message) {
      return res.status(400).json({ error: 'Notificación inválida' });
    }
    const state = getOperationsState();
    const list = Array.isArray(state.notifications) ? state.notifications : [];
    state.notifications = [notif, ...list].slice(0, 200);
    saveOperationsState(state);
    res.json({ success: true, notification: notif });
  } catch (err) {
    res.status(500).json({ error: 'Error al guardar notificación' });
  }
});

app.post('/api/operations-state/notifications/read-all', requireAuth(), (req, res) => {
  try {
    const state = getOperationsState();
    const list = Array.isArray(state.notifications) ? state.notifications : [];
    state.notifications = list.map(n => ({ ...n, isRead: true }));
    saveOperationsState(state);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar notificaciones' });
  }
});

app.post('/api/operations-state/logs', requireAuth(), (req, res) => {
  try {
    const log = req.body;
    if (!log || !log.action) {
      return res.status(400).json({ error: 'Log inválido' });
    }
    const state = getOperationsState();
    const list = Array.isArray(state.activityLogs) ? state.activityLogs : [];
    state.activityLogs = [log, ...list].slice(0, 300);
    saveOperationsState(state);
    res.json({ success: true, log });
  } catch (err) {
    res.status(500).json({ error: 'Error al guardar log de actividad' });
  }
});

// ==========================================
// STORAGE HEALTH & DIAGNOSTICS
// ==========================================
app.get('/api/health/storage', (req, res) => {
  try {
    const statInfo = (p) => {
      if (!fs.existsSync(p)) return { exists: false };
      const st = fs.statSync(p);
      return { exists: true, sizeBytes: st.size, updatedAt: st.mtime.toISOString() };
    };
    const uploads = fs.existsSync(UPLOADS_DIR)
      ? fs.readdirSync(UPLOADS_DIR).filter(f => f.endsWith('.webp'))
      : [];
    const attachments = fs.existsSync(ATTACHMENTS_DIR)
      ? fs.readdirSync(ATTACHMENTS_DIR)
      : [];
    res.json({
      ok: true,
      dataDir: DATA_DIR,
      excursionsCount: getExcursions().length,
      bookingsCount: getBookings().length,
      uploadsCount: uploads.length,
      attachmentsCount: attachments.length,
      files: {
        excursions: statInfo(EXCURSIONS_FILE),
        siteContent: statInfo(SITE_CONTENT_FILE),
        bookings: statInfo(BOOKINGS_FILE),
        mediaFolders: statInfo(MEDIA_FOLDERS_FILE),
        operationsState: statInfo(OPERATIONS_STATE_FILE),
        kioskPins: statInfo(KIOSK_PINS_FILE)
      }
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ==========================================
// ADMINISTRATIVE BACKUP & RESTORE
// ==========================================
app.get('/api/admin/backup', requireAuth(['admin']), (req, res) => {
  try {
    const backup = {
      timestamp: new Date().toISOString(),
      app: 'Grupo Visión Bariloche',
      excursions: getExcursions(),
      siteContent: getSiteContent(),
      bookings: getBookings(),
      mediaFolders: getMediaFolders(),
      operationsState: getOperationsState(),
      kioskPins: getKioskPins()
    };
    res.setHeader('Content-Disposition', `attachment; filename=grupovision_backup_${Date.now()}.json`);
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify(backup, null, 2));
  } catch (err) {
    console.error('[Backup] Error creating backup:', err);
    res.status(500).json({ error: 'Error al generar backup de datos' });
  }
});

app.post('/api/admin/restore', requireAuth(['admin']), (req, res) => {
  try {
    const { excursions, siteContent, bookings, mediaFolders, operationsState, kioskPins } = req.body;
    if (Array.isArray(excursions) && excursions.length > 0) {
      saveExcursions(excursions);
    }
    if (siteContent && typeof siteContent === 'object') {
      saveSiteContent(siteContent);
    }
    if (Array.isArray(bookings)) {
      saveBookings(bookings);
    }
    if (mediaFolders && typeof mediaFolders === 'object') {
      saveMediaFolders(mediaFolders);
    }
    if (operationsState && typeof operationsState === 'object') {
      saveOperationsState(operationsState);
    }
    if (kioskPins && typeof kioskPins === 'object') {
      saveKioskPins(kioskPins);
    }
    res.json({ success: true, message: 'Copia de seguridad restaurada correctamente' });
  } catch (err) {
    console.error('[Restore] Error restoring backup:', err);
    res.status(500).json({ error: 'Error al restaurar copia de seguridad' });
  }
});

// ==========================================
// PRODUCTION FRONTEND SERVING
// ==========================================
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
}

// SPA Fallback: return index.html for any GET request that doesn't match API or static files
app.use((req, res) => {
  if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads') && !req.path.startsWith('/attachments')) {
    const indexPath = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
  }
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(` Grupo Visión Server Running on Port ${PORT}`);
  console.log(` Persisting data at: ${DATA_DIR}`);
  console.log(` Media uploads at: ${UPLOADS_DIR}`);
  console.log(`=========================================`);
});

