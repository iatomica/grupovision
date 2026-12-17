import { getAuthHeaders } from '../data/authUsers';

const KIOSK_PINS_STORAGE_KEY = 'gv_kiosk_user_pins_v1';

export const DEFAULT_KIOSK_PIN = '1234';

export type KioskPinsMap = Record<string, string>;

const DEFAULT_PINS_MAP: KioskPinsMap = {
  'thomas@grupovision.tur.ar': DEFAULT_KIOSK_PIN,
  'asesor@grupovision.tur.ar': DEFAULT_KIOSK_PIN,
  'luis@grupovision.tur.ar': DEFAULT_KIOSK_PIN,
  'santiago@grupovision.tur.ar': DEFAULT_KIOSK_PIN
};

export function clearKioskPinsLocal(): void {
  try {
    localStorage.removeItem(KIOSK_PINS_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function loadKioskPinsLocal(): KioskPinsMap {
  if (!getAuthHeaders().Authorization) return {};
  try {
    const raw = localStorage.getItem(KIOSK_PINS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PINS_MAP };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PINS_MAP, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  } catch {
    return { ...DEFAULT_PINS_MAP };
  }
}

export function saveKioskPinsLocal(pins: KioskPinsMap): void {
  try {
    localStorage.setItem(KIOSK_PINS_STORAGE_KEY, JSON.stringify(pins));
  } catch {
    // ignore storage errors
  }
}

export async function fetchKioskPinsAsync(): Promise<KioskPinsMap> {
  const authHeaders = getAuthHeaders();
  if (!authHeaders.Authorization) return {};
  const local = loadKioskPinsLocal();
  try {
    const res = await fetch('/api/kiosk-pins', { cache: 'no-store', headers: authHeaders });
    if (!res.ok) return {};
    const remote = await res.json();
    if (remote && typeof remote === 'object') {
      const merged: KioskPinsMap = { ...DEFAULT_PINS_MAP, ...local, ...remote };
      saveKioskPinsLocal(merged);
      return merged;
    }
    return local;
  } catch {
    return local;
  }
}

export async function verifyKioskPinAsync(
  email: string,
  pin: string
): Promise<{ ok: boolean; error?: string; offline?: boolean }> {
  const cleanPin = pin.replace(/\D/g, '').slice(0, 4);
  if (!/^\d{4}$/.test(cleanPin)) {
    return { ok: false, error: 'El PIN debe tener 4 dígitos numéricos.' };
  }
  try {
    const res = await fetch('/api/kiosk-pins/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({
        email: (email || '').trim().toLowerCase(),
        pin: cleanPin
      })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.ok) {
      return { ok: true };
    }
    return {
      ok: false,
      error:
        data?.error ||
        (res.status === 429
          ? 'Demasiados intentos de PIN. Esperá unos minutos.'
          : 'PIN incorrecto. Si lo olvidaste, pedí un reset al Administrador.')
    };
  } catch {
    return { ok: false, offline: true, error: 'Sin conexión con el servidor.' };
  }
}

export async function updateUserKioskPinAsync(
  email: string,
  newPin: string
): Promise<KioskPinsMap> {
  const emailKey = email.trim().toLowerCase();
  const cleanPin = newPin.replace(/\D/g, '').slice(0, 4);
  if (!emailKey || !/^\d{4}$/.test(cleanPin)) {
    return loadKioskPinsLocal();
  }

  const nextLocal = { ...loadKioskPinsLocal(), [emailKey]: cleanPin };
  if (emailKey === 'thomas@grupovision.tur.ar') {
    nextLocal['asesor@grupovision.tur.ar'] = cleanPin;
  }
  saveKioskPinsLocal(nextLocal);

  try {
    const res = await fetch(`/api/kiosk-pins/${encodeURIComponent(emailKey)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ pin: cleanPin })
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.pins && typeof data.pins === 'object') {
        const synced = { ...DEFAULT_PINS_MAP, ...data.pins };
        saveKioskPinsLocal(synced);
        return synced;
      }
    }
  } catch {
    // Keep local update if offline
  }

  return nextLocal;
}

export function getEffectiveKioskPin(email: string, pinsMap: KioskPinsMap): string {
  const key = (email || '').trim().toLowerCase();
  const pin = key ? pinsMap[key] : undefined;
  return pin && /^\d{4}$/.test(pin) ? pin : DEFAULT_KIOSK_PIN;
}
