import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { 
  Compass, 
  Anchor, 
  Mountain, 
  Utensils, 
  Search, 
  Calendar, 
  Users, 
  MapPin, 
  Wind, 
  Thermometer, 
  CheckCircle2, 
  ArrowUpRight, 
  ChevronRight, 
  ShieldCheck, 
  Star, 
  Phone, 
  Mail, 
  Sparkles,
  CreditCard,
  X,
  Clock,
  Award,
  Car,
  MessageCircle,
  Building2,
  Globe,
  Info,
  Map,
  Menu,
  Lock,
  LogOut,
  User,
  Check,
  Plus,
  Filter,
  FileText,
  QrCode,
  DollarSign,
  TrendingUp,
  Sliders,
  ChevronLeft,
  ArrowRight,
  UserCheck,
  Settings,
  Shield,
  Edit3,
  Inbox,
  MessageSquare,
  Truck,
  CheckCircle,
  Bell,
  Paperclip,
  Tag,
  AtSign,
  CalendarDays,
  Image as ImageIcon,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  ChevronDown,
  Trash2,
  Ticket,
  RefreshCw,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { EXCURSIONS_DATA, Excursion } from './data/excursionsData';
import { authenticate, authenticateDemo, saveSession, getSavedSession, clearSession, getAuthHeaders } from './data/authUsers';
import { 
  LanguageCode, 
  LANGUAGES, 
  UI_TRANSLATIONS, 
  getExcursionPrice, 
  getExcursionChildPrice,
  getExcursionSeniorPrice,
  getExcursionContent 
} from './data/translations';
import { loadExcursions, saveSingleExcursion, deleteSingleExcursion, reorderExcursionsAsync, resetExcursionsToDefault, fetchExcursionsAsync } from './utils/excursionsStorage';
import { JiraTicketModal, Booking, TicketComment } from './components/JiraTicketModal';
import { loadBookings, fetchBookingsAsync, saveBookingAsync, deleteBookingAsync, clearBookingsLocal } from './utils/bookingsStorage';
import {
  DEFAULT_KIOSK_PIN,
  KioskPinsMap,
  loadKioskPinsLocal,
  clearKioskPinsLocal,
  fetchKioskPinsAsync,
  updateUserKioskPinAsync,
  getEffectiveKioskPin
} from './utils/kioskPinsStorage';
import {
  fetchOperationsStateAsync,
  saveStaffAsync,
  saveTravelersAsync,
  pushNotificationAsync,
  markAllNotificationsReadAsync,
  pushActivityLogAsync
} from './utils/operationsStorage';
import { DeleteBookingConfirmModal } from './components/DeleteBookingConfirmModal';
import { ManageBookingModal } from './components/ManageBookingModal';
import { NotificationsModal, UserNotification } from './components/NotificationsModal';
import { TravelerUser, INITIAL_TRAVELERS } from './data/usersData';
import { TravelerDashboard } from './components/TravelerDashboard';
import { AdvisorDashboard } from './components/AdvisorDashboard';
import { KioskErrorBoundary } from './components/KioskErrorBoundary';
import { AdminPromosExcursions } from './components/AdminPromosExcursions';
import { AdminAnalyticsReports } from './components/AdminAnalyticsReports';
import { AdminSiteContent } from './components/AdminSiteContent';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { TopSuggestionsBanner } from './components/TopSuggestionsBanner';
import { SiteContentData, DEFAULT_SITE_CONTENT } from './data/siteContentData';
import { loadSiteContent, saveSiteContent, resetSiteContentToDefault, fetchSiteContentAsync } from './utils/siteContentStorage';
import { PublicExcursionCalendar } from './components/PublicExcursionCalendar';
import { ManualPassengerModal } from './components/ManualPassengerModal';
import { AdminCalendarOperations } from './components/AdminCalendarOperations';
import { PickupMapSection } from './components/PickupMapSection';
import { getNextAvailableDeparture } from './utils/calendarCapacity';
import { PaywayPaymentModal } from './components/PaywayPaymentModal';

interface SystemActivityLog {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  type: 'ticket' | 'discount' | 'auth' | 'system';
}

const INITIAL_ACTIVITY_LOGS: SystemActivityLog[] = [
  { id: 'log-1', user: 'Luis (Admin)', action: 'Configuró 15% OFF en Excursión Camino 7 Lagos', timestamp: 'Hace 25 min', type: 'discount' },
  { id: 'log-2', user: 'Thomas (Asesor)', action: 'Asignó 15% de descuento exclusivo a Carolina Rossi', timestamp: 'Hace 45 min', type: 'discount' },
  { id: 'log-3', user: 'Carolina Rossi (Viajero)', action: 'Emitió solicitud de paquete VIP en Refugio Roca Negra', timestamp: 'Hace 1 hora', type: 'ticket' },
  { id: 'log-4', user: 'Santiago (Logística)', action: 'Asignó Van Sprinter AE-829-GV al ticket GV-8492', timestamp: 'Hace 2 horas', type: 'ticket' }
];

interface StaffMember {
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

const INITIAL_STAFF: StaffMember[] = [
  {
    id: 'st-1',
    name: 'Luis González',
    role: 'Administrador General',
    branch: 'San Martín 398 (Casa Central)',
    email: 'luis@grupovision.tur.ar',
    canCreateBookings: true,
    canAssignFleet: false,
    canModifyRates: true,
    canExportReports: true
  },
  {
    id: 'st-2',
    name: 'Thomas González',
    role: 'Asesor Comercial Senior',
    branch: 'Operativa de Montaña',
    email: 'thomas@grupovision.tur.ar',
    canCreateBookings: false,
    canAssignFleet: true,
    canModifyRates: false,
    canExportReports: false
  },
  {
    id: 'st-3',
    name: 'Santiago González',
    role: 'Jefe de Logística & Flota',
    branch: 'San Martín 398 (Casa Central)',
    email: 'santiago@grupovision.tur.ar',
    canCreateBookings: true,
    canAssignFleet: true,
    canModifyRates: true,
    canExportReports: true
  }
];

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b-101',
    code: 'GV-8492',
    customerName: 'Carolina & Mateo González',
    customerEmail: 'carolina.gonzalez@gmail.com',
    customerPhone: '+54 9 11 5829-4012',
    excursionTitle: 'Camino de los 7 Lagos - San Martín de los Andes',
    date: '2026-08-25',
    guests: 2,
    totalPriceUSD: 150000,
    pickupLocation: 'Hotel Llao Llao Resort & Spa',
    status: 'CONFIRMADA',
    ticketType: 'Reserva',
    priority: 'VIP',
    assignedGuide: 'Marcos González (Guía AAGM)',
    assignedVehicle: 'Van Sprinter AE-829-GV',
    operatorNotes: 'Pasajeros requieren almuerzo vegetariano en San Martín.',
    createdAt: '2026-08-22 14:30',
    comments: [
      {
        id: 'c-1',
        authorName: 'Gonzalo González',
        authorEmail: 'logistica@grupovision.tur.ar',
        avatar: 'GG',
        content: '@Lucía González por favor verificar confirmación de almuerzo vegetariano en parador.',
        createdAt: 'Hace 1 hora',
        mentions: ['lucia.g@grupovision.tur.ar']
      }
    ],
    attachments: [
      { name: 'Voucher_Confirmacion_GV8492.pdf', url: '#', size: '240 KB' }
    ]
  },
  {
    id: 'b-102',
    code: 'GV-9104',
    customerName: 'Santiago Giménez',
    customerEmail: 'santiago.g@techpatagonia.io',
    customerPhone: '+54 9 294 412-9988',
    excursionTitle: 'Refugio Roca Negra',
    date: '2026-08-24',
    guests: 4,
    totalPriceUSD: 960000,
    pickupLocation: 'Alma del Lago Suites (Av. Bustillo 1.150)',
    status: 'CONFIRMADA',
    ticketType: 'VIP',
    priority: 'ALTA',
    assignedGuide: 'Lucía González (WFR)',
    assignedVehicle: 'Hilux 4x4 AF-302-RO',
    operatorNotes: 'Turno Nocturno con Cena Fondue.',
    createdAt: '2026-08-23 09:15',
    comments: [
      {
        id: 'c-2',
        authorName: 'Marcos González',
        authorEmail: 'marcos.g@grupovision.tur.ar',
        avatar: 'MG',
        content: '@Gonzalo González Hilux 4x4 equipada con raquetas y cadenas lista para el ascenso nocturno.',
        createdAt: 'Hace 45 min',
        mentions: ['logistica@grupovision.tur.ar']
      }
    ],
    attachments: [
      { name: 'Hoja_Ruta_RocaNegra.pdf', url: '#', size: '180 KB' }
    ]
  },
  {
    id: 'b-103',
    code: 'GV-7721',
    customerName: 'Dr. Alejandro Fernández',
    customerEmail: 'a.fernandez@medisur.org',
    customerPhone: '+54 9 351 690-1122',
    excursionTitle: 'Cerro Tronador y Glaciares',
    date: '2026-08-26',
    guests: 3,
    totalPriceUSD: 180000,
    pickupLocation: 'Hotel Panamericano Bariloche',
    status: 'COTIZACION',
    ticketType: 'Consulta',
    priority: 'NORMAL',
    assignedGuide: 'Pendiente de asignación',
    assignedVehicle: 'Minibus Iveco Daily',
    operatorNotes: 'Cotización enviada con opción de almuerzo en Pampa Linda.',
    createdAt: '2026-08-23 11:40',
    comments: [],
    attachments: []
  },
  {
    id: 'b-104',
    code: 'GV-6602',
    customerName: 'Valeria & Tomás Larrea',
    customerEmail: 'valeria.larrea@outlook.com',
    customerPhone: '+54 9 11 4091-8833',
    excursionTitle: 'Cabalgata " La Fragua "',
    date: '2026-08-27',
    guests: 2,
    totalPriceUSD: 170000,
    pickupLocation: 'Design Suites Bariloche',
    status: 'BACKLOG',
    ticketType: 'Logística',
    priority: 'NORMAL',
    assignedGuide: 'Don Celso (Capataz)',
    assignedVehicle: 'Van H1 Hyundai',
    operatorNotes: 'Consulta recibida por formulario web. Contactar por WPP.',
    createdAt: '2026-08-23 15:20',
    comments: [],
    attachments: []
  }
];

const INITIAL_NOTIFICATIONS: UserNotification[] = [
  {
    id: 'notif-1',
    recipientEmail: 'lucia.g@grupovision.tur.ar',
    senderName: 'Gonzalo González',
    ticketCode: 'GV-8492',
    ticketId: 'b-101',
    message: 'te mencionó en el ticket GV-8492: "@Lucía González por favor verificar confirmación de almuerzo vegetariano"',
    createdAt: 'Hace 1 hora',
    isRead: false
  },
  {
    id: 'notif-2',
    recipientEmail: 'lucia.g@grupovision.tur.ar',
    senderName: 'Marcos González',
    ticketCode: 'GV-9104',
    ticketId: 'b-102',
    message: 'actualizó el ticket GV-9104 con unidades Hilux 4x4 para ascenso nocturno',
    createdAt: 'Hace 45 min',
    isRead: false
  }
];

