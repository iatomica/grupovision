import { Excursion, EXCURSIONS_DATA, normalizeExcursion } from '../data/excursionsData';
import { getAuthHeaders } from '../data/authUsers';

const STORAGE_KEY = 'grupovision_excursions_catalog_v3';

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  thumbUrl: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  updatedAt: string;
  source: 'catalog' | 'upload';
  folder?: string;
}

/**
 * Carga el catálogo de excursiones sincrónicamente desde localStorage como estado inicial instantáneo.
 * Esta función es estrictamente de lectura: NUNCA emite un PUT hacia el backend.
 */
export function loadExcursions(): Excursion[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return EXCURSIONS_DATA.map(normalizeExcursion);
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map(normalizeExcursion);
    }
    return EXCURSIONS_DATA.map(normalizeExcursion);
  } catch (error) {
    console.warn('[ExcursionsStorage] Error al leer de localStorage, usando datos base:', error);
    return EXCURSIONS_DATA.map(normalizeExcursion);
  }
}

/**
 * Sincroniza desde el backend persistido (/api/excursions).
 * Si tiene éxito, actualiza localStorage y devuelve la lista fresca.
 */
export async function fetchExcursionsAsync(): Promise<Excursion[]> {
  try {
    const res = await fetch('/api/excursions', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const normalized = data.map(normalizeExcursion);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        return normalized;
      }
    }
  } catch (err) {
    console.warn('[ExcursionsStorage] No se pudo conectar a la API backend, usando datos locales:', err);
  }
  return loadExcursions();
}

/**
 * Guarda o actualiza UNA sola excursión en el backend (POST /api/excursions)
 * evitando sobrescribir el resto del catálogo por estados viejos en localStorage.
 */
export async function saveSingleExcursion(excursion: Excursion, nextCatalog?: Excursion[]): Promise<boolean> {
  if (nextCatalog) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCatalog));
    } catch (err) {
      console.warn('[ExcursionsStorage] Error actualizando localStorage:', err);
    }
  }

  try {
    const res = await fetch('/api/excursions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(excursion)
    });
    if (!res.ok) {
      console.error('[ExcursionsStorage] Backend rechazó POST /api/excursions:', res.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error('[ExcursionsStorage] Error persistiendo excursión en backend:', error);
    return false;
  }
}

/**
 * Reordena el catálogo enviando únicamente los IDs en el orden deseado (PATCH /api/excursions/reorder).
 * No sobrescribe precios ni fotos en el servidor.
 */
export async function reorderExcursionsAsync(orderedIds: string[]): Promise<Excursion[] | null> {
  try {
    const res = await fetch('/api/excursions/reorder', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ orderedIds })
    });
    if (!res.ok) {
      console.error('[ExcursionsStorage] Backend rechazó PATCH /api/excursions/reorder:', res.status);
      return null;
    }
    const data = await res.json();
    if (Array.isArray(data.excursions) && data.excursions.length > 0) {
      const normalized = data.excursions.map(normalizeExcursion);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      return normalized;
    }
    return null;
  } catch (error) {
    console.error('[ExcursionsStorage] Error reordenando excursiones:', error);
    return null;
  }
}

/**
 * Elimina UNA sola excursión del backend (DELETE /api/excursions/:id).
 */
export async function deleteSingleExcursion(id: string, nextCatalog?: Excursion[]): Promise<boolean> {
  if (nextCatalog) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCatalog));
    } catch (err) {
      console.warn('[ExcursionsStorage] Error actualizando localStorage:', err);
    }
  }

  try {
    const res = await fetch(`/api/excursions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) {
      console.error('[ExcursionsStorage] Backend rechazó DELETE /api/excursions:', res.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error('[ExcursionsStorage] Error eliminando excursión en backend:', error);
    return false;
  }
}

/**
 * Guarda el catálogo completo de excursiones en localStorage y sincroniza con el backend persistente.
 */
export async function saveExcursions(excursions: Excursion[]): Promise<boolean> {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(excursions));

    const res = await fetch('/api/excursions', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(excursions)
    });
    if (!res.ok) {
      console.error('[ExcursionsStorage] Backend rechazó PUT /api/excursions:', res.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error('[ExcursionsStorage] Error al guardar en storage:', error);
    return false;
  }
}

/**
 * Restaura el catálogo de fábrica (EXCURSIONS_DATA) y limpia las modificaciones locales y del servidor.
 */
export async function resetExcursionsToDefault(): Promise<Excursion[]> {
  try {
    const res = await fetch('/api/excursions/reset', {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const data = await res.json();
      if (data.excursions) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data.excursions));
        return data.excursions;
      }
    }
  } catch (err) {
    console.warn('[ExcursionsStorage] Falló reset vía API, reseteando localmente:', err);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(EXCURSIONS_DATA));
  return [...EXCURSIONS_DATA];
}

// ==========================================
// MEDIA LIBRARY API CLIENT
// ==========================================

/**
 * Obtiene el listado completo de imágenes de la biblioteca multimedia.
 */
export async function fetchMediaLibrary(): Promise<MediaItem[]> {
  try {
    const res = await fetch('/api/media', { cache: 'no-store' });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.error('[MediaLibrary] Error consultando /api/media:', err);
  }
  return [];
}

/**
 * Sube una imagen al servidor, donde Sharp la convierte a WebP y genera thumbnail.
 */
export async function uploadMediaImage(file: File, folder?: string): Promise<MediaItem> {
  const formData = new FormData();
  formData.append('image', file);
  if (folder) {
    formData.append('folder', folder);
  }

  const res = await fetch('/api/media/upload', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: formData
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Error al subir y procesar la imagen a WebP');
  }

  const result = await res.json();
  return result.item;
}

/**
 * Elimina una imagen subida por el usuario de la biblioteca.
 */
export async function deleteMediaImage(filename: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/media/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return res.ok;
  } catch (err) {
    console.error('[MediaLibrary] Error al eliminar archivo:', err);
    return false;
  }
}
