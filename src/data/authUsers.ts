export interface AuthUser {
  id: string;
  username: string;
  email: string;
  name: string;
  role: 'admin' | 'asesor' | 'traveler' | 'operador';
  roleLabel: string;
  defaultView: 'admin-board' | 'advisor-board' | 'traveler-board';
  branch?: string;
  avatar?: string;
  description: string;
}

export interface AuthSession extends AuthUser {
  token: string;
}

const SESSION_STORAGE_KEY = 'grupovision_active_session_v2';
const LEGACY_SESSION_KEY = 'grupovision_active_session_v1';

/**
 * Autentica un usuario contra el backend (/api/auth/login), que valida credenciales
 * en servidor y devuelve un token firmado HMAC-SHA256.
 */
export async function authenticate(identifier: string, passwordAttempt: string): Promise<AuthSession | null> {
  const cleanId = identifier.trim();
  const cleanPass = passwordAttempt.trim();
  if (!cleanId || !cleanPass) return null;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: cleanId, password: cleanPass })
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.user && data.token) {
      return { ...data.user, token: data.token };
    }
    return null;
  } catch (err) {
    console.error('[Auth] Error al conectar con /api/auth/login:', err);
    return null;
  }
}

/**
 * Inicio de sesión rápido exclusivamente en entornos de prueba (gv-pay.iatomica.com / localhost).
 * Obtiene un token HMAC real desde /api/auth/demo-login (bloqueado en producción por el servidor).
 */
export async function authenticateDemo(role: 'admin' | 'asesor'): Promise<AuthSession | null> {
  try {
    const res = await fetch('/api/auth/demo-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.user && data.token) {
      return { ...data.user, token: data.token };
    }
    return null;
  } catch (err) {
    console.error('[Auth] Error en demo-login:', err);
    return null;
  }
}

/**
 * Guarda la sesión activa (con token firmado) para persistencia entre recargas.
 */
export function saveSession(session: AuthSession): void {
  try {
    localStorage.removeItem(LEGACY_SESSION_KEY);
    sessionStorage.removeItem(LEGACY_SESSION_KEY);
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch (e) {
    console.error('Error guardando sesión:', e);
  }
}

/**
 * Recupera la sesión activa actual si existe y contiene token válido.
 */
export function getSavedSession(): AuthSession | null {
  try {
    localStorage.removeItem(LEGACY_SESSION_KEY);
    sessionStorage.removeItem(LEGACY_SESSION_KEY);
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY) || localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.token !== 'string' || !parsed.token) {
      clearSession();
      return null;
    }
    return parsed as AuthSession;
  } catch {
    return null;
  }
}

/**
 * Devuelve el header Authorization Bearer si hay sesión activa.
 */
export function getAuthHeaders(): Record<string, string> {
  const session = getSavedSession();
  if (!session?.token) return {};
  return { Authorization: `Bearer ${session.token}` };
}

/**
 * Cierra la sesión activa del usuario.
 */
export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(LEGACY_SESSION_KEY);
    localStorage.removeItem(LEGACY_SESSION_KEY);
  } catch (e) {
    console.error('Error limpiando sesión:', e);
  }
}
