import { TravelerUser } from '../data/usersData';
import { UserNotification } from '../components/NotificationsModal';
import { getAuthHeaders } from '../data/authUsers';

export interface PersistedStaffMember {
  id: string;
  name: string;
  role: string;
  branch: string;
  email: string;
  canCreateBookings: boolean;
  canAssignFleet: boolean;
  canModifyRates: boolean;
  canExportReports: boolean;
}

export interface PersistedActivityLog {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  type: 'ticket' | 'discount' | 'auth' | 'system';
}

export interface PersistedOperationsState {
  staff?: PersistedStaffMember[];
  travelers?: TravelerUser[];
  notifications?: UserNotification[];
  activityLogs?: PersistedActivityLog[];
}

export async function fetchOperationsStateAsync(): Promise<PersistedOperationsState | null> {
  const headers = getAuthHeaders();
  if (!headers.Authorization) return null;

  try {
    const res = await fetch('/api/operations-state', {
      cache: 'no-store',
      headers
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn('[OperationsStorage] Error leyendo /api/operations-state:', err);
    return null;
  }
}

export async function saveStaffAsync(staff: PersistedStaffMember[]): Promise<boolean> {
  try {
    const res = await fetch('/api/operations-state/staff', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(staff)
    });
    if (!res.ok) {
      console.error('[OperationsStorage] Backend rechazó PUT /api/operations-state/staff:', res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[OperationsStorage] Error guardando staff:', err);
    return false;
  }
}

export async function saveTravelersAsync(travelers: TravelerUser[]): Promise<boolean> {
  try {
    const res = await fetch('/api/operations-state/travelers', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(travelers)
    });
    if (!res.ok) {
      console.error('[OperationsStorage] Backend rechazó PUT /api/operations-state/travelers:', res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[OperationsStorage] Error guardando travelers:', err);
    return false;
  }
}

export async function pushNotificationAsync(notification: UserNotification): Promise<boolean> {
  const headers = getAuthHeaders();
  if (!headers.Authorization) return false;
  try {
    const res = await fetch('/api/operations-state/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(notification)
    });
    return res.ok;
  } catch (err) {
    console.error('[OperationsStorage] Error guardando notificación:', err);
    return false;
  }
}

export async function markAllNotificationsReadAsync(): Promise<boolean> {
  const headers = getAuthHeaders();
  if (!headers.Authorization) return false;
  try {
    const res = await fetch('/api/operations-state/notifications/read-all', {
      method: 'POST',
      headers
    });
    return res.ok;
  } catch (err) {
    console.error('[OperationsStorage] Error marcando notificaciones leídas:', err);
    return false;
  }
}

export async function pushActivityLogAsync(log: PersistedActivityLog): Promise<boolean> {
  const headers = getAuthHeaders();
  if (!headers.Authorization) return false;
  try {
    const res = await fetch('/api/operations-state/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(log)
    });
    return res.ok;
  } catch (err) {
    console.error('[OperationsStorage] Error guardando log:', err);
    return false;
  }
}
