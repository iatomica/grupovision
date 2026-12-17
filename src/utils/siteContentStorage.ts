import { SiteContentData, DEFAULT_SITE_CONTENT } from '../data/siteContentData';
import { getAuthHeaders } from '../data/authUsers';

const SITE_CONTENT_STORAGE_KEY = 'grupovision_site_content_v2';

/**
 * Carga el contenido del sitio sincrónicamente desde localStorage como estado inicial inmediato.
 * Esta función es estrictamente de lectura: NUNCA emite un PUT hacia el backend.
 */
export function loadSiteContent(): SiteContentData {
  try {
    const raw = localStorage.getItem(SITE_CONTENT_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SITE_CONTENT;
    }
    const parsed = JSON.parse(raw);
    if (parsed && parsed.about && parsed.exclusive) {
      return parsed;
    }
    return DEFAULT_SITE_CONTENT;
  } catch (err) {
    console.warn('[SiteContentStorage] Error al leer localStorage, usando valores por defecto:', err);
    return DEFAULT_SITE_CONTENT;
  }
}

/**
 * Sincroniza desde el backend persistido (/api/site-content).
 * Si tiene éxito, actualiza localStorage y devuelve los datos frescos.
 */
export async function fetchSiteContentAsync(): Promise<SiteContentData> {
  try {
    const res = await fetch('/api/site-content', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && data.about && data.exclusive) {
        localStorage.setItem(SITE_CONTENT_STORAGE_KEY, JSON.stringify(data));
        return data;
      }
    }
  } catch (err) {
    console.warn('[SiteContentStorage] No se pudo conectar a la API backend, usando datos locales:', err);
  }
  return loadSiteContent();
}

/**
 * Guarda el contenido del sitio en localStorage y sincroniza con el backend persistente.
 */
export async function saveSiteContent(content: SiteContentData): Promise<boolean> {
  try {
    localStorage.setItem(SITE_CONTENT_STORAGE_KEY, JSON.stringify(content));

    const res = await fetch('/api/site-content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(content)
    });
    if (!res.ok) {
      console.error('[SiteContentStorage] Backend rechazó PUT /api/site-content:', res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[SiteContentStorage] Error al guardar contenido:', err);
    return false;
  }
}

/**
 * Restablece el contenido del sitio a los valores de fábrica.
 */
export async function resetSiteContentToDefault(): Promise<SiteContentData> {
  try {
    const res = await fetch('/api/site-content/reset', {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.content) {
        localStorage.setItem(SITE_CONTENT_STORAGE_KEY, JSON.stringify(data.content));
        return data.content;
      }
    }
  } catch (err) {
    console.warn('[SiteContentStorage] Falló reset vía API, reseteando localmente:', err);
  }

  localStorage.setItem(SITE_CONTENT_STORAGE_KEY, JSON.stringify(DEFAULT_SITE_CONTENT));
  return JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT));
}
