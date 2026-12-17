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

export function loadKioskPinsLocal(): KioskPinsMap {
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
  const local = loadKioskPinsLocal();
  try {
    const res = await fetch('/api/kiosk-pins', { cache: 'no-store' });
    if (!res.ok) return local;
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
