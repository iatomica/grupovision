import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Ticket,
  Search,
  Calendar,
  Clock,
  Users,
  MapPin,
  CreditCard,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Mail,
  MessageCircle,
  ArrowLeft,
  ShieldCheck,
  RotateCcw,
  History,
  DollarSign,
  Download
} from 'lucide-react';
import { Excursion } from '../data/excursionsData';
import { Booking } from './JiraTicketModal';
import { getDayLiveCapacity, getExcursionEffectiveShifts, getShiftLiveCapacity } from '../utils/calendarCapacity';
import { downloadVoucherPdf } from '../utils/voucherPdf';

interface ResendStatusInfo {
  allowed: boolean;
  blockedReason?: string | null;
  cooldownSecondsRemaining: number;
  nextAllowedAt?: string | null;
  sentLast24h: number;
  maxPer24h: number;
  remainingIn24h: number;
  lastResentAt?: string | null;
}

interface GuestBookingData {
  id: string;
  code: string;
  excursionId?: string | null;
  excursionTitle: string;
  excursionImage?: string | null;
  date: string;
  shiftId?: string | null;
  shiftTime?: string | null;
  shiftName?: string | null;
  guests: number;
  paxBreakdown?: { adults: number; children?: number; seniors?: number; infants?: number } | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupLocation: string;
  totalPriceUSD: number;
  status: string;
  voucherStatus: 'ACTIVA' | 'REPROGRAMADA' | 'REEMBOLSO_SOLICITADO' | 'REEMBOLSADA' | 'CANCELADA' | 'COMPLETADA';
  paymentMethod?: string | null;
  paymentSummary?: {
    gateway?: string | null;
    cardBrand?: string | null;
    lastFour?: string | null;
    installments?: number;
    transactionId?: string | number | null;
    authorizationCode?: string | null;
    status?: string | null;
  } | null;
  passengerList?: Array<{ name?: string; type?: string; dni?: string }> | null;
  resendStatus?: ResendStatusInfo | null;
  createdAt?: string;
  rescheduleHistory: Array<{
    id: string;
    fromDate: string;
    fromShift: string;
    toDate: string;
    toShift: string;
    requestedAt: string;
    by: 'tourist' | 'admin';
    reason?: string;
  }>;
  refundRequest?: {
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REFUNDED';
    requestedAt: string;
    reason?: string;
    amountARS: number;
    reviewedAt?: string | null;
    adminNote?: string | null;
    paywayRefundId?: string | null;
  } | null;
  policies: {
    rescheduleMinHours: number;
    maxReschedules: number;
    reschedulesUsed: number;
    reschedulesRemaining: number;
    refundMinHours: number;
    minBookingAdvanceHours: number;
    hoursUntilDeparture: number;
    canReschedule: boolean;
    rescheduleBlockedReason?: string | null;
    canRequestRefund: boolean;
    refundBlockedReason?: string | null;
  };
  excursionConfig?: {
    id: string;
    title: string;
    departureTime: string;
    operatingDays: number[];
    blockedDates: string[];
    minBookingAdvanceHours: number;
    shifts: Excursion['shifts'];
  } | null;
}

interface ManageBookingModalProps {
  isOpen: boolean;
  initialCode?: string;
  excursions: Excursion[];
  onClose: () => void;
  onBookingMutated?: () => void;
}

const VOUCHER_STATUS_META: Record<
  string,
  { label: string; badgeClass: string }
