import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  User,
  UserPlus,
  Users,
  Plus,
  Minus,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Check,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Ticket,
  Sparkles,
  AlertTriangle,
  ShieldCheck,
  Compass,
  Mountain,
  Waves,
  Sun,
  Percent,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  CalendarDays,
  CreditCard,
  Lock,
  Delete,
  Home,
  WifiOff,
  Maximize2,
  Minimize2,
  RotateCcw,
  Settings,
  LogOut,
  QrCode,
  Search,
  Building2,
  X,
  ShoppingBag,
  Smartphone,
  Download,
  Share,
  Camera,
  Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TravelerUser } from '../data/usersData';
import { Booking } from './JiraTicketModal';
import { Excursion } from '../data/excursionsData';
import { PaywayPaymentModal } from './PaywayPaymentModal';
import { KioskExcursionModal } from './KioskExcursionModal';
import {
  getDayLiveCapacity,
  getNextAvailableDeparture
} from '../utils/calendarCapacity';
import { verifyKioskPinAsync } from '../utils/kioskPinsStorage';
import { KIOSK_TRANSLATIONS, KioskLang } from '../data/kioskTranslations';
import {
  getExcursionPrice,
  getExcursionChildPrice,
  getExcursionSeniorPrice,
  getExcursionContent
} from '../data/translations';

interface PaxCounts {
  adults: number;
  children: number;
  seniors: number;
  infants: number;
}

function computeExcursionGroupPricing(
  ex: Excursion,
  lang: KioskLang,
  pax: PaxCounts
) {
  const adultPrice = getExcursionPrice(ex, lang);
  const configuredChild = getExcursionChildPrice(ex, lang);
  const configuredSenior = getExcursionSeniorPrice(ex, lang);

  const hasChildSpecial = configuredChild !== null;
  const hasSeniorSpecial = configuredSenior !== null;

  const childPrice = hasChildSpecial ? configuredChild! : adultPrice;
  const seniorPrice = hasSeniorSpecial ? configuredSenior! : adultPrice;
  const infantPrice = 0;

  const groupSubtotal =
    pax.adults * adultPrice +
    pax.children * childPrice +
    pax.seniors * seniorPrice +
    pax.infants * infantPrice;

  const totalCount = pax.adults + pax.children + pax.seniors + pax.infants;
  const fullAdultEquivalent = totalCount * adultPrice;
  const groupSavings = Math.max(0, fullAdultEquivalent - groupSubtotal);

  return {
    adultPrice,
    childPrice,
    seniorPrice,
    infantPrice,
    hasChildSpecial,
    hasSeniorSpecial,
    childIsFree: childPrice === 0,
    seniorIsFree: seniorPrice === 0,
    groupSubtotal,
    groupSavings
  };
}

interface AdditionalPassenger {
  id: string;
  name: string;
  type: 'Adulto' | 'Menor' | 'Jubilado' | 'Infante';
  dni?: string;
}

interface KioskConfig {
  locationName: string;
  inactivitySeconds: number;
  allowPayAtCounter: boolean;
  autoFullscreen: boolean;
}

const KIOSK_CONFIG_KEY = 'gv_kiosk_config_v1';

const DEFAULT_KIOSK_CONFIG: KioskConfig = {
  locationName: 'Mostrador San Martín 398',
  inactivitySeconds: 90,
  allowPayAtCounter: true,
  autoFullscreen: true
};

function loadKioskConfig(): KioskConfig {
  try {
    const raw = localStorage.getItem(KIOSK_CONFIG_KEY);
    if (!raw) return DEFAULT_KIOSK_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      locationName: typeof parsed.locationName === 'string' && parsed.locationName.trim()
        ? parsed.locationName
        : DEFAULT_KIOSK_CONFIG.locationName,
      inactivitySeconds: typeof parsed.inactivitySeconds === 'number' && parsed.inactivitySeconds >= 30
        ? parsed.inactivitySeconds
        : DEFAULT_KIOSK_CONFIG.inactivitySeconds,
      allowPayAtCounter: typeof parsed.allowPayAtCounter === 'boolean'
        ? parsed.allowPayAtCounter
        : DEFAULT_KIOSK_CONFIG.allowPayAtCounter,
      autoFullscreen: typeof parsed.autoFullscreen === 'boolean'
        ? parsed.autoFullscreen
        : DEFAULT_KIOSK_CONFIG.autoFullscreen
    };
  } catch {
    return DEFAULT_KIOSK_CONFIG;
  }
}

function getFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as any;
  return (
    doc.fullscreenElement ||
    doc.webkitFullscreenElement ||
    doc.mozFullScreenElement ||
    doc.msFullscreenElement ||
    null
  );
}

function isNativeFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as any;
  const el = document.documentElement as any;
  const enabled =
    doc.fullscreenEnabled ??
    doc.webkitFullscreenEnabled ??
    doc.mozFullScreenEnabled ??
    doc.msFullscreenEnabled;
  if (enabled === false) return false;
  return Boolean(
    el.requestFullscreen ||
      el.webkitRequestFullscreen ||
      el.mozRequestFullScreen ||
      el.msRequestFullscreen
  );
}

function detectStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const mqFullscreen = window.matchMedia?.('(display-mode: fullscreen)')?.matches;
  const mqStandalone = window.matchMedia?.('(display-mode: standalone)')?.matches;
  const iosStandalone = Boolean((window.navigator as any)?.standalone);
  return Boolean(mqFullscreen || mqStandalone || iosStandalone);
}

function detectIsIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function saveKioskConfig(cfg: KioskConfig) {
  try {
    localStorage.setItem(KIOSK_CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore storage errors
  }
}

interface AdvisorDashboardProps {
  travelers: TravelerUser[];
  bookings: Booking[];
  excursions: Excursion[];
  onUpdateTravelerDiscount: (travelerId: string, discountPercent: number) => void;
  onCreateBookingForTraveler: (
    bookingData: Omit<Booking, 'id' | 'code' | 'createdAt' | 'comments' | 'attachments'>
  ) => void;
  onPaywayBookingConfirmed?: (confirmedBooking: Booking) => void;
  onOpenTicketDetails: (booking: Booking) => void;
  currentUserName?: string;
  currentUserEmail?: string;
  assignedKioskPin?: string;
  onRefreshKioskPins?: () => void;
  onGoToHomeSite?: () => void;
  onLogout?: () => void;
  onRefreshCatalog?: () => void;
}

export const AdvisorDashboard: React.FC<AdvisorDashboardProps> = ({
  bookings,
  excursions,
  onCreateBookingForTraveler,
  onPaywayBookingConfirmed,
  onOpenTicketDetails,
  currentUserName = 'Asesor Comercial',
  currentUserEmail = '',
  assignedKioskPin = '1234',
  onRefreshKioskPins,
  onGoToHomeSite,
  onLogout,
  onRefreshCatalog
}) => {
  // =========================================================================
  // KIOSK CONFIGURATION, MODE & LANGUAGE
  // =========================================================================
  const [kioskConfig, setKioskConfig] = useState<KioskConfig>(() => loadKioskConfig());
  const [kioskMode, setKioskMode] = useState<'attract' | 'flow' | 'success'>('attract');
  const [kioskLang, setKioskLang] = useState<KioskLang>('es');
  const [kioskStep, setKioskStep] = useState<1 | 2 | 3 | 4>(1);
  const t = KIOSK_TRANSLATIONS[kioskLang];

  // Clock for attract screen & top bar
  const [nowClock, setNowClock] = useState<string>(() =>
    new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
  );
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowClock(new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Attract screen carousel index
  const activeExcursions = useMemo(
    () => excursions.filter((ex) => ex.category !== 'Fuera de Temporada'),
    [excursions]
  );
  const displayExcursions = activeExcursions.length > 0 ? activeExcursions : excursions;
  const [attractIdx, setAttractIdx] = useState(0);

  useEffect(() => {
    if (kioskMode !== 'attract' || displayExcursions.length <= 1) return;
    const id = window.setInterval(() => {
      setAttractIdx((prev) => (prev + 1) % displayExcursions.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [kioskMode, displayExcursions.length]);

  // Silent catalog & capacity refresh ONLY while idle on Attract screen
  useEffect(() => {
    if (kioskMode !== 'attract' || !onRefreshCatalog) return;
    const id = window.setInterval(() => {
      onRefreshCatalog();
    }, 60000);
    return () => window.clearInterval(id);
  }, [kioskMode, onRefreshCatalog]);

  // =========================================================================
  // HARDWARE: WAKE LOCK, CROSS-DEVICE FULLSCREEN & PWA INSTALL
  // =========================================================================
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockRef = useRef<any>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState<boolean>(() =>
    Boolean(getFullscreenElement())
  );
  const [isStandalonePwa, setIsStandalonePwa] = useState<boolean>(() => detectStandalonePwa());
  const [isImmersiveMode, setIsImmersiveMode] = useState<boolean>(() => detectStandalonePwa());
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);
  const [showFullscreenTipModal, setShowFullscreenTipModal] = useState(false);
  const [fullscreenToast, setFullscreenToast] = useState<string | null>(null);
  const userExitedFullscreenRef = useRef(false);
  const isIOSDevice = useMemo(() => detectIsIOS(), []);
  const nativeFsSupported = useMemo(() => isNativeFullscreenSupported(), []);

  // Unified fullscreen indicator (Native API, Reinforced Immersive Shell, or Installed PWA)
  const isFullscreen = isNativeFullscreen || isImmersiveMode || isStandalonePwa;

  // Mobile floating cart sheet open state
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  const showFsToast = useCallback((msg: string) => {
    setFullscreenToast(msg);
    window.setTimeout(() => {
      setFullscreenToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const requestWakeLock = useCallback(async () => {
    try {
      if ('wakeLock' in navigator && (navigator as any).wakeLock?.request) {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
        setWakeLockActive(true);
        wakeLockRef.current.addEventListener?.('release', () => {
          setWakeLockActive(false);
        });
      }
    } catch {
      setWakeLockActive(false);
    }
  }, []);

  // Sync html.kiosk-immersive class for edge-to-edge lock on mobile & tablets
  useEffect(() => {
    const active = isImmersiveMode || isNativeFullscreen;
    document.documentElement.classList.toggle('kiosk-immersive', active);
    return () => {
      document.documentElement.classList.remove('kiosk-immersive');
    };
  }, [isImmersiveMode, isNativeFullscreen]);

  useEffect(() => {
    requestWakeLock();
    const onVisChange = () => {
      if (document.visibilityState === 'visible') {
        requestWakeLock();
      }
    };
    const onFsChange = () => {
      const active = Boolean(getFullscreenElement());
      setIsNativeFullscreen(active);
      if (active) {
        setIsImmersiveMode(true);
      }
    };
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const onAppInstalled = () => {
      setDeferredInstallPrompt(null);
      setIsStandalonePwa(true);
      setIsImmersiveMode(true);
      setShowFullscreenTipModal(false);
      showFsToast('App Kiosco instalada en Pantalla Completa');
    };
    const onDisplayModeChange = () => {
      const standalone = detectStandalonePwa();
      setIsStandalonePwa(standalone);
      if (standalone) setIsImmersiveMode(true);
    };

    const fsEvents = [
      'fullscreenchange',
      'webkitfullscreenchange',
      'mozfullscreenchange',
      'MSFullscreenChange'
    ];
    document.addEventListener('visibilitychange', onVisChange);
    fsEvents.forEach((ev) => document.addEventListener(ev, onFsChange));
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    const mqStandalone = window.matchMedia?.('(display-mode: standalone)');
    const mqFullscreen = window.matchMedia?.('(display-mode: fullscreen)');
    mqStandalone?.addEventListener?.('change', onDisplayModeChange);
    mqFullscreen?.addEventListener?.('change', onDisplayModeChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      fsEvents.forEach((ev) => document.removeEventListener(ev, onFsChange));
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
      mqStandalone?.removeEventListener?.('change', onDisplayModeChange);
      mqFullscreen?.removeEventListener?.('change', onDisplayModeChange);
      wakeLockRef.current?.release?.().catch?.(() => {});
    };
  }, [requestWakeLock, showFsToast]);

  const enterFullscreen = useCallback(
    async (silent = false) => {
      userExitedFullscreenRef.current = false;
      requestWakeLock();
      setIsImmersiveMode(true);

      const el = document.documentElement as any;
      let enteredNative = false;

      if (isNativeFullscreenSupported()) {
        try {
          if (el.requestFullscreen) {
            try {
              await el.requestFullscreen({ navigationUI: 'hide' });
            } catch {
              await el.requestFullscreen();
            }
            enteredNative = Boolean(getFullscreenElement());
          } else if (el.webkitRequestFullscreen) {
            await el.webkitRequestFullscreen();
            enteredNative = true;
          } else if (el.mozRequestFullScreen) {
            await el.mozRequestFullScreen();
            enteredNative = true;
          } else if (el.msRequestFullscreen) {
            await el.msRequestFullscreen();
            enteredNative = true;
          }
        } catch {
          enteredNative = false;
        }
      }

      if (enteredNative) {
        setIsNativeFullscreen(true);
        if (!silent) showFsToast('Pantalla completa activa');
        return;
      }

      // Mobile / iOS Safari / WebView Reinforced Immersive Fallback
      try {
        window.scrollTo(0, 1);
      } catch {
        // ignore
      }
      if (!silent) {
        if (isStandalonePwa) {
          showFsToast('Modo App Pantalla Completa activo');
        } else {
          setShowFullscreenTipModal(true);
        }
      }
    },
    [isStandalonePwa, requestWakeLock, showFsToast]
  );

  const exitFullscreen = useCallback(async () => {
    userExitedFullscreenRef.current = true;
    setIsImmersiveMode(false);
    setShowFullscreenTipModal(false);
    const doc = document as any;
    try {
      if (getFullscreenElement()) {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
        else if (doc.mozCancelFullScreen) await doc.mozCancelFullScreen();
        else if (doc.msExitFullscreen) await doc.msExitFullscreen();
      }
    } catch {
      // ignore exit errors
    } finally {
      setIsNativeFullscreen(false);
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (isNativeFullscreen || isImmersiveMode) {
      await exitFullscreen();
    } else {
      await enterFullscreen(false);
    }
  }, [isNativeFullscreen, isImmersiveMode, enterFullscreen, exitFullscreen]);

  const triggerPwaInstall = useCallback(async () => {
    if (!deferredInstallPrompt) return;
    try {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice?.outcome === 'accepted') {
        setDeferredInstallPrompt(null);
        setShowFullscreenTipModal(false);
      }
    } catch {
      // ignore
    }
  }, [deferredInstallPrompt]);

  const scrollKioskTop = useCallback(() => {
    try {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
      window.scrollTo(0, 0);
    }
  }, []);

  const goToStep = useCallback(
    (step: 1 | 2 | 3 | 4) => {
      setIsMobileCartOpen(false);
      setKioskStep(step);
      scrollKioskTop();
    },
    [scrollKioskTop]
  );

  // =========================================================================
  // CONNECTIVITY MONITOR (ONLINE / OFFLINE + /api/health HEARTBEAT)
  // =========================================================================
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const wasOfflineRef = useRef(false);

  const checkHealth = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOnline(false);
      wasOfflineRef.current = true;
      return;
    }
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch('/api/health', {
        cache: 'no-store',
        signal: controller.signal
      });
      if (res.ok) {
        if (wasOfflineRef.current) {
          wasOfflineRef.current = false;
          onRefreshCatalog?.();
        }
        setIsOnline(true);
      } else {
        wasOfflineRef.current = true;
        setIsOnline(false);
      }
    } catch {
      wasOfflineRef.current = true;
      setIsOnline(false);
    } finally {
      window.clearTimeout(timeoutId);
    }
  }, [onRefreshCatalog]);

  useEffect(() => {
    checkHealth();
    const onOnline = () => checkHealth();
    const onOffline = () => {
      wasOfflineRef.current = true;
      setIsOnline(false);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    const id = window.setInterval(checkHealth, 25000);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.clearInterval(id);
    };
  }, [checkHealth]);

  // =========================================================================
  // STEP 1: EXCURSION SELECTION & EXPLORATION MODAL
  // =========================================================================
  const [categoryFilter, setCategoryFilter] = useState<string>('TODAS');
  const [selectedExcursion, setSelectedExcursion] = useState<Excursion | null>(null);
  const [exploringExcursion, setExploringExcursion] = useState<Excursion | null>(null);

  const filteredExcursions = useMemo(() => {
    if (categoryFilter === 'TODAS') return displayExcursions;
    return displayExcursions.filter(
      (ex) =>
        ex.category.toLowerCase().includes(categoryFilter.toLowerCase()) ||
        ex.title.toLowerCase().includes(categoryFilter.toLowerCase())
    );
  }, [displayExcursions, categoryFilter]);

  // =========================================================================
  // STEP 2: DATE, LIVE SHIFT CAPACITY & PASSENGER COUNTS
  // =========================================================================
  const tomorrowStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  const [selectedDate, setSelectedDate] = useState<string>(tomorrowStr);
  const [selectedShiftId, setSelectedShiftId] = useState<string>('');
  const [adultsCount, setAdultsCount] = useState<number>(2);
  const [childrenCount, setChildrenCount] = useState<number>(0);
  const [seniorsCount, setSeniorsCount] = useState<number>(0);
  const [infantsCount, setInfantsCount] = useState<number>(0);
  const [showStep2PaxEditor, setShowStep2PaxEditor] = useState<boolean>(false);
  const [capacityConflictMsg, setCapacityConflictMsg] = useState<string | null>(null);

  const totalGuests = adultsCount + childrenCount + seniorsCount + infantsCount;
  const maxStep1Guests = 15;

  const paxSummaryShort = useMemo(() => {
    const parts: string[] = [];
    if (adultsCount > 0) parts.push(`${adultsCount} ${t.adults}`);
    if (childrenCount > 0) parts.push(`${childrenCount} ${t.children}`);
    if (seniorsCount > 0) parts.push(`${seniorsCount} ${t.seniors}`);
    if (infantsCount > 0) parts.push(`${infantsCount} ${t.infants}`);
    return parts.join(' · ');
  }, [adultsCount, childrenCount, seniorsCount, infantsCount, t]);

  // Generate next 14 days for quick touch selection
  const next14Days = useMemo(() => {
    const out: Array<{ dateStr: string; dayShort: string; dayNum: string; monthShort: string }> = [];
    const locale = kioskLang === 'pt' ? 'pt-BR' : kioskLang === 'en' ? 'en-US' : 'es-AR';
    const base = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      out.push({
        dateStr,
        dayShort: d.toLocaleDateString(locale, { weekday: 'short' }).replace('.', ''),
        dayNum: String(d.getDate()),
        monthShort: d.toLocaleDateString(locale, { month: 'short' }).replace('.', '')
      });
    }
    return out;
  }, [kioskLang]);

  // Live capacity for selected excursion + date
  const dayCapacity = useMemo(() => {
    if (!selectedExcursion || !selectedDate) return null;
    return getDayLiveCapacity(selectedExcursion, selectedDate, bookings);
  }, [selectedExcursion, selectedDate, bookings]);

  const activeShiftSummary = useMemo(() => {
    if (!dayCapacity || dayCapacity.shiftsSummary.length === 0) return null;
    const found = dayCapacity.shiftsSummary.find((s) => s.shift.id === selectedShiftId);
    if (found && !found.isSoldOut && !found.isAdvanceBlocked && found.availableSpots >= totalGuests) {
      return found;
    }
    const fittingShift = dayCapacity.shiftsSummary.find(
      (s) => !s.isSoldOut && !s.isAdvanceBlocked && s.availableSpots >= totalGuests
    );
    if (fittingShift) return fittingShift;
    if (found && !found.isSoldOut && !found.isAdvanceBlocked) return found;
    return (
      dayCapacity.shiftsSummary.find((s) => !s.isSoldOut && !s.isAdvanceBlocked) ||
      dayCapacity.shiftsSummary[0]
    );
  }, [dayCapacity, selectedShiftId, totalGuests]);

  // Auto-sync selectedShiftId when date/excursion changes
  useEffect(() => {
    if (activeShiftSummary && activeShiftSummary.shift.id !== selectedShiftId) {
      setSelectedShiftId(activeShiftSummary.shift.id);
    }
  }, [activeShiftSummary, selectedShiftId]);

  const isSlotOpen = Boolean(
    dayCapacity &&
      dayCapacity.isOperational &&
      !dayCapacity.isBlocked &&
      !dayCapacity.isPast &&
      activeShiftSummary &&
      !activeShiftSummary.isSoldOut &&
      !activeShiftSummary.isAdvanceBlocked &&
      activeShiftSummary.availableSpots > 0
  );

  const maxSpotsForSlot = isSlotOpen ? activeShiftSummary!.availableSpots : 0;
  const hasCapacityShortfall = isSlotOpen && maxSpotsForSlot < totalGuests;
  const isSelectedSlotBookable = isSlotOpen && maxSpotsForSlot >= totalGuests && totalGuests >= 1;

  // Helper when user picks an excursion in Step 1: auto-select its next available date that fits the group
  const handleSelectExcursion = (ex: Excursion) => {
    setSelectedExcursion(ex);
    setCapacityConflictMsg(null);
    const matchingDay = next14Days.find((d) => {
      const cap = getDayLiveCapacity(ex, d.dateStr, bookings);
      return (
        cap.isOperational &&
        !cap.isBlocked &&
        !cap.isPast &&
        !cap.isAdvanceBlocked &&
        !cap.isSoldOut &&
        cap.shiftsSummary.some(
          (s) => !s.isSoldOut && !s.isAdvanceBlocked && s.availableSpots >= totalGuests
        )
      );
    });
    if (matchingDay) {
      setSelectedDate(matchingDay.dateStr);
    } else {
      const nextDep = getNextAvailableDeparture(ex, bookings);
      setSelectedDate(nextDep ? nextDep.dateStr : tomorrowStr);
    }
    setSelectedShiftId('');
  };

  // =========================================================================
  // STEP 3: GUEST DETAILS (ZERO CROSS-CUSTOMER PRIVACY LEAK)
  // =========================================================================
  const [leadPassenger, setLeadPassenger] = useState({
    name: '',
    phone: '',
    dni: '',
    email: '',
    hotel: kioskConfig.locationName
  });
  const [showCompanions, setShowCompanions] = useState(false);
  const [additionalPassengers, setAdditionalPassengers] = useState<AdditionalPassenger[]>([]);
  const [guestNotes, setGuestNotes] = useState('');

  // Staff-only discretionary discount (auto-resets on finish/idle)
  const [advisorDiscountPercent, setAdvisorDiscountPercent] = useState<number>(0);

  // =========================================================================
  // PRICING (4 PASSENGER VARIANTS — UNIFIED WITH CATALOG POLICIES)
  // =========================================================================
  const selectedPricing = useMemo(() => {
    if (!selectedExcursion) {
      return {
        adultPrice: 0,
        childPrice: 0,
        seniorPrice: 0,
        infantPrice: 0,
        hasChildSpecial: false,
        hasSeniorSpecial: false,
        childIsFree: false,
        seniorIsFree: false,
        groupSubtotal: 0,
        groupSavings: 0
      };
    }
    return computeExcursionGroupPricing(selectedExcursion, kioskLang, {
      adults: adultsCount,
      children: childrenCount,
      seniors: seniorsCount,
      infants: infantsCount
    });
  }, [selectedExcursion, kioskLang, adultsCount, childrenCount, seniorsCount, infantsCount]);

  const { adultPrice, childPrice, seniorPrice } = selectedPricing;
  const subtotal = selectedPricing.groupSubtotal;
  const discountAmount = Math.round(subtotal * (advisorDiscountPercent / 100));
  const finalTotal = Math.max(0, subtotal - discountAmount);

  // =========================================================================
  // STEP 4: PAYWAY & COUNTER CONFIRMATION + SUCCESS SCREEN
  // =========================================================================
  const [isPaywayModalOpen, setIsPaywayModalOpen] = useState(false);
  const [paywayInitialMode, setPaywayInitialMode] = useState<'card' | 'qr'>('card');
  const [isPaywayProcessing, setIsPaywayProcessing] = useState(false);

  const [lastCreatedTicket, setLastCreatedTicket] = useState<{
    code: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    excursionTitle: string;
    date: string;
    shift: string;
    totalGuests: number;
    total: number;
    pickup: string;
    isPaidOnline: boolean;
  } | null>(null);

  const [successCountdown, setSuccessCountdown] = useState<number>(40);

  // =========================================================================
  // SECRET 10s LOGO LONG-PRESS + ASSIGNED PIN-PROTECTED STAFF CONSOLE
  // =========================================================================
  const LOGO_HOLD_DURATION_MS = 10000;
  const [logoHoldProgress, setLogoHoldProgress] = useState<number>(0);
  const logoHoldIntervalRef = useRef<number | null>(null);
  const logoHoldStartRef = useRef<number>(0);

  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState(false);
  const [pinErrorMsg, setPinErrorMsg] = useState('');
  const [isVerifyingPin, setIsVerifyingPin] = useState(false);
  const [isStaffDrawerOpen, setIsStaffDrawerOpen] = useState(false);
  const [staffTab, setStaffTab] = useState<'config' | 'discount' | 'history'>('config');
  const [historySearch, setHistorySearch] = useState('');
  const [configDraft, setConfigDraft] = useState<KioskConfig>(kioskConfig);
  const [configSavedFlash, setConfigSavedFlash] = useState(false);

  const effectiveKioskPin = /^\d{4}$/.test(assignedKioskPin || '') ? assignedKioskPin : '1234';

  const cancelLogoHold = useCallback(() => {
    if (logoHoldIntervalRef.current) {
      window.clearInterval(logoHoldIntervalRef.current);
      logoHoldIntervalRef.current = null;
    }
    setLogoHoldProgress(0);
  }, []);

  const startLogoHold = useCallback(
    (e: React.PointerEvent) => {
      e.stopPropagation();
      cancelLogoHold();
      logoHoldStartRef.current = Date.now();
      logoHoldIntervalRef.current = window.setInterval(() => {
        const elapsed = Date.now() - logoHoldStartRef.current;
        const pct = Math.min(100, (elapsed / LOGO_HOLD_DURATION_MS) * 100);
        setLogoHoldProgress(pct);
        if (elapsed >= LOGO_HOLD_DURATION_MS) {
          cancelLogoHold();
          setPinEntry('');
          setPinError(false);
          setPinErrorMsg('');
          setIsPinModalOpen(true);
        }
      }, 80);
    },
    [cancelLogoHold, onRefreshKioskPins]
  );

  useEffect(() => {
    return () => {
      if (logoHoldIntervalRef.current) {
        window.clearInterval(logoHoldIntervalRef.current);
      }
    };
  }, []);

  const handlePinDigit = async (digit: string) => {
    if (isVerifyingPin || pinEntry.length >= 4) return;
    const next = pinEntry + digit;
    setPinEntry(next);
    setPinError(false);
    setPinErrorMsg('');
    if (next.length === 4) {
      setIsVerifyingPin(true);
      const res = await verifyKioskPinAsync(currentUserEmail, next);
      setIsVerifyingPin(false);
      if (res.ok || (res.offline && next === effectiveKioskPin)) {
        setIsPinModalOpen(false);
        setPinEntry('');
        setPinError(false);
        setPinErrorMsg('');
        setConfigDraft(kioskConfig);
        setIsStaffDrawerOpen(true);
      } else {
        setPinError(true);
        setPinErrorMsg(res.error || 'PIN incorrecto. Si lo olvidaste, pedí un reset al Administrador.');
        window.setTimeout(() => setPinEntry(''), 550);
      }
    }
  };

  // Auto-lock Staff Drawer after 60s of inactivity
  const staffIdleRef = useRef<number | null>(null);
  const bumpStaffActivity = useCallback(() => {
    if (!isStaffDrawerOpen) return;
    if (staffIdleRef.current) window.clearTimeout(staffIdleRef.current);
    staffIdleRef.current = window.setTimeout(() => {
      setIsStaffDrawerOpen(false);
    }, 60000);
  }, [isStaffDrawerOpen]);

  useEffect(() => {
    if (isStaffDrawerOpen) {
      bumpStaffActivity();
    } else if (staffIdleRef.current) {
      window.clearTimeout(staffIdleRef.current);
      staffIdleRef.current = null;
    }
    return () => {
      if (staffIdleRef.current) window.clearTimeout(staffIdleRef.current);
    };
  }, [isStaffDrawerOpen, bumpStaffActivity]);

  // =========================================================================
  // FULL PRIVACY RESET TO ATTRACT SCREEN
  // =========================================================================
  const [showIdleWarning, setShowIdleWarning] = useState(false);
  const [idleCountdown, setIdleCountdown] = useState(20);

  const resetToAttract = useCallback(() => {
    setIsPaywayModalOpen(false);
    setIsPaywayProcessing(false);
    setShowIdleWarning(false);
    setIdleCountdown(20);
    setIsPinModalOpen(false);
    setPinEntry('');
    setPinError(false);
    setIsStaffDrawerOpen(false);
    setIsMobileCartOpen(false);
    setShowStep2PaxEditor(false);
    setExploringExcursion(null);
    setLastCreatedTicket(null);
    setCapacityConflictMsg(null);
    setKioskStep(1);
    setCategoryFilter('TODAS');
    setSelectedExcursion(null);
    setSelectedDate(tomorrowStr);
    setSelectedShiftId('');
    setAdultsCount(2);
    setChildrenCount(0);
    setSeniorsCount(0);
    setInfantsCount(0);
    setLeadPassenger({
      name: '',
      phone: '',
      dni: '',
      email: '',
      hotel: kioskConfig.locationName
    });
    setShowCompanions(false);
    setAdditionalPassengers([]);
    setGuestNotes('');
    setAdvisorDiscountPercent(0);
    setKioskMode('attract');
    scrollKioskTop();
  }, [kioskConfig.locationName, tomorrowStr, scrollKioskTop]);

  // Start flow from Attract Screen (optionally setting language)
  const startKioskFlow = (lang?: KioskLang) => {
    if (lang) setKioskLang(lang);
    if (
      kioskConfig.autoFullscreen &&
      !userExitedFullscreenRef.current &&
      !isFullscreen &&
      nativeFsSupported
    ) {
      enterFullscreen(true);
    }
    setLeadPassenger({
      name: '',
      phone: '',
      dni: '',
      email: '',
      hotel: kioskConfig.locationName
    });
    setIsMobileCartOpen(false);
    setKioskStep(1);
    setKioskMode('flow');
    scrollKioskTop();
  };

  // =========================================================================
  // INACTIVITY ENGINE (90s IN FLOW, 60s IN PAYWAY, PAUSED WHILE PROCESSING)
  // =========================================================================
  const lastActivityRef = useRef<number>(Date.now());

  const markUserActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
    if (showIdleWarning) {
      setShowIdleWarning(false);
      setIdleCountdown(20);
    }
  }, [showIdleWarning]);

  useEffect(() => {
    if (kioskMode !== 'flow') return;

    lastActivityRef.current = Date.now();
    const events = ['pointerdown', 'touchstart', 'keydown', 'input', 'scroll'];
    const handler = () => {
      if (!showIdleWarning) {
        lastActivityRef.current = Date.now();
      }
    };
    events.forEach((ev) => window.addEventListener(ev, handler, { passive: true, capture: true }));

    const intervalId = window.setInterval(() => {
      // Never timeout while Payway is actively charging or while Staff drawer is open
      if (isPaywayProcessing || isStaffDrawerOpen) {
        lastActivityRef.current = Date.now();
        return;
      }
      const timeoutMs =
        (isPaywayModalOpen ? Math.min(60, kioskConfig.inactivitySeconds) : kioskConfig.inactivitySeconds) *
        1000;
      const elapsed = Date.now() - lastActivityRef.current;

      if (!showIdleWarning && elapsed >= timeoutMs) {
        setShowIdleWarning(true);
        setIdleCountdown(20);
      }
    }, 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, handler, { capture: true }));
      window.clearInterval(intervalId);
    };
  }, [
    kioskMode,
    isPaywayModalOpen,
    isPaywayProcessing,
    isStaffDrawerOpen,
    showIdleWarning,
    kioskConfig.inactivitySeconds
  ]);

  // Countdown tick inside "¿Seguís ahí?" modal
  useEffect(() => {
    if (!showIdleWarning) return;
    if (isPaywayProcessing) {
      setShowIdleWarning(false);
      return;
    }
    const id = window.setInterval(() => {
      setIdleCountdown((prev) => {
        if (prev <= 1) {
          resetToAttract();
          return 20;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [showIdleWarning, isPaywayProcessing, resetToAttract]);

  // Auto-return countdown on Success screen (40s)
  useEffect(() => {
    if (kioskMode !== 'success') return;
    setSuccessCountdown(40);
    const id = window.setInterval(() => {
      setSuccessCountdown((prev) => {
        if (prev <= 1) {
          resetToAttract();
          return 40;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [kioskMode, resetToAttract]);

  // =========================================================================
  // BUILD PASSENGER LIST & BOOKING PAYLOAD
  // =========================================================================
  const buildNominalPassengers = () => {
    const list: Array<{ name: string; type: 'Adulto' | 'Menor' | 'Jubilado' | 'Infante'; dni?: string }> = [
      {
        name: leadPassenger.name.trim(),
        type: 'Adulto',
        dni: leadPassenger.dni.trim() || undefined
      }
    ];
    additionalPassengers.forEach((p) => {
      if (p.name.trim()) {
        list.push({
          name: p.name.trim(),
          type: p.type,
          dni: p.dni?.trim() || undefined
        });
      }
    });
    return list;
  };

  const kioskSourceSlug = useMemo(() => {
    const slug = kioskConfig.locationName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    return `kiosco-${slug || 'tablet'}`;
  }, [kioskConfig.locationName]);

  const emittedByLabel = advisorDiscountPercent > 0
    ? `${currentUserName} (${kioskConfig.locationName})`
    : `Kiosco Tablet · ${kioskConfig.locationName}`;

  const handleConfirmAtCounter = () => {
    if (!selectedExcursion || !leadPassenger.name.trim() || !isSelectedSlotBookable) return;

    const shiftObj = activeShiftSummary!.shift;
    const ticketCode = `GV-${Math.floor(1000 + Math.random() * 9000)}`;
    const nominalList = buildNominalPassengers();
    const finalPickup = leadPassenger.hotel.trim() || kioskConfig.locationName;

    const notesParts = [
      `Canal: Kiosco Tablet (${kioskConfig.locationName})`,
      `Idioma: ${kioskLang.toUpperCase()}`,
      `Salida: ${shiftObj.time}`,
      leadPassenger.dni.trim() ? `DNI/Pasaporte: ${leadPassenger.dni.trim()}` : null,
      guestNotes.trim() ? `Obs: ${guestNotes.trim()}` : null,
      advisorDiscountPercent > 0 ? `Descuento Staff: ${advisorDiscountPercent}%` : null
    ]
      .filter(Boolean)
      .join(' | ');

    onCreateBookingForTraveler({
      customerName: leadPassenger.name.trim(),
      customerEmail:
        leadPassenger.email.trim() ||
        `${leadPassenger.name.toLowerCase().replace(/\s+/g, '.')}@kiosco.grupovision.tur.ar`,
      customerPhone: leadPassenger.phone.trim() || '+54 9 294 400-0000',
      excursionTitle: selectedExcursion.title,
      date: selectedDate,
      guests: totalGuests,
      paxBreakdown: {
        adults: adultsCount,
        children: childrenCount,
        seniors: seniorsCount,
        infants: infantsCount
      },
      totalPriceUSD: finalTotal,
      pickupLocation: finalPickup,
      status: 'COTIZACION',
      ticketType: 'Reserva',
      priority: 'NORMAL',
      shiftId: shiftObj.id,
      shiftTime: shiftObj.time,
      shiftName: shiftObj.name,
      source: kioskSourceSlug,
      emittedBy: emittedByLabel,
      assignedGuide: 'Pendiente pago en Recepción / Agencia',
      assignedVehicle: 'Minibus Habilitado',
      operatorNotes: notesParts,
      passengerList: nominalList
    });

    setIsPaywayModalOpen(false);
    setLastCreatedTicket({
      code: ticketCode,
      customerName: leadPassenger.name.trim(),
      customerEmail: leadPassenger.email.trim(),
      customerPhone: leadPassenger.phone.trim(),
      excursionTitle: selectedExcursion.title,
      date: selectedDate,
      shift: `${shiftObj.name} (${shiftObj.time})`,
      totalGuests,
      total: finalTotal,
      pickup: finalPickup,
      isPaidOnline: false
    });
    setKioskMode('success');
  };

  // =========================================================================
  // STEP VALIDATION
  // =========================================================================
  const isStep3Valid = Boolean(
    leadPassenger.name.trim().length >= 2 &&
      leadPassenger.phone.trim().length >= 6 &&
      leadPassenger.email.trim().includes('@')
  );

  const canGoToStep = (target: 1 | 2 | 3 | 4) => {
    if (target <= kioskStep) return true;
    if (target === 2) return Boolean(selectedExcursion);
    if (target === 3) return Boolean(selectedExcursion && isSelectedSlotBookable && totalGuests >= 1);
    if (target === 4) return Boolean(selectedExcursion && isSelectedSlotBookable && isStep3Valid);
    return false;
  };

  // =========================================================================
  // ADVISOR CONSOLE CONFIG HANDLER
  // =========================================================================
  const handleSaveStaffConfig = () => {
    const cleanLoc = configDraft.locationName.trim() || DEFAULT_KIOSK_CONFIG.locationName;
    const updated: KioskConfig = {
      ...configDraft,
      locationName: cleanLoc
    };
    setKioskConfig(updated);
    saveKioskConfig(updated);
    setConfigSavedFlash(true);
    window.setTimeout(() => setConfigSavedFlash(false), 2000);
  };

  // QR WhatsApp URL for tourist's own smartphone
  const qrWhatsAppUrl = useMemo(() => {
    if (!lastCreatedTicket) return '';
    const msg =
      `¡Hola Grupo Visión! Mi reserva desde el Kiosco (${kioskConfig.locationName}) es #${lastCreatedTicket.code}.\n` +
      `Excursión: ${lastCreatedTicket.excursionTitle}\n` +
      `Fecha: ${lastCreatedTicket.date} (${lastCreatedTicket.shift})\n` +
      `Pasajeros: ${lastCreatedTicket.totalGuests} · Total: $${lastCreatedTicket.total.toLocaleString('es-AR')} ARS`;
    return `https://wa.me/5492944712818?text=${encodeURIComponent(msg)}`;
  }, [lastCreatedTicket, kioskConfig.locationName]);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return bookings.slice(0, 50);
    return bookings
      .filter(
        (b) =>
          b.code.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.excursionTitle.toLowerCase().includes(q) ||
          b.date.includes(q)
      )
      .slice(0, 50);
  }, [bookings, historySearch]);

  // =========================================================================
  // CART CONTEXTUAL PRIMARY ACTION (SHARED BY DESKTOP STICKY & MOBILE FLOATING)
  // =========================================================================
  const cartPrimaryAction = useMemo(() => {
    if (kioskStep === 1) {
      return {
        label: t.selectExcursion,
        shortLabel: t.next,
        disabled: !selectedExcursion,
        isPay: false,
        onClick: () => goToStep(2)
      };
    }
    if (kioskStep === 2) {
      return {
        label: t.next,
        shortLabel: t.next,
        disabled: !isSelectedSlotBookable || totalGuests < 1,
        isPay: false,
        onClick: () => goToStep(3)
      };
    }
    if (kioskStep === 3) {
      return {
        label: t.next,
        shortLabel: t.next,
        disabled: !isStep3Valid,
        isPay: false,
        onClick: () => goToStep(4)
      };
    }
    return {
      label: isOnline ? t.payCardCta : t.payCardOffline,
      shortLabel: t.payNowShort,
      disabled: !isOnline || !selectedExcursion || !activeShiftSummary,
      isPay: true,
      onClick: () => {
        setIsMobileCartOpen(false);
        setIsPaywayModalOpen(true);
      }
    };
  }, [
    kioskStep,
    t,
    selectedExcursion,
    isSelectedSlotBookable,
    totalGuests,
    isStep3Valid,
    isOnline,
    activeShiftSummary,
    goToStep
  ]);

  const fullscreenStatusLabel = isNativeFullscreen
    ? 'Pantalla Completa Nativa'
    : isStandalonePwa
    ? 'App Fullscreen (PWA)'
    : isImmersiveMode
    ? 'Modo Inmersivo Activo'
    : 'Ventana Navegador';

  // =========================================================================
  // RENDER: ATTRACT SCREEN (PANTALLA DE REPOSO FULLSCREEN)
  // =========================================================================
  const heroExcursion = displayExcursions[attractIdx] || displayExcursions[0];

  return (
    <div
      ref={scrollContainerRef}
      className={
        isImmersiveMode
          ? 'fixed inset-0 z-[50] h-[100dvh] w-screen overflow-y-auto overflow-x-clip overscroll-none bg-slate-950 flex flex-col select-none'
          : 'min-h-[100dvh] w-full bg-slate-950 flex flex-col select-none relative overflow-x-clip'
      }
    >
      {/* ================================================================= */}
      {/* MODE 1: ATTRACT SCREEN (IDLE / WELCOME)                           */}
      {/* ================================================================= */}
      {kioskMode === 'attract' && (
        <div
          onClick={() => startKioskFlow()}
          className="relative min-h-[100dvh] w-full flex flex-col justify-between overflow-hidden cursor-pointer pt-safe pb-safe"
        >
          {/* Rotating Full-Bleed Background */}
          <AnimatePresence mode="wait">
            <motion.div
              key={heroExcursion?.id || 'default-hero'}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1 }}
              className="absolute inset-0 z-0"
            >
              <img
                src={heroExcursion?.image || '/images/hero.webp'}
                alt={heroExcursion?.title || 'Bariloche'}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/excursiones/circuito-chico.webp';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-950/40" />
            </motion.div>
          </AnimatePresence>

          {/* Top Kiosk Status Bar on Attract Screen */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex items-center justify-between px-5 sm:px-8 py-5"
          >
            {/* Brand Logo (Secret 10s long-press opens Staff PIN Modal) */}
            <div
              onPointerDown={startLogoHold}
              onPointerUp={cancelLogoHold}
              onPointerLeave={cancelLogoHold}
              onPointerCancel={cancelLogoHold}
              onContextMenu={(e) => e.preventDefault()}
              className="flex items-center gap-3 touch-none select-none cursor-default"
            >
              <div className="relative w-11 h-11 rounded-2xl bg-[#00A896] text-white font-black text-lg flex items-center justify-center shadow-lg shadow-[#00A896]/30">
                <span>GV</span>
                {logoHoldProgress >= 12 && (
                  <svg
                    className="absolute -inset-1.5 w-14 h-14 -rotate-90 pointer-events-none"
                    viewBox="0 0 48 48"
                  >
                    <circle
                      cx="24"
                      cy="24"
                      r="21"
                      fill="none"
                      stroke="rgba(255,255,255,0.22)"
                      strokeWidth="3"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r="21"
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={131.95}
                      strokeDashoffset={131.95 * (1 - logoHoldProgress / 100)}
                    />
                  </svg>
                )}
              </div>
              <div>
                <div className="text-white font-black text-base sm:text-lg tracking-tight leading-none">
                  GRUPO VISIÓN
                </div>
                <div className="text-[10px] sm:text-xs font-mono text-slate-300 mt-0.5 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-[#00A896]" />
                  <span>{kioskConfig.locationName}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {!isOnline && (
                <span className="px-3 py-1.5 rounded-full text-xs font-mono font-bold flex items-center gap-1.5 backdrop-blur-md border bg-rose-500/30 text-rose-200 border-rose-400/40 animate-pulse">
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>{t.offline}</span>
                </span>
              )}

              <span className="hidden sm:inline-flex px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-white font-mono text-xs font-bold border border-white/15">
                {nowClock}
              </span>

              {/* Visible ONLY when NOT in fullscreen; disappears once fullscreen is active */}
              {!isFullscreen && (
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/15 cursor-pointer flex items-center gap-1.5 text-xs font-bold transition-all active:scale-95"
                  title={t.fullscreenEnter}
                >
                  <Maximize2 className="w-4 h-4" />
                  <span className="hidden md:inline">{t.fullscreenEnter}</span>
                </button>
              )}
            </div>
          </div>

          {/* Center Hero Content */}
          <div className="relative z-10 px-6 sm:px-10 max-w-4xl mx-auto text-center space-y-6 my-auto">
            {heroExcursion && (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-emerald-300 text-xs font-mono font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{heroExcursion.title}</span>
                <span className="text-white/60">·</span>
                <span className="text-white">
                  {t.attractFrom} ${(heroExcursion.priceNum || 0).toLocaleString('es-AR')} ARS
                </span>
              </div>
            )}

            <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.08] drop-shadow-xl">
              {t.attractTitle}
            </h1>
            <p className="text-base sm:text-xl text-slate-200 max-w-2xl mx-auto font-medium">
              {t.attractSubtitle}
            </p>

            {/* Giant Pulsing Touch CTA */}
            <div className="pt-4">
              <motion.button
                type="button"
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 2.4, repeat: Infinity }}
                onClick={() => startKioskFlow()}
                className="px-10 py-5 sm:px-14 sm:py-6 bg-[#00A896] hover:bg-[#02c39a] text-white font-black text-lg sm:text-2xl rounded-3xl shadow-2xl shadow-[#00A896]/40 inline-flex items-center gap-3 cursor-pointer active:scale-95 transition-colors"
              >
                <Compass className="w-7 h-7" />
                <span>{t.attractCta}</span>
                <ArrowRight className="w-7 h-7" />
              </motion.button>
            </div>
          </div>

          {/* Bottom Language Selector Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 px-6 pb-8 pt-4 flex flex-col items-center gap-3"
          >
            <span className="text-xs font-mono uppercase tracking-widest text-slate-300">
              {t.attractChooseLang}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {[
                { code: 'es' as KioskLang, flag: '🇦🇷', label: 'Español' },
                { code: 'pt' as KioskLang, flag: '🇧🇷', label: 'Português' },
                { code: 'en' as KioskLang, flag: '🇺🇸', label: 'English' }
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => startKioskFlow(l.code)}
                  className={`px-6 py-3.5 rounded-2xl font-bold text-sm sm:text-base flex items-center gap-2.5 backdrop-blur-md border transition-all cursor-pointer active:scale-95 ${
                    kioskLang === l.code
                      ? 'bg-white text-slate-900 border-white shadow-xl'
                      : 'bg-white/10 hover:bg-white/20 text-white border-white/25'
                  }`}
                >
                  <span className="text-xl">{l.flag}</span>
                  <span>{l.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODE 2: ACTIVE 4-STEP SELF-SERVICE FLOW                           */}
      {/* ================================================================= */}
      {kioskMode === 'flow' && (
        <div className="min-h-[100dvh] w-full bg-[#F8FAFC] flex flex-col">
          {/* Sticky Kiosk Top Bar */}
          <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 px-3 sm:px-6 py-2.5 sm:py-3 pt-safe shadow-md">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              {/* Brand & Location (Secret 10s long-press opens Staff PIN Modal) */}
              <div
                onPointerDown={startLogoHold}
                onPointerUp={cancelLogoHold}
                onPointerLeave={cancelLogoHold}
                onPointerCancel={cancelLogoHold}
                onContextMenu={(e) => e.preventDefault()}
                className="flex items-center gap-2.5 sm:gap-3 min-w-0 touch-none select-none cursor-default"
              >
                <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#00A896] text-white font-black text-sm sm:text-base flex items-center justify-center shrink-0">
                  <span>GV</span>
                  {logoHoldProgress >= 12 && (
                    <svg
                      className="absolute -inset-1 w-11 h-11 sm:w-12 sm:h-12 -rotate-90 pointer-events-none"
                      viewBox="0 0 48 48"
                    >
                      <circle
                        cx="24"
                        cy="24"
                        r="21"
                        fill="none"
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="3"
                      />
                      <circle
                        cx="24"
                        cy="24"
                        r="21"
                        fill="none"
                        stroke="#34d399"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={131.95}
                        strokeDashoffset={131.95 * (1 - logoHoldProgress / 100)}
                      />
                    </svg>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-black text-sm sm:text-base tracking-tight leading-none">
                    GRUPO VISIÓN
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-mono text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                    <MapPin className="w-3 h-3 text-[#00A896] shrink-0" />
                    <span className="truncate">{kioskConfig.locationName}</span>
                  </div>
                </div>
              </div>

              {/* Right Controls: Offline alert (only if down), Lang, Fullscreen (only if not FS), Cancel/Home */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                {!isOnline && (
                  <span className="hidden md:inline-flex px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-bold items-center gap-1.5 border bg-rose-500/25 text-rose-200 border-rose-400/40 animate-pulse">
                    <WifiOff className="w-3.5 h-3.5" />
                    <span>{t.offline}</span>
                  </span>
                )}

                {/* Language Switcher */}
                <div className="flex items-center bg-slate-800 rounded-xl p-1 border border-slate-700">
                  {(['es', 'pt', 'en'] as KioskLang[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setKioskLang(code)}
                      className={`px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold uppercase transition-all cursor-pointer ${
                        kioskLang === code
                          ? 'bg-[#00A896] text-white shadow-xs'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>

                {/* Visible ONLY when NOT in fullscreen; exit lives inside secret Staff modal */}
                {!isFullscreen && (
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="p-2 sm:p-2.5 rounded-xl border bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700 cursor-pointer active:scale-95 transition-all"
                    title={t.fullscreenEnter}
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                )}

                {/* Home / Reset Button */}
                <button
                  type="button"
                  onClick={resetToAttract}
                  className="px-2.5 sm:px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline sm:inline">{t.cancelRestart}</span>
                </button>
              </div>
            </div>
          </header>

          {/* OFFLINE FALLBACK BANNER */}
          {!isOnline && (
            <div className="bg-amber-500 text-slate-950 px-4 py-3 text-center">
              <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2 text-xs sm:text-sm font-bold">
                <WifiOff className="w-5 h-5 shrink-0" />
                <span>{t.offlineBannerTitle}</span>
                <span className="font-medium opacity-90 hidden md:inline">· {t.offlineBannerSub}</span>
              </div>
            </div>
          )}

          {/* MAIN WORKSPACE (extra bottom padding on mobile for floating fixed-bottom cart bar) */}
          <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-5 pb-36 lg:pb-10 space-y-4 sm:space-y-5">
            {/* 4-Step Touch Progress Bar */}
            <div className="bg-white border border-slate-200 rounded-2xl p-2 sm:p-2.5 shadow-xs flex items-center justify-between gap-1 overflow-x-auto">
              {[
                { num: 1 as const, label: t.step1 },
                { num: 2 as const, label: t.step2 },
                { num: 3 as const, label: t.step3 },
                { num: 4 as const, label: t.step4 }
              ].map((st, idx) => {
                const isActive = kioskStep === st.num;
                const isPast = kioskStep > st.num;
                const allowed = canGoToStep(st.num);
                return (
                  <React.Fragment key={st.num}>
                    <button
                      type="button"
                      disabled={!allowed}
                      onClick={() => allowed && goToStep(st.num)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                        isActive
                          ? 'bg-[#00A896] text-white shadow-md shadow-[#00A896]/25'
                          : isPast
                          ? 'bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer'
                          : allowed
                          ? 'bg-slate-50 text-slate-600 hover:bg-slate-100 cursor-pointer'
                          : 'text-slate-300 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                          isActive
                            ? 'bg-white text-[#00A896]'
                            : isPast
                            ? 'bg-[#00A896] text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {isPast ? '✓' : st.num}
                      </span>
                      <span>{st.label}</span>
                    </button>
                    {idx < 3 && <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Staff Discount Active Badge */}
            {advisorDiscountPercent > 0 && (
              <div className="bg-emerald-50 border border-emerald-300 rounded-2xl px-4 py-2.5 flex items-center justify-between text-xs font-bold text-emerald-900">
                <span className="flex items-center gap-2">
                  <Percent className="w-4 h-4 text-emerald-600" />
                  Descuento Staff activo en este pedido: {advisorDiscountPercent}% OFF
                </span>
                <button
                  type="button"
                  onClick={() => setAdvisorDiscountPercent(0)}
                  className="text-emerald-700 underline cursor-pointer"
                >
                  Quitar
                </button>
              </div>
            )}

            {/* Capacity Conflict Recovery Banner */}
            {capacityConflictMsg && kioskStep === 2 && (
              <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 flex items-start gap-3 text-sm text-amber-950 font-medium">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">{t.capacityConflictBanner}</div>
                  <div className="text-xs text-amber-800 mt-0.5">{capacityConflictMsg}</div>
                </div>
              </div>
            )}

            {/* GRID: STEP CONTENT (8 cols) + LIVE SUMMARY (4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-5">
                {/* --------------------------------------------------------- */}
                {/* STEP 1: VISUAL EXCURSIONS CATALOG (CONFIGURE IN MODAL)    */}
                {/* --------------------------------------------------------- */}
                {kioskStep === 1 && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                          <Compass className="w-6 h-6 text-[#00A896]" />
                          <span>{t.step1Title}</span>
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1">{t.step1Sub}</p>
                      </div>
                      <div className="px-3 py-1.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 font-mono text-xs font-bold flex items-center gap-1.5 shrink-0">
                        <Users className="w-3.5 h-3.5 text-[#00A896]" />
                        <span>{paxSummaryShort}</span>
                      </div>
                    </div>

                      {/* Category Filter Pills */}
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {[
                          { id: 'TODAS', label: t.catAll, icon: Sparkles },
                          { id: 'Lagos', label: t.catLakes, icon: Waves },
                          { id: 'Montaña', label: t.catMountain, icon: Mountain },
                          { id: 'Clásica', label: t.catClassic, icon: Sun }
                        ].map((cat) => {
                          const Icon = cat.icon;
                          const active = categoryFilter === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setCategoryFilter(cat.id)}
                              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
                                active
                                  ? 'bg-slate-900 text-white shadow-sm'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                              <span>{cat.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Excursions Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {filteredExcursions.map((ex) => {
                          const isSelected = selectedExcursion?.id === ex.id;
                          const nextDep = getNextAvailableDeparture(ex, bookings);
                          const exContent = getExcursionContent(ex, kioskLang);
                          const exPricing = computeExcursionGroupPricing(ex, kioskLang, {
                            adults: adultsCount,
                            children: childrenCount,
                            seniors: seniorsCount,
                            infants: infantsCount
                          });
                          const nextHasEnoughSpots = nextDep
                            ? nextDep.availableSpots >= totalGuests
                            : false;
                          const uniquePhotoCount = [ex.image, ...(ex.gallery || [])].filter(
                            (u, idx, arr) => Boolean(u && u.trim()) && arr.indexOf(u) === idx
                          ).length;

                          return (
                            <button
                              key={ex.id}
                              type="button"
                              onClick={() => setExploringExcursion(ex)}
                              className={`rounded-3xl border-2 text-left overflow-hidden transition-all flex flex-col justify-between group cursor-pointer active:scale-[0.99] ${
                                isSelected
                                  ? 'border-[#00A896] ring-4 ring-[#00A896]/20 bg-[#00A896]/5 shadow-lg'
                                  : 'border-slate-200 hover:border-[#00A896]/60 bg-white shadow-xs hover:shadow-md'
                              }`}
                            >
                              <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                                <img
                                  src={ex.image}
                                  alt={exContent.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                      '/images/excursiones/circuito-chico.webp';
                                  }}
                                />
                                <div className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-xs text-white text-[11px] font-mono px-2.5 py-1 rounded-lg">
                                  {ex.duration}
                                </div>
                                {isSelected && (
                                  <div className="absolute top-2.5 right-2.5 bg-[#00A896] text-white px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-md">
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{t.selected}</span>
                                  </div>
                                )}
                                <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                                  {uniquePhotoCount > 1 && (
                                    <span className="bg-slate-950/75 backdrop-blur-xs text-white text-[10px] font-mono font-bold px-2 py-1 rounded-lg inline-flex items-center gap-1 border border-white/15">
                                      <Camera className="w-3 h-3 text-[#00A896]" />
                                      <span>
                                        {uniquePhotoCount} {t.photosLabel}
                                      </span>
                                    </span>
                                  )}
                                  <span className="bg-white/95 text-slate-900 text-[10px] font-bold px-2.5 py-1 rounded-lg inline-flex items-center gap-1 shadow-sm group-hover:bg-[#00A896] group-hover:text-white transition-colors">
                                    <Eye className="w-3 h-3" />
                                    <span>{t.exploreTourCta}</span>
                                  </span>
                                </div>
                              </div>

                              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                                <div className="space-y-1.5">
                                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A896]">
                                    {ex.category}
                                  </span>
                                  <h3 className="font-extrabold text-slate-900 text-base leading-snug line-clamp-2">
                                    {exContent.title}
                                  </h3>
                                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                    {exContent.description}
                                  </p>

                                  {/* Tariff Policy Badges (Child / Senior / Free Infants) */}
                                  <div className="flex flex-wrap gap-1 pt-0.5">
                                    {exPricing.hasChildSpecial && (
                                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                                        {t.children}:{' '}
                                        {exPricing.childIsFree
                                          ? t.freeLabel
                                          : `$${exPricing.childPrice.toLocaleString('es-AR')}`}
                                      </span>
                                    )}
                                    {exPricing.hasSeniorSpecial && (
                                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200">
                                        {t.seniors}:{' '}
                                        {exPricing.seniorIsFree
                                          ? t.freeLabel
                                          : `$${exPricing.seniorPrice.toLocaleString('es-AR')}`}
                                      </span>
                                    )}
                                    {infantsCount > 0 && (
                                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                                        {t.infants}: {t.freeLabel}
                                      </span>
                                    )}
                                  </div>

                                  {nextDep && (
                                    <div
                                      className={`text-[11px] font-mono inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${
                                        nextHasEnoughSpots
                                          ? 'text-emerald-700 bg-emerald-50'
                                          : 'text-amber-800 bg-amber-50'
                                      }`}
                                    >
                                      <Calendar className="w-3 h-3 shrink-0" />
                                      <span>
                                        {t.nextDeparture}: {nextDep.formattedDate} ({nextDep.availableSpots} lug.)
                                      </span>
                                    </div>
                                  )}
                                </div>

                                <div className="pt-2.5 border-t border-slate-100 flex items-end justify-between gap-2">
                                  <div className="min-w-0">
                                    <span className="text-[11px] font-bold text-slate-600 block">
                                      {t.totalForGroup} {totalGuests} pax
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono block truncate">
                                      {t.adultRate}: ${exPricing.adultPrice.toLocaleString('es-AR')}
                                    </span>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <span className="text-lg font-black text-slate-900 font-mono block leading-none">
                                      ${exPricing.groupSubtotal.toLocaleString('es-AR')}{' '}
                                      <span className="text-[11px] font-semibold text-slate-500">ARS</span>
                                    </span>
                                    {exPricing.groupSavings > 0 && (
                                      <span className="text-[10px] font-mono font-bold text-emerald-600 block mt-0.5">
                                        -${exPricing.groupSavings.toLocaleString('es-AR')} tar. esp.
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex justify-end pt-3 border-t border-slate-100">
                        <button
                          type="button"
                          disabled={!selectedExcursion}
                          onClick={() => goToStep(2)}
                          className="px-8 py-4 bg-[#00A896] hover:bg-[#028090] disabled:opacity-40 text-white font-black text-sm rounded-2xl shadow-lg shadow-[#00A896]/25 flex items-center gap-2 cursor-pointer active:scale-95"
                        >
                          <span>{t.selectExcursion}</span>
                          <ArrowRight className="w-5 h-5" />
                        </button>
                      </div>
                  </motion.div>
                )}

                {/* --------------------------------------------------------- */}
                {/* STEP 2: DATE, LIVE SHIFT CAPACITY & OPTIONAL PAX TWEAK    */}
                {/* --------------------------------------------------------- */}
                {kioskStep === 2 && selectedExcursion && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs space-y-6"
                  >
                    <div className="border-b border-slate-100 pb-4">
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                        <CalendarDays className="w-6 h-6 text-[#00A896]" />
                        <span>{t.step2Title}</span>
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">{t.step2Sub}</p>
                    </div>

                    {/* Capacity Shortfall Alert (when selected shift has fewer spots than configured group) */}
                    {hasCapacityShortfall && (
                      <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-400 text-amber-950 flex items-start gap-3 text-xs sm:text-sm">
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <div className="font-bold">{t.slotCapacityWarning}</div>
                          <div className="font-mono text-xs text-amber-800">
                            Cupos disponibles: <strong>{maxSpotsForSlot}</strong> · Tu grupo:{' '}
                            <strong>{totalGuests} pax</strong> ({paxSummaryShort})
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 14-day Touch Date Selector + Date Input */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                          {t.chooseDate}
                        </label>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500">{t.moreDates}:</span>
                          <input
                            type="date"
                            min={new Date().toISOString().split('T')[0]}
                            value={selectedDate}
                            onChange={(e) => {
                              setSelectedDate(e.target.value);
                              setCapacityConflictMsg(null);
                            }}
                            className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#00A896]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                        {next14Days.map((d) => {
                          const cap = getDayLiveCapacity(selectedExcursion, d.dateStr, bookings);
                          const openDay =
                            cap.isOperational &&
                            !cap.isBlocked &&
                            !cap.isPast &&
                            !cap.isAdvanceBlocked &&
                            !cap.isSoldOut &&
                            cap.availableSpots > 0;
                          const fitsGroup =
                            openDay &&
                            cap.shiftsSummary.some(
                              (s) => !s.isSoldOut && !s.isAdvanceBlocked && s.availableSpots >= totalGuests
                            );
                          const isSelected = selectedDate === d.dateStr;
                          return (
                            <button
                              key={d.dateStr}
                              type="button"
                              disabled={!openDay}
                              onClick={() => {
                                setSelectedDate(d.dateStr);
                                setCapacityConflictMsg(null);
                              }}
                              className={`p-2.5 rounded-2xl border-2 text-center transition-all flex flex-col items-center justify-center ${
                                isSelected
                                  ? 'bg-[#00A896] text-white border-[#00A896] shadow-md'
                                  : fitsGroup
                                  ? 'bg-white border-slate-200 hover:border-[#00A896] text-slate-800 cursor-pointer active:scale-95'
                                  : openDay
                                  ? 'bg-amber-50/60 border-amber-200 hover:border-amber-400 text-amber-900 cursor-pointer'
                                  : 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed'
                              }`}
                            >
                              <span className="text-[10px] uppercase font-bold opacity-80">
                                {d.dayShort}
                              </span>
                              <span className="text-lg font-black leading-tight">{d.dayNum}</span>
                              <span className="text-[10px] uppercase opacity-75">{d.monthShort}</span>
                              {openDay ? (
                                <span
                                  className={`mt-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                                    isSelected
                                      ? 'bg-white/20 text-white'
                                      : !fitsGroup
                                      ? 'bg-rose-100 text-rose-700'
                                      : cap.availableSpots <= 4
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-700'
                                  }`}
                                >
                                  {cap.availableSpots} lug.
                                </span>
                              ) : (
                                <span className="mt-1 text-[9px] font-mono">—</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Live Shift Picker */}
                    <div className="space-y-2.5">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                        {t.chooseShift}
                      </label>

                      {dayCapacity && (!dayCapacity.isOperational || dayCapacity.isBlocked || dayCapacity.isPast) ? (
                        <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-slate-600 text-sm font-semibold text-center">
                          {t.notOperating} ({selectedDate})
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {(dayCapacity?.shiftsSummary || []).map((s) => {
                            const disabled = s.isSoldOut || s.isAdvanceBlocked;
                            const insufficient = !disabled && s.availableSpots < totalGuests;
                            const isActive = activeShiftSummary?.shift.id === s.shift.id && !disabled;
                            return (
                              <button
                                key={s.shift.id}
                                type="button"
                                disabled={disabled}
                                onClick={() => setSelectedShiftId(s.shift.id)}
                                className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 ${
                                  isActive
                                    ? insufficient
                                      ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-300/40'
                                      : 'bg-[#00A896]/10 border-[#00A896] ring-2 ring-[#00A896]/20'
                                    : disabled
                                    ? 'bg-slate-50 border-slate-200 opacity-50 cursor-not-allowed'
                                    : insufficient
                                    ? 'bg-amber-50/40 border-amber-200 hover:border-amber-300 cursor-pointer'
                                    : 'bg-white border-slate-200 hover:border-slate-300 cursor-pointer'
                                }`}
                              >
                                <div>
                                  <div className="font-extrabold text-slate-900 text-sm">
                                    {s.shift.name}
                                  </div>
                                  <div className="text-xs font-mono text-slate-500 flex items-center gap-1 mt-0.5">
                                    <Clock className="w-3.5 h-3.5 text-[#00A896]" />
                                    <span>{s.shift.time}</span>
                                  </div>
                                </div>
                                <div className="text-right">
                                  {s.isSoldOut ? (
                                    <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                                      {t.soldOut}
                                    </span>
                                  ) : s.isAdvanceBlocked ? (
                                    <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                                      {t.advanceRequired}
                                    </span>
                                  ) : insufficient ? (
                                    <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-mono font-bold">
                                      {s.availableSpots} lug. (necesitás {totalGuests})
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-mono font-bold">
                                      {s.availableSpots} {t.spotsLeft}
                                    </span>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Compact Configured Group Bar + Expandable Quick Adjuster */}
                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#00A896]/15 text-[#00A896] flex items-center justify-center shrink-0">
                            <Users className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[10px] font-mono font-bold uppercase text-slate-400">
                              {t.passengersTitle} ({totalGuests}
                              {maxSpotsForSlot > 0 ? ` / ${maxSpotsForSlot} max` : ''})
                            </div>
                            <div className="text-xs font-bold text-slate-900 truncate">
                              {paxSummaryShort}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowStep2PaxEditor((prev) => !prev)}
                          className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-[#00A896] text-xs font-bold text-slate-700 cursor-pointer shrink-0"
                        >
                          {showStep2PaxEditor || hasCapacityShortfall ? t.cartHideDetails : t.adjustPaxInStep2}
                        </button>
                      </div>

                      {(showStep2PaxEditor || hasCapacityShortfall) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {[
                            {
                              label: t.adults,
                              sub: `${t.adultsSub} · $${adultPrice.toLocaleString('es-AR')}`,
                              count: adultsCount,
                              min: 1,
                              set: setAdultsCount
                            },
                            {
                              label: t.children,
                              sub: `${selectedExcursion.childAgePolicy || t.childrenSub} · ${
                                selectedPricing.childIsFree
                                  ? t.freeLabel
                                  : `$${childPrice.toLocaleString('es-AR')}`
                              }`,
                              count: childrenCount,
                              min: 0,
                              set: setChildrenCount
                            },
                            {
                              label: t.seniors,
                              sub: `${selectedExcursion.seniorPolicy || t.seniorsSub} · ${
                                selectedPricing.seniorIsFree
                                  ? t.freeLabel
                                  : `$${seniorPrice.toLocaleString('es-AR')}`
                              }`,
                              count: seniorsCount,
                              min: 0,
                              set: setSeniorsCount
                            },
                            {
                              label: t.infants,
                              sub: `${selectedExcursion.infantAgePolicy || t.infantsSub} · ${t.freeBadge}`,
                              count: infantsCount,
                              min: 0,
                              set: setInfantsCount
                            }
                          ].map((row) => {
                            const maxCap = maxSpotsForSlot > 0 ? maxSpotsForSlot : maxStep1Guests;
                            const canInc = totalGuests < maxCap;
                            const canDec = row.count > row.min;
                            return (
                              <div
                                key={row.label}
                                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-900 text-sm">{row.label}</div>
                                  <div className="text-[11px] font-mono text-slate-500 truncate">
                                    {row.sub}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    disabled={!canDec}
                                    onClick={() => canDec && row.set(row.count - 1)}
                                    className="w-11 h-11 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-30 flex items-center justify-center text-slate-800 cursor-pointer active:scale-95"
                                  >
                                    <Minus className="w-5 h-5" />
                                  </button>
                                  <span className="w-8 text-center font-mono font-black text-lg text-slate-900">
                                    {row.count}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={!canInc}
                                    onClick={() => canInc && row.set(row.count + 1)}
                                    className="w-11 h-11 rounded-xl bg-[#00A896] hover:bg-[#028090] disabled:opacity-30 flex items-center justify-center text-white cursor-pointer active:scale-95"
                                  >
                                    <Plus className="w-5 h-5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {maxSpotsForSlot > 0 && totalGuests === maxSpotsForSlot && (
                        <p className="text-xs text-amber-700 font-semibold">{t.maxCapacityReached}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center gap-2 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>{t.back}</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isSelectedSlotBookable || totalGuests < 1}
                        onClick={() => goToStep(3)}
                        className="px-8 py-4 bg-[#00A896] hover:bg-[#028090] disabled:opacity-40 text-white font-black text-sm rounded-2xl shadow-lg shadow-[#00A896]/25 flex items-center gap-2 cursor-pointer active:scale-95"
                      >
                        <span>{t.next}</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* --------------------------------------------------------- */}
                {/* STEP 3: LEAD GUEST DETAILS & OPTIONAL COMPANIONS          */}
                {/* --------------------------------------------------------- */}
                {kioskStep === 3 && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5"
                  >
                    <div className="border-b border-slate-100 pb-4">
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                        <User className="w-6 h-6 text-[#00A896]" />
                        <span>{t.step3Title}</span>
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">{t.step3Sub}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          {t.fullName}
                        </label>
                        <input
                          type="text"
                          autoComplete="off"
                          placeholder={t.fullNamePlaceholder}
                          value={leadPassenger.name}
                          onChange={(e) =>
                            setLeadPassenger((p) => ({ ...p, name: e.target.value }))
                          }
                          className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-base font-bold text-slate-900 focus:outline-none focus:border-[#00A896] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          {t.phone}
                        </label>
                        <input
                          type="tel"
                          inputMode="tel"
                          autoComplete="off"
                          placeholder={t.phonePlaceholder}
                          value={leadPassenger.phone}
                          onChange={(e) =>
                            setLeadPassenger((p) => ({ ...p, phone: e.target.value }))
                          }
                          className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#00A896] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          {t.email}
                        </label>
                        <input
                          type="email"
                          inputMode="email"
                          autoComplete="off"
                          placeholder={t.emailPlaceholder}
                          value={leadPassenger.email}
                          onChange={(e) =>
                            setLeadPassenger((p) => ({ ...p, email: e.target.value }))
                          }
                          className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#00A896] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          {t.dni}
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder={t.dniPlaceholder}
                          value={leadPassenger.dni}
                          onChange={(e) =>
                            setLeadPassenger((p) => ({ ...p, dni: e.target.value }))
                          }
                          className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-mono text-slate-900 focus:outline-none focus:border-[#00A896] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          {t.pickup}
                        </label>
                        <input
                          type="text"
                          autoComplete="off"
                          placeholder={t.pickupPlaceholder}
                          value={leadPassenger.hotel}
                          onChange={(e) =>
                            setLeadPassenger((p) => ({ ...p, hotel: e.target.value }))
                          }
                          className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#00A896] focus:bg-white"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          {t.notes}
                        </label>
                        <input
                          type="text"
                          autoComplete="off"
                          placeholder={t.notesPlaceholder}
                          value={guestNotes}
                          onChange={(e) => setGuestNotes(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-[#00A896] focus:bg-white"
                        />
                      </div>
                    </div>

                    {/* Optional Companion Names */}
                    {totalGuests > 1 && (
                      <div className="pt-3 border-t border-slate-100 space-y-3">
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setShowCompanions((v) => !v)}
                            className="text-xs font-bold text-[#00A896] flex items-center gap-1.5 cursor-pointer"
                          >
                            <UserPlus className="w-4 h-4" />
                            <span>{t.companionsToggle}</span>
                          </button>

                          {showCompanions && additionalPassengers.length < totalGuests - 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setAdditionalPassengers((prev) => [
                                  ...prev,
                                  {
                                    id: `pax-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                                    name: '',
                                    type: 'Adulto',
                                    dni: ''
                                  }
                                ])
                              }
                              className="px-3.5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer"
                            >
                              {t.addCompanion}
                            </button>
                          )}
                        </div>

                        {showCompanions && (
                          <div className="space-y-2">
                            {additionalPassengers.map((pax, idx) => (
                              <div
                                key={pax.id}
                                className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row gap-2 items-center"
                              >
                                <span className="text-xs font-mono font-bold text-[#00A896] px-2">
                                  #{idx + 2}
                                </span>
                                <input
                                  type="text"
                                  autoComplete="off"
                                  placeholder={t.companionNamePlaceholder}
                                  value={pax.name}
                                  onChange={(e) =>
                                    setAdditionalPassengers((prev) =>
                                      prev.map((x) =>
                                        x.id === pax.id ? { ...x, name: e.target.value } : x
                                      )
                                    )
                                  }
                                  className="flex-1 w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm"
                                />
                                <select
                                  value={pax.type}
                                  onChange={(e) =>
                                    setAdditionalPassengers((prev) =>
                                      prev.map((x) =>
                                        x.id === pax.id
                                          ? { ...x, type: e.target.value as any }
                                          : x
                                      )
                                    )
                                  }
                                  className="px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                                >
                                  <option value="Adulto">{t.adults}</option>
                                  <option value="Menor">{t.children}</option>
                                  <option value="Jubilado">{t.seniors}</option>
                                  <option value="Infante">{t.infants}</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAdditionalPassengers((prev) =>
                                      prev.filter((x) => x.id !== pax.id)
                                    )
                                  }
                                  className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center gap-2 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>{t.back}</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isStep3Valid}
                        onClick={() => goToStep(4)}
                        className="px-8 py-4 bg-[#00A896] hover:bg-[#028090] disabled:opacity-40 text-white font-black text-sm rounded-2xl shadow-lg shadow-[#00A896]/25 flex items-center gap-2 cursor-pointer active:scale-95"
                      >
                        <span>{t.next}</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* --------------------------------------------------------- */}
                {/* STEP 4: REVIEW & PAYMENT                                  */}
                {/* --------------------------------------------------------- */}
                {kioskStep === 4 && selectedExcursion && activeShiftSummary && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs space-y-6"
                  >
                    <div className="border-b border-slate-100 pb-4">
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                        <CheckCircle className="w-6 h-6 text-[#00A896]" />
                        <span>{t.step4Title}</span>
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">{t.step4Sub}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <span className="text-[10px] font-mono font-bold uppercase text-[#00A896]">
                          {t.excursionLabel}
                        </span>
                        <div className="font-black text-slate-900 text-base">
                          {selectedExcursion.title}
                        </div>
                        <div className="text-xs font-mono text-slate-600">
                          📅 {selectedDate} · ⏰ {activeShiftSummary.shift.name} ({activeShiftSummary.shift.time})
                        </div>
                        <div className="text-xs text-slate-600">
                          📍 {leadPassenger.hotel.trim() || kioskConfig.locationName}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                          {t.paxLabel} ({totalGuests})
                        </span>
                        <div className="font-black text-slate-900 text-base">
                          {leadPassenger.name}
                        </div>
                        <div className="text-xs font-mono text-slate-600">
                          📞 {leadPassenger.phone}
                        </div>
                        <div className="text-xs font-mono text-slate-600 truncate">
                          ✉️ {leadPassenger.email}
                        </div>
                      </div>
                    </div>

                    {/* Price Breakdown */}
                    <div className="bg-slate-900 text-white rounded-3xl p-5 space-y-2.5">
                      <div className="space-y-1.5 text-sm font-mono text-slate-300">
                        {adultsCount > 0 && (
                          <div className="flex justify-between">
                            <span>
                              {adultsCount} × {t.adults} (${adultPrice.toLocaleString('es-AR')})
                            </span>
                            <span>${(adultsCount * adultPrice).toLocaleString('es-AR')} ARS</span>
                          </div>
                        )}
                        {childrenCount > 0 && (
                          <div className="flex justify-between">
                            <span>
                              {childrenCount} × {t.children} (${childPrice.toLocaleString('es-AR')})
                            </span>
                            <span>${(childrenCount * childPrice).toLocaleString('es-AR')} ARS</span>
                          </div>
                        )}
                        {seniorsCount > 0 && (
                          <div className="flex justify-between">
                            <span>
                              {seniorsCount} × {t.seniors} (${seniorPrice.toLocaleString('es-AR')})
                            </span>
                            <span>${(seniorsCount * seniorPrice).toLocaleString('es-AR')} ARS</span>
                          </div>
                        )}
                        {infantsCount > 0 && (
                          <div className="flex justify-between text-slate-400">
                            <span>
                              {infantsCount} × {t.infants}
                            </span>
                            <span>$0 ARS</span>
                          </div>
                        )}
                        {discountAmount > 0 && (
                          <div className="flex justify-between text-emerald-400 font-bold pt-1.5 border-t border-slate-800">
                            <span>
                              {t.discount} ({advisorDiscountPercent}%)
                            </span>
                            <span>-${discountAmount.toLocaleString('es-AR')} ARS</span>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-baseline justify-between">
                        <span className="text-sm font-bold">{t.total}</span>
                        <span className="text-3xl font-black text-[#00A896] font-mono">
                          ${finalTotal.toLocaleString('es-AR')} ARS
                        </span>
                      </div>
                    </div>

                    {/* Payment Actions */}
                    <div className="space-y-3">
                      <button
                        type="button"
                        disabled={!isOnline}
                        onClick={() => {
                          setPaywayInitialMode('card');
                          setIsPaywayModalOpen(true);
                        }}
                        className="w-full py-5 bg-gradient-to-r from-[#00A896] via-[#028090] to-[#02c39a] hover:opacity-95 disabled:opacity-40 text-white font-black text-base rounded-2xl shadow-xl shadow-[#00A896]/30 flex items-center justify-center gap-3 cursor-pointer active:scale-[0.99]"
                      >
                        <CreditCard className="w-6 h-6" />
                        <span>{isOnline ? t.payCardCta : t.payCardOffline}</span>
                      </button>

                      <button
                        type="button"
                        disabled={!isOnline}
                        onClick={() => {
                          setPaywayInitialMode('qr');
                          setIsPaywayModalOpen(true);
                        }}
                        className="w-full py-4 px-5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-black text-sm rounded-2xl shadow-lg shadow-slate-900/20 flex flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-[0.99] border border-slate-700"
                      >
                        <span className="flex items-center gap-2.5">
                          <QrCode className="w-5 h-5 text-[#00A896]" />
                          <span>Pagar con QR (Payway)</span>
                        </span>
                        <span className="text-[11px] font-normal text-slate-300">
                          Escaneá desde tu celular y aboná de forma segura sin ingresar tu tarjeta en el kiosco
                        </span>
                      </button>

                      {kioskConfig.allowPayAtCounter && (
                        <button
                          type="button"
                          disabled={!isOnline}
                          onClick={handleConfirmAtCounter}
                          className="w-full py-4 px-5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 font-bold text-sm rounded-2xl border border-slate-200 flex flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-[0.99]"
                        >
                          <span className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-[#00A896]" />
                            <span>{t.payCounterCta}</span>
                          </span>
                          <span className="text-[11px] font-normal text-slate-500">
                            {t.payCounterSub}
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => goToStep(3)}
                        className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>{t.back}</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* RIGHT COLUMN: FIXED / STICKY CART RAIL (DESKTOP & LANDSCAPE TABLETS >= 1024px) */}
              <aside className="hidden lg:flex lg:flex-col lg:col-span-4 bg-white border border-slate-200 rounded-3xl shadow-md overflow-hidden lg:sticky lg:top-[84px] lg:self-start lg:max-h-[calc(100dvh-6.5rem)]">
                {/* Cart Header */}
                <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#00A896]/20 text-[#00A896] flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-mono font-black text-sm tracking-wide leading-none">
                        {t.summaryTitle}
                      </h3>
                      <span className="text-[10px] font-mono text-slate-400 block mt-0.5 truncate">
                        {t.cartStepOf} {kioskStep}/4
                      </span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 text-[#00A896] font-mono text-[11px] font-bold shrink-0">
                    {totalGuests} pax
                  </span>
                </div>

                {/* Cart Scrollable Body */}
                <div className="p-5 space-y-4 overflow-y-auto flex-1">
                  {selectedExcursion ? (
                    <button
                      type="button"
                      onClick={() => setExploringExcursion(selectedExcursion)}
                      className="h-28 w-full rounded-2xl overflow-hidden border border-slate-200 relative shrink-0 text-left group cursor-pointer"
                    >
                      <img
                        src={selectedExcursion.image}
                        alt={selectedExcursion.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            '/images/excursiones/circuito-chico.webp';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent flex flex-col justify-end p-3">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-bold">
                          {selectedExcursion.category}
                        </span>
                        <span className="text-white font-extrabold text-sm line-clamp-1">
                          {selectedExcursion.title}
                        </span>
                      </div>
                      <span className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-slate-950/75 text-white text-[10px] font-bold inline-flex items-center gap-1 backdrop-blur-xs border border-white/15">
                        <Eye className="w-3 h-3 text-[#00A896]" />
                        <span>{t.exploreTourCta}</span>
                      </span>
                    </button>
                  ) : (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-1.5">
                      <Compass className="w-6 h-6 text-[#00A896] mx-auto opacity-75" />
                      <p className="text-xs font-semibold text-slate-500">{t.cartEmptyPrompt}</p>
                    </div>
                  )}

                  <div className="space-y-2.5 font-mono text-xs text-slate-700">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">{t.excursionLabel}:</span>
                      <span className="font-bold text-slate-900 text-right truncate max-w-[180px]">
                        {selectedExcursion?.title || '—'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">{t.dateShiftLabel}:</span>
                      <span className="font-bold text-slate-900 text-right">
                        {selectedExcursion ? selectedDate : '—'}
                        {selectedExcursion && activeShiftSummary
                          ? ` · ${activeShiftSummary.shift.time}`
                          : ''}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">{t.paxLabel}:</span>
                      <span className="font-bold text-slate-900 text-right truncate max-w-[180px]">
                        {paxSummaryShort}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">{t.pickupLabel}:</span>
                      <span className="font-medium text-slate-700 text-right truncate max-w-[170px]">
                        {leadPassenger.hotel.trim() || kioskConfig.locationName}
                      </span>
                    </div>

                    {/* Itemized Pax Breakdown */}
                    {selectedExcursion && (
                      <div className="border-t border-dashed border-slate-200 pt-2.5 space-y-1 text-[11px] text-slate-600">
                        {adultsCount > 0 && (
                          <div className="flex justify-between">
                            <span>
                              {adultsCount} × {t.adults}
                            </span>
                            <span>${(adultsCount * adultPrice).toLocaleString('es-AR')}</span>
                          </div>
                        )}
                        {childrenCount > 0 && (
                          <div className="flex justify-between">
                            <span>
                              {childrenCount} × {t.children}
                              {selectedPricing.hasChildSpecial && !selectedPricing.childIsFree
                                ? ' (esp.)'
                                : ''}
                            </span>
                            <span className={selectedPricing.childIsFree ? 'text-emerald-600 font-bold' : ''}>
                              {selectedPricing.childIsFree
                                ? t.freeLabel
                                : `$${(childrenCount * childPrice).toLocaleString('es-AR')}`}
                            </span>
                          </div>
                        )}
                        {seniorsCount > 0 && (
                          <div className="flex justify-between">
                            <span>
                              {seniorsCount} × {t.seniors}
                              {selectedPricing.hasSeniorSpecial && !selectedPricing.seniorIsFree
                                ? ' (esp.)'
                                : ''}
                            </span>
                            <span className={selectedPricing.seniorIsFree ? 'text-emerald-600 font-bold' : ''}>
                              {selectedPricing.seniorIsFree
                                ? t.freeLabel
                                : `$${(seniorsCount * seniorPrice).toLocaleString('es-AR')}`}
                            </span>
                          </div>
                        )}
                        {infantsCount > 0 && (
                          <div className="flex justify-between text-emerald-600 font-bold">
                            <span>
                              {infantsCount} × {t.infants}
                            </span>
                            <span>{t.freeLabel}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="border-t border-dashed border-slate-200 pt-3 space-y-1">
                      <div className="flex justify-between text-slate-500">
                        <span>{t.subtotal}:</span>
                        <span>${subtotal.toLocaleString('es-AR')} ARS</span>
                      </div>
                      {discountAmount > 0 && (
                        <div className="flex justify-between text-emerald-600 font-bold">
                          <span>
                            {t.discount} ({advisorDiscountPercent}%):
                          </span>
                          <span>-${discountAmount.toLocaleString('es-AR')} ARS</span>
                        </div>
                      )}
                      <div className="flex justify-between items-baseline text-base font-black text-slate-900 pt-2 border-t border-slate-200">
                        <span>{t.total}:</span>
                        <span className="text-xl text-[#00A896]">
                          ${finalTotal.toLocaleString('es-AR')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pinned Primary Action inside Sticky Cart */}
                <div className="p-4 bg-slate-50 border-t border-slate-200 shrink-0">
                  <button
                    type="button"
                    disabled={cartPrimaryAction.disabled}
                    onClick={cartPrimaryAction.onClick}
                    className="w-full py-3.5 px-4 bg-[#00A896] hover:bg-[#028090] disabled:opacity-40 text-white font-black text-xs sm:text-sm rounded-2xl shadow-md shadow-[#00A896]/25 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] transition-all"
                  >
                    {cartPrimaryAction.isPay ? (
                      <CreditCard className="w-4 h-4 shrink-0" />
                    ) : null}
                    <span className="truncate">{cartPrimaryAction.label}</span>
                    {!cartPrimaryAction.isPay ? (
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    ) : null}
                  </button>
                </div>
              </aside>
            </div>
          </div>

          {/* =============================================================== */}
          {/* MOBILE & PORTRAIT TABLET: FLOATING FIXED-BOTTOM CART DOCK       */}
          {/* =============================================================== */}
          <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-3 pt-1 pb-safe pointer-events-none">
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="pointer-events-auto max-w-2xl mx-auto bg-slate-900/95 backdrop-blur-xl text-white border border-slate-700/90 rounded-2xl shadow-2xl shadow-slate-950/60 p-2.5 flex items-center justify-between gap-2.5"
            >
              {/* Left: Live Summary Trigger (opens expandable bottom sheet) */}
              <button
                type="button"
                onClick={() => setIsMobileCartOpen((prev) => !prev)}
                className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer active:opacity-80"
              >
                <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 shrink-0 flex items-center justify-center">
                  {selectedExcursion ? (
                    <img
                      src={selectedExcursion.image}
                      alt={selectedExcursion.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          '/images/excursiones/circuito-chico.webp';
                      }}
                    />
                  ) : (
                    <ShoppingBag className="w-5 h-5 text-[#00A896]" />
                  )}
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#00A896] text-white font-mono font-black text-[10px] flex items-center justify-center shadow-sm">
                    {totalGuests}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-xs text-white truncate">
                      {selectedExcursion ? selectedExcursion.title : t.cartEmptyPrompt}
                    </span>
                    {isMobileCartOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-[#00A896] shrink-0" />
                    ) : (
                      <ChevronUp className="w-3.5 h-3.5 text-[#00A896] shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-0.5">
                    {selectedExcursion ? (
                      <>
                        <span className="font-mono font-black text-sm text-[#00A896]">
                          ${finalTotal.toLocaleString('es-AR')}{' '}
                          <span className="text-[10px] text-slate-300 font-bold">ARS</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 truncate">
                          · {paxSummaryShort}
                        </span>
                      </>
                    ) : (
                      <span className="text-[11px] font-mono font-bold text-[#00A896] truncate">
                        {paxSummaryShort}
                      </span>
                    )}
                    <span className="text-[10px] font-bold text-slate-300 underline decoration-slate-500">
                      {isMobileCartOpen ? t.cartHideDetails : t.cartViewDetails}
                    </span>
                  </div>
                </div>
              </button>

              {/* Right: Contextual Primary CTA */}
              <button
                type="button"
                disabled={cartPrimaryAction.disabled}
                onClick={cartPrimaryAction.onClick}
                className="shrink-0 px-4 py-3 bg-[#00A896] hover:bg-[#028090] disabled:opacity-35 text-white font-black text-xs rounded-xl shadow-lg shadow-[#00A896]/30 flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
              >
                {cartPrimaryAction.isPay ? (
                  <CreditCard className="w-4 h-4" />
                ) : null}
                <span>{cartPrimaryAction.shortLabel}</span>
                {!cartPrimaryAction.isPay ? (
                  <ArrowRight className="w-4 h-4" />
                ) : null}
              </button>
            </motion.div>
          </div>

          {/* =============================================================== */}
          {/* MOBILE EXPANDABLE CART BOTTOM SHEET                             */}
          {/* =============================================================== */}
          <AnimatePresence>
            {isMobileCartOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsMobileCartOpen(false)}
                  className="lg:hidden fixed inset-0 z-[54] bg-slate-950/65 backdrop-blur-xs"
                />
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                  className="lg:hidden fixed inset-x-0 bottom-0 z-[55] bg-white rounded-t-3xl shadow-2xl max-h-[82dvh] flex flex-col overflow-hidden pb-safe"
                >
                  {/* Handle & Sheet Header */}
                  <div className="pt-2.5 pb-3 px-5 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#00A896]/15 text-[#00A896] flex items-center justify-center">
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-mono font-black text-sm text-slate-900">
                          {t.summaryTitle}
                        </h3>
                        <span className="text-[10px] font-mono text-slate-500">
                          {t.cartStepOf} {kioskStep}/4 · {totalGuests} pax
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsMobileCartOpen(false)}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Sheet Body */}
                  <div className="p-5 overflow-y-auto space-y-4">
                    {selectedExcursion ? (
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileCartOpen(false);
                          setExploringExcursion(selectedExcursion);
                        }}
                        className="h-28 w-full rounded-2xl overflow-hidden border border-slate-200 relative text-left cursor-pointer"
                      >
                        <img
                          src={selectedExcursion.image}
                          alt={selectedExcursion.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              '/images/excursiones/circuito-chico.webp';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent flex flex-col justify-end p-3">
                          <span className="text-[10px] font-mono uppercase text-emerald-300 font-bold">
                            {selectedExcursion.category}
                          </span>
                          <span className="text-white font-extrabold text-sm">
                            {selectedExcursion.title}
                          </span>
                        </div>
                        <span className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-slate-950/75 text-white text-[10px] font-bold inline-flex items-center gap-1 backdrop-blur-xs border border-white/15">
                          <Eye className="w-3 h-3 text-[#00A896]" />
                          <span>{t.exploreTourCta}</span>
                        </span>
                      </button>
                    ) : (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs font-semibold text-slate-500">
                        {t.cartEmptyPrompt}
                      </div>
                    )}

                    <div className="space-y-2 font-mono text-xs text-slate-700">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">{t.paxLabel}:</span>
                        <span className="font-bold text-slate-900 text-right">
                          {paxSummaryShort}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">{t.dateShiftLabel}:</span>
                        <span className="font-bold text-slate-900 text-right">
                          {selectedExcursion ? selectedDate : '—'}
                          {selectedExcursion && activeShiftSummary
                            ? ` · ${activeShiftSummary.shift.name} (${activeShiftSummary.shift.time})`
                            : ''}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">{t.pickupLabel}:</span>
                        <span className="font-medium text-slate-700 text-right truncate max-w-[200px]">
                          {leadPassenger.hotel.trim() || kioskConfig.locationName}
                        </span>
                      </div>

                      {selectedExcursion && (
                        <div className="border-t border-dashed border-slate-200 pt-2.5 space-y-1 text-xs">
                          {adultsCount > 0 && (
                            <div className="flex justify-between">
                              <span>
                                {adultsCount} × {t.adults} (${adultPrice.toLocaleString('es-AR')})
                              </span>
                              <span className="font-bold">
                                ${(adultsCount * adultPrice).toLocaleString('es-AR')} ARS
                              </span>
                            </div>
                          )}
                          {childrenCount > 0 && (
                            <div className="flex justify-between">
                              <span>
                                {childrenCount} × {t.children} (${childPrice.toLocaleString('es-AR')})
                              </span>
                              <span className="font-bold">
                                ${(childrenCount * childPrice).toLocaleString('es-AR')} ARS
                              </span>
                            </div>
                          )}
                          {seniorsCount > 0 && (
                            <div className="flex justify-between">
                              <span>
                                {seniorsCount} × {t.seniors} (${seniorPrice.toLocaleString('es-AR')})
                              </span>
                              <span className="font-bold">
                                ${(seniorsCount * seniorPrice).toLocaleString('es-AR')} ARS
                              </span>
                            </div>
                          )}
                          {infantsCount > 0 && (
                            <div className="flex justify-between text-slate-400">
                              <span>
                                {infantsCount} × {t.infants}
                              </span>
                              <span>{t.freeLabel}</span>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="border-t border-slate-200 pt-3 space-y-1">
                        <div className="flex justify-between text-slate-500">
                          <span>{t.subtotal}:</span>
                          <span>${subtotal.toLocaleString('es-AR')} ARS</span>
                        </div>
                        {discountAmount > 0 && (
                          <div className="flex justify-between text-emerald-600 font-bold">
                            <span>
                              {t.discount} ({advisorDiscountPercent}%):
                            </span>
                            <span>-${discountAmount.toLocaleString('es-AR')} ARS</span>
                          </div>
                        )}
                        <div className="flex justify-between items-baseline text-lg font-black text-slate-900 pt-1.5 border-t border-slate-200">
                          <span>{t.total}:</span>
                          <span className="text-[#00A896]">
                            ${finalTotal.toLocaleString('es-AR')} ARS
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sheet Footer Action */}
                  <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsMobileCartOpen(false)}
                      className="px-4 py-3.5 rounded-2xl bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                    >
                      {t.cartHideDetails}
                    </button>
                    <button
                      type="button"
                      disabled={cartPrimaryAction.disabled}
                      onClick={cartPrimaryAction.onClick}
                      className="flex-1 py-3.5 px-4 bg-[#00A896] hover:bg-[#028090] disabled:opacity-40 text-white font-black text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {cartPrimaryAction.isPay ? <CreditCard className="w-4 h-4" /> : null}
                      <span className="truncate">{cartPrimaryAction.label}</span>
                      {!cartPrimaryAction.isPay ? <ArrowRight className="w-4 h-4" /> : null}
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODE 3: POST-BOOKING SUCCESS SCREEN WITH QR + 40s AUTO-RESET      */}
      {/* ================================================================= */}
      {kioskMode === 'success' && lastCreatedTicket && (
        <div className="min-h-[100dvh] w-full bg-slate-950 text-white flex items-center justify-center p-4 sm:p-8 pt-safe pb-safe">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white text-slate-900 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6"
          >
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <Check className="w-9 h-9" />
              </div>
              <div
                className={`inline-block px-3 py-1 rounded-full text-[11px] font-mono font-bold ${
                  lastCreatedTicket.isPaidOnline
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {lastCreatedTicket.isPaidOnline ? t.successPaidBadge : t.successCounterBadge}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                {t.successTitle}
              </h2>
              <div className="text-3xl sm:text-4xl font-mono font-black text-[#00A896] tracking-wider">
                #{lastCreatedTicket.code}
              </div>
              <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
                {lastCreatedTicket.isPaidOnline
                  ? `${t.successEmailNotice} (${lastCreatedTicket.customerEmail})`
                  : t.successCounterNotice}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Ticket Summary */}
              <div className="md:col-span-7 p-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.excursionLabel}:</span>
                  <span className="font-bold text-slate-900 text-right">
                    {lastCreatedTicket.excursionTitle}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.dateShiftLabel}:</span>
                  <span className="font-bold text-slate-900 text-right">
                    {lastCreatedTicket.date} · {lastCreatedTicket.shift}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.paxLabel}:</span>
                  <span className="font-bold text-slate-900">
                    {lastCreatedTicket.totalGuests} pax · {lastCreatedTicket.customerName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.pickupLabel}:</span>
                  <span className="font-bold text-slate-900 text-right">
                    {lastCreatedTicket.pickup}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-black">
                  <span>{t.total}:</span>
                  <span className="text-[#00A896]">
                    ${lastCreatedTicket.total.toLocaleString('es-AR')} ARS
                  </span>
                </div>
              </div>

              {/* Scannable QR for Tourist's Smartphone */}
              <div className="md:col-span-5 p-4 bg-slate-900 text-white rounded-2xl text-center space-y-2.5 flex flex-col items-center">
                <div className="bg-white p-2.5 rounded-xl">
                  {isOnline ? (
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrWhatsAppUrl)}`}
                      alt="QR Comprobante"
                      className="w-36 h-36"
                    />
                  ) : (
                    <div className="w-36 h-36 flex flex-col items-center justify-center text-slate-900 font-mono">
                      <QrCode className="w-10 h-10 mb-1" />
                      <span className="text-xs font-black">#{lastCreatedTicket.code}</span>
                    </div>
                  )}
                </div>
                <div className="text-xs font-bold">{t.qrTitle}</div>
                <div className="text-[11px] text-slate-300 leading-snug">{t.qrSub}</div>
              </div>
            </div>

            {/* Auto-reset Progress Bar + Controls */}
            <div className="space-y-3 pt-2">
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#00A896] transition-all duration-1000"
                  style={{ width: `${Math.min(100, (successCountdown / 40) * 100)}%` }}
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs font-mono text-slate-500">
                  {t.returningHomeIn}{' '}
                  <strong className="text-slate-900">{successCountdown}s</strong>
                </span>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setSuccessCountdown((prev) => prev + 30)}
                    className="flex-1 sm:flex-none px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                  >
                    {t.needMoreTime}
                  </button>
                  <button
                    type="button"
                    onClick={resetToAttract}
                    className="flex-1 sm:flex-none px-7 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-sm cursor-pointer"
                  >
                    {t.doneNewCustomer}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PAYWAY PAYMENT MODAL (KIOSK-HARDENED)                             */}
      {/* ================================================================= */}
      {selectedExcursion && activeShiftSummary && (
        <PaywayPaymentModal
          isOpen={isPaywayModalOpen}
          onClose={() => setIsPaywayModalOpen(false)}
          amountARS={finalTotal}
          emittedBy={emittedByLabel}
          kioskMode
          initialMode={paywayInitialMode}
          onProcessingChange={setIsPaywayProcessing}
          onFallbackToCounter={kioskConfig.allowPayAtCounter ? handleConfirmAtCounter : undefined}
          onCapacityConflict={(msg) => {
            setIsPaywayModalOpen(false);
            setCapacityConflictMsg(msg);
            onRefreshCatalog?.();
            setKioskStep(2);
          }}
          bookingData={{
            excursionId: selectedExcursion.id,
            excursionTitle: selectedExcursion.title,
            date: selectedDate,
            shiftId: activeShiftSummary.shift.id,
            shiftTime: activeShiftSummary.shift.time,
            shiftName: activeShiftSummary.shift.name,
            guests: totalGuests,
            paxBreakdown: {
              adults: adultsCount,
              children: childrenCount,
              seniors: seniorsCount,
              infants: infantsCount
            },
            passengerList: buildNominalPassengers(),
            customerName: leadPassenger.name.trim(),
            customerEmail: leadPassenger.email.trim(),
            customerPhone: leadPassenger.phone.trim(),
            pickupLocation: leadPassenger.hotel.trim() || kioskConfig.locationName,
            notes: [
              `Canal: Kiosco Tablet (${kioskConfig.locationName})`,
              `Idioma: ${kioskLang.toUpperCase()}`,
              guestNotes.trim() ? `Obs: ${guestNotes.trim()}` : null,
              advisorDiscountPercent > 0 ? `Descuento Staff: ${advisorDiscountPercent}%` : null
            ]
              .filter(Boolean)
              .join(' | '),
            totalPriceUSD: finalTotal
          }}
          onSuccess={(confirmedBooking) => {
            onPaywayBookingConfirmed?.(confirmedBooking);
            setIsPaywayModalOpen(false);
            setLastCreatedTicket({
              code: confirmedBooking.code,
              customerName: confirmedBooking.customerName,
              customerEmail: confirmedBooking.customerEmail,
              customerPhone: confirmedBooking.customerPhone,
              excursionTitle: confirmedBooking.excursionTitle,
              date: confirmedBooking.date,
              shift: confirmedBooking.shiftTime || activeShiftSummary.shift.time,
              totalGuests: confirmedBooking.guests,
              total: confirmedBooking.totalPriceUSD,
              pickup: confirmedBooking.pickupLocation,
              isPaidOnline: true
            });
            setKioskMode('success');
          }}
        />
      )}

      {/* ================================================================= */}
      {/* INACTIVITY WARNING MODAL ("¿SEGUÍS AHÍ?" - 20s COUNTDOWN)         */}
      {/* ================================================================= */}
      <AnimatePresence>
        {showIdleWarning && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="bg-white rounded-3xl max-w-md w-full p-7 text-center shadow-2xl space-y-5"
            >
              <div className="w-20 h-20 rounded-full bg-amber-100 text-amber-700 font-mono font-black text-3xl flex items-center justify-center mx-auto border-4 border-amber-300">
                {idleCountdown}
              </div>
              <div className="space-y-1.5">
                <h3 className="text-2xl font-black text-slate-900">{t.idleTitle}</h3>
                <p className="text-sm text-slate-500">{t.idleSubtitle}</p>
              </div>
              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={markUserActivity}
                  className="w-full py-4 bg-[#00A896] hover:bg-[#028090] text-white font-black text-base rounded-2xl shadow-lg cursor-pointer"
                >
                  {t.idleContinue}
                </button>
                <button
                  type="button"
                  onClick={resetToAttract}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-2xl cursor-pointer"
                >
                  {t.idleRestart}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================================================================= */}
      {/* SECRET STAFF PIN KEYPAD MODAL (TRIGGERED BY 10s LOGO HOLD)        */}
      {/* ================================================================= */}
      <AnimatePresence>
        {isPinModalOpen && (
          <div
            onClick={() => setIsPinModalOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="bg-white rounded-3xl max-w-xs w-full p-6 shadow-2xl space-y-5 text-center"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-slate-500 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#00A896]" />
                  Acceso Staff · PIN
                </span>
                <button
                  type="button"
                  onClick={() => setIsPinModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-[11px] text-slate-500 -mt-2">
                Ingresá el PIN asignado a <strong className="text-slate-800">{currentUserName}</strong>
              </div>

              {/* 4 PIN dots */}
              <div className="flex items-center justify-center gap-3 py-1">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`w-4 h-4 rounded-full transition-all ${
                      pinError
                        ? 'bg-rose-500 scale-110'
                        : i < pinEntry.length
                        ? 'bg-[#00A896] scale-110'
                        : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              {pinError && (
                <div className="text-[11px] font-bold text-rose-600 -mt-2 leading-snug">
                  {pinErrorMsg || 'PIN incorrecto. Si lo olvidaste, pedí un reset al Administrador.'}
                </div>
              )}

              {/* Tactile 0-9 Keypad */}
              <div className="grid grid-cols-3 gap-2.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    disabled={isVerifyingPin}
                    onClick={() => handlePinDigit(d)}
                    className="h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-900 font-mono font-black text-xl cursor-pointer active:scale-95"
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={isVerifyingPin}
                  onClick={() => setPinEntry('')}
                  className="h-14 rounded-2xl bg-slate-50 hover:bg-slate-100 disabled:opacity-60 text-slate-500 font-bold text-xs cursor-pointer"
                >
                  Limpiar
                </button>
                <button
                  type="button"
                  disabled={isVerifyingPin}
                  onClick={() => handlePinDigit('0')}
                  className="h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-900 font-mono font-black text-xl cursor-pointer active:scale-95"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setPinEntry((prev) => prev.slice(0, -1))}
                  className="h-14 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <Delete className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================================================================= */}
      {/* ADVISOR / STAFF CONSOLE MODAL                                     */}
      {/* ================================================================= */}
      <AnimatePresence>
        {isStaffDrawerOpen && (
          <div
            onClick={() => setIsStaffDrawerOpen(false)}
            onPointerDown={bumpStaffActivity}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            >
              {/* Staff Header */}
              <div className="px-5 sm:px-6 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#00A896]/20 text-[#00A896] flex items-center justify-center">
                    <Settings className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-base">Consola Staff · Modo Kiosco</h3>
                    <p className="text-[11px] font-mono text-slate-400">
                      Asesor: {currentUserName} · WakeLock: {wakeLockActive ? 'Activo' : 'N/D'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {isFullscreen && (
                    <button
                      type="button"
                      onClick={() => {
                        exitFullscreen();
                      }}
                      className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span>Salir Pantalla Completa</span>
                    </button>
                  )}
                  {onGoToHomeSite && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isFullscreen) exitFullscreen();
                        setIsStaffDrawerOpen(false);
                        onGoToHomeSite();
                      }}
                      className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Home className="w-3.5 h-3.5" />
                      <span>Ir al Sitio Web</span>
                    </button>
                  )}
                  {onLogout && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isFullscreen) exitFullscreen();
                        setIsStaffDrawerOpen(false);
                        onLogout();
                      }}
                      className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Cerrar Sesión</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsStaffDrawerOpen(false)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Staff Tabs */}
              <div className="px-6 pt-3 border-b border-slate-200 flex items-center gap-2 bg-slate-50">
                {[
                  { id: 'config' as const, label: 'Punto Kiosco & Config', icon: Settings },
                  { id: 'discount' as const, label: 'Descuento Asesor', icon: Percent },
                  { id: 'history' as const, label: `Historial (${bookings.length})`, icon: Ticket }
                ].map((tb) => {
                  const Icon = tb.icon;
                  return (
                    <button
                      key={tb.id}
                      type="button"
                      onClick={() => setStaffTab(tb.id)}
                      className={`px-4 py-2.5 rounded-t-xl text-xs font-bold flex items-center gap-1.5 border-b-2 cursor-pointer ${
                        staffTab === tb.id
                          ? 'border-[#00A896] text-[#00A896] bg-white'
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tb.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Staff Tab Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {staffTab === 'config' && (
                  <div className="space-y-4 max-w-xl">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Nombre del Hotel / Punto donde está la tablet
                      </label>
                      <input
                        type="text"
                        value={configDraft.locationName}
                        onChange={(e) =>
                          setConfigDraft((p) => ({ ...p, locationName: e.target.value }))
                        }
                        placeholder="Ej: Hotel Panamericano · Lobby"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-900"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        Se muestra en la cabecera y se pre-carga como punto de pick-up sugerido.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Timeout Inactividad (segundos)
                      </label>
                      <select
                        value={configDraft.inactivitySeconds}
                        onChange={(e) =>
                          setConfigDraft((p) => ({
                            ...p,
                            inactivitySeconds: Number(e.target.value)
                          }))
                        }
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-900"
                      >
                        <option value={60}>60 segundos</option>
                        <option value={90}>90 segundos (Recomendado)</option>
                        <option value={120}>120 segundos</option>
                        <option value={180}>180 segundos</option>
                      </select>
                    </div>

                    <label className="flex items-center gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={configDraft.allowPayAtCounter}
                        onChange={(e) =>
                          setConfigDraft((p) => ({ ...p, allowPayAtCounter: e.target.checked }))
                        }
                        className="w-4 h-4 accent-[#00A896]"
                      />
                      <span className="text-xs font-bold text-slate-800">
                        Permitir opción "Reservar y pagar en Recepción / Agencia" (fallback efectivo)
                      </span>
                    </label>

                    <label className="flex items-center gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={configDraft.autoFullscreen}
                        onChange={(e) =>
                          setConfigDraft((p) => ({ ...p, autoFullscreen: e.target.checked }))
                        }
                        className="w-4 h-4 accent-[#00A896]"
                      />
                      <span className="text-xs font-bold text-slate-800">
                        Activar Pantalla Completa automáticamente al iniciar un pedido (Tablets Android / Desktop)
                      </span>
                    </label>

                    {/* Fullscreen & Device Status Box */}
                    <div className="p-3.5 rounded-xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                          Estado Pantalla Completa
                        </div>
                        <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>{fullscreenStatusLabel}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={toggleFullscreen}
                          className="px-3.5 py-2 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                        >
                          {isFullscreen ? (
                            <Minimize2 className="w-3.5 h-3.5" />
                          ) : (
                            <Maximize2 className="w-3.5 h-3.5" />
                          )}
                          <span>{isFullscreen ? 'Salir Pantalla Completa' : 'Activar Pantalla Completa'}</span>
                        </button>
                        {deferredInstallPrompt && !isStandalonePwa && (
                          <button
                            type="button"
                            onClick={triggerPwaInstall}
                            className="px-3.5 py-2 bg-[#00A896] hover:bg-[#028090] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Instalar App Kiosco</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleSaveStaffConfig}
                        className="px-6 py-3 bg-[#00A896] hover:bg-[#028090] text-white font-bold text-xs rounded-xl cursor-pointer"
                      >
                        Guardar Configuración en esta Tablet
                      </button>
                      {configSavedFlash && (
                        <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                          <Check className="w-4 h-4" /> Guardado
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {staffTab === 'discount' && (
                  <div className="space-y-4 max-w-lg">
                    <p className="text-xs text-slate-600">
                      Aplicá un descuento discrecional solo para el pedido actual (se reinicia a{' '}
                      <strong>0%</strong> automáticamente al terminar o al volver a reposo).
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                      {[0, 5, 10, 15, 20].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setAdvisorDiscountPercent(pct)}
                          className={`py-3.5 rounded-2xl text-sm font-black cursor-pointer transition-all ${
                            advisorDiscountPercent === pct
                              ? 'bg-emerald-600 text-white shadow-md'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                          }`}
                        >
                          {pct === 0 ? '0%' : `${pct}%`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {staffTab === 'history' && (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={historySearch}
                        onChange={(e) => setHistorySearch(e.target.value)}
                        placeholder="Buscar por código, pasajero, excursión o fecha..."
                        className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                      />
                    </div>
                    <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-slate-50 text-slate-500 font-mono uppercase text-[10px]">
                          <tr>
                            <th className="py-2.5 px-3">Código</th>
                            <th className="py-2.5 px-3">Pasajero</th>
                            <th className="py-2.5 px-3">Excursión</th>
                            <th className="py-2.5 px-3">Fecha</th>
                            <th className="py-2.5 px-3">Estado</th>
                            <th className="py-2.5 px-3 text-right">Ver</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredHistory.map((b) => (
                            <tr key={b.id} className="hover:bg-slate-50">
                              <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                                {b.code}
                              </td>
                              <td className="py-2.5 px-3 font-semibold text-slate-800">
                                {b.customerName}
                              </td>
                              <td className="py-2.5 px-3 text-slate-600">{b.excursionTitle}</td>
                              <td className="py-2.5 px-3 font-mono text-slate-500">{b.date}</td>
                              <td className="py-2.5 px-3">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                                    b.status === 'CONFIRMADA'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {b.status}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsStaffDrawerOpen(false);
                                    onOpenTicketDetails(b);
                                  }}
                                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-slate-700 cursor-pointer"
                                >
                                  Detalles
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* ================================================================= */}
      {/* FULLSCREEN MOBILE / iOS / PWA INSTALLATION HELPER MODAL           */}
      {/* ================================================================= */}
      <AnimatePresence>
        {showFullscreenTipModal && (
          <div
            onClick={() => setShowFullscreenTipModal(false)}
            className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#00A896]/15 text-[#00A896] flex items-center justify-center shrink-0">
                    <Maximize2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-base text-slate-900 leading-tight">
                      Modo Inmersivo Activo
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Vista reforzada borde a borde para móvil / tablet
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFullscreenTipModal(false)}
                  className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {deferredInstallPrompt ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2.5">
                  <p className="text-xs text-emerald-950 font-semibold leading-relaxed">
                    Instalá <strong>GV Kiosco</strong> en este dispositivo para abrirlo en{' '}
                    <strong>pantalla completa real sin barra de direcciones</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={triggerPwaInstall}
                    className="w-full py-3 bg-[#00A896] hover:bg-[#028090] text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Instalar App Kiosco (Fullscreen Real)</span>
                  </button>
                </div>
              ) : isIOSDevice ? (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
                  <p className="font-bold text-slate-900">
                    En iPhone / iPad, Apple bloquea el botón fullscreen dentro de Safari:
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-600">
                    <li>
                      Tocá el ícono <strong className="inline-flex items-center gap-0.5 text-slate-900"><Share className="w-3.5 h-3.5" /> Compartir</strong> en la barra del navegador.
                    </li>
                    <li>
                      Elegí <strong className="text-slate-900">"Agregar a pantalla de inicio"</strong>.
                    </li>
                    <li>
                      Abrí el ícono <strong className="text-slate-900">GV Kiosco</strong>: abrirá sin barra URL y 100% fullscreen.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
                  <p className="font-bold text-slate-900">
                    Este navegador restringe el Fullscreen nativo:
                  </p>
                  <p className="text-slate-600">
                    Activamos el <strong>Modo Inmersivo</strong> sin márgenes. Para ocultar por completo la barra del navegador, abrí el menú del navegador y tocá <strong>"Agregar a la pantalla principal / Instalar app"</strong>.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowFullscreenTipModal(false)}
                className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-2xl cursor-pointer"
              >
                Seguir en Modo Inmersivo aquí
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================================================================= */}
      {/* EXCURSION EXPLORATION MODAL (GALLERY + PAX CONFIG + < > CAROUSEL) */}
      {/* ================================================================= */}
      {exploringExcursion && (() => {
        const modalList = filteredExcursions.some((item) => item.id === exploringExcursion.id)
          ? filteredExcursions
          : displayExcursions;
        const modalIndex = Math.max(
          0,
          modalList.findIndex((item) => item.id === exploringExcursion.id)
        );
        const modalPricing = computeExcursionGroupPricing(exploringExcursion, kioskLang, {
          adults: adultsCount,
          children: childrenCount,
          seniors: seniorsCount,
          infants: infantsCount
        });
        const modalNextDep = getNextAvailableDeparture(exploringExcursion, bookings);

        const handleModalUpdatePax = (
          field: 'adults' | 'children' | 'seniors' | 'infants',
          nextValue: number
        ) => {
          const safeVal = Math.max(field === 'adults' ? 1 : 0, nextValue);
          if (field === 'adults') setAdultsCount(safeVal);
          else if (field === 'children') setChildrenCount(safeVal);
          else if (field === 'seniors') setSeniorsCount(safeVal);
          else if (field === 'infants') setInfantsCount(safeVal);
        };

        return (
          <KioskExcursionModal
            excursion={exploringExcursion}
            lang={kioskLang}
            t={t}
            isSelectedInCart={selectedExcursion?.id === exploringExcursion.id}
            pax={{
              adults: adultsCount,
              children: childrenCount,
              seniors: seniorsCount,
              infants: infantsCount
            }}
            maxGuests={maxStep1Guests}
            onUpdatePax={handleModalUpdatePax}
            pricing={modalPricing}
            nextDepartureLabel={
              modalNextDep
                ? `${t.nextDeparture}: ${modalNextDep.formattedDate} (${modalNextDep.availableSpots} lug.)`
                : null
            }
            nextDepartureFitsGroup={modalNextDep ? modalNextDep.availableSpots >= totalGuests : true}
            currentIndex={modalIndex}
            totalExcursions={modalList.length}
            onPrevExcursion={() => {
              if (modalList.length <= 1) return;
              const prevIdx = (modalIndex - 1 + modalList.length) % modalList.length;
              setExploringExcursion(modalList[prevIdx]);
            }}
            onNextExcursion={() => {
              if (modalList.length <= 1) return;
              const nextIdx = (modalIndex + 1) % modalList.length;
              setExploringExcursion(modalList[nextIdx]);
            }}
            onClose={() => setExploringExcursion(null)}
            onAddToCart={(ex) => {
              handleSelectExcursion(ex);
              setExploringExcursion(null);
            }}
            onAddAndProceed={(ex) => {
              handleSelectExcursion(ex);
              setExploringExcursion(null);
              goToStep(2);
            }}
          />
        );
      })()}

      {/* FULLSCREEN STATUS TOAST */}
      <AnimatePresence>
        {fullscreenToast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[90] px-4 py-2 rounded-full bg-slate-900/95 text-emerald-300 border border-[#00A896]/40 shadow-xl text-xs font-mono font-bold flex items-center gap-2 pointer-events-none"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#00A896]" />
            <span>{fullscreenToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
