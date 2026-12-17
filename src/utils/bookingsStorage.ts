import { Booking } from '../components/JiraTicketModal';
import { getAuthHeaders } from '../data/authUsers';

const STORAGE_KEY = 'grupovision_bookings';

export interface UploadedAttachment {
  name: string;
  storedName?: string;
  url: string;
  size: string;
}

/**
 * Carga inicial sincrónica desde localStorage.
 */
export function loadBookings(initialFallback: Booking[] = []): Booking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialFallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (error) {
    console.warn('[BookingsStorage] Error al leer de localStorage:', error);
  }
  return initialFallback;
}

/**
 * Consulta la API persistida (/api/bookings) que escribe en data/bookings.json.
 * Mantiene la persistencia canónica tras redeploys de Coolify o pushes de git.
 */
export async function fetchBookingsAsync(fallback: Booking[] = []): Promise<Booking[]> {
  try {
    const res = await fetch('/api/bookings', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return data;
      }
    }
  } catch (err) {
    console.warn('[BookingsStorage] No se pudo conectar a /api/bookings, usando estado local:', err);
  }
  return loadBookings(fallback);
}

/**
 * Guarda o actualiza una reserva individual en el backend (/api/bookings)
 * y actualiza localStorage de inmediato. Retorna true solo si el backend confirmó.
 */
export async function saveBookingAsync(booking: Booking): Promise<boolean> {
  try {
    const current = loadBookings();
    const idx = current.findIndex(b => b.id === booking.id);
    let updated: Booking[];
    if (idx >= 0) {
      updated = [...current];
      updated[idx] = booking;
    } else {
      updated = [booking, ...current];
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(booking)
    });
    if (!res.ok) {
      console.error('[BookingsStorage] Backend rechazó POST /api/bookings:', res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[BookingsStorage] Error al persistir reserva individual en backend:', err);
    return false;
  }
}

/**
 * Actualiza la lista completa de reservas en el backend de forma atómica.
 */
export async function saveAllBookingsAsync(bookings: Booking[]): Promise<boolean> {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    const res = await fetch('/api/bookings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(bookings)
    });
    if (!res.ok) {
      console.error('[BookingsStorage] Backend rechazó PUT /api/bookings:', res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[BookingsStorage] Error al persistir reservas en backend:', err);
    return false;
  }
}

/**
 * Elimina una reserva individual en el backend (/api/bookings/:id)
 * y actualiza localStorage de inmediato.
 */
export async function deleteBookingAsync(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) {
      console.error('[BookingsStorage] Backend rechazó DELETE /api/bookings:', res.status);
      return false;
    }
    const current = loadBookings();
    const filtered = current.filter(b => b.id !== id && b.code !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (err) {
    console.error('[BookingsStorage] Error al eliminar reserva en backend:', err);
    return false;
  }
}

/**
 * Sube un archivo adjunto real (PDF, imagen, documento) al servidor persistente (/app/data/attachments).
 */
export async function uploadBookingAttachment(file: File): Promise<UploadedAttachment> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/attachments/upload', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: formData
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'No se pudo subir el archivo adjunto.');
  }

  const data = await res.json();
  return data.attachment as UploadedAttachment;
}

/**
 * Elimina un archivo adjunto persistido en el servidor.
 */
export async function deleteBookingAttachment(urlOrFilename: string): Promise<boolean> {
  const filename = urlOrFilename.split('/').pop() || urlOrFilename;
  if (!filename || filename === '#') return true;
  try {
    const res = await fetch(`/api/attachments/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return res.ok;
  } catch {
    return false;
  }
}
