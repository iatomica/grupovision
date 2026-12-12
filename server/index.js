import express from 'express';
import cors from 'cors';
import multer from 'multer';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { registerPaywayRoutes } from './payway.js';
import { registerMailerRoutes, sendOperationEmailsAsync } from './mailer.js';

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
const PUBLIC_EXCURSIONS_DIR = path.resolve(__dirname, '../public/images/excursiones');
const DIST_DIR = path.resolve(__dirname, '../dist');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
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
  const tempPath = `${KIOSK_PINS_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(pinsMap, null, 2), 'utf8');
  fs.renameSync(tempPath, KIOSK_PINS_FILE);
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

// Helper to write excursions atomically
function saveExcursions(data) {
  const tempPath = `${EXCURSIONS_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, EXCURSIONS_FILE);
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
  const tempPath = `${SITE_CONTENT_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, SITE_CONTENT_FILE);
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
  const tempPath = `${BOOKINGS_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, BOOKINGS_FILE);
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Static file hosting
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/images', express.static(path.resolve(__dirname, '../public/images')));

// Multer in-memory storage for instant Sharp processing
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

// ==========================================
// HEALTH CHECK (Used by Tablet Kiosk Heartbeat)
// ==========================================
app.get('/api/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, timestamp: Date.now() });
});

// ==========================================
// KIOSK STAFF PINS API (Per-User Assigned / Reset by Admin)
// ==========================================
app.get('/api/kiosk-pins', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    res.json(getKioskPins());
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener PINs de kiosco' });
  }
});

app.put('/api/kiosk-pins/:email', (req, res) => {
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
app.put('/api/excursions', (req, res) => {
  try {
    const data = req.body;
    if (!Array.isArray(data)) {
      return res.status(400).json({ error: 'El cuerpo debe ser una lista de excursiones' });
    }
    saveExcursions(data);
    res.json({ success: true, count: data.length });
  } catch (err) {
    res.status(500).json({ error: 'Error al guardar excursiones' });
  }
});

// POST save or update single excursion
app.post('/api/excursions', (req, res) => {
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

// DELETE single excursion
app.delete('/api/excursions/:id', (req, res) => {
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
app.post('/api/excursions/reset', (req, res) => {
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
app.put('/api/site-content', (req, res) => {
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
app.post('/api/site-content/reset', (req, res) => {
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

// GET all bookings
app.get('/api/bookings', (req, res) => {
  try {
    const bookings = getBookings();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener reservas' });
  }
});

// POST create or upsert a booking
app.post('/api/bookings', (req, res) => {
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
      bookings.unshift(newBooking);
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
app.put('/api/bookings', (req, res) => {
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
app.delete('/api/bookings/:id', (req, res) => {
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
// PAYWAY PAYMENT GATEWAY API (Direct & Tokenized)
// ==========================================
registerPaywayRoutes(app, { getBookings, saveBookings, getExcursions });

// ==========================================
// EMAIL NOTIFICATIONS API (Resend)
// ==========================================
registerMailerRoutes(app, { getBookings, saveBookings });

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
    fs.writeFileSync(MEDIA_FOLDERS_FILE, JSON.stringify(folders, null, 2), 'utf8');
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
app.post('/api/media/upload', upload.single('image'), async (req, res) => {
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
app.patch('/api/media/:fileId/folder', (req, res) => {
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
app.delete('/api/media/:filename', (req, res) => {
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
// ADMINISTRATIVE BACKUP & RESTORE
// ==========================================
app.get('/api/admin/backup', (req, res) => {
  try {
    const backup = {
      timestamp: new Date().toISOString(),
      app: 'Grupo Visión Bariloche',
      excursions: getExcursions(),
      siteContent: getSiteContent()
    };
    res.setHeader('Content-Disposition', `attachment; filename=grupovision_backup_${Date.now()}.json`);
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify(backup, null, 2));
  } catch (err) {
    console.error('[Backup] Error creating backup:', err);
    res.status(500).json({ error: 'Error al generar backup de datos' });
  }
});

app.post('/api/admin/restore', (req, res) => {
  try {
    const { excursions, siteContent } = req.body;
    if (Array.isArray(excursions) && excursions.length > 0) {
      saveExcursions(excursions);
    }
    if (siteContent && typeof siteContent === 'object') {
      saveSiteContent(siteContent);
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
  if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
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