> = {
  ACTIVA: { label: 'Reserva Activa', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  REPROGRAMADA: { label: 'Reprogramada', badgeClass: 'bg-blue-100 text-blue-800 border-blue-200' },
  REEMBOLSO_SOLICITADO: { label: 'Reembolso en Revisión', badgeClass: 'bg-amber-100 text-amber-900 border-amber-300' },
  REEMBOLSADA: { label: 'Reembolsada', badgeClass: 'bg-purple-100 text-purple-800 border-purple-200' },
  CANCELADA: { label: 'Cancelada', badgeClass: 'bg-rose-100 text-rose-800 border-rose-200' },
  COMPLETADA: { label: 'Completada', badgeClass: 'bg-slate-200 text-slate-700 border-slate-300' }
};

export const ManageBookingModal: React.FC<ManageBookingModalProps> = ({
  isOpen,
  initialCode = '',
  excursions,
  onClose,
  onBookingMutated
}) => {
  const [codeInput, setCodeInput] = useState(initialCode);
  const [lastNameInput, setLastNameInput] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);

  const [guestToken, setGuestToken] = useState<string | null>(null);
  const [booking, setBooking] = useState<GuestBookingData | null>(null);
  const [panelMode, setPanelMode] = useState<'overview' | 'reschedule' | 'refund'>('overview');

  // Availability for rescheduling calendar
  const [availabilityBookings, setAvailabilityBookings] = useState<Booking[]>([]);
  const [newDate, setNewDate] = useState('');
  const [newShiftId, setNewShiftId] = useState<string | null>(null);
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [refundReason, setRefundReason] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [resendCooldownSec, setResendCooldownSec] = useState(0);
  const [resendInlineMsg, setResendInlineMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialCode) setCodeInput(initialCode);
      setLookupError(null);
      setActionFeedback(null);
      setResendInlineMsg(null);
    } else {
      setGuestToken(null);
      setBooking(null);
      setPanelMode('overview');
      setLastNameInput('');
      setLookupError(null);
      setActionFeedback(null);
      setResendInlineMsg(null);
      setResendCooldownSec(0);
    }
  }, [isOpen, initialCode]);

  // Keep live 1-second countdown synced with server-reported resendStatus
  useEffect(() => {
    const sec = Number(booking?.resendStatus?.cooldownSecondsRemaining || 0);
    setResendCooldownSec(sec > 0 ? sec : 0);
  }, [booking?.id, booking?.resendStatus?.cooldownSecondsRemaining, booking?.resendStatus?.lastResentAt]);

  useEffect(() => {
    if (resendCooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldownSec > 0]);

  const loadAvailabilityForReschedule = async (excludeId?: string) => {
    try {
      const res = await fetch('/api/availability', { cache: 'no-store' });
      if (!res.ok) return;
      const slots = await res.json();
      if (!Array.isArray(slots)) return;
      const mapped: Booking[] = slots
        .filter((s: any) => !excludeId || s.id !== excludeId)
        .map((s: any, idx: number) => ({
          id: String(s.id || `slot-${idx}`),
          code: '',
          customerName: '',
          customerEmail: '',
          customerPhone: '',
          excursionTitle: String(s.excursionTitle || ''),
          date: String(s.date || ''),
          guests: Number(s.guests) || 1,
          totalPriceUSD: 0,
          pickupLocation: '',
          status: (s.status as Booking['status']) || 'CONFIRMADA',
          ticketType: 'Reserva',
          priority: 'NORMAL',
          shiftId: s.shiftId,
          shiftTime: s.shiftTime,
          assignedGuide: '',
          assignedVehicle: '',
          operatorNotes: '',
          createdAt: '',
          comments: [],
          attachments: []
        }));
      setAvailabilityBookings(mapped);
    } catch {
      // ignore
    }
  };

  const matchedExcursion = useMemo<Excursion | null>(() => {
    if (!booking) return null;
    const fromCatalog =
      excursions.find((e) => booking.excursionId && e.id === booking.excursionId) ||
      excursions.find((e) => e.title.toLowerCase().trim() === booking.excursionTitle.toLowerCase().trim());
    if (fromCatalog) return fromCatalog;
    if (booking.excursionConfig) {
      return {
        id: booking.excursionConfig.id,
        title: booking.excursionConfig.title,
        category: 'Tradicional',
        season: 'Todo el Año',
        duration: '',
        departureTime: booking.excursionConfig.departureTime,
        difficulty: 'Fácil',
        image: booking.excursionImage || '',
        description: '',
        fullDetails: '',
        highlights: [],
        includes: [],
        recommendedFor: '',
        priceNum: booking.totalPriceUSD,
        operatingDays: booking.excursionConfig.operatingDays,
        blockedDates: booking.excursionConfig.blockedDates,
        minBookingAdvanceHours: booking.excursionConfig.minBookingAdvanceHours,
        shifts: booking.excursionConfig.shifts
      };
    }
    return null;
  }, [booking, excursions]);

  const effectiveShifts = useMemo(() => {
    if (!matchedExcursion) return [];
    return getExcursionEffectiveShifts(matchedExcursion);
  }, [matchedExcursion]);

  const upcomingAvailableDates = useMemo(() => {
    if (!matchedExcursion || !booking) return [];
    const results: Array<{ dateStr: string; label: string; spots: number }> = [];
    const base = new Date();
    for (let i = 1; i <= 45 && results.length < 8; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const cap = getDayLiveCapacity(matchedExcursion, dateStr, availabilityBookings);
      if (cap.isOperational && !cap.isBlocked && !cap.isPast && !cap.isAdvanceBlocked && cap.availableSpots >= booking.guests) {
        results.push({
          dateStr,
          label: d.toLocaleDateString('es-AR', { weekday: 'short', day: '2-digit', month: 'short' }),
          spots: cap.availableSpots
        });
      }
    }
    return results;
  }, [matchedExcursion, booking, availabilityBookings]);

  const selectedDayCap = useMemo(() => {
    if (!matchedExcursion || !newDate) return null;
    return getDayLiveCapacity(matchedExcursion, newDate, availabilityBookings);
  }, [matchedExcursion, newDate, availabilityBookings]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLookingUp) return;
    setLookupError(null);
    setActionFeedback(null);
    setIsLookingUp(true);
    try {
      const res = await fetch('/api/public/bookings/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: codeInput.trim().toUpperCase(),
          lastName: lastNameInput.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.booking && data.guestToken) {
        setGuestToken(data.guestToken);
        setBooking(data.booking);
        setPanelMode('overview');
      } else {
        setLookupError(data.error || 'No encontramos una reserva con ese código y apellido.');
      }
    } catch {
      setLookupError('Error de conexión con el servidor. Intentá nuevamente.');
    } finally {
      setIsLookingUp(false);
    }
  };

  const openRescheduleFlow = async () => {
    if (!booking) return;
    setActionFeedback(null);
    setRescheduleReason('');
    await loadAvailabilityForReschedule(booking.id);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 2);
    setNewDate(tomorrow.toISOString().split('T')[0]);
    const firstShift = effectiveShifts[0];
    setNewShiftId(firstShift ? firstShift.id : booking.shiftId || null);
    setPanelMode('reschedule');
  };

  const handleConfirmReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestToken || !booking || !newDate || isSubmitting) return;
    setIsSubmitting(true);
    setActionFeedback(null);
    try {
      const chosenShift = effectiveShifts.find((s) => s.id === newShiftId) || effectiveShifts[0];
      const res = await fetch('/api/public/bookings/reschedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${guestToken}`
        },
        body: JSON.stringify({
          date: newDate,
          shiftId: chosenShift?.id || null,
          shiftTime: chosenShift?.time || booking.shiftTime || null,
          shiftName: chosenShift?.name || booking.shiftName || null,
          reason: rescheduleReason.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.booking) {
        setBooking(data.booking);
        setPanelMode('overview');
        setActionFeedback({
          type: 'ok',
          text: `¡Listo! Tu reserva ${data.booking.code} quedó reprogramada para el ${data.booking.date}${data.booking.shiftTime ? ` (${data.booking.shiftTime})` : ''}. Te enviamos el voucher actualizado por correo.`
        });
        onBookingMutated?.();
      } else {
        setActionFeedback({ type: 'err', text: data.error || 'No se pudo reprogramar la reserva.' });
      }
    } catch {
      setActionFeedback({ type: 'err', text: 'Error de conexión al reprogramar la reserva.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitRefundRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestToken || !booking || isSubmitting) return;
    setIsSubmitting(true);
    setActionFeedback(null);
    try {
      const res = await fetch('/api/public/bookings/refund-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${guestToken}`
        },
        body: JSON.stringify({ reason: refundReason.trim() })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.booking) {
        setBooking(data.booking);
        setPanelMode('overview');
        setRefundReason('');
        setActionFeedback({
          type: 'ok',
          text: 'Solicitud de reembolso registrada correctamente. Nuestro equipo la revisará y procesará la devolución vía Payway, avisándote por correo.'
        });
        onBookingMutated?.();
      } else {
        setActionFeedback({ type: 'err', text: data.error || 'No se pudo enviar la solicitud de reembolso.' });
      }
    } catch {
      setActionFeedback({ type: 'err', text: 'Error de conexión al enviar la solicitud de reembolso.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVoucher = async () => {
    if (!guestToken || isResending || resendCooldownSec > 0) return;
    const remaining24h = booking?.resendStatus ? booking.resendStatus.remainingIn24h : 3;
    if (remaining24h <= 0) {
      setResendInlineMsg({
        type: 'err',
        text: 'Alcanzaste el límite máximo de 3 reenvíos en 24 horas para este voucher.'
      });
      return;
    }
    setIsResending(true);
    setActionFeedback(null);
    setResendInlineMsg(null);
    try {
      const res = await fetch('/api/public/bookings/resend-voucher', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${guestToken}`
        },
        body: JSON.stringify({})
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        if (data.booking) {
          setBooking(data.booking);
        } else if (data.resendStatus) {
          setBooking((prev) => (prev ? { ...prev, resendStatus: data.resendStatus } : prev));
        }
        const nextCooldown = Number(data.resendStatus?.cooldownSecondsRemaining ?? 60);
        setResendCooldownSec(nextCooldown > 0 ? nextCooldown : 60);
        const rem = data.resendStatus?.remainingIn24h;
        const okText = `Voucher reenviado correctamente a ${data.to}.${typeof rem === 'number' ? ` Te quedan ${rem} de ${data.resendStatus.maxPer24h} reenvíos en 24 hs.` : ''}`;
        setResendInlineMsg({ type: 'ok', text: okText });
        setActionFeedback({ type: 'ok', text: okText });
      } else {
        if (data.resendStatus) {
          setBooking((prev) => (prev ? { ...prev, resendStatus: data.resendStatus } : prev));
          const cd = Number(data.resendStatus.cooldownSecondsRemaining || 0);
          if (cd > 0) setResendCooldownSec(cd);
        }
        const errText = data.error || 'No se pudo reenviar el correo.';
        setResendInlineMsg({ type: 'err', text: errText });
        setActionFeedback({ type: 'err', text: errText });
      }
    } catch {
      const errText = 'Error de conexión al reenviar el voucher.';
      setResendInlineMsg({ type: 'err', text: errText });
      setActionFeedback({ type: 'err', text: errText });
    } finally {
      setIsResending(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!booking || isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadVoucherPdf(booking);
    } catch (err) {
      console.error('[ManageBooking] PDF error:', err);
      setActionFeedback({ type: 'err', text: 'No se pudo generar el PDF del voucher.' });
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  if (!isOpen) return null;

  const statusMeta = booking
    ? VOUCHER_STATUS_META[booking.voucherStatus] || VOUCHER_STATUS_META.ACTIVA
    : null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        >
          {/* Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-slate-800 to-[#028090] text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                <Ticket className="w-5 h-5 text-[#00A896]" />
              </div>
              <div>
                <h3 className="font-extrabold text-base tracking-tight">Gestionar mi Reserva</h3>
                <p className="text-xs text-slate-300 font-mono">
                  Autogestión de Voucher · Grupo Visión Bariloche EVT
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto space-y-5 flex-1">
            {!booking ? (
              /* STEP 1: CHECK-IN LOOKUP FORM */
              <form onSubmit={handleLookup} className="space-y-5">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  Ingresá tu <strong>código de voucher</strong> (lo encontrás en tu correo de confirmación, ej. <code className="font-mono font-bold text-slate-900">GV-8492</code>) y el <strong>apellido del pasajero titular</strong> para ver el estado de tu excursión, reprogramar con anticipación o solicitar un reembolso.
                </div>

                {lookupError && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{lookupError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Código de Voucher *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: GV-8492"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#00A896] focus:outline-none font-mono font-bold text-sm uppercase tracking-wider"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Apellido del Titular *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Martínez"
                      value={lastNameInput}
                      onChange={(e) => setLastNameInput(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#00A896] focus:outline-none text-sm font-medium"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLookingUp}
                  className="w-full py-3.5 px-5 rounded-xl bg-[#00A896] hover:bg-[#028090] disabled:opacity-60 text-white font-black text-sm shadow-lg shadow-[#00A896]/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>{isLookingUp ? 'Buscando reserva...' : 'Consultar mi Reserva'}</span>
                </button>
              </form>
            ) : (
              /* STEP 2: ACTIVE BOOKING SELF-SERVICE PORTAL */
              <div className="space-y-5">
                {/* Back to lookup / sub-mode bar */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (panelMode !== 'overview') {
                        setPanelMode('overview');
                        setActionFeedback(null);
                      } else {
                        setBooking(null);
                        setGuestToken(null);
                        setActionFeedback(null);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{panelMode === 'overview' ? 'Consultar otro voucher' : 'Volver al detalle del voucher'}</span>
                  </button>

                  {statusMeta && (
                    <span className={`px-3 py-1 rounded-full border text-[11px] font-mono font-bold ${statusMeta.badgeClass}`}>
                      {statusMeta.label}
                    </span>
                  )}
                </div>

                {actionFeedback && (
                  <div
                    className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-start gap-2 ${
                      actionFeedback.type === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    {actionFeedback.type === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    )}
                    <span>{actionFeedback.text}</span>
                  </div>
                )}

                {/* Voucher Summary Card */}
                <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-teal-300 font-bold">
                        Voucher #{booking.code}
                      </span>
                      <h4 className="text-lg font-black leading-snug mt-0.5">
                        {booking.excursionTitle}
                      </h4>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Titular: <strong className="text-white">{booking.customerName}</strong>
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono text-slate-400 block">IMPORTE</span>
                      <span className="text-xl font-black text-emerald-300 font-mono">
                        ${Number(booking.totalPriceUSD || 0).toLocaleString('es-AR')} ARS
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1"><Calendar className="w-3 h-3 text-teal-300" /> Fecha</span>
                      <strong className="font-mono text-white block mt-0.5">{booking.date}</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3 text-teal-300" /> Turno</span>
                      <strong className="font-mono text-white block mt-0.5 truncate">{booking.shiftTime || booking.shiftName || 'Programado'}</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1"><Users className="w-3 h-3 text-teal-300" /> Pasajeros</span>
                      <strong className="font-mono text-white block mt-0.5">{booking.guests} pax</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1"><CreditCard className="w-3 h-3 text-teal-300" /> Pago</span>
                      <strong className="font-mono text-white block mt-0.5 truncate">
                        {booking.paymentSummary?.gateway === 'Payway'
                          ? `Payway ${booking.paymentSummary.lastFour ? `••••${booking.paymentSummary.lastFour}` : ''}`
                          : 'Registrado'}
                      </strong>
                    </div>
                  </div>

                  {booking.pickupLocation && (
                    <div className="text-xs text-slate-300 flex items-center gap-1.5 pt-1">
                      <MapPin className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                      <span>Pick-up: <strong className="text-white">{booking.pickupLocation}</strong></span>
                    </div>
                  )}
                </div>

                {/* OVERVIEW MODE */}
                {panelMode === 'overview' && (
                  <div className="space-y-4">
                    {/* Refund Status Banner if any */}
                    {booking.refundRequest && (
                      <div
                        className={`p-4 rounded-2xl border text-xs space-y-1.5 ${
                          booking.refundRequest.status === 'PENDING'
                            ? 'bg-amber-50 border-amber-200 text-amber-900'
                            : booking.refundRequest.status === 'REFUNDED' || booking.refundRequest.status === 'APPROVED'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : 'bg-rose-50 border-rose-200 text-rose-900'
                        }`}
                      >
                        <div className="font-extrabold flex items-center gap-1.5">
                          <DollarSign className="w-4 h-4" />
                          <span>
                            {booking.refundRequest.status === 'PENDING'
                              ? 'Solicitud de reembolso en revisión por Administración'
                              : booking.refundRequest.status === 'REFUNDED' || booking.refundRequest.status === 'APPROVED'
                                ? 'Reembolso aprobado y procesado'
                                : 'Solicitud de reembolso rechazada'}
                          </span>
                        </div>
                        {booking.refundRequest.paywayRefundId && (
                          <div className="font-mono text-[11px]">
                            ID Devolución Payway: <strong>{booking.refundRequest.paywayRefundId}</strong>
                          </div>
                        )}
                        {booking.refundRequest.adminNote && (
                          <div><strong>Nota de Grupo Visión:</strong> {booking.refundRequest.adminNote}</div>
                        )}
                      </div>
                    )}

                    {/* Policies Strip */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="flex items-center gap-2">
                        <RefreshCw className="w-3.5 h-3.5 text-[#00A896] shrink-0" />
                        <span>
                          <strong>Reprogramación:</strong>{' '}
                          {booking.policies.maxReschedules > 0
                            ? `hasta ${booking.policies.rescheduleMinHours} hs antes (${booking.policies.reschedulesRemaining} de ${booking.policies.maxReschedules} disponibles)`
                            : 'No habilitada online'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <RotateCcw className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>
                          <strong>Reembolso:</strong>{' '}
                          {booking.policies.refundMinHours > 0
                            ? `solicitable hasta ${booking.policies.refundMinHours} hs antes`
                            : 'No habilitado online'}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          disabled={!booking.policies.canReschedule}
                          onClick={openRescheduleFlow}
                          className="w-full py-3 px-4 rounded-xl bg-[#00A896] hover:bg-[#028090] disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Calendar className="w-4 h-4" />
                          <span>Reprogramar Fecha / Turno</span>
                        </button>
                        {!booking.policies.canReschedule && booking.policies.rescheduleBlockedReason && (
                          <p className="text-[11px] text-slate-500 leading-snug px-1">
                            {booking.policies.rescheduleBlockedReason}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <button
                          type="button"
                          disabled={!booking.policies.canRequestRefund}
                          onClick={() => {
                            setActionFeedback(null);
                            setPanelMode('refund');
                          }}
                          className="w-full py-3 px-4 rounded-xl bg-white hover:bg-rose-50 border-2 border-rose-200 disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 text-rose-700 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Solicitar Reembolso</span>
                        </button>
                        {!booking.policies.canRequestRefund && booking.policies.refundBlockedReason && (
                          <p className="text-[11px] text-slate-500 leading-snug px-1">
                            {booking.policies.refundBlockedReason}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Secondary actions: Download PDF, Resend Email (with 1m timer + 3/24h cap) & WhatsApp */}
                    <div className="pt-2 border-t border-slate-100 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isDownloadingPdf}
                          onClick={handleDownloadPdf}
                          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-[#00A896]" />
                          <span>{isDownloadingPdf ? 'Generando PDF...' : 'Descargar Voucher PDF'}</span>
                        </button>

                        {(() => {
                          const rs = booking.resendStatus;
                          const rem24h = rs ? rs.remainingIn24h : 3;
                          const max24h = rs ? rs.maxPer24h : 3;
                          const isLimitReached = rem24h <= 0;
                          const isCooling = resendCooldownSec > 0;
                          const mins = Math.floor(resendCooldownSec / 60);
                          const secs = String(resendCooldownSec % 60).padStart(2, '0');
                          return (
                            <button
                              type="button"
                              disabled={isResending || !booking.customerEmail || isCooling || isLimitReached}
                              onClick={handleResendVoucher}
                              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-55 disabled:cursor-not-allowed text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <Mail className={`w-3.5 h-3.5 text-[#00A896] ${isResending ? 'animate-pulse' : ''}`} />
                              <span>
                                {isResending
                                  ? 'Enviando...'
                                  : isLimitReached
                                    ? `Límite de reenvíos (${max24h}/${max24h} en 24hs)`
                                    : isCooling
                                      ? `Reenviar en ${mins}:${secs}`
                                      : 'Reenviar por Email'}
                              </span>
                            </button>
                          );
                        })()}

                        <a
                          href={`https://wa.me/5492944712818?text=${encodeURIComponent(
                            `Hola Grupo Visión! Consulto por mi reserva ${booking.code} (${booking.excursionTitle} - ${booking.date}).`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3.5 py-2 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 text-emerald-900 text-xs font-bold flex items-center gap-1.5 ml-auto"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </div>

                      {booking.customerEmail && (
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                          <span>
                            Correo registrado: <strong className="text-slate-700">{booking.customerEmail}</strong>
                          </span>
                          <span className="font-mono">
                            Reenvíos disponibles (24 hs):{' '}
                            <strong className={(booking.resendStatus?.remainingIn24h ?? 3) > 0 ? 'text-slate-700' : 'text-rose-600'}>
                              {booking.resendStatus?.remainingIn24h ?? 3} / {booking.resendStatus?.maxPer24h ?? 3}
                            </strong>
                          </span>
                        </div>
                      )}

                      {resendInlineMsg && (
                        <div
                          className={`p-2.5 rounded-xl border text-xs font-semibold flex items-start gap-2 ${
                            resendInlineMsg.type === 'ok'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-rose-50 border-rose-200 text-rose-700'
                          }`}
                        >
                          {resendInlineMsg.type === 'ok' ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                          ) : (
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                          )}
                          <span>{resendInlineMsg.text}</span>
                        </div>
                      )}
                    </div>

                    {/* Reschedule History */}
                    {booking.rescheduleHistory && booking.rescheduleHistory.length > 0 && (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                          <History className="w-3.5 h-3.5 text-[#00A896]" />
                          <span>Historial de Reprogramaciones</span>
                        </div>
                        <div className="space-y-1.5">
                          {booking.rescheduleHistory.map((h) => (
                            <div key={h.id} className="text-xs text-slate-700 flex flex-wrap items-center justify-between gap-1 bg-white px-3 py-2 rounded-xl border border-slate-200/80">
                              <span>
                                <span className="line-through text-slate-400">{h.fromDate} ({h.fromShift})</span>{' '}
                                → <strong className="text-slate-900">{h.toDate} ({h.toShift})</strong>
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">
                                {new Date(h.requestedAt).toLocaleDateString('es-AR')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* RESCHEDULE MODE */}
                {panelMode === 'reschedule' && (
                  <form onSubmit={handleConfirmReschedule} className="space-y-4">
                    <div className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                      Elegí tu nueva fecha y turno disponible ({booking.guests} pax)
                    </div>

                    {upcomingAvailableDates.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-bold text-slate-600 block">Próximas fechas con cupo disponible:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {upcomingAvailableDates.map((item) => (
                            <button
                              key={item.dateStr}
                              type="button"
                              onClick={() => setNewDate(item.dateStr)}
                              className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-mono transition-all cursor-pointer ${
                                newDate === item.dateStr
                                  ? 'bg-[#00A896] text-white border-[#00A896] font-bold shadow-xs'
                                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#00A896]'
                              }`}
                            >
                              {item.label} ({item.spots})
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">Nueva Fecha de Salida *</label>
                      <input
                        type="date"
                        required
                        min={new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#00A896] focus:outline-none text-sm font-mono font-bold"
                      />
                      {selectedDayCap && (!selectedDayCap.isOperational || selectedDayCap.isBlocked || selectedDayCap.isAdvanceBlocked || selectedDayCap.availableSpots < booking.guests) && (
                        <p className="text-[11px] text-rose-600 font-semibold">
                          {!selectedDayCap.isOperational
                            ? 'La excursión no opera ese día de la semana.'
                            : selectedDayCap.isBlocked
                              ? 'Esta fecha está bloqueada o cerrada.'
                              : selectedDayCap.isAdvanceBlocked
                                ? `Requiere al menos ${selectedDayCap.minAdvanceHours} hs de anticipación.`
                                : `No hay suficientes cupos (${selectedDayCap.availableSpots} disponibles para ${booking.guests} pax).`}
                        </p>
                      )}
                    </div>

                    {matchedExcursion && effectiveShifts.length > 0 && newDate && (
                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-700">Turno de Salida</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {effectiveShifts.map((sh) => {
                            const cap = getShiftLiveCapacity(matchedExcursion, sh, newDate, availabilityBookings);
                            const enough = !cap.isAdvanceBlocked && cap.availableSpots >= booking.guests;
                            const isSelected = (newShiftId || effectiveShifts[0].id) === sh.id;
                            return (
                              <button
                                key={sh.id}
                                type="button"
                                disabled={!enough}
                                onClick={() => setNewShiftId(sh.id)}
                                className={`p-3 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                                  isSelected
                                    ? 'bg-[#00A896]/10 border-[#00A896] ring-1 ring-[#00A896]'
                                    : 'bg-white border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                <div className="font-bold text-xs text-slate-900">{sh.name} · {sh.time}</div>
                                <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                                  {cap.isAdvanceBlocked
                                    ? 'Fuera de horario de corte'
                                    : `${cap.availableSpots} lugares disponibles`}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Motivo (opcional)</label>
                      <input
                        type="text"
                        placeholder="Ej: Cambio de vuelo / clima"
                        value={rescheduleReason}
                        onChange={(e) => setRescheduleReason(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#00A896]"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setPanelMode('overview')}
                        className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting || !newDate}
                        className="px-5 py-2.5 rounded-xl bg-[#00A896] hover:bg-[#028090] disabled:opacity-60 text-white text-xs font-black flex items-center gap-2 cursor-pointer"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
                        <span>{isSubmitting ? 'Reprogramando...' : 'Confirmar Reprogramación'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* REFUND REQUEST MODE */}
                {panelMode === 'refund' && (
                  <form onSubmit={handleSubmitRefundRequest} className="space-y-4">
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                      <div className="font-extrabold flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-amber-700" />
                        <span>Solicitud de Reembolso vía Payway</span>
                      </div>
                      <p className="leading-relaxed">
                        Tu solicitud por <strong>${Number(booking.totalPriceUSD || 0).toLocaleString('es-AR')} ARS</strong> quedará registrada para revisión administrativa. Una vez aprobada, el reembolso se procesa sobre el mismo medio de pago de <strong>Payway</strong> y te llega la confirmación por email.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Motivo de la solicitud *
                      </label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Contanos brevemente el motivo de la cancelación / reembolso..."
                        value={refundReason}
                        onChange={(e) => setRefundReason(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-rose-400"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setPanelMode('overview')}
                        className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                      >
                        Volver
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting || !refundReason.trim()}
                        className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-black flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{isSubmitting ? 'Enviando solicitud...' : 'Enviar Solicitud de Reembolso'}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