export default function App() {
  // Navigation & User Auth States
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'admin-board' | 'traveler-board' | 'advisor-board'>('landing');
  const [userRole, setUserRole] = useState<'admin' | 'asesor' | 'traveler' | 'operador' | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [userEmail, setUserEmail] = useState<string>('');

  // Login Form States (Credenciales usuario / contraseña)
  const [loginIdentifier, setLoginIdentifier] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  // Restore saved session on mount if present (auto-boot Kiosk tablets directly into advisor-board)
  useEffect(() => {
    const saved = getSavedSession();
    if (saved) {
      setUserRole(saved.role);
      setUserName(saved.name);
      setUserEmail(saved.email);
      if (saved.role === 'asesor') {
        setCurrentView('advisor-board');
      }
    }
  }, []);

  const [adminTab, setAdminTab] = useState<'promos' | 'content' | 'kanban' | 'staff' | 'analytics'>('promos');
  const [operationsSubView, setOperationsSubView] = useState<'calendar' | 'kanban' | 'vouchers'>('calendar');
  const [isManageBookingOpen, setIsManageBookingOpen] = useState(false);
  const [manageBookingInitialCode, setManageBookingInitialCode] = useState('');
  const [bannerVoucherInput, setBannerVoucherInput] = useState('');
  const [voucherSearchQuery, setVoucherSearchQuery] = useState('');
  const [voucherStatusFilter, setVoucherStatusFilter] = useState<string>('TODOS');
  const [isManualBookingModalOpen, setIsManualBookingModalOpen] = useState(false);
  const [manualModalDefaultDate, setManualModalDefaultDate] = useState<string | undefined>(undefined);
  const [manualModalDefaultExcursionId, setManualModalDefaultExcursionId] = useState<string | undefined>(undefined);

  // Dynamic Data States (Real-time Global Sync con Backend API y LocalStorage)
  const [excursionsList, setExcursionsList] = useState<Excursion[]>(() => loadExcursions());
  const [siteContent, setSiteContent] = useState<SiteContentData>(() => loadSiteContent());
  const [travelersList, setTravelersList] = useState<TravelerUser[]>(INITIAL_TRAVELERS);
  const [activityLogs, setActivityLogs] = useState<SystemActivityLog[]>(INITIAL_ACTIVITY_LOGS);

  const knownBookingIdsRef = useRef<Set<string>>(new Set());
  const bookingsHydratedRef = useRef<boolean>(false);

  // Sync persisted operations state (staff, travelers, notifications, activityLogs)
  const syncOperationsStateFromServer = async () => {
    const ops = await fetchOperationsStateAsync();
    if (!ops) return;
    if (Array.isArray(ops.staff) && ops.staff.length > 0) setStaffList(ops.staff);
    if (Array.isArray(ops.travelers) && ops.travelers.length > 0) setTravelersList(ops.travelers);
    if (Array.isArray(ops.notifications) && ops.notifications.length > 0) setNotifications(ops.notifications);
    if (Array.isArray(ops.activityLogs) && ops.activityLogs.length > 0) setActivityLogs(ops.activityLogs);
  };

  // Silent server refresh helper (used by Kiosk on idle & network reconnect)
  const refreshCatalogFromServer = useCallback(() => {
    fetchExcursionsAsync().then(fresh => {
      if (fresh && fresh.length > 0) {
        setExcursionsList(fresh);
      }
    });
    fetchBookingsAsync(INITIAL_BOOKINGS).then(freshBookings => {
      if (Array.isArray(freshBookings)) {
        knownBookingIdsRef.current = new Set(freshBookings.map(b => b.id));
        bookingsHydratedRef.current = true;
        setBookings(freshBookings);
      }
    });
  }, []);

  // Sync all data from persistent API (on mount & after backup restore)
  const syncAllFromServer = async () => {
    const [freshExcursions, freshContent, freshBookings] = await Promise.all([
      fetchExcursionsAsync(),
      fetchSiteContentAsync(),
      fetchBookingsAsync(INITIAL_BOOKINGS)
    ]);
    if (freshExcursions && freshExcursions.length > 0) setExcursionsList(freshExcursions);
    if (freshContent && freshContent.about) setSiteContent(freshContent);
    if (Array.isArray(freshBookings)) {
      knownBookingIdsRef.current = new Set(freshBookings.map(b => b.id));
      bookingsHydratedRef.current = true;
      setBookings(freshBookings);
    }
    await syncOperationsStateFromServer();
  };

  // Helper to append and persist activity logs
  const appendActivityLog = (entry: Omit<SystemActivityLog, 'id' | 'timestamp'> & { timestamp?: string }) => {
    const log: SystemActivityLog = {
      id: `log-${Date.now().toString().slice(-6)}`,
      timestamp: entry.timestamp || new Date().toLocaleString('es-AR'),
      user: entry.user,
      action: entry.action,
      type: entry.type
    };
    setActivityLogs(prev => [log, ...prev]);
    pushActivityLogAsync(log);
  };

  // Sync fresh excursions, site content, bookings and operations state on mount
  const [paywayQrReturnStatus, setPaywayQrReturnStatus] = useState<'success' | 'cancel' | null>(null);

  useEffect(() => {
    syncAllFromServer();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qrStatus = params.get('payway_qr');
      const voucherParam = params.get('voucher');
      if (qrStatus === 'success' || qrStatus === 'cancel') {
        setPaywayQrReturnStatus(qrStatus);
        params.delete('payway_qr');
      }
      if (voucherParam) {
        setManageBookingInitialCode(voucherParam.trim().toUpperCase());
        setIsManageBookingOpen(true);
        params.delete('voucher');
      }
      if (qrStatus === 'success' || qrStatus === 'cancel' || voucherParam) {
        const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
      }
    }
  }, []);

  // Live polling for Admin & Advisor panels so online Payway payments arrive immediately without F5
  useEffect(() => {
    if (currentView !== 'admin-board' && currentView !== 'advisor-board') return;

    let cancelled = false;
    const syncBookingsFromServer = async () => {
      try {
        const authHeaders = getAuthHeaders();
        if (!authHeaders.Authorization) return;
        const res = await fetch('/api/bookings', { cache: 'no-store', headers: authHeaders });
        if (!res.ok || cancelled) return;
        const freshList: Booking[] = await res.json();
        if (!Array.isArray(freshList) || cancelled) return;

        if (bookingsHydratedRef.current) {
          const incoming = freshList.filter(b => b.id && !knownBookingIdsRef.current.has(b.id));
          if (incoming.length > 0) {
            incoming.forEach(nb => {
              knownBookingIdsRef.current.add(nb.id);
              const isPayway = nb.paymentDetails?.gateway === 'Payway' ||
                nb.source === 'mostrador-san-martin-payway' ||
                (nb.paymentMethod || '').toLowerCase().includes('payway');

              setNotifications(prev => {
                if (prev.some(n => n.ticketId === nb.id)) return prev;
                return [{
                  id: `n-live-${nb.id}`,
                  recipientEmail: 'admin@grupovision.tur.ar',
                  senderName: nb.customerName || 'Pasajero Web',
                  ticketCode: nb.code,
                  ticketId: nb.id,
                  message: isPayway
                    ? `pagó online vía Payway (${nb.paymentDetails?.cardBrand || 'Tarjeta'} •••• ${nb.paymentDetails?.lastFourDigits || nb.paymentDetails?.lastFour || '****'}) su reserva de "${nb.excursionTitle}" (${nb.guests} pax) el ${nb.date}.`
                    : `nueva reserva ingresada para "${nb.excursionTitle}" (${nb.guests} pax) el ${nb.date}.`,
                  createdAt: 'Recién',
                  isRead: false
                }, ...prev];
              });

              if (currentView === 'admin-board') {
                setLiveAdminAlert({
                  code: nb.code,
                  customerName: nb.customerName,
                  excursionTitle: nb.excursionTitle,
                  date: nb.date,
                  guests: nb.guests,
                  total: nb.totalPriceUSD,
                  source: isPayway ? 'Payway Online' : (nb.source === 'mostrador-san-martin' ? 'Mostrador Asesor' : 'Web')
                });
              }
            });
          }
        } else {
          knownBookingIdsRef.current = new Set(freshList.map(b => b.id));
          bookingsHydratedRef.current = true;
        }

        localStorage.setItem('grupovision_bookings', JSON.stringify(freshList));
        setBookings(freshList);
      } catch {
        // Silent retry on next interval
      }
    };

    syncBookingsFromServer();
    const intervalId = setInterval(syncBookingsFromServer, 15000);
    const onFocus = () => syncBookingsFromServer();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncBookingsFromServer();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [currentView]);

  // Language & Internationalization State
  const [currentLang, setCurrentLang] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('grupovision_lang') as LanguageCode;
    return (saved === 'es' || saved === 'en' || saved === 'pt') ? saved : 'es';
  });

  const handleLanguageChange = (lang: LanguageCode) => {
    setCurrentLang(lang);
    localStorage.setItem('grupovision_lang', lang);
  };

  const t = UI_TRANSLATIONS[currentLang];

  // Landing & Catalog States
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 6;

  const getTomorrowDateStr = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const [activeExcursion, setActiveExcursion] = useState<Excursion | null>(null);
  const [selectedShiftId, setSelectedShiftId] = useState<string | null>(null);
  const [modalPassengers, setModalPassengers] = useState<number>(2);
  const [modalChildPassengers, setModalChildPassengers] = useState<number>(0);
  const [modalSeniorPassengers, setModalSeniorPassengers] = useState<number>(0);
  const [modalInfantPassengers, setModalInfantPassengers] = useState<number>(0);
  const [modalSelectedDate, setModalSelectedDate] = useState<string>(getTomorrowDateStr);
  const [modalActivePhoto, setModalActivePhoto] = useState<string | null>(null);
  const [modalStep, setModalStep] = useState<1 | 2 | 3>(1);
  const [isExcursionModalOpen, setIsExcursionModalOpen] = useState(false);
  const [isPaywayModalOpen, setIsPaywayModalOpen] = useState(false);
  const [paywayInitialMode, setPaywayInitialMode] = useState<'card' | 'qr'>('card');
  const [isBannerCollapsed, setIsBannerCollapsed] = useState(false);
  const [isOfficeModalOpen, setIsOfficeModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Operations & Jira Ticket States
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings(INITIAL_BOOKINGS));

  // Helper to open modal with preselected shift and next available departure
  const handleOpenExcursionModal = (item: Excursion) => {
    setActiveExcursion(item);
    setModalActivePhoto(null);
    setModalStep(1);
    const nextDep = getNextAvailableDeparture(item, bookings);
    const initialDate = nextDep ? nextDep.dateStr : getTomorrowDateStr();
    setModalSelectedDate(initialDate);
    const firstEnabledWithSpots = item.shifts?.find(s => s.enabled && s.availableSpots > 0);
    const firstEnabled = item.shifts?.find(s => s.enabled);
    setSelectedShiftId(firstEnabledWithSpots ? firstEnabledWithSpots.id : firstEnabled ? firstEnabled.id : null);
    setModalPassengers(2);
    setModalChildPassengers(0);
    setModalSeniorPassengers(0);
    setModalInfantPassengers(0);
    setIsExcursionModalOpen(true);
  };

  const handleSaveManualBooking = (newB: Booking) => {
    saveBookingAsync(newB).then(ok => {
      if (!ok) {
        alert('No se pudo confirmar el guardado de la reserva en el servidor. Verificá tu sesión y conexión.');
      }
    });
    setBookings(prev => [newB, ...prev]);

    appendActivityLog({
      user: userName || 'Administrador Mostrador',
      action: `Registró por mostrador a ${newB.customerName} (${newB.guests} pax) en "${newB.excursionTitle}" para el ${newB.date} (${newB.shiftName || newB.shiftTime || 'Salida confirmada'}). Ticket: ${newB.code}`,
      type: 'ticket'
    });
  };

  const [staffList, setStaffList] = useState<StaffMember[]>(INITIAL_STAFF);
  const [kioskPins, setKioskPins] = useState<KioskPinsMap>(() => loadKioskPinsLocal());
  const [pinDrafts, setPinDrafts] = useState<Record<string, string>>({});
  const [pinSavedEmail, setPinSavedEmail] = useState<string | null>(null);

  const refreshKioskPinsFromServer = useCallback(async () => {
    if (!getAuthHeaders().Authorization) return;
    const remotePins = await fetchKioskPinsAsync();
    if (Object.keys(remotePins).length > 0) {
      setKioskPins(remotePins);
    }
  }, []);

  useEffect(() => {
    if (userRole === 'admin') {
      refreshKioskPinsFromServer();
    }
  }, [userRole, refreshKioskPinsFromServer]);

  const handleAdminAssignKioskPin = async (staffEmail: string, staffName: string, nextPin: string) => {
    const cleanPin = nextPin.replace(/\D/g, '').slice(0, 4);
    if (!/^\d{4}$/.test(cleanPin)) return;
    const updated = await updateUserKioskPinAsync(staffEmail, cleanPin);
    setKioskPins(updated);
    setPinDrafts(prev => ({ ...prev, [staffEmail.toLowerCase()]: '' }));
    setPinSavedEmail(staffEmail.toLowerCase());
    window.setTimeout(() => {
      setPinSavedEmail(prev => (prev === staffEmail.toLowerCase() ? null : prev));
    }, 2500);
    setActivityLogs(prev => [
      {
        id: `log-${Date.now().toString().slice(-4)}`,
        user: userName || 'Administrador General',
        action: `Actualizó/reseteó el PIN de Kiosco de ${staffName} (${staffEmail})`,
        timestamp: 'Justo ahora',
        type: 'system'
      },
      ...prev
    ]);
  };
  const [selectedTicket, setSelectedTicket] = useState<Booking | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [ticketToDelete, setTicketToDelete] = useState<Booking | null>(null);
  const [isDeletingTicket, setIsDeletingTicket] = useState<boolean>(false);

  // Notifications System States
  const [notifications, setNotifications] = useState<UserNotification[]>(INITIAL_NOTIFICATIONS);
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] = useState(false);
  const [liveAdminAlert, setLiveAdminAlert] = useState<{
    code: string;
    customerName: string;
    excursionTitle: string;
    date: string;
    guests: number;
    total: number;
    source: string;
  } | null>(null);

  // New Booking Modal Form
  const [isNewBookingModalOpen, setIsNewBookingModalOpen] = useState(false);
  const [newBookingData, setNewBookingData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    excursionTitle: excursionsList[0]?.title || 'Refugio Roca Negra',
    date: '',
    guests: 2,
    pickupLocation: '',
    notes: '',
    ticketType: 'Reserva' as const,
    priority: 'NORMAL' as const
  });

  // Filter Categories Dynamically (Hides Empty Categories with 0 Services)
  const availableCategories = useMemo(() => {
    const presentSet = new Set(excursionsList.map(e => e.category));
    const categoryOrder = [
      'Todas', 
      'Tradicional', 
      'Aventura', 
      'Navegación', 
      'Experiencias', 
      'Traslados', 
      'Invierno', 
      'Verano', 
      'Alquileres',
      'Fuera de Temporada'
    ];
    return categoryOrder.filter(cat => cat === 'Todas' || presentSet.has(cat as any));
  }, [excursionsList]);

  // Filtered Excursions (Multilingual search support & only published in public catalog, unless Fuera de Temporada for advance planning)
  const filteredExcursions = useMemo(() => {
    return excursionsList.filter(item => {
      // Keep Fuera de Temporada visible even if paused so visitors can plan in advance
      const isOffSeason = item.category === 'Fuera de Temporada';
      if (item.isPublished === false && !isOffSeason) return false;
      const matchesCategory = selectedCategory === 'Todas' || item.category === selectedCategory;
      const content = getExcursionContent(item, currentLang);
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        !q ||
        content.title.toLowerCase().includes(q) || 
        content.description.toLowerCase().includes(q) ||
        (content.fullDetails && content.fullDetails.toLowerCase().includes(q)) ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [excursionsList, selectedCategory, searchQuery, currentLang]);

  const totalPages = Math.max(1, Math.ceil(filteredExcursions.length / itemsPerPage));
  const paginatedExcursions = useMemo(() => {
    return filteredExcursions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredExcursions, currentPage, itemsPerPage]);

  const unreadNotificationsCount = useMemo(() => {
    return notifications.filter(n => !n.isRead).length;
  }, [notifications]);

  // Handlers for Filtering
  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  // Scroll listener for Modal Collapsible Header Banner
  const handleModalScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    setIsBannerCollapsed(scrollTop > 50);
  };

  // Handler for Form Login with Credentials (Usuario y Contraseña -> Backend HMAC Auth)
  const handleFormLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);

    const authenticatedUser = await authenticate(loginIdentifier, loginPassword);

    if (!authenticatedUser) {
      setIsLoggingIn(false);
      setLoginError('Credenciales incorrectas. Verificá tu usuario o correo corporativo y contraseña.');
      return;
    }

    // Establecer estado de usuario y guardar sesión firmada
    setUserRole(authenticatedUser.role);
    setUserName(authenticatedUser.name);
    setUserEmail(authenticatedUser.email);
    saveSession(authenticatedUser);

    await syncAllFromServer();
    if (authenticatedUser.role === 'admin') {
      await refreshKioskPinsFromServer();
    }

    appendActivityLog({
      user: `${authenticatedUser.name} (${authenticatedUser.roleLabel})`,
      action: `Inició sesión en el sistema (${authenticatedUser.branch || 'Acceso web'})`,
      type: 'auth'
    });

    setIsLoggingIn(false);
    setLoginIdentifier('');
    setLoginPassword('');
    setCurrentView(authenticatedUser.defaultView);
  };

  const handleLogout = () => {
    clearSession();
    clearBookingsLocal();
    clearKioskPinsLocal();
    knownBookingIdsRef.current = new Set();
    bookingsHydratedRef.current = false;
    setKioskPins({});
    setBookings([]);
    setUserRole(null);
    setUserName('');
    setUserEmail('');
    setLoginError(null);
    setCurrentView('landing');
    syncAllFromServer();
  };

  // Move Booking Status (Strict rule: ONLY admin can move backward!)
  const moveBookingStatus = (id: string, direction: 'next' | 'prev') => {
    if (direction === 'prev' && userRole !== 'admin') {
      alert('Acceso restringido: Solo el Administrador del sistema puede mover tickets hacia etapas anteriores.');
      return;
    }

    const statusOrder: Booking['status'][] = ['BACKLOG', 'COTIZACION', 'CONFIRMADA', 'COMPLETADA'];
    let movedBooking: Booking | null = null;
    setBookings(prev => {
      const updatedList = prev.map(b => {
        if (b.id !== id) return b;
        const currentIndex = statusOrder.indexOf(b.status);
        const nextIndex = direction === 'next' 
          ? Math.min(statusOrder.length - 1, currentIndex + 1)
          : Math.max(0, currentIndex - 1);
        movedBooking = { ...b, status: statusOrder[nextIndex] };
        return movedBooking;
      });
      // Upsert ONLY the changed ticket so we never overwrite concurrent online Payway bookings on the server
      if (movedBooking) {
        saveBookingAsync(movedBooking).then(ok => {
          if (!ok) {
            alert('No se pudo confirmar el cambio de estado del ticket en el servidor. Verificá tu sesión y conexión.');
          }
        });
      }
      return updatedList;
    });

    if (selectedTicket && selectedTicket.id === id) {
      const currentIndex = statusOrder.indexOf(selectedTicket.status);
      const nextIndex = direction === 'next' 
        ? Math.min(statusOrder.length - 1, currentIndex + 1)
        : Math.max(0, currentIndex - 1);
      setSelectedTicket({ ...selectedTicket, status: statusOrder[nextIndex] });
    }
  };

  // Update Ticket from Jira Modal
  const handleUpdateTicket = (updated: Booking) => {
    saveBookingAsync(updated).then(ok => {
      if (!ok) {
        alert('No se pudo confirmar la actualización del ticket en el servidor. Verificá tu sesión y conexión.');
      }
    });
    setBookings(prev => prev.map(b => b.id === updated.id ? updated : b));
    setSelectedTicket(updated);
  };

  // Delete Ticket (Admin Only with Confirmation Modal)
  const handleConfirmDeleteTicket = async () => {
    if (!ticketToDelete) return;
    if (userRole !== 'admin') {
      alert('Acceso restringido: Solo el Administrador del sistema puede eliminar tickets y pedidos.');
      return;
    }

    setIsDeletingTicket(true);
    const target = ticketToDelete;

    // 1. Persistir eliminación en backend y localStorage
    const deletedOk = await deleteBookingAsync(target.id);
    if (!deletedOk) {
      setIsDeletingTicket(false);
      alert('No se pudo confirmar la eliminación del ticket en el servidor. Verificá tu sesión de Administrador y reintentá.');
      return;
    }

    // 2. Actualizar estado reactivo de reservas
    setBookings(prev => prev.filter(b => b.id !== target.id && b.code !== target.code));

    // 3. Registrar en auditoría de actividad del sistema
    appendActivityLog({
      user: userName || 'Administrador General',
      action: `Eliminó el ticket ${target.code} (${target.customerName} - "${target.excursionTitle}") de los registros del sistema`,
      type: 'system'
    });

    // 4. Si el ticket eliminado estaba abierto en el modal de detalle, cerrarlo
    if (selectedTicket && (selectedTicket.id === target.id || selectedTicket.code === target.code)) {
      setSelectedTicket(null);
    }

    setIsDeletingTicket(false);
    setTicketToDelete(null);
  };

  // Add Notification from Mentions
  const handleAddNotification = (notifData: { recipientEmail: string; senderName: string; ticketCode: string; ticketId: string; message: string }) => {
    const newNotif: UserNotification = {
      id: `n-${Date.now().toString().slice(-6)}`,
      recipientEmail: notifData.recipientEmail,
      senderName: notifData.senderName,
      ticketCode: notifData.ticketCode,
      ticketId: notifData.ticketId,
      message: notifData.message,
      createdAt: new Date().toLocaleString('es-AR'),
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    pushNotificationAsync(newNotif);
  };

  // Mark all notifications read
  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    markAllNotificationsReadAsync();
  };

  // Select ticket from notification
  const handleSelectTicketFromNotification = (ticketId: string) => {
    const found = bookings.find(b => b.id === ticketId);
    if (found) {
      setSelectedTicket(found);
    }
  };

  // Update Permission for Staff (Persisted to /api/operations-state/staff)
  const togglePermission = (staffId: string, permKey: keyof StaffMember) => {
    setStaffList(prev => {
      const updated = prev.map(s => {
        if (s.id !== staffId) return s;
        return { ...s, [permKey]: !s[permKey] };
      });
      saveStaffAsync(updated).then(ok => {
        if (!ok) {
          alert('No se pudieron guardar los permisos de personal en el servidor (requiere sesión de Administrador).');
        }
      });
      return updated;
    });
  };

  // Handlers for Dynamic Promo & Excursion Rate Changes (Real-time Global Impact & Storage)
  const handleUpdateExcursionPromo = (id: string, updates: Partial<Excursion>) => {
    setExcursionsList(prev => {
      const targetItem = prev.find(e => e.id === id);
      if (!targetItem) return prev;
      const updatedItem = { ...targetItem, ...updates };
      const updated = prev.map(e => e.id === id ? updatedItem : e);
      saveSingleExcursion(updatedItem, updated).then(ok => {
        if (!ok) {
          alert('No se pudo confirmar el guardado en el servidor. Verificá tu conexión y reintentá para no perder cambios.');
        }
      });
      return updated;
    });
    const target = excursionsList.find(e => e.id === id);
    if (target) {
      appendActivityLog({
        user: userName || 'Administrador',
        action: `Actualizó tarifa/promo de "${target.title}" ($${(updates.priceNum ?? target.priceNum)?.toLocaleString('es-AR')} ARS, ${updates.discountPercent ?? target.discountPercent ?? 0}% OFF)`,
        type: 'discount'
      });
    }
  };

  // Handler for Saving Excursion (Full Edit or Create New)
  const handleSaveExcursion = (excursion: Excursion, isNew: boolean) => {
    setExcursionsList(prev => {
      let updated: Excursion[];
      if (isNew) {
        updated = [excursion, ...prev];
      } else {
        updated = prev.map(e => e.id === excursion.id ? excursion : e);
      }
      saveSingleExcursion(excursion, updated).then(ok => {
        if (!ok) {
          alert('No se pudo confirmar el guardado de la excursión en el servidor. Verificá tu conexión y reintentá.');
        }
      });
      return updated;
    });

    appendActivityLog({
      user: userName || 'Administrador',
      action: isNew 
        ? `Creó la nueva excursión "${excursion.title}" en la categoría ${excursion.category}` 
        : `Editó ficha completa de "${excursion.title}" ($${(excursion.priceNum)?.toLocaleString('es-AR')} ARS)`,
      type: 'system'
    });
  };

  // Handler for Deleting Excursion
  const handleDeleteExcursion = (id: string) => {
    const target = excursionsList.find(e => e.id === id);
    setExcursionsList(prev => {
      const updated = prev.filter(e => e.id !== id);
      deleteSingleExcursion(id, updated).then(ok => {
        if (!ok) {
          alert('No se pudo confirmar la eliminación en el servidor. Verificá tu conexión y reintentá.');
        }
      });
      return updated;
    });
    if (target) {
      appendActivityLog({
        user: userName || 'Administrador',
        action: `Eliminó la excursión "${target.title}" del catálogo activo`,
        type: 'system'
      });
    }
  };

  // Handler for Reordering Excursions (Admin only - sends IDs only, never overwrites prices/photos)
  const handleReorderExcursions = async (orderedIds: string[]): Promise<boolean> => {
    if (userRole !== 'admin') return false;
    const reordered = await reorderExcursionsAsync(orderedIds);
    if (!reordered) return false;
    setExcursionsList(reordered);
    setCurrentPage(1);
    appendActivityLog({
      user: userName || 'Administrador',
      action: `Actualizó el orden de visualización del catálogo (${reordered.length} excursiones)`,
      type: 'system'
    });
    return true;
  };

  // Handler for Resetting Catalog to Original Factory Data
  const handleResetCatalog = async () => {
    const resetList = await resetExcursionsToDefault();
    setExcursionsList(resetList);
    appendActivityLog({
      user: userName || 'Luis (Admin)',
      action: 'Restauró el catálogo completo de excursiones a los valores de fábrica',
      type: 'system'
    });
  };

  // Handlers for Editable Site Content (CMS)
  const handleSaveSiteContent = async (updated: SiteContentData): Promise<boolean> => {
    setSiteContent(updated);
    const persisted = await saveSiteContent(updated);
    if (persisted) {
      appendActivityLog({
        user: userName || 'Luis (Admin)',
        action: 'Actualizó los contenidos de las secciones web institucionales',
        type: 'system'
      });
    }
    return persisted;
  };

  const handleResetSiteContent = async () => {
    const res = await resetSiteContentToDefault();
    setSiteContent(res);
  };

  // Handlers for Traveler Discounts assigned by Advisor (Persisted to /api/operations-state/travelers)
  const handleUpdateTravelerDiscount = (travelerId: string, discountPercent: number) => {
    setTravelersList(prev => {
      const updated = prev.map(tr => tr.id === travelerId ? { ...tr, customDiscountPercent: discountPercent } : tr);
      saveTravelersAsync(updated).then(ok => {
        if (!ok) {
          alert('No se pudo guardar el descuento del viajero en el servidor. Verificá tu sesión y conexión.');
        }
      });
      return updated;
    });
    const target = travelersList.find(tr => tr.id === travelerId);
    if (target) {
      appendActivityLog({
        user: userName || 'Asesor Comercial',
        action: `Asignó ${discountPercent}% OFF exclusivo a la cuenta de ${target.name}`,
        type: 'discount'
      });
    }
  };

  // Create Booking from Advisor Portal (Central Sync & Admin Notification)
  const handleCreateBookingForTraveler = (bookingData: Omit<Booking, 'id' | 'code' | 'createdAt' | 'comments' | 'attachments'>) => {
    const newB: Booking = {
      ...bookingData,
      id: `b-${Date.now().toString().slice(-4)}`,
      code: `GV-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleString(),
      comments: [],
      attachments: []
    };

    // 1. Actualizar estado central de reservas y persistir en backend / localStorage
    knownBookingIdsRef.current.add(newB.id);
    saveBookingAsync(newB).then(ok => {
      if (!ok) {
        alert('No se pudo confirmar la reserva en el servidor. Verificá tu sesión y conexión.');
      }
    });
    setBookings(prev => [newB, ...prev]);

    // 2. Registrar en auditoría de actividad (Logs operativos persistidos)
    appendActivityLog({
      user: userName || 'Thomas González (Asesor Mostrador)',
      action: `Emitió ticket ${newB.code} para ${newB.customerName} (${newB.guests} pax) en "${newB.excursionTitle}" - Salida: ${newB.date} (${newB.shiftTime || '09:00 hs'})`,
      type: 'ticket'
    });

    // 3. Notificar al Administrador en el centro de notificaciones (Persistido)
    handleAddNotification({
      recipientEmail: 'admin@grupovision.tur.ar',
      senderName: userName || 'Thomas González (Asesor Mostrador)',
      ticketCode: newB.code,
      ticketId: newB.id,
      message: `Nueva reserva ingresada por mostrador para ${newB.customerName}: ${newB.excursionTitle} (${newB.guests} pax) para el ${newB.date}. Total: $${newB.totalPriceUSD.toLocaleString('es-AR')} ARS.`
    });

    // 4. Disparar Toast flotante en vivo para el Administrador
    setLiveAdminAlert({
      code: newB.code,
      customerName: newB.customerName,
      excursionTitle: newB.excursionTitle,
      date: newB.date,
      guests: newB.guests,
      total: newB.totalPriceUSD,
      source: 'Mostrador Asesor'
    });
  };

  // Sync a booking that was already persisted server-side by /api/payway/process-payment (no duplicate save)
  const handlePaywayBookingConfirmed = (confirmedBooking: Booking) => {
    knownBookingIdsRef.current.add(confirmedBooking.id);
    setBookings(prev => {
      if (prev.some(b => b.id === confirmedBooking.id || b.code === confirmedBooking.code)) {
        return prev;
      }
      return [confirmedBooking, ...prev];
    });

    appendActivityLog({
      user: confirmedBooking.emittedBy || userName || 'Asesor Mostrador (Payway)',
      action: `Cobró con Payway y emitió ticket ${confirmedBooking.code} para ${confirmedBooking.customerName} (${confirmedBooking.guests} pax) en "${confirmedBooking.excursionTitle}" - ID Payway: ${confirmedBooking.paymentDetails?.transactionId || 'OK'}`,
      type: 'ticket'
    });

    handleAddNotification({
      recipientEmail: 'admin@grupovision.tur.ar',
      senderName: confirmedBooking.emittedBy || confirmedBooking.customerName,
      ticketCode: confirmedBooking.code,
      ticketId: confirmedBooking.id,
      message: `Cobro Payway aprobado en mostrador para ${confirmedBooking.customerName}: "${confirmedBooking.excursionTitle}" (${confirmedBooking.guests} pax) el ${confirmedBooking.date}. Total: $${confirmedBooking.totalPriceUSD.toLocaleString('es-AR')} ARS.`
    });

    setLiveAdminAlert({
      code: confirmedBooking.code,
      customerName: confirmedBooking.customerName,
      excursionTitle: confirmedBooking.excursionTitle,
      date: confirmedBooking.date,
      guests: confirmedBooking.guests,
      total: confirmedBooking.totalPriceUSD,
      source: 'Mostrador Payway'
    });
  };

  // Request Discount / Inquiry from Traveler Portal
  const handleRequestDiscountBooking = (excursionTitle: string, note: string) => {
    const currentTraveler = travelersList.find(tr => tr.email.toLowerCase() === userEmail.toLowerCase()) || travelersList[0];
    const targetExcursion = excursionsList.find(ex => ex.title === excursionTitle) || excursionsList[0];
    const discount = currentTraveler.customDiscountPercent || 0;
    const basePrice = targetExcursion ? targetExcursion.priceNum : 120;
    const finalPrice = Math.round(basePrice * 2 * (1 - discount / 100)); // Default 2 pax estimate

    const newB: Booking = {
      id: `b-${Date.now().toString().slice(-4)}`,
      code: `GV-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: currentTraveler.name,
      customerEmail: currentTraveler.email,
      customerPhone: currentTraveler.phone,
      excursionTitle: excursionTitle,
      date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      guests: 2,
      totalPriceUSD: finalPrice,
      pickupLocation: 'A coordinar con Asesor',
      status: 'COTIZACION',
      ticketType: 'Reserva',
      priority: currentTraveler.membershipLevel === 'VIP' ? 'VIP' : 'NORMAL',
      assignedGuide: 'Asesor Asignado: Thomas González',
      assignedVehicle: 'Pendiente de Confirmación',
      operatorNotes: note || `Solicitud iniciada por viajero con ${discount}% OFF asignado.`,
      createdAt: new Date().toLocaleString(),
      comments: [],
      attachments: []
    };

    saveBookingAsync(newB).then(ok => {
      if (!ok) {
        alert('No se pudo enviar la solicitud al servidor. Verificá tu sesión y conexión.');
      }
    });
    setBookings(prev => [newB, ...prev]);
    appendActivityLog({
      user: currentTraveler.name,
      action: `Solicitó reserva con ${discount}% OFF en "${excursionTitle}" (Ticket ${newB.code})`,
      type: 'ticket'
    });

    // Send notification to staff
    handleAddNotification({
      recipientEmail: 'thomas@grupovision.tur.ar',
      senderName: currentTraveler.name,
      ticketCode: newB.code,
      ticketId: newB.id,
      message: `solicitó reserva de "${excursionTitle}" con beneficio ${discount}% OFF`
    });
  };

  // Add Walk-in / New Ticket
  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const targetExc = excursionsList.find(exc => exc.title === newBookingData.excursionTitle);
    const unitPrice = targetExc ? targetExc.priceNum : 140;

    const newB: Booking = {
      id: `b-${Date.now().toString().slice(-4)}`,
      code: `GV-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: newBookingData.customerName,
      customerEmail: newBookingData.customerEmail,
      customerPhone: newBookingData.customerPhone,
      excursionTitle: newBookingData.excursionTitle,
      date: newBookingData.date || new Date().toISOString().split('T')[0],
      guests: Number(newBookingData.guests),
      totalPriceUSD: Number(newBookingData.guests) * unitPrice,
      pickupLocation: newBookingData.pickupLocation || 'Oficina Central (San Martín 398)',
      status: 'BACKLOG',
      ticketType: newBookingData.ticketType,
      priority: newBookingData.priority,
      assignedGuide: 'Asignación Automática',
      assignedVehicle: 'Van Receptiva Grupo Visión',
      operatorNotes: newBookingData.notes || 'Ingresado por mostrador.',
      createdAt: new Date().toLocaleString(),
      comments: [],
      attachments: []
    };

    saveBookingAsync(newB).then(ok => {
      if (!ok) {
        alert('No se pudo confirmar la creación del ticket en el servidor. Verificá tu sesión y conexión.');
      }
    });
    setBookings(prev => [newB, ...prev]);
    setIsNewBookingModalOpen(false);
    setNewBookingData({
      customerName: '', customerEmail: '', customerPhone: '',
      excursionTitle: excursionsList[0]?.title || 'Refugio Roca Negra',
      date: '', guests: 2, pickupLocation: '', notes: '',
      ticketType: 'Reserva', priority: 'NORMAL'
    });
  };

  const kanbanColumns: { key: Booking['status']; title: string; badge: string; color: string; icon: any }[] = [
    { key: 'BACKLOG', title: 'Backlog & Consultas', badge: 'bg-amber-100 text-amber-800 border-amber-300', color: 'border-amber-400', icon: Inbox },
    { key: 'COTIZACION', title: 'En Cotización / Asignación', badge: 'bg-blue-100 text-blue-800 border-blue-300', color: 'border-blue-400', icon: MessageSquare },
    { key: 'CONFIRMADA', title: 'Confirmadas & En Ruta', badge: 'bg-emerald-100 text-emerald-800 border-emerald-300', color: 'border-emerald-500', icon: Truck },
    { key: 'COMPLETADA', title: 'Completadas', badge: 'bg-slate-200 text-slate-700 border-slate-300', color: 'border-slate-400', icon: CheckCircle }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col selection:bg-[#00A896] selection:text-white font-sans overflow-x-clip w-full max-w-full">
      
      {/* 1. TOP UTILITY BAR (Oculta en Modo Kiosco Tablet) */}
      {userRole && currentView !== 'advisor-board' && (
        <div className="bg-slate-100 border-b border-slate-200 py-2 px-4 sm:px-6 text-[11px] sm:text-xs text-slate-600 font-mono flex flex-wrap justify-between items-center gap-2 sm:gap-4 animate-in fade-in duration-200">
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
            <span className="flex items-center gap-1.5 text-slate-800 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00A896]" />
              GRUPO VISIÓN EVT · Legajo 12044
            </span>
            <span className="hidden md:inline text-slate-300">|</span>
            <span className="hidden md:flex items-center gap-1.5 text-slate-500">
              <Award className="w-3.5 h-3.5 text-[#00A896]" />
              Operativa Receptiva en San Carlos de Bariloche
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Notifications Bell */}
            <button
              onClick={() => setIsNotificationsModalOpen(true)}
              className="relative p-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#00A896] text-slate-700 flex items-center gap-1.5 transition-colors"
              title="Notificaciones & Menciones"
            >
              <Bell className="w-3.5 h-3.5 text-[#00A896]" />
              <span className="font-bold text-[11px] hidden sm:inline">Notificaciones</span>
              {unreadNotificationsCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-rose-500 text-white font-mono text-[9px] font-bold flex items-center justify-center">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2 sm:gap-3">
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-[#00A896]/10 text-[#00A896] font-bold text-[10px] sm:text-[11px] flex items-center gap-1">
                <User className="w-3 h-3" /> {userName}
              </span>
              <button 
                onClick={handleLogout} 
                className="hover:text-red-600 font-semibold flex items-center gap-1 transition-colors text-[11px] sm:text-xs cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Salir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. MAIN HEADER NAVIGATION (Oculta en Modo Kiosco Tablet) */}
      {currentView !== 'advisor-board' && (
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 h-16 sm:h-20 flex items-center shadow-sm w-full max-w-full">
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
          
          {/* Logo Oficial Grupo Visión */}
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); setCurrentView('landing'); }} 
            className="flex items-center group shrink-0 py-1"
            title="Grupo Visión Viajes y Turismo"
          >
            <img 
              src="/images/logo.png" 
              alt="Grupo Visión Viajes y Turismo" 
              className="h-8 sm:h-11 md:h-12 max-w-[125px] xs:max-w-[150px] sm:max-w-none w-auto object-contain transition-transform duration-300 group-hover:scale-105" 
            />
          </a>

          {/* Full Desktop Navigation Header */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-700">
            <a 
              href="#excursiones" 
              onClick={() => setCurrentView('landing')}
              className="hover:text-[#00A896] transition-colors"
            >
              {t.nav.excursions}
            </a>
            <a 
              href="#corredor" 
              onClick={() => setCurrentView('landing')}
              className="hover:text-[#00A896] transition-colors"
            >
              {t.nav.corredor}
            </a>
            <a 
              href="#nosotros" 
              onClick={() => setCurrentView('landing')}
              className="hover:text-[#00A896] transition-colors"
            >
              {t.nav.about}
            </a>
            <a 
              href="#mapa-pickups" 
              onClick={() => setCurrentView('landing')}
              className="hover:text-[#00A896] transition-colors"
            >
              Puntos de Pickup
            </a>
            <button 
              onClick={() => setIsOfficeModalOpen(true)} 
              className="hover:text-[#00A896] transition-colors"
            >
              {t.nav.offices}
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Desktop: Selector de idioma en botones */}
            <div className="hidden md:flex items-center bg-slate-100 hover:bg-slate-200/80 p-1 rounded-xl border border-slate-200/80 transition-colors shadow-inner" title="Cambiar idioma y tarifa">
              {LANGUAGES.map((langOpt) => {
                const isActive = currentLang === langOpt.code;
                return (
                  <button
                    key={langOpt.code}
                    onClick={() => handleLanguageChange(langOpt.code)}
                    title={`${langOpt.name} - ${langOpt.guideLabel}`}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      isActive 
                        ? 'bg-white text-slate-900 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <span className="text-sm leading-none">{langOpt.flag}</span>
                    <span className="text-[11px] font-mono uppercase">{langOpt.code}</span>
                  </button>
                );
              })}
            </div>

            {/* Mobile: Selector de idioma como <select> compacto para no ocupar lugar */}
            <div className="md:hidden relative shrink-0">
              <label htmlFor="header-mobile-lang-select" className="sr-only">Seleccionar idioma</label>
              <div className="relative flex items-center">
                <select
                  id="header-mobile-lang-select"
                  value={currentLang}
                  onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
                  aria-label="Seleccionar idioma"
                  className="appearance-none bg-slate-100 hover:bg-slate-200/90 border border-slate-200 text-slate-900 font-bold text-xs pl-2.5 pr-6 py-1.5 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-[#00A896] cursor-pointer"
                >
                  {LANGUAGES.map((langOpt) => (
                    <option key={langOpt.code} value={langOpt.code} className="text-slate-900 font-bold">
                      {langOpt.flag} {langOpt.code.toUpperCase()}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-1.5 pointer-events-none" />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setManageBookingInitialCode('');
                setIsManageBookingOpen(true);
              }}
              className="inline-flex items-center gap-1.5 bg-teal-50 hover:bg-teal-100 border border-[#00A896]/40 text-teal-900 font-bold text-[11px] sm:text-xs px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl transition-all shadow-2xs shrink-0 cursor-pointer"
              title="Consultar, reprogramar o solicitar reembolso de tu reserva"
            >
              <Ticket className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#00A896]" />
              <span>Mi Reserva</span>
            </button>

            <a 
              href="https://wa.me/5492944235278?text=Hola!%20Deseo%20consultar%20por%20excursiones%20en%20Bariloche" 
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-black font-extrabold text-xs px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl transition-all shadow-sm shrink-0"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>{t.nav.directWhatsapp}</span>
            </a>

            {userRole ? (
              <button
                onClick={() => setCurrentView(userRole === 'admin' ? 'admin-board' : userRole === 'asesor' ? 'advisor-board' : 'traveler-board')}
                className="inline-flex items-center gap-1.5 bg-[#00A896] hover:bg-[#028090] text-white font-bold text-[11px] sm:text-xs px-2.5 py-1.5 sm:px-4 sm:py-2.5 rounded-xl transition-all shadow-md shadow-[#00A896]/20 shrink-0 cursor-pointer"
              >
                {userRole === 'asesor' ? (
                  <>
                    <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>Ir a Kiosco</span>
                  </>
                ) : (
                  <>
                    <Sliders className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="hidden xs:inline sm:inline">{t.nav.panel} {userRole === 'admin' ? 'Operativo' : 'VIP'}</span>
                    <span className="xs:hidden sm:hidden">Panel</span>
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={() => setCurrentView('login')}
                className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] sm:text-xs px-2.5 py-1.5 sm:px-4 sm:py-2.5 rounded-xl transition-all shadow-md shrink-0"
              >
                <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#00A896]" />
                <span className="hidden xs:inline sm:inline">{t.nav.access}</span>
                <span className="xs:hidden sm:hidden">Acceso</span>
              </button>
            )}

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
              className="md:hidden p-1.5 sm:p-2 rounded-xl text-slate-700 hover:bg-slate-100 active:scale-95 transition-all shrink-0"
              aria-label="Abrir menú"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 text-slate-900" /> : <Menu className="w-5 h-5 text-slate-900" />}
            </button>
          </div>

        </div>
      </header>
      )}

      {/* MOBILE NAV MENU */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="transform-gpu md:hidden bg-white border-b border-slate-200 overflow-hidden px-4 py-4 sm:px-6 space-y-3 text-sm font-semibold text-slate-800 shadow-xl"
          >
            {/* Mobile Menu Language Selector con <select> */}
            <div className="py-2.5 border-b border-slate-100">
              <label htmlFor="drawer-lang-select" className="text-[11px] font-mono text-slate-400 block mb-1.5">
                {t.langSelector.label}
              </label>
              <div className="relative">
                <select
                  id="drawer-lang-select"
                  value={currentLang}
                  onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
                  className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-900 font-bold text-xs pl-3 pr-8 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00A896] cursor-pointer"
                >
                  {LANGUAGES.map((langOpt) => (
                    <option key={langOpt.code} value={langOpt.code}>
                      {langOpt.flag} {langOpt.name} ({langOpt.guideLabel})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <span className="text-[10px] text-slate-500 mt-1.5 block">
                {currentLang === 'en' ? t.langSelector.rateNoticeEn : t.langSelector.rateNoticeEsPt}
              </span>
            </div>

            <a 
              href="#excursiones" 
              onClick={() => { setCurrentView('landing'); setIsMobileMenuOpen(false); }} 
              className="py-2.5 border-b border-slate-100 flex items-center justify-between text-slate-800 hover:text-[#00A896]"
            >
              <span>{t.nav.excursions}</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </a>
            <a 
              href="#corredor" 
              onClick={() => { setCurrentView('landing'); setIsMobileMenuOpen(false); }} 
              className="py-2.5 border-b border-slate-100 flex items-center justify-between text-slate-800 hover:text-[#00A896]"
            >
              <span>{t.nav.corredor}</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </a>
            <a 
              href="#nosotros" 
              onClick={() => { setCurrentView('landing'); setIsMobileMenuOpen(false); }} 
              className="py-2.5 border-b border-slate-100 flex items-center justify-between text-slate-800 hover:text-[#00A896]"
            >
              <span>{t.nav.about}</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </a>
            <a 
              href="#mapa-pickups" 
              onClick={() => { setCurrentView('landing'); setIsMobileMenuOpen(false); }} 
              className="py-2.5 border-b border-slate-100 flex items-center justify-between text-slate-800 hover:text-[#00A896]"
            >
              <span>Puntos de Pickup</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </a>
            <button 
              onClick={() => { setIsMobileMenuOpen(false); setIsOfficeModalOpen(true); }} 
              className="py-2.5 border-b border-slate-100 text-left w-full text-[#00A896] flex items-center justify-between"
            >
              <span>{t.nav.offices}</span>
              <Building2 className="w-4 h-4 text-[#00A896]" />
            </button>
            {userRole === 'asesor' && (
              <button
                type="button"
                onClick={() => { setCurrentView('advisor-board'); setIsMobileMenuOpen(false); }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#00A896] hover:bg-[#028090] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Ir a Kiosco</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setManageBookingInitialCode('');
                setIsManageBookingOpen(true);
              }}
              className="inline-flex items-center gap-1.5 bg-teal-50 hover:bg-teal-100 border border-[#00A896]/40 text-teal-900 font-bold text-[11px] sm:text-xs px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl transition-all shadow-2xs shrink-0 cursor-pointer"
              title="Consultar, reprogramar o solicitar reembolso de tu reserva"
            >
              <Ticket className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#00A896]" />
              <span>Mi Reserva</span>
            </button>

            <a 
              href="https://wa.me/5492944235278?text=Hola!%20Deseo%20consultar%20por%20excursiones%20en%20Bariloche" 
              target="_blank" 
              rel="noreferrer"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] text-black font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>{t.nav.directWhatsapp}</span>
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* VIEW 1: PUBLIC LANDING PAGE (FRESH & SUBTLE ANIMATIONS VIA TASTE SKILL) */}
      {/* ========================================================================= */}
      {currentView === 'landing' && (
        <>
          <section className="relative min-h-[calc(100dvh-5rem)] flex items-center justify-center overflow-hidden py-20 lg:py-0 bg-slate-950">
            <div className="absolute inset-0 z-0 bg-slate-900">
              <img 
                src="/images/hero.webp" 
                alt="Bariloche y Lago Nahuel Huapi - Grupo Visión"
                loading="eager"
                fetchPriority="high"
                decoding="sync"
                className="w-full h-full object-cover scale-100"
              />
              {/* Subtle natural contrast gradient - preserves vibrant landscape colors */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/15 to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#F8FAFC] via-[#F8FAFC]/30 to-transparent pointer-events-none" />
            </div>

            <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 relative z-10 space-y-8 pt-6">
              <div className="max-w-3xl space-y-6">
                <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05] drop-shadow-md">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-[#00A896]">Grupo Visión</span>
                </h1>

                <div className="pt-2">
                  <div className="p-2.5 rounded-2xl bg-white/95 backdrop-blur-xl max-w-2xl border border-slate-200 shadow-2xl flex flex-col sm:flex-row items-center gap-3">
                    <div className="flex items-center gap-3 w-full px-3 py-1">
                      <Search className="w-5 h-5 text-[#00A896] shrink-0" />
                      <input 
                        type="text" 
                        placeholder={t.hero.searchPlaceholder}
                        value={searchQuery}
                        onChange={e => handleSearchChange(e.target.value)}
                        className="w-full bg-transparent border-none text-slate-900 text-sm font-medium focus:outline-none placeholder-slate-400"
                      />
                    </div>
                    
                    <a 
                      href="#excursiones"
                      className="w-full sm:w-auto bg-[#00A896] hover:bg-[#028090] text-white text-xs font-bold px-6 py-3 rounded-xl transition-all shrink-0 flex items-center justify-center gap-2 shadow-md shadow-[#00A896]/30 hover:scale-[1.02] active:scale-95"
                    >
                      <span>{t.hero.searchButton}</span>
                      <ChevronRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
 
          {/* TOP SUGGESTIONS & OFFERS BANNER CAROUSEL */}
          <TopSuggestionsBanner
            data={siteContent.topSuggestions}
            excursions={excursionsList}
            bookings={bookings}
            onSelectExcursion={(excursionId) => {
              const found = (excursionsList || EXCURSIONS_DATA).find(
                e => e.id === excursionId || e.id.includes(excursionId) || excursionId.includes(e.id)
              );
              if (found) {
                handleOpenExcursionModal(found);
              } else {
                const el = document.getElementById('excursiones');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          />

          {/* EXCURSIONS CATALOG */}
          <section id="excursiones" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 w-full">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <span className="text-[#00A896] text-xs font-mono font-bold uppercase tracking-widest block mb-2">{t.catalog.badge} ({filteredExcursions.length} {t.catalog.excursions.toUpperCase()})</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">{t.catalog.title}</h2>
              </div>

              {/* Dynamic Category Tabs (Only Shows Categories with at least 1 Item) */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 p-1 sm:p-1.5 rounded-2xl bg-white border border-slate-200 shadow-sm text-xs font-semibold max-w-full">
                {availableCategories.map(cat => (
                  <button 
                    key={cat}
                    onClick={() => handleSelectCategory(cat)}
                    className={`px-3.5 py-2 rounded-xl transition-all ${
                      selectedCategory === cat ? 'bg-[#00A896] text-white shadow-md' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat === 'Todas' ? t.catalog.all : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Results Info Bar with Language Rate Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono text-slate-500 mb-6 px-1 gap-2">
              <span>
                {t.catalog.showing} <strong className="text-slate-900">{filteredExcursions.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</strong> {t.catalog.to} <strong className="text-slate-900">{Math.min(currentPage * itemsPerPage, filteredExcursions.length)}</strong> {t.catalog.of} <strong className="text-slate-900">{filteredExcursions.length}</strong> {t.catalog.excursions}
              </span>
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold">
                  {currentLang === 'en' ? '🇬🇧 English Rates (Bilingual Guide)' : currentLang === 'pt' ? '🇧🇷 Tarifas em Português' : '🇪🇸 Tarifas en Español'}
                </span>
                <span>{t.catalog.page} {currentPage} / {totalPages}</span>
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-center items-stretch max-w-7xl mx-auto">
              {paginatedExcursions.map((item) => {
                const content = getExcursionContent(item, currentLang);
                const displayPrice = getExcursionPrice(item, currentLang);
                const enabledShifts = item.shifts?.filter(s => s.enabled) || [];
                const totalSpots = enabledShifts.reduce((acc, s) => acc + s.availableSpots, 0);
                const nextDep = getNextAvailableDeparture(item, bookings);
                const isOffSeason = item.category === 'Fuera de Temporada';

                return (
                  <div
                    key={item.id}
                    onClick={() => handleOpenExcursionModal(item)}
                    className="group cursor-pointer rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-md hover:shadow-2xl hover:shadow-[#00A896]/15 hover:border-[#00A896]/50 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full"
                  >
                    <div className="relative h-60 w-full overflow-hidden shrink-0 bg-slate-200">
                      <img 
                        src={item.image} 
                        alt={content.title} 
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 flex gap-2">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold shadow-md ${
                          isOffSeason 
                            ? 'bg-amber-500 text-white' 
                            : 'bg-white/95 text-slate-900'
                        }`}>
                          {isOffSeason ? '❄️ Fuera de Temporada' : item.category}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-white text-[10px] font-mono shadow-md">{item.duration}</span>
                      </div>

                      {/* Shifts / Next departure indicator badge overlay */}
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-1.5">
                        {nextDep ? (
                          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-md text-[10px] font-mono font-bold border shadow-md ${
                            nextDep.isOffSeasonNotice || isOffSeason
                              ? 'bg-amber-950/90 text-amber-300 border-amber-600/70'
                              : 'bg-slate-950/85 text-emerald-300 border-slate-700'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${nextDep.isOffSeasonNotice || isOffSeason ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} />
                            <span>
                              {nextDep.isOffSeasonNotice || isOffSeason ? 'Reapertura' : 'Próxima salida'}: {nextDep.formattedDate} ({nextDep.availableSpots} cupos)
                            </span>
                          </div>
                        ) : enabledShifts.length > 0 ? (
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md text-emerald-300 text-[10px] font-mono font-bold border border-slate-700 shadow-md">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>{enabledShifts.length} {t.catalog.shiftsAvailable} ({totalSpots} cupos)</span>
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#00A896] transition-colors leading-snug mb-2 line-clamp-2">
                          {content.title}
                        </h3>
                        <p className="text-slate-600 text-xs leading-relaxed line-clamp-2">
                          {content.description}
                        </p>
                      </div>

                      <ul className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
                        {content.highlights.slice(0, 2).map((h, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#00A896] shrink-0" />
                            <span className="truncate">{h}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-3 flex items-center justify-between border-t border-slate-100">
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-[11px] font-mono text-slate-400">{t.catalog.rate}</span>
                            <span className="text-base font-extrabold text-[#00A896]">
                              ${displayPrice.toLocaleString('es-AR')} ARS
                            </span>
                            {item.discountPercent && item.discountPercent > 0 ? (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                                {item.discountPercent}% OFF
                              </span>
                            ) : null}
                          </div>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            {currentLang === 'en' ? 'Bilingual Guide' : 'Guía Español / PT'}
                          </span>
                        </div>

                        <button className="inline-flex items-center gap-1.5 bg-[#00A896] hover:bg-[#028090] text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md shadow-[#00A896]/20">
                          <span>{t.catalog.viewDetail}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
                <button
                  disabled={currentPage === 1}
                  onClick={() => { setCurrentPage(prev => Math.max(1, prev - 1)); }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-semibold flex items-center gap-1 shadow-sm transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => { setCurrentPage(page); }}
                    className={`w-10 h-10 rounded-xl font-bold transition-all ${
                      currentPage === page
                        ? 'bg-[#00A896] text-white shadow-md shadow-[#00A896]/20 scale-105'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => { setCurrentPage(prev => Math.min(totalPages, prev + 1)); }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-semibold flex items-center gap-1 shadow-sm transition-all"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>

          {/* ========================================================================= */}
          {/* MAPA DE PICKUPS Y PUNTOS DE ENCUENTRO EN BARILOCHE */}
          {/* ========================================================================= */}
          {siteContent.pickupMap && (
            <PickupMapSection
              data={siteContent.pickupMap}
              onOpenWhatsApp={(msg) => {
                const phone = '5492944235278';
                window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg || '')}`, '_blank');
              }}
            />
          )}

          {/* ========================================================================= */}
          {/* NEW BLOCK 1: QUIÉNES SOMOS */}
          {/* ========================================================================= */}
          <section id="nosotros" className="py-24 text-white border-t border-b border-slate-800 relative overflow-hidden">
            {/* Background Image Overlay */}
            <div className="absolute inset-0 z-0">
              <img 
                src={siteContent.about.backgroundImage} 
                alt="Fondo Quiénes Somos Grupo Visión"
                className="w-full h-full object-cover filter brightness-[0.35] contrast-125 scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-950/75 to-slate-950/95 backdrop-blur-[2px]" />
            </div>

            <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full filter blur-3xl pointer-events-none z-0" />
            <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full filter blur-3xl pointer-events-none z-0" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 w-full">
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <span className="px-3.5 py-1.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono text-xs font-bold inline-flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  {siteContent.about.badge}
                </span>
                <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                  {siteContent.about.title}
                </h2>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  {siteContent.about.description}
                </p>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* BANNER DE AUTOGESTIÓN DE RESERVAS (CHECK-IN POR VOUCHER) */}
          {/* ========================================================================= */}
          <section id="corredor" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 w-full">
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-[#028090] text-white rounded-3xl p-8 md:p-12 relative overflow-hidden shadow-2xl border border-slate-800">
              <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
                <div className="space-y-6 max-w-2xl">
                  <span className="px-3.5 py-1.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 font-mono text-xs font-bold inline-flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5" />
                    AUTOGESTIÓN ONLINE · SIN REGISTRO
                  </span>

                  <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                    ¿Ya tenés una reserva? Gestionala en segundos
                  </h2>

                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                    Consultá el estado de tu excursión en cualquier momento usando tu código de voucher y apellido. Descargá tu voucher oficial en PDF, reenvialo por email, reprogramá fecha o turno con anticipación, o solicitá tu reembolso online.
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-teal-200">
                    <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 inline-flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-teal-300" />
                      Voucher PDF con QR
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 inline-flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 text-teal-300" />
                      Reprogramar Fecha / Turno
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 inline-flex items-center gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5 text-teal-300" />
                      Reembolso Payway
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setManageBookingInitialCode(bannerVoucherInput.trim().toUpperCase());
                        setIsManageBookingOpen(true);
                      }}
                      className="px-6 py-3.5 bg-[#00A896] hover:bg-[#00c2ad] text-slate-950 font-black rounded-2xl text-xs flex items-center gap-2 transition-all shadow-lg shadow-[#00A896]/25 cursor-pointer"
                    >
                      <Ticket className="w-4 h-4" />
                      <span>Gestionar mi Reserva</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <a
                      href={`https://wa.me/5492944712818?text=${encodeURIComponent('Hola Grupo Visión! Necesito asistencia con una reserva existente.')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl text-xs inline-flex items-center gap-2 transition-all border border-white/20"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      <span>Asistencia por WhatsApp</span>
                    </a>
                  </div>
                </div>

                {/* Quick Voucher Check-In Card */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setManageBookingInitialCode(bannerVoucherInput.trim().toUpperCase());
                    setIsManageBookingOpen(true);
                  }}
                  className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-3xl space-y-4 max-w-sm w-full shrink-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300 shrink-0">
                      <Search className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-white leading-tight">Acceso Rápido al Voucher</h3>
                      <p className="text-[11px] text-slate-300 font-mono">Check-in sin contraseñas</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-teal-200 font-bold">
                      Código de Voucher
                    </label>
                    <input
                      type="text"
                      value={bannerVoucherInput}
                      onChange={(e) => setBannerVoucherInput(e.target.value.toUpperCase())}
                      placeholder="Ej: GV-8492"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-white/20 focus:border-teal-400 focus:outline-none text-white placeholder:text-slate-400 font-mono font-bold text-sm uppercase tracking-wider"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-black text-xs flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-[#028090]" />
                    <span>Consultar mi Voucher</span>
                  </button>

                  <p className="text-[11px] text-slate-300 leading-relaxed flex items-start gap-1.5 pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-300 shrink-0 mt-0.5" />
                    <span>En el siguiente paso te pediremos el apellido del titular para validar tu identidad.</span>
                  </p>
                </form>
              </div>
            </div>
          </section>

          {/* INSTITUTIONAL FOOTER WITH 4 TRUST CARDS */}
          <Footer 
            onNavigateToSection={(id) => {
              const el = document.getElementById(id);
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            onOpenOfficesModal={() => setIsOfficeModalOpen(true)}
          />
        </>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: LOGIN VIEW (FORMULARIO CON USUARIO Y CONTRASEÑA) */}
      {/* ========================================================================= */}
      {currentView === 'login' && (
        <section className="py-16 sm:py-20 flex-1 flex items-center justify-center px-4 sm:px-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="max-w-md w-full rounded-3xl bg-white border border-slate-200/90 shadow-2xl p-6 sm:p-8 space-y-6"
          >
            {/* Header del Login */}
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-[#00A896]/10 border border-[#00A896]/30 flex items-center justify-center text-[#00A896] mx-auto mb-2 shadow-inner">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Acceso al Sistema Receptivo</h2>
              <p className="text-slate-500 text-xs font-mono uppercase tracking-wider">Grupo Visión EVT · Portal Operativo</p>
            </div>

            {/* Mensaje de Error si falla la autenticación */}
            {loginError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <span className="font-semibold leading-relaxed">{loginError}</span>
              </div>
            )}

            {/* Formulario de Inicio de Sesión */}
            <form onSubmit={handleFormLogin} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Usuario o Correo Corporativo
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => {
                      setLoginIdentifier(e.target.value);
                      if (loginError) setLoginError(null);
                    }}
                    placeholder="Ej. admin, asesor o tu@grupovision.tur.ar"
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#00A896] focus:ring-2 focus:ring-[#00A896]/20 bg-slate-50/50 text-slate-900 text-sm font-medium transition-all outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (loginError) setLoginError(null);
                    }}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 focus:border-[#00A896] focus:ring-2 focus:ring-[#00A896]/20 bg-slate-50/50 text-slate-900 text-sm font-medium transition-all outline-none font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-bold text-sm transition-all shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  <Lock className="w-4 h-4 text-[#00A896]" />
                  <span>{isLoggingIn ? 'Verificando...' : 'Iniciar Sesión'}</span>
                  <ArrowRight className="w-4 h-4 text-slate-300 ml-1" />
                </button>
              </div>
            </form>

            {/* Quick Demo Access Shortcuts (STRICTLY TEST / LOCALHOST ONLY — NEVER ON PROD DOMAIN) */}
            {typeof window !== 'undefined' &&
              (window.location.hostname === 'gv-pay.iatomica.com' ||
                window.location.hostname === 'localhost' ||
                window.location.hostname === '127.0.0.1') && (
                <div className="pt-2 space-y-2 border-t border-slate-100">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block text-center font-bold">
                    Accesos directos de prueba rápida (Solo Test)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isLoggingIn}
                      onClick={async () => {
                        setLoginError(null);
                        setIsLoggingIn(true);
                        const session = await authenticateDemo('asesor');
                        setIsLoggingIn(false);
                        if (!session) {
                          setLoginError('No se pudo iniciar sesión demo en el servidor.');
                          return;
                        }
                        setUserRole(session.role);
                        setUserName(session.name);
                        setUserEmail(session.email);
                        saveSession(session);
                        await syncAllFromServer();
                        setCurrentView('advisor-board');
                      }}
                      className="p-2.5 rounded-xl bg-[#00A896]/10 hover:bg-[#00A896]/20 border border-[#00A896]/30 text-teal-900 text-xs font-bold text-center transition-all cursor-pointer shadow-2xs disabled:opacity-60"
                    >
                      🍔 Rol Asesor (Kiosco POS)
                    </button>
                    <button
                      type="button"
                      disabled={isLoggingIn}
                      onClick={async () => {
                        setLoginError(null);
                        setIsLoggingIn(true);
                        const session = await authenticateDemo('admin');
                        setIsLoggingIn(false);
                        if (!session) {
                          setLoginError('No se pudo iniciar sesión demo en el servidor.');
                          return;
                        }
                        setUserRole(session.role);
                        setUserName(session.name);
                        setUserEmail(session.email);
                        saveSession(session);
                        await syncAllFromServer();
                        await refreshKioskPinsFromServer();
                        setCurrentView('admin-board');
                      }}
                      className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-900 text-xs font-bold text-center transition-all cursor-pointer shadow-2xs disabled:opacity-60"
                    >
                      ⚙️ Rol Admin General
                    </button>
                  </div>
                </div>
              )}
            {/* Pie de navegación */}
            <div className="pt-4 border-t border-slate-100 text-center">
              <button 
                onClick={() => {
                  setLoginError(null);
                  setCurrentView('landing');
                }} 
                className="text-xs font-mono font-semibold text-slate-500 hover:text-slate-900 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                ← Volver al sitio web público
              </button>
            </div>
          </motion.div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* VIEW 3: AGILE/SCRUM JIRA OPERATIONAL BOARD (ADMIN) */}
      {/* ========================================================================= */}
      {currentView === 'admin-board' && (
        <section className="py-8 max-w-7xl mx-auto px-6 space-y-8 flex-1 w-full">
          
          {/* Header & View Switcher */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-[#00A896]/10 text-[#00A896] font-mono text-xs font-bold">SISTEMA DE TICKETS RECEPTIVO</span>
                <span className="text-xs font-mono text-slate-500">Oficina San Martín 398</span>
              </div>
              <h1 className="text-3xl font-black text-slate-900 mt-1">Control de Pasajeros & Logística Receptiva</h1>
            </div>

            {/* Sub-tabs: 1. Excursiones & Tarifas, 2. Secciones Web (CMS), 3. Operaciones & Calendario, 4. Personal, 5. Analitica */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="p-1 rounded-xl bg-slate-200 text-xs font-bold flex gap-1 flex-wrap">
                <button
                  onClick={() => setAdminTab('promos')}
                  className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${adminTab === 'promos' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  Excursiones & Tarifas
                </button>
                <button
                  onClick={() => setAdminTab('content')}
                  className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${adminTab === 'content' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  Secciones Web (CMS)
                </button>
                <button
                  onClick={() => setAdminTab('kanban')}
                  className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${adminTab === 'kanban' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  Tablero de Operaciones & Calendario
                </button>
                <button
                  onClick={() => setAdminTab('staff')}
                  className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${adminTab === 'staff' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  Permisos & Personal
                </button>
                <button
                  onClick={() => setAdminTab('analytics')}
                  className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${adminTab === 'analytics' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  Analítica & Reportes
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    setManualModalDefaultDate(undefined);
                    setManualModalDefaultExcursionId(undefined);
                    setIsManualBookingModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 bg-[#00A896] hover:bg-[#028090] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-all shrink-0 cursor-pointer hover:scale-[1.02] active:scale-95"
                  title="Carga manual de pasajeros que reservaron en el local para descontar cupos y evitar sobreventas"
                >
                  <Plus className="w-4 h-4" />
                  <span>Cargar Pasajeros (Mostrador)</span>
                </button>

                <button 
                  onClick={() => setIsNewBookingModalOpen(true)}
                  className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-md transition-all shrink-0 cursor-pointer"
                  title="Ingresar nuevo ticket de consulta o incidencia"
                >
                  <Inbox className="w-4 h-4 text-emerald-400" />
                  <span>Nuevo Ticket</span>
                </button>
              </div>
            </div>
          </div>

          {/* TAB 1: DYNAMIC PROMOS & EXCURSIONS MANAGER */}
          {adminTab === 'promos' && (
            <AdminPromosExcursions
              excursions={excursionsList}
              promoSuggestions={siteContent.topSuggestions?.items || []}
              onUpdatePromoSuggestions={(newItems) => {
                handleSaveSiteContent({
                  ...siteContent,
                  topSuggestions: {
                    badge: siteContent.topSuggestions?.badge || '⚡ TOP SUGERENCIAS & OFERTAS EXCLUSIVAS',
                    title: siteContent.topSuggestions?.title || 'Excursiones Destacadas con Descuento Especial',
                    subtitle: siteContent.topSuggestions?.subtitle || 'Aprovechá cupos limitados y beneficios exclusivos reservando anticipadamente online o por WhatsApp.',
                    items: newItems
                  }
                });
              }}
              onUpdateExcursionPromo={handleUpdateExcursionPromo}
              onSaveExcursion={handleSaveExcursion}
              onDeleteExcursion={handleDeleteExcursion}
              onResetCatalog={handleResetCatalog}
              onBackupRestored={syncAllFromServer}
              canReorder={userRole === 'admin'}
              onReorderExcursions={handleReorderExcursions}
            />
          )}

          {/* TAB 2: SITE CONTENT CMS */}
          {adminTab === 'content' && (
            <AdminSiteContent
              content={siteContent}
              excursions={excursionsList}
              onSaveContent={handleSaveSiteContent}
              onResetContent={handleResetSiteContent}
              onViewPublicSite={() => setCurrentView('landing')}
            />
          )}

          {/* TAB 3: KANBAN BOARD & OPERATIONAL CALENDAR */}
          {adminTab === 'kanban' && (
            <div className="space-y-6">
              {/* Selector de sub-vista dentro de Operaciones */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-200/80 rounded-2xl w-fit text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setOperationsSubView('calendar')}
                  className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                    operationsSubView === 'calendar'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <CalendarDays className="w-4 h-4 text-[#00A896]" />
                  <span>Calendario de Salidas & Cupos</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOperationsSubView('kanban')}
                  className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                    operationsSubView === 'kanban'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Inbox className="w-4 h-4 text-[#00A896]" />
                  <span>Tablero Kanban de Tickets</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOperationsSubView('vouchers')}
                  className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                    operationsSubView === 'vouchers'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Ticket className="w-4 h-4 text-[#00A896]" />
                  <span>Vouchers &amp; Reembolsos</span>
                  {bookings.filter(b => b.voucherStatus === 'REEMBOLSO_SOLICITADO' || b.refundRequest?.status === 'PENDING').length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white font-mono text-[10px] font-black animate-pulse">
                      {bookings.filter(b => b.voucherStatus === 'REEMBOLSO_SOLICITADO' || b.refundRequest?.status === 'PENDING').length}
                    </span>
                  )}
                </button>
              </div>

              {operationsSubView === 'calendar' ? (
                <AdminCalendarOperations
                  excursions={excursionsList}
                  bookings={bookings}
                  onOpenManualModal={(date, excId) => {
                    setManualModalDefaultDate(date);
                    setManualModalDefaultExcursionId(excId);
                    setIsManualBookingModalOpen(true);
                  }}
                  onSelectBookingTicket={(b) => setSelectedTicket(b)}
                />
              ) : operationsSubView === 'vouchers' ? (
                <div className="space-y-5">
                  {/* KPIs de Vouchers */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                      <span className="text-slate-500 text-[11px] font-mono flex items-center gap-1"><Ticket className="w-3.5 h-3.5 text-[#00A896]" /> Total Vouchers</span>
                      <div className="text-2xl font-black text-slate-900 mt-1">{bookings.length}</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                      <span className="text-slate-500 text-[11px] font-mono flex items-center gap-1"><RefreshCw className="w-3.5 h-3.5 text-blue-600" /> Reprogramadas</span>
                      <div className="text-2xl font-black text-blue-600 mt-1">
                        {bookings.filter(b => b.voucherStatus === 'REPROGRAMADA' || (b.rescheduleHistory && b.rescheduleHistory.length > 0)).length}
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-amber-300 bg-amber-50/40 shadow-sm">
                      <span className="text-amber-800 text-[11px] font-mono font-bold flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5 text-amber-600" /> Reembolsos Pendientes</span>
                      <div className="text-2xl font-black text-amber-700 mt-1">
                        {bookings.filter(b => b.voucherStatus === 'REEMBOLSO_SOLICITADO' || b.refundRequest?.status === 'PENDING').length}
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                      <span className="text-slate-500 text-[11px] font-mono flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5 text-purple-600" /> Reembolsadas / Canceladas</span>
                      <div className="text-2xl font-black text-purple-700 mt-1">
                        {bookings.filter(b => b.voucherStatus === 'REEMBOLSADA' || b.voucherStatus === 'CANCELADA' || b.status === 'CANCELADA').length}
                      </div>
                    </div>
                  </div>

                  {/* Buscador y filtros por estado */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={voucherSearchQuery}
                        onChange={(e) => setVoucherSearchQuery(e.target.value)}
                        placeholder="Buscar por código GV-..., pasajero o excursión..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#00A896]"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      {[
                        { id: 'TODOS', label: 'Todos' },
                        { id: 'REEMBOLSO_SOLICITADO', label: 'Reembolso Pendiente' },
                        { id: 'REPROGRAMADA', label: 'Reprogramadas' },
                        { id: 'ACTIVA', label: 'Activas' },
                        { id: 'REEMBOLSADA', label: 'Reembolsadas' }
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setVoucherStatusFilter(f.id)}
                          className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                            voucherStatusFilter === f.id
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tabla de tracking de vouchers */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono uppercase text-[10px]">
                        <tr>
                          <th className="py-3 px-4">Voucher</th>
                          <th className="py-3 px-4">Titular</th>
                          <th className="py-3 px-4">Excursión &amp; Salida</th>
                          <th className="py-3 px-4">Importe</th>
                          <th className="py-3 px-4">Estado Voucher</th>
                          <th className="py-3 px-4 text-center">Cambios</th>
                          <th className="py-3 px-4 text-right">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {bookings
                          .filter((b) => {
                            const vSt = b.voucherStatus || (b.status === 'CANCELADA' ? 'CANCELADA' : 'ACTIVA');
                            if (voucherStatusFilter !== 'TODOS' && vSt !== voucherStatusFilter) return false;
                            const q = voucherSearchQuery.trim().toLowerCase();
                            if (!q) return true;
                            return (
                              String(b.code || '').toLowerCase().includes(q) ||
                              String(b.customerName || '').toLowerCase().includes(q) ||
                              String(b.excursionTitle || '').toLowerCase().includes(q)
                            );
                          })
                          .map((b) => {
                            const vSt = b.voucherStatus || (b.status === 'CANCELADA' ? 'CANCELADA' : 'ACTIVA');
                            const badgeCls =
                              vSt === 'REEMBOLSO_SOLICITADO'
                                ? 'bg-amber-100 text-amber-900 border-amber-300'
                                : vSt === 'REEMBOLSADA'
                                  ? 'bg-purple-100 text-purple-800 border-purple-200'
                                  : vSt === 'CANCELADA'
                                    ? 'bg-rose-100 text-rose-800 border-rose-200'
                                    : vSt === 'REPROGRAMADA'
                                      ? 'bg-blue-100 text-blue-800 border-blue-200'
                                      : 'bg-emerald-100 text-emerald-800 border-emerald-200';
                            return (
                              <tr key={b.id} className="hover:bg-slate-50">
                                <td className="py-3 px-4 font-mono font-extrabold text-[#00A896]">{b.code}</td>
                                <td className="py-3 px-4">
                                  <div className="font-bold text-slate-900">{b.customerName}</div>
                                  <div className="text-[10px] text-slate-400">{b.customerEmail || b.customerPhone || '-'}</div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="font-semibold text-slate-800">{b.excursionTitle}</div>
                                  <div className="text-[10px] font-mono text-slate-500">{b.date} · {b.shiftTime || 'Programado'} ({b.guests} pax)</div>
                                </td>
                                <td className="py-3 px-4 font-mono font-bold text-slate-900">
                                  ${Number(b.totalPriceUSD || 0).toLocaleString('es-AR')} ARS
                                </td>
                                <td className="py-3 px-4">
                                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-bold ${badgeCls}`}>
                                    {vSt}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-center font-mono text-slate-600">
                                  {b.rescheduleHistory?.length || 0}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedTicket(b)}
                                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] cursor-pointer"
                                  >
                                    Gestionar
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Daily Metrics */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                  <span className="text-slate-500 text-[11px] font-mono flex items-center gap-1"><Inbox className="w-3.5 h-3.5 text-[#00A896]" /> Backlog Consultas</span>
                  <div className="text-2xl font-black text-slate-900">{bookings.filter(b => b.status === 'BACKLOG').length}</div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                  <span className="text-slate-500 text-[11px] font-mono flex items-center gap-1"><MessageSquare className="w-4 h-4 text-[#00A896]" /> En Cotización</span>
                  <div className="text-2xl font-black text-blue-600">{bookings.filter(b => b.status === 'COTIZACION').length}</div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                  <span className="text-slate-500 text-[11px] font-mono flex items-center gap-1"><Truck className="w-4 h-4 text-emerald-600" /> Confirmadas</span>
                  <div className="text-2xl font-black text-emerald-600">{bookings.filter(b => b.status === 'CONFIRMADA').length}</div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                  <span className="text-slate-500 text-[11px] font-mono flex items-center gap-1"><DollarSign className="w-4 h-4 text-[#00A896]" /> Total Cotizado</span>
                  <div className="text-2xl font-black text-[#00A896]">ARS ${bookings.reduce((s, b) => s + b.totalPriceUSD, 0).toLocaleString('es-AR')}</div>
                </div>
              </div>

              {/* AGILE KANBAN COLUMNS */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
                {kanbanColumns.map(col => {
                  const columnBookings = bookings.filter(b => b.status === col.key);
                  const ColumnIcon = col.icon;
                  return (
                    <div key={col.key} className="rounded-3xl bg-slate-100/90 border border-slate-200/90 p-4 space-y-4 min-h-[500px] flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                          <h3 className="font-bold text-xs text-slate-800 font-mono flex items-center gap-1.5">
                            <ColumnIcon className="w-3.5 h-3.5 text-[#00A896]" />
                            <span>{col.title}</span>
                          </h3>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${col.badge}`}>
                            {columnBookings.length}
                          </span>
                        </div>

                        {columnBookings.map(b => (
                          <div 
                            key={b.id} 
                            onClick={() => setSelectedTicket(b)}
                            className={`p-4 rounded-2xl bg-white border ${col.color} border-l-4 shadow-sm hover:shadow-md transition-all space-y-3 cursor-pointer group`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[#00A896] font-bold text-xs group-hover:underline">{b.code}</span>
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[9px] font-semibold">
                                  {b.ticketType || 'Reserva'}
                                </span>
                                {b.source === 'mostrador-san-martin' && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono text-[9px] font-bold">
                                    🏢 Mostrador
                                  </span>
                                )}
                                {(b.paymentDetails?.gateway === 'Payway' || b.source === 'mostrador-san-martin-payway' || (b.paymentMethod || '').toLowerCase().includes('payway')) && (
                                  <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 border border-teal-200 font-mono text-[9px] font-bold inline-flex items-center gap-0.5">
                                    <CreditCard className="w-2.5 h-2.5" />
                                    Payway
                                  </span>
                                )}
                              </div>

                              <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                                b.priority === 'VIP' ? 'bg-purple-100 text-purple-800' :
                                b.priority === 'ALTA' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-600'
                              }`}>
                                {b.priority}
                              </span>
                            </div>

                            <div>
                              <h4 className="font-bold text-slate-900 text-sm group-hover:text-[#00A896] transition-colors">{b.customerName}</h4>
                              <p className="text-slate-600 text-xs font-medium line-clamp-1">{b.excursionTitle}</p>
                              {b.passengerList && b.passengerList.length > 1 && (
                                <div className="text-[10px] text-slate-500 font-mono line-clamp-1 mt-0.5">
                                  👥 {b.passengerList.map(p => p.name).join(', ')}
                                </div>
                              )}
                              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 mt-1">
                                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-400" /> {b.date}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><User className="w-3.5 h-3.5 text-slate-400" /> {b.guests} Pax</span>
                              </div>
                              {b.emittedBy && (
                                <div className="mt-1.5 flex items-center gap-1 text-[10px] font-mono text-teal-800 bg-[#00A896]/15 border border-[#00A896]/30 px-2 py-0.5 rounded-md font-bold truncate">
                                  <span>Emitido por: {b.emittedBy}</span>
                                </div>
                              )}
                            </div>

                            <div className="text-[11px] font-mono bg-slate-50 p-2 rounded-xl border border-slate-100 space-y-0.5">
                              <div className="text-slate-700 font-semibold truncate flex items-center gap-1.5">
                                <User className="w-3 h-3 text-[#00A896]" /> {b.assignedGuide}
                              </div>
                              <div className="text-slate-500 truncate flex items-center gap-1.5">
                                <Car className="w-3 h-3 text-slate-400" /> {b.assignedVehicle}
                              </div>
                            </div>

                            {/* Column Move Controls & Actions */}
                            <div 
                              onClick={e => e.stopPropagation()} 
                              className="flex items-center justify-between pt-2 border-t border-slate-100"
                            >
                              <div className="flex gap-1 items-center">
                                <button 
                                  onClick={() => moveBookingStatus(b.id, 'prev')}
                                  disabled={col.key === 'BACKLOG'}
                                  className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed flex items-center cursor-pointer"
                                  title={userRole !== 'admin' ? 'Requiere usuario Admin para mover hacia atrás' : 'Retroceder columna'}
                                >
                                  {userRole !== 'admin' && <Lock className="w-3 h-3 text-amber-600 mr-0.5" />}
                                  <ChevronLeft className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => moveBookingStatus(b.id, 'next')}
                                  disabled={col.key === 'COMPLETADA'}
                                  className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                  title="Avanzar columna"
                                >
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                                {userRole === 'admin' && (
                                  <button
                                    type="button"
                                    onClick={() => setTicketToDelete(b)}
                                    className="p-1 ml-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
                                    title="Eliminar ticket / pedido (Solo Administrador)"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>

                              <div className="flex gap-2 items-center text-[10px] font-mono text-slate-400">
                                {b.comments?.length > 0 && (
                                  <span className="flex items-center gap-1 text-[#00A896] font-bold">
                                    <MessageSquare className="w-3 h-3" /> {b.comments.length}
                                  </span>
                                )}

                                {b.attachments?.length > 0 && (
                                  <span className="flex items-center gap-1 text-slate-500">
                                    <Paperclip className="w-3 h-3" /> {b.attachments.length}
                                  </span>
                                )}

                                <a 
                                  href={`https://wa.me/${b.customerPhone.replace(/[^0-9]/g, '')}?text=Hola%20${encodeURIComponent(b.customerName)},%20te%20contactamos%20de%20Grupo%20Visión%20Bariloche`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="bg-[#25D366] hover:bg-[#20bd5a] text-black p-1.5 rounded-md transition-colors"
                                  title="WhatsApp Directo"
                                >
                                  <MessageCircle className="w-3.5 h-3.5 fill-current" />
                                </a>
                              </div>
                            </div>

                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

                </div>
              )}

            </div>
          )}

          {/* TAB 2: STAFF & PERMISSIONS CONTROL */}
          {adminTab === 'staff' && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Control de Permisos & Personal Receptivo</h2>
                  <p className="text-slate-500 text-xs font-mono">Gestión de accesos para la sucursal San Martín 398</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 font-mono text-slate-500 uppercase text-[10px]">
                      <tr>
                        <th className="p-4">Miembro de Personal</th>
                        <th className="p-4">Rol & Sucursal</th>
                        <th className="p-4 text-center">Crear Reservas</th>
                        <th className="p-4 text-center">Asignar Flota</th>
                        <th className="p-4 text-center">Modificar Tarifas</th>
                        <th className="p-4 text-center">Exportar Reportes</th>
                        <th className="p-4">PIN Kiosco Staff</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {staffList.map(staff => {
                        const emailKey = staff.email.toLowerCase();
                        const currentPin = getEffectiveKioskPin(staff.email, kioskPins);
                        const draftVal = pinDrafts[emailKey] ?? '';
                        const isSaved = pinSavedEmail === emailKey;
                        return (
                        <tr key={staff.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-4 font-bold text-slate-900">
                            <div>{staff.name}</div>
                            <span className="text-[10px] font-mono text-slate-400 font-normal">{staff.email}</span>
                          </td>
                          <td className="p-4 text-slate-600 font-mono">
                            <div>{staff.role}</div>
                            <span className="text-[10px] text-[#00A896] block">{staff.branch}</span>
                          </td>
                          <td className="p-4 text-center">
                            <input type="checkbox" checked={staff.canCreateBookings} onChange={() => togglePermission(staff.id, 'canCreateBookings')} className="accent-[#00A896] w-4 h-4 cursor-pointer" />
                          </td>
                          <td className="p-4 text-center">
                            <input type="checkbox" checked={staff.canAssignFleet} onChange={() => togglePermission(staff.id, 'canAssignFleet')} className="accent-[#00A896] w-4 h-4 cursor-pointer" />
                          </td>
                          <td className="p-4 text-center">
                            <input type="checkbox" checked={staff.canModifyRates} onChange={() => togglePermission(staff.id, 'canModifyRates')} className="accent-[#00A896] w-4 h-4 cursor-pointer" />
                          </td>
                          <td className="p-4 text-center">
                            <input type="checkbox" checked={staff.canExportReports} onChange={() => togglePermission(staff.id, 'canExportReports')} className="accent-[#00A896] w-4 h-4 cursor-pointer" />
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="px-2 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono font-black text-slate-800 text-[11px]">
                                PIN: {currentPin}
                              </span>
                              <input
                                type="text"
                                inputMode="numeric"
                                maxLength={4}
                                value={draftVal}
                                onChange={(e) =>
                                  setPinDrafts(prev => ({
                                    ...prev,
                                    [emailKey]: e.target.value.replace(/\D/g, '').slice(0, 4)
                                  }))
                                }
                                placeholder="Nuevo"
                                className="w-16 px-2 py-1 rounded-lg border border-slate-300 bg-white font-mono font-bold text-[11px] text-slate-900 text-center focus:outline-none focus:border-[#00A896]"
                              />
                              <button
                                type="button"
                                disabled={draftVal.length !== 4}
                                onClick={() => handleAdminAssignKioskPin(staff.email, staff.name, draftVal)}
                                className="px-2.5 py-1 rounded-lg bg-[#00A896] hover:bg-[#028090] disabled:opacity-35 text-white font-bold text-[11px] cursor-pointer"
                              >
                                Asignar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAdminAssignKioskPin(staff.email, staff.name, DEFAULT_KIOSK_PIN)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold text-[11px] cursor-pointer"
                                title={`Resetear PIN a ${DEFAULT_KIOSK_PIN}`}
                              >
                                Reset ({DEFAULT_KIOSK_PIN})
                              </button>
                              {isSaved && (
                                <span className="text-[10px] font-bold text-emerald-600">✓ Guardado</span>
                              )}
                            </div>
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ANALYTICS & REPORTS */}
          {adminTab === 'analytics' && (
            <AdminAnalyticsReports
              bookings={bookings}
              travelers={travelersList}
              activityLogs={activityLogs}
            />
          )}

        </section>
      )}

      {/* ========================================================================= */}
      {/* VIEW 4: ADVISOR KIOSK TABLET MODE (ROL ASESOR) */}
      {/* ========================================================================= */}
      {currentView === 'advisor-board' && (
        <section className="flex-1 w-full">
          <KioskErrorBoundary>
            <AdvisorDashboard
              travelers={travelersList}
              bookings={bookings}
              excursions={excursionsList}
              onUpdateTravelerDiscount={handleUpdateTravelerDiscount}
              onCreateBookingForTraveler={handleCreateBookingForTraveler}
              onPaywayBookingConfirmed={handlePaywayBookingConfirmed}
              onOpenTicketDetails={(b) => setSelectedTicket(b)}
              currentUserName={userName || 'Asesor Comercial'}
              currentUserEmail={userEmail}
              assignedKioskPin={getEffectiveKioskPin(userEmail, kioskPins)}
              onRefreshKioskPins={refreshKioskPinsFromServer}
              onGoToHomeSite={() => setCurrentView('landing')}
              onLogout={handleLogout}
              onRefreshCatalog={() => {
                refreshCatalogFromServer();
              }}
            />
          </KioskErrorBoundary>
        </section>
      )}

      {/* ========================================================================= */}
      {/* VIEW 5: TRAVELER DASHBOARD (ROL VIAJERO) */}
      {/* ========================================================================= */}
      {currentView === 'traveler-board' && (
        <section className="py-8 flex-1 w-full">
          <TravelerDashboard
            currentUser={travelersList.find(t => t.email.toLowerCase() === userEmail.toLowerCase()) || travelersList[0]}
            bookings={bookings}
            excursions={excursionsList}
            onRequestDiscountBooking={handleRequestDiscountBooking}
            onOpenTicketDetails={(b) => setSelectedTicket(b)}
          />
        </section>
      )}

      {/* ========================================================================= */}
      {/* JIRA TICKET MODAL */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {selectedTicket && (
          <JiraTicketModal
            ticket={selectedTicket}
            userRole={userRole}
            staffList={staffList}
            onClose={() => setSelectedTicket(null)}
            onUpdateTicket={handleUpdateTicket}
            onMoveStatus={moveBookingStatus}
            onAddNotification={handleAddNotification}
            onDeleteTicket={(b) => setTicketToDelete(b)}
          />
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* SUB-MODAL DE CONFIRMACIÓN DE ELIMINACIÓN (SOLO ADMIN) */}
      {/* ========================================================================= */}
      <DeleteBookingConfirmModal
        isOpen={Boolean(ticketToDelete)}
        booking={ticketToDelete}
        onConfirm={handleConfirmDeleteTicket}
        onClose={() => setTicketToDelete(null)}
        isDeleting={isDeletingTicket}
      />

      {/* ========================================================================= */}
      {/* PUBLIC SELF-SERVICE CHECK-IN / MANAGE BOOKING MODAL */}
      <ManageBookingModal
        isOpen={isManageBookingOpen}
        initialCode={manageBookingInitialCode}
        excursions={excursionsList}
        onClose={() => {
          setIsManageBookingOpen(false);
          setManageBookingInitialCode('');
        }}
        onBookingMutated={() => {
          syncAllFromServer();
        }}
      />

      {/* NOTIFICATIONS MODAL */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {isNotificationsModalOpen && (
          <NotificationsModal
            isOpen={isNotificationsModalOpen}
            notifications={notifications}
            onClose={() => setIsNotificationsModalOpen(false)}
            onSelectNotification={handleSelectTicketFromNotification}
            onMarkAllAsRead={handleMarkAllNotificationsRead}
          />
        )}
      </AnimatePresence>

      {/* EXCURSION DETAIL & SHIFTS MODAL */}
      <AnimatePresence>
        {isExcursionModalOpen && activeExcursion && (() => {
          const activeContent = getExcursionContent(activeExcursion, currentLang);
          const activePrice = getExcursionPrice(activeExcursion, currentLang);
          const enabledShifts = activeExcursion.shifts?.filter(s => s.enabled) || [];
          const selectedShift = enabledShifts.find(s => s.id === selectedShiftId) || enabledShifts[0];

          // Gallery photos deduplicated
          const allGalleryPhotos = [
            activeExcursion.image,
            ...(activeExcursion.gallery || [])
          ].filter((url, idx, arr) => Boolean(url && url.trim()) && arr.indexOf(url) === idx);

          const activePhotoToShow = modalActivePhoto || activeExcursion.image;
          const currentPhotoIndex = Math.max(0, allGalleryPhotos.indexOf(activePhotoToShow));

          const handlePrevPhoto = (e: React.MouseEvent) => {
            e.stopPropagation();
            const prevIdx = (currentPhotoIndex - 1 + allGalleryPhotos.length) % allGalleryPhotos.length;
            setModalActivePhoto(allGalleryPhotos[prevIdx]);
          };

          const handleNextPhoto = (e: React.MouseEvent) => {
            e.stopPropagation();
            const nextIdx = (currentPhotoIndex + 1) % allGalleryPhotos.length;
            setModalActivePhoto(allGalleryPhotos[nextIdx]);
          };

          // Calendar calculation for operating days & blocked dates
          const operatingDays = Array.isArray(activeExcursion.operatingDays) && activeExcursion.operatingDays.length > 0 
            ? activeExcursion.operatingDays 
            : [0, 1, 2, 3, 4, 5, 6];
          const blockedDates = activeExcursion.blockedDates || [];

          // Generate next 14 calendar dates
          const today = new Date();
          const upcomingDates = Array.from({ length: 14 }).map((_, i) => {
            const d = new Date(today);
            d.setDate(today.getDate() + i + 1);
            const dateStr = d.toISOString().split('T')[0];
            const dayOfWeek = d.getDay(); // 0=Dom..6=Sáb
            const isOperationalDay = operatingDays.includes(dayOfWeek);
            const isBlocked = blockedDates.includes(dateStr);
            const isAvailable = isOperationalDay && !isBlocked;

            return {
              dateStr,
              dayOfWeek,
              dayNum: d.getDate(),
              weekday: d.toLocaleDateString(currentLang === 'pt' ? 'pt-BR' : currentLang === 'en' ? 'en-US' : 'es-AR', { weekday: 'short' }),
              monthName: d.toLocaleDateString(currentLang === 'pt' ? 'pt-BR' : currentLang === 'en' ? 'en-US' : 'es-AR', { month: 'short' }),
              isAvailable,
              isBlocked,
              isOperationalDay
            };
          });

          // Check selected date status
          const selDateObj = new Date(modalSelectedDate + 'T12:00:00');
          const selDayOfWeek = isNaN(selDateObj.getTime()) ? 1 : selDateObj.getDay();
          const isSelectedOperational = operatingDays.includes(selDayOfWeek);
          const isSelectedBlocked = blockedDates.includes(modalSelectedDate);
          const isSelectedDateAvailable = isSelectedOperational && !isSelectedBlocked;

          // Nice formatted date string for display
          const formattedSelectedDate = !isNaN(selDateObj.getTime()) 
            ? selDateObj.toLocaleDateString(currentLang === 'pt' ? 'pt-BR' : currentLang === 'en' ? 'en-US' : 'es-AR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })
            : modalSelectedDate;

          // Prefilled WhatsApp booking message with date and shifts
          const shiftInfo = selectedShift && isSelectedDateAvailable
            ? ` | Turno: ${selectedShift.name} (${selectedShift.time})`
            : '';
          const dateInfo = ` | Fecha: ${modalSelectedDate} (${formattedSelectedDate})`;
          const isEnglish = currentLang === 'en';
          const hasEnglishService = activeExcursion.hasEnglishGuide !== false;
          const langGuideInfo = isEnglish 
            ? (hasEnglishService ? ' [English Bilingual Guide]' : ' [Guía en Español - Tarifa Estándar]') 
            : ' [Guía Español / Portugués]';
          const childPrice = getExcursionChildPrice(activeExcursion, currentLang) ?? 0;
          const hasChildPrice = activeExcursion.priceChild !== undefined && activeExcursion.priceChild !== null;
          const seniorPrice = getExcursionSeniorPrice(activeExcursion, currentLang) ?? 0;
          const hasSeniorPrice = activeExcursion.priceSenior !== undefined && activeExcursion.priceSenior !== null;
          
          const totalPax = modalPassengers + 
            (hasChildPrice ? modalChildPassengers : 0) + 
            (hasSeniorPrice ? modalSeniorPassengers : 0) + 
            modalInfantPassengers;

          const totalEstimate = (activePrice * modalPassengers) + 
            (hasChildPrice ? (childPrice * modalChildPassengers) : 0) + 
            (hasSeniorPrice ? (seniorPrice * modalSeniorPassengers) : 0);

          const breakdownParts = [`${modalPassengers} Adultos`];
          if (hasChildPrice && modalChildPassengers > 0) breakdownParts.push(`${modalChildPassengers} Menores`);
          if (hasSeniorPrice && modalSeniorPassengers > 0) breakdownParts.push(`${modalSeniorPassengers} Jubilados`);
          if (modalInfantPassengers > 0) breakdownParts.push(`${modalInfantPassengers} Infantes (<4 años)`);
          
          const paxBreakdown = (modalChildPassengers > 0 || modalSeniorPassengers > 0 || modalInfantPassengers > 0)
            ? `${breakdownParts.join(', ')} (${totalPax} pax total)`
            : `${modalPassengers} pax`;

          const rateText = totalEstimate === 0 
            ? 'Actividad Gratuita ($0 ARS)' 
            : `$${totalEstimate.toLocaleString('es-AR')} ARS`;

          const modalNextDep = getNextAvailableDeparture(activeExcursion, bookings);

          const waBookingMessage = isSelectedDateAvailable
            ? `Hola Grupo Visión! Deseo consultar y reservar la excursión "${activeContent.title}"${dateInfo}${shiftInfo}${langGuideInfo} | Pasajeros: ${paxBreakdown} | Tarifa est.: ${rateText}. ¿Tienen disponibilidad confirmada?`
            : `Hola Grupo Visión! Deseo consultar si es posible programar una salida especial para la excursión "${activeContent.title}" en la fecha ${modalSelectedDate} (${formattedSelectedDate})${langGuideInfo} | Pasajeros: ${paxBreakdown}. ¿Tienen opciones disponibles?`;
          const waUrl = `https://wa.me/5492944235278?text=${encodeURIComponent(waBookingMessage)}`;

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative flex flex-col max-h-[88vh]"
              >
                {/* Dynamic Collapsible Image Header Banner with Gallery Support */}
                <div 
                  className={`relative w-full overflow-hidden shrink-0 transition-all duration-300 ease-in-out ${
                    isBannerCollapsed ? 'h-24 sm:h-28' : 'h-64 sm:h-72'
                  }`}
                >
                  <img 
                    src={activePhotoToShow} 
                    alt={activeContent.title} 
                    className="w-full h-full object-cover transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                  
                  {/* Prev / Next Gallery Arrows (if more than 1 photo) */}
                  {allGalleryPhotos.length > 1 && !isBannerCollapsed && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevPhoto}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white backdrop-blur-sm transition-all z-10 cursor-pointer"
                        title="Foto anterior"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextPhoto}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white backdrop-blur-sm transition-all z-10 cursor-pointer"
                        title="Foto siguiente"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      
                      {/* Photo indicator badge */}
                      <span className="absolute top-3 left-4 px-2.5 py-1 rounded-full bg-slate-950/70 text-white text-[11px] font-mono backdrop-blur-sm border border-white/20 z-10">
                        📷 {currentPhotoIndex + 1} / {allGalleryPhotos.length}
                      </span>
                    </>
                  )}

                  {/* Close Button */}
                  <button 
                    onClick={() => { setIsExcursionModalOpen(false); setIsBannerCollapsed(false); }}
                    className="absolute top-3 right-3 bg-white/90 hover:bg-white text-slate-800 p-2 rounded-full border border-slate-200 backdrop-blur-md shadow-md z-10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {/* Collapsible Banner Title & Badges */}
                  <div className="absolute bottom-3 left-6 right-6 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#00A896] text-white text-xs font-mono font-bold shadow-md">
                        {activeExcursion.category}
                      </span>
                      {isBannerCollapsed && (
                        <span className="text-white font-bold text-sm truncate max-w-xs drop-shadow-md">
                          {activeContent.title}
                        </span>
                      )}
                    </div>
                    
                    <span className="px-3 py-1 rounded-full bg-slate-950/85 text-white text-xs font-mono shadow-md border border-slate-700 shrink-0">
                      {t.modal.duration}: {activeExcursion.duration}
                    </span>
                  </div>
                </div>

                {/* Gallery Thumbnail Strip (if more than 1 photo) */}
                {allGalleryPhotos.length > 1 && !isBannerCollapsed && (
                  <div className="px-6 py-2.5 bg-slate-100/90 border-b border-slate-200 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 shrink-0 flex items-center gap-1 mr-1">
                      <ImageIcon className="w-3.5 h-3.5 text-[#00A896]" /> Galería:
                    </span>
                    {allGalleryPhotos.map((photoUrl, pIdx) => {
                      const isCurrent = photoUrl === activePhotoToShow;
                      return (
                        <button
                          key={pIdx}
                          type="button"
                          onClick={() => setModalActivePhoto(photoUrl)}
                          className={`relative h-12 w-16 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                            isCurrent
                              ? 'border-[#00A896] scale-105 shadow-sm ring-2 ring-[#00A896]/20'
                              : 'border-transparent opacity-70 hover:opacity-100 hover:border-slate-300'
                          }`}
                        >
                          <img
                            src={photoUrl}
                            alt={`Foto ${pIdx + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/images/excursiones/circuito-chico.webp';
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 3-STEP PROGRESSIVE WIZARD NAVIGATION BAR */}
                <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-1">
                    <button
                      type="button"
                      onClick={() => setModalStep(1)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        modalStep === 1
                          ? 'bg-[#00A896] text-white shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        modalStep === 1 ? 'bg-white text-[#00A896]' : 'bg-slate-200 text-slate-700'
                      }`}>1</span>
                      <span className="hidden sm:inline">La Experiencia</span>
                      <span className="sm:hidden">Detalle</span>
                    </button>

                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

                    <button
                      type="button"
                      onClick={() => setModalStep(2)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        modalStep === 2
                          ? 'bg-[#00A896] text-white shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        modalStep === 2 ? 'bg-white text-[#00A896]' : 'bg-slate-200 text-slate-700'
                      }`}>2</span>
                      <span className="hidden sm:inline">Fechas &amp; Cupos</span>
                      <span className="sm:hidden">Fechas</span>
                    </button>

                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

                    <button
                      type="button"
                      onClick={() => setModalStep(3)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        modalStep === 3
                          ? 'bg-[#00A896] text-white shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        modalStep === 3 ? 'bg-white text-[#00A896]' : 'bg-slate-200 text-slate-700'
                      }`}>3</span>
                      <span className="hidden sm:inline">Confirmación &amp; WPP</span>
                      <span className="sm:hidden">Reserva</span>
                    </button>
                  </div>

                  <span className="text-[11px] font-mono text-slate-400 hidden md:inline">
                    Paso {modalStep} de 3
                  </span>
                </div>

                {/* Scrollable Modal Content with Scroll Listener for Banner Collapse */}
                <div 
                  onScroll={handleModalScroll}
                  className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 text-slate-800"
                >
                  {/* ========================================================================= */}
                  {/* FASE 1: LA EXPERIENCIA (INSPIRACIÓN & DETALLES) */}
                  {/* ========================================================================= */}
                  {modalStep === 1 && (
                    <div className="space-y-6 animate-fadeIn">
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                            {activeContent.title}
                          </h3>
                        </div>
                        <p className="text-slate-600 text-sm leading-relaxed">
                          {activeContent.fullDetails || activeContent.description}
                        </p>
                      </div>

                      {/* Quick Info Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono">
                        <div>
                          <span className="text-slate-400 block text-[10px] uppercase">TEMPORADA</span>
                          <span className="font-bold text-slate-900">{activeExcursion.season}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px] uppercase">{t.modal.departure.toUpperCase()}</span>
                          <span className="font-bold text-slate-900">{activeContent.departureTime || activeExcursion.departureTime}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px] uppercase">PRÓXIMA SALIDA</span>
                          <span className="font-bold text-[#00A896] block">
                            {modalNextDep?.formattedDate || 'Consultar'}
                          </span>
                          {modalNextDep && modalNextDep.availableSpots > 0 && (
                            <span className="text-[10px] text-slate-500 font-mono block">
                              {modalNextDep.availableSpots} cupos libres
                            </span>
                          )}
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px] uppercase">
                            {currentLang === 'en' 
                              ? (activeExcursion.hasEnglishGuide === false ? 'RATE (SPANISH GUIDE)' : 'RATE (EN GUIDE)') 
                              : 'TARIFA BASE'}
                          </span>
                          <span className="font-bold text-[#00A896] text-sm block">
                            {activePrice === 0 ? 'GRATUITA ($0 ARS)' : `$${activePrice.toLocaleString('es-AR')} ARS`}
                          </span>
                          {hasChildPrice && (
                            <span className="text-[10px] text-amber-700 font-mono block">
                              Menores ({activeExcursion.childAgePolicy || 'Tarifa niños'}): {childPrice === 0 ? 'Gratis' : `$${childPrice.toLocaleString('es-AR')} ARS`}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Banner si está fuera de temporada */}
                      {activeExcursion.category === 'Fuera de Temporada' && (
                        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                          <span className="text-2xl shrink-0">❄️</span>
                          <div>
                            <h5 className="text-xs font-black uppercase tracking-wider text-amber-800 flex items-center gap-2">
                              <span>Excursión Fuera de Temporada</span>
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold">
                                Planificación Anticipada
                              </span>
                            </h5>
                            <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                              Esta excursión no opera en las fechas inmediatas pero permanece visible en el catálogo para que puedas consultar sus características y planificar con tiempo tus próximas vacaciones.
                              {modalNextDep && modalNextDep.dateStr && (
                                <span className="block mt-1.5 font-bold text-amber-950">
                                  🗓️ Próxima salida disponible: <span className="text-[#00A896]">{modalNextDep.formattedDate}</span> ({modalNextDep.availableSpots} cupos)
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Highlights */}
                      {activeContent.highlights && activeContent.highlights.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#00A896]">
                            {t.modal.highlights}:
                          </h4>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 font-medium">
                            {activeContent.highlights.map((hl, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <CheckCircle2 className="w-4 h-4 text-[#00A896] shrink-0 mt-0.5" />
                                <span>{hl}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Included / Not Included */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                        {activeContent.includes && activeContent.includes.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700">
                              {t.modal.includes}:
                            </h4>
                            <ul className="space-y-1.5 text-xs text-slate-700">
                              {activeContent.includes.map((inc, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                  <span>{inc}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {activeContent.notIncludes && activeContent.notIncludes.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-700">
                              {t.modal.notIncludes}:
                            </h4>
                            <ul className="space-y-1.5 text-xs text-slate-600">
                              {activeContent.notIncludes.map((ninc, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <X className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                                  <span>{ninc}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Phase 1 Footer Action Bar */}
                      <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-mono text-slate-400 block">Tarifa por persona:</span>
                          <span className="text-xl font-black text-[#00A896]">
                            ${activePrice.toLocaleString('es-AR')} ARS
                          </span>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <button
                            type="button"
                            onClick={() => { setIsExcursionModalOpen(false); setIsBannerCollapsed(false); }}
                            className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                          >
                            Cerrar
                          </button>
                          <button
                            type="button"
                            onClick={() => setModalStep(2)}
                            className="flex-1 sm:flex-initial px-6 py-3 rounded-xl bg-[#00A896] hover:bg-[#028090] text-white font-extrabold text-xs shadow-md shadow-[#00A896]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>Elegir Fecha &amp; Turno</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ========================================================================= */}
                  {/* FASE 2: FECHAS, TURNOS & PASAJEROS (ACCIÓN & COTIZADOR EN VIVO) */}
                  {/* ========================================================================= */}
                  {modalStep === 2 && (
                    <div className="space-y-6 animate-fadeIn">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                        <div>
                          <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                            <span>🗓️ Seleccioná la Fecha, Turno y Cantidad de Pasajeros</span>
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Los cupos y tarifas se actualizan automáticamente en tiempo real.
                          </p>
                        </div>
                      </div>

                      {/* 1 & 2. INTERACTIVE MONTHLY CALENDAR, SHIFTS & LIVE CAPACITY */}
                      <PublicExcursionCalendar
                        excursion={activeExcursion}
                        activePrice={activePrice}
                        currentLang={currentLang}
                        bookings={bookings}
                        selectedDate={modalSelectedDate}
                        onSelectDate={(newDate) => setModalSelectedDate(newDate)}
                        selectedShiftId={selectedShiftId}
                        onSelectShiftId={(newShiftId) => setSelectedShiftId(newShiftId)}
                        passengers={modalPassengers}
                        onChangePassengers={(newPax) => setModalPassengers(newPax)}
                        childPassengers={modalChildPassengers}
                        onChangeChildPassengers={(newPax) => setModalChildPassengers(newPax)}
                        seniorPassengers={modalSeniorPassengers}
                        onChangeSeniorPassengers={(newPax) => setModalSeniorPassengers(newPax)}
                        infantPassengers={modalInfantPassengers}
                        onChangeInfantPassengers={(newPax) => setModalInfantPassengers(newPax)}
                        onConfirmWhatsApp={() => {
                          setModalStep(3);
                        }}
                      />

                      {/* Phase 2 Footer Action Bar */}
                      <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setModalStep(1)}
                          className="w-full sm:w-auto px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          <span>Volver a Detalles</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setModalStep(3)}
                          className="w-full sm:flex-1 px-6 py-3.5 rounded-xl bg-[#00A896] hover:bg-[#028090] text-white font-black text-xs shadow-md shadow-[#00A896]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>Confirmar &amp; Ver Resumen ({totalPax} pax · {rateText})</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ========================================================================= */}
                  {/* FASE 3: CONFIRMACIÓN, RECOMENDACIONES & WHATSAPP */}
                  {/* ========================================================================= */}
                  {modalStep === 3 && (
                    <div className="space-y-6 animate-fadeIn">
                      {/* Booking Summary Card */}
                      <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#00A896]/10 rounded-full blur-2xl" />
                        
                        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A896]">
                            ✓ Resumen de tu Consulta
                          </span>
                          <button
                            type="button"
                            onClick={() => setModalStep(2)}
                            className="text-[11px] font-mono text-cyan-300 hover:text-white underline cursor-pointer"
                          >
                            Modificar selección
                          </button>
                        </div>

                        <div className="space-y-2">
                          <h4 className="text-lg font-black text-white">
                            {activeContent.title}
                          </h4>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono pt-1">
                            <div className="bg-white/10 px-3 py-2 rounded-xl backdrop-blur-xs">
                              <span className="text-slate-400 block text-[10px]">FECHA SELECCIONADA</span>
                              <span className="font-bold text-white capitalize">{formattedSelectedDate}</span>
                            </div>
                            <div className="bg-white/10 px-3 py-2 rounded-xl backdrop-blur-xs">
                              <span className="text-slate-400 block text-[10px]">TURNO / HORARIO</span>
                              <span className="font-bold text-white">{selectedShift ? `${selectedShift.name} (${selectedShift.time})` : 'A coordinar'}</span>
                            </div>
                            <div className="bg-white/10 px-3 py-2 rounded-xl backdrop-blur-xs">
                              <span className="text-slate-400 block text-[10px]">PASAJEROS</span>
                              <span className="font-bold text-emerald-300">{paxBreakdown}</span>
                            </div>
                          </div>

                          <div className="pt-2 flex items-baseline justify-between border-t border-white/10">
                            <span className="text-xs text-slate-300 font-mono">Total estimado oficial:</span>
                            <span className="text-2xl font-black text-emerald-400 font-mono">
                              {rateText}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Información Adicional & Recomendaciones */}
                      {activeExcursion.additionalInfo && (
                        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-1">
                          <span className="font-mono font-bold text-amber-800 uppercase text-[11px] block">
                            💡 Información Adicional &amp; Recomendaciones de Indumentaria
                          </span>
                          <p className="text-slate-700 whitespace-pre-line leading-relaxed">{activeExcursion.additionalInfo}</p>
                        </div>
                      )}

                      {/* FAQ */}
                      {activeExcursion.faq && activeExcursion.faq.length > 0 && (
                        <div className="space-y-3 pt-1">
                          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900">
                            {t.modal.faq}:
                          </h4>
                          <div className="space-y-2">
                            {activeExcursion.faq.map((f, i) => (
                              <div key={i} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-1">
                                <span className="font-bold text-slate-900 block">{f.question}</span>
                                <p className="text-slate-600 leading-relaxed">{f.answer}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Phase 3 Payment & Action Buttons */}
                      <div className="pt-4 border-t border-slate-200 space-y-2.5">
                        <motion.button 
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="button"
                          onClick={() => {
                            setPaywayInitialMode('card');
                            setIsPaywayModalOpen(true);
                          }}
                          className="w-full bg-gradient-to-r from-[#00A896] via-[#028090] to-slate-900 hover:opacity-95 text-white font-black py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-sm transition-all shadow-xl shadow-[#00A896]/25 cursor-pointer border border-emerald-400/30"
                        >
                          <CreditCard className="w-5 h-5 text-emerald-300" />
                          <span>Pagar Online con Tarjeta ({totalPax} pax · {rateText})</span>
                        </motion.button>

                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          type="button"
                          onClick={() => {
                            setPaywayInitialMode('qr');
                            setIsPaywayModalOpen(true);
                          }}
                          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-sm transition-all shadow-lg shadow-slate-900/20 cursor-pointer border border-slate-700"
                        >
                          <QrCode className="w-5 h-5 text-[#00A896]" />
                          <span>Pagar con QR · Payway ({rateText})</span>
                        </motion.button>

                        <motion.a 
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-200 font-bold py-3 px-6 rounded-2xl flex items-center justify-center gap-2 text-xs transition-all cursor-pointer shadow-xs"
                        >
                          <MessageCircle className="w-4 h-4 text-[#25D366] fill-[#25D366]" />
                          <span>O bien, coordinar y consultar por WhatsApp</span>
                        </motion.a>

                        <div className="flex items-center justify-between gap-3 text-xs pt-1">
                          <button
                            type="button"
                            onClick={() => setModalStep(2)}
                            className="text-slate-500 hover:text-slate-800 font-mono underline cursor-pointer"
                          >
                            ← Modificar fecha o cantidad de personas
                          </button>
                          <button 
                            type="button"
                            onClick={() => { setIsExcursionModalOpen(false); setIsBannerCollapsed(false); }}
                            className="text-slate-400 hover:text-slate-600 font-mono cursor-pointer"
                          >
                            Cerrar ventana
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

      {/* PAYWAY DIRECT PAYMENT GATEWAY MODAL (FOR UNREGISTERED GUEST TRAVELERS) */}
      <AnimatePresence>
        {paywayQrReturnStatus && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-lg"
          >
            <div className={`p-4 rounded-2xl shadow-2xl border flex items-start justify-between gap-3 ${
              paywayQrReturnStatus === 'success'
                ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-50'
                : 'bg-amber-950/95 border-amber-500/40 text-amber-50'
            }`}>
              <div className="flex items-start gap-2.5 text-xs">
                {paywayQrReturnStatus === 'success'
                  ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  : <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />}
                <div>
                  <div className="font-black text-sm">
                    {paywayQrReturnStatus === 'success'
                      ? '¡Pago Payway QR completado!'
                      : 'Operación QR cancelada'}
                  </div>
                  <p className="text-[11px] opacity-90 mt-0.5">
                    {paywayQrReturnStatus === 'success'
                      ? 'Estamos confirmando tu reserva y enviando el voucher a tu correo electrónico.'
                      : 'No se realizó ningún cargo. Podés generar un nuevo QR o pagar con tarjeta cuando quieras.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPaywayQrReturnStatus(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isPaywayModalOpen && activeExcursion && (
        <PaywayPaymentModal
          isOpen={isPaywayModalOpen}
          onClose={() => setIsPaywayModalOpen(false)}
          initialMode={paywayInitialMode}
          bookingData={{
            excursionId: activeExcursion.id,
            excursionTitle: activeExcursion.title,
            date: modalSelectedDate,
            shiftId: selectedShiftId || undefined,
            shiftTime: activeExcursion.shifts?.find(s => s.id === selectedShiftId)?.time || '09:00 hs',
            shiftName: activeExcursion.shifts?.find(s => s.id === selectedShiftId)?.name || 'Salida Programada',
            guests: modalPassengers + modalChildPassengers + modalSeniorPassengers + modalInfantPassengers,
            paxBreakdown: {
              adults: modalPassengers,
              children: modalChildPassengers,
              seniors: modalSeniorPassengers,
              infants: modalInfantPassengers
            },
            customerName: '',
            customerEmail: '',
            customerPhone: '',
            pickupLocation: '',
            totalPriceUSD: Math.round(
              modalPassengers * getExcursionPrice(activeExcursion!, currentLang) +
              modalChildPassengers * (getExcursionChildPrice(activeExcursion!, currentLang) ?? 0) +
              modalSeniorPassengers * (getExcursionSeniorPrice(activeExcursion!, currentLang) ?? 0)
            )
          }}
          amountARS={Math.round(
            modalPassengers * getExcursionPrice(activeExcursion!, currentLang) +
            modalChildPassengers * (getExcursionChildPrice(activeExcursion!, currentLang) ?? 0) +
            modalSeniorPassengers * (getExcursionSeniorPrice(activeExcursion!, currentLang) ?? 0)
          )}
          emittedBy="Web (Turista Sin Registro)"
          onSuccess={(newBooking) => {
            knownBookingIdsRef.current.add(newBooking.id);
            setBookings(prev => [newBooking, ...prev]);
            setIsExcursionModalOpen(false);

            // Notify staff & admin
            handleAddNotification({
              recipientEmail: 'admin@grupovision.tur.ar',
              senderName: newBooking.customerName,
              ticketCode: newBooking.code,
              ticketId: newBooking.id,
              message: `pagó online vía Payway su reserva de "${newBooking.excursionTitle}" (${newBooking.guests} pax) para el ${newBooking.date}. Ticket ${newBooking.code}.`
            });

            // Live Alert
            setLiveAdminAlert({
              code: newBooking.code,
              customerName: newBooking.customerName,
              excursionTitle: newBooking.excursionTitle,
              date: newBooking.date,
              guests: newBooking.guests,
              total: newBooking.totalPriceUSD,
              source: 'Payway Online'
            });
          }}
        />
      )}

      {/* MANUAL DESK PASSENGER LOAD MODAL (ANTI-OVERBOOKING) */}
      <AnimatePresence>
        {isManualBookingModalOpen && (
          <ManualPassengerModal
            isOpen={isManualBookingModalOpen}
            onClose={() => setIsManualBookingModalOpen(false)}
            excursions={excursionsList}
            bookings={bookings}
            defaultDate={manualModalDefaultDate}
            defaultExcursionId={manualModalDefaultExcursionId}
            onSaveBooking={handleSaveManualBooking}
            currentUser={userName || 'Luis (Admin)'}
          />
        )}
      </AnimatePresence>

      {/* NEW TICKET MODAL */}
      {/* NEW TICKET MODAL */}
      <AnimatePresence>
        {isNewBookingModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full max-h-[88vh] overflow-hidden flex flex-col shadow-2xl relative"
            >
              {/* Fixed Header */}
              <div className="shrink-0 flex items-center justify-between p-5 sm:p-6 border-b border-slate-100 bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#00A896]/10 border border-[#00A896]/30 flex items-center justify-center text-[#00A896]">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Ingresar Nuevo Ticket Receptivo</h3>
                    <span className="text-xs font-mono text-slate-500">Oficina San Martín 398</span>
                  </div>
                </div>

                <button 
                  onClick={() => setIsNewBookingModalOpen(false)}
                  className="text-slate-400 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Cerrar modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <form onSubmit={handleCreateBooking} className="flex flex-col flex-1 overflow-hidden">
                <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs">
                  <div>
                    <label className="block font-mono text-slate-600 mb-1">Nombre del Titular</label>
                    <input 
                      type="text" required
                      placeholder="Ej: Laura Méndez"
                      value={newBookingData.customerName}
                      onChange={e => setNewBookingData({...newBookingData, customerName: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#00A896]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-slate-600 mb-1">Teléfono / WPP</label>
                      <input 
                        type="text" required
                        placeholder="+54 9..."
                        value={newBookingData.customerPhone}
                        onChange={e => setNewBookingData({...newBookingData, customerPhone: e.target.value})}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#00A896]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-slate-600 mb-1">Cantidad de Pax</label>
                      <input 
                        type="number" min="1" max="20" required
                        value={newBookingData.guests}
                        onChange={e => setNewBookingData({...newBookingData, guests: Number(e.target.value)})}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#00A896]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-slate-600 mb-1">Tipo de Ticket</label>
                      <select
                        value={newBookingData.ticketType}
                        onChange={e => setNewBookingData({...newBookingData, ticketType: e.target.value as any})}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#00A896]"
                      >
                        <option value="Reserva">Reserva Receptiva</option>
                        <option value="Incidencia">Incidencia / Reclamo</option>
                        <option value="Consulta">Consulta Comercial</option>
                        <option value="Logística">Logística & Flota</option>
                        <option value="VIP">Atención VIP</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-slate-600 mb-1">Prioridad</label>
                      <select
                        value={newBookingData.priority}
                        onChange={e => setNewBookingData({...newBookingData, priority: e.target.value as any})}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#00A896]"
                      >
                        <option value="NORMAL">NORMAL</option>
                        <option value="ALTA">ALTA</option>
                        <option value="VIP">VIP</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-slate-600 mb-1">Excursión Seleccionada</label>
                    <select 
                      value={newBookingData.excursionTitle}
                      onChange={e => setNewBookingData({...newBookingData, excursionTitle: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#00A896]"
                    >
                      {excursionsList.map((e: Excursion) => (
                        <option key={e.id} value={e.title}>{e.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-slate-600 mb-1">Lugar de Pick-Up / Hotel</label>
                    <input 
                      type="text"
                      placeholder="Ej: Hotel Panamericano Bariloche"
                      value={newBookingData.pickupLocation}
                      onChange={e => setNewBookingData({...newBookingData, pickupLocation: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#00A896]"
                    />
                  </div>
                </div>

                {/* Fixed Footer Buttons */}
                <div className="shrink-0 p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
                  <button 
                    type="button"
                    onClick={() => setIsNewBookingModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-200 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="bg-[#00A896] hover:bg-[#028090] text-white font-bold px-5 py-2.5 rounded-xl shadow-md transition-all text-xs cursor-pointer hover:scale-[1.02] active:scale-95"
                  >
                    Confirmar e Ingresar Ticket
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* OFFICES MODAL */}
      <AnimatePresence>
        {isOfficeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative p-6 sm:p-8 space-y-6"
            >
              <button 
                onClick={() => setIsOfficeModalOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00A896]/10 border border-[#00A896]/20 flex items-center justify-center text-[#00A896]">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Casa Central</h3>
                  <span className="text-xs font-mono text-slate-500">San Carlos de Bariloche, Argentina</span>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900 text-sm flex items-center justify-between">
                    <span>Casa Central</span>
                    <a 
                      href="https://maps.google.com/?q=San+Mart%C3%ADn+398,+San+Carlos+de+Bariloche" 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-[#00A896] hover:underline text-[10px] font-mono font-bold flex items-center gap-1 bg-[#00A896]/10 px-2.5 py-1 rounded-full border border-[#00A896]/20 transition-all hover:bg-[#00A896]/20"
                      title="Ver en Google Maps"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>San Martín 398</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-slate-600">Oficinas corporativas y administrativas. Atención a contingentes, grupos y operadores.</p>
                  <div className="text-[11px] font-mono text-slate-800 font-semibold pt-1">Horario: Lunes a Viernes 09:00 a 18:00 hs</div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FLOATING WHATSAPP BUTTON (ONLY ON PUBLIC LANDING) */}
      <FloatingWhatsApp isVisible={currentView === 'landing'} />

      {/* FLOATING LIVE ADMIN NOTIFICATION TOAST (SOLO VISIBLE PARA ADMINISTRADORES) */}
      <AnimatePresence>
        {liveAdminAlert && userRole === 'admin' && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 bg-slate-900 border-2 border-[#00A896] text-white p-4.5 rounded-3xl shadow-2xl max-w-sm flex items-start gap-3 backdrop-blur-md"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#00A896]/20 text-[#00A896] flex items-center justify-center shrink-0 border border-[#00A896]/30">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-mono text-[#00A896] font-bold uppercase tracking-wider flex items-center gap-1">
                <span>Nueva Reserva Central</span> • <span>{liveAdminAlert.source}</span>
              </div>
              <div className="font-bold text-sm text-white truncate mt-0.5">
                {liveAdminAlert.customerName} • #{liveAdminAlert.code}
              </div>
              <div className="text-xs text-slate-300 mt-0.5 line-clamp-1">
                {liveAdminAlert.excursionTitle} ({liveAdminAlert.guests} pax) • {liveAdminAlert.date}
              </div>
              <div className="text-xs font-mono font-bold text-white mt-1">
                Total: ${liveAdminAlert.total.toLocaleString('es-AR')} ARS
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const b = bookings.find(item => item.code === liveAdminAlert.code);
                    if (b) setSelectedTicket(b);
                    setCurrentView('admin-board');
                    setAdminTab('kanban');
                    setLiveAdminAlert(null);
                  }}
                  className="px-3 py-1.5 bg-[#00A896] hover:bg-[#028090] text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  Ver en Tablero Admin
                </button>
                <button
                  type="button"
                  onClick={() => setLiveAdminAlert(null)}
                  className="px-2.5 py-1.5 text-slate-400 hover:text-white text-xs font-medium cursor-pointer"
                >
                  Descartar
                </button>
              </div>
            </div>
            <button
              onClick={() => setLiveAdminAlert(null)}
              className="text-slate-400 hover:text-white text-xs cursor-pointer p-1"
              aria-label="Cerrar notificación"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
