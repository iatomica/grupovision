import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { uploadBookingAttachment, deleteBookingAttachment } from '../utils/bookingsStorage';
import { getAuthHeaders } from '../data/authUsers';
import { downloadVoucherPdf } from '../utils/voucherPdf';
import { 
  X, 
  MessageSquare, 
  Paperclip, 
  User, 
  Car, 
  Calendar, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Tag, 
  Send, 
  AtSign, 
  FileText, 
  Download, 
  ChevronRight, 
  Shield, 
  Plus, 
  Phone, 
  Mail, 
  DollarSign, 
  Lock,
  ChevronLeft,
  UserCheck,
  Trash2,
  CreditCard,
  RefreshCw,
  RotateCcw,
  History
} from 'lucide-react';

export interface TicketComment {
  id: string;
  authorName: string;
  authorEmail: string;
  avatar: string;
  content: string;
  createdAt: string;
  mentions?: string[];
  attachments?: { name: string; url: string; size: string }[];
}

export interface RescheduleHistoryEntry {
  id: string;
  fromDate: string;
  fromShift: string;
  toDate: string;
  toShift: string;
  requestedAt: string;
  by: 'tourist' | 'admin';
  reason?: string;
}

export interface RefundRequestInfo {
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REFUNDED';
  requestedAt: string;
  reason?: string;
  amountARS: number;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  adminNote?: string | null;
  paywayRefundId?: string | null;
  paywayRefundStatus?: string | null;
  method?: 'PAYWAY_API' | 'MANUAL';
}

export interface Booking {
  id: string;
  code: string;
  excursionId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  excursionTitle: string;
  date: string;
  guests: number;
  totalPriceUSD: number;
  pickupLocation: string;
  status: 'BACKLOG' | 'COTIZACION' | 'CONFIRMADA' | 'COMPLETADA' | 'CANCELADA';
  voucherStatus?: 'ACTIVA' | 'REPROGRAMADA' | 'REEMBOLSO_SOLICITADO' | 'REEMBOLSADA' | 'CANCELADA' | 'COMPLETADA';
  voucherResendHistory?: string[];
  rescheduleHistory?: RescheduleHistoryEntry[];
  refundRequest?: RefundRequestInfo | null;
  ticketType: 'Reserva' | 'Incidencia' | 'Consulta' | 'Logística' | 'VIP';
  priority: 'ALTA' | 'NORMAL' | 'VIP';
  shiftId?: string;
  shiftTime?: string;
  shiftName?: string;
  source?: 'mostrador-san-martin' | 'mostrador-san-martin-payway' | 'kiosco-tablet' | 'web' | 'whatsapp' | 'telefono' | (string & {});
  paymentMethod?: string;
  paymentDetails?: {
    gateway?: string;
    environment?: string;
    siteTransactionId?: string;
    transactionId?: string;
    authorizationCode?: string;
    ticketNumber?: string | null;
    installments?: number;
    amount?: number;
    currency?: string;
    cardBrand?: string;
    cardType?: string;
    lastFour?: string;
    lastFourDigits?: string;
    status?: string;
    timestamp?: string;
  };
  emailNotifications?: {
    customerSent?: boolean;
    customerTo?: string | null;
    customerError?: string | null;
    adminSent?: boolean;
    adminError?: string | null;
    lastSentAt?: string;
  };
  assignedGuide: string;
  assignedVehicle: string;
  operatorNotes: string;
  emittedBy?: string;
  createdAt: string;
  paxBreakdown?: {
    adults: number;
    children?: number;
    seniors?: number;
    infants?: number;
  };
  passengerList?: Array<{ name: string; type: 'Adulto' | 'Menor' | 'Jubilado' | 'Infante'; dni?: string }>;
  comments: TicketComment[];
  attachments: { name: string; url: string; size: string }[];
}

interface StaffMember {
  id: string;
  name: string;
  role: string;
  email: string;
}

interface JiraTicketModalProps {
  ticket: Booking | null;
  userRole: 'admin' | 'asesor' | 'traveler' | 'operador' | null;
  staffList: StaffMember[];
  onClose: () => void;
  onUpdateTicket: (updated: Booking) => void;
  onMoveStatus: (id: string, direction: 'next' | 'prev') => void;
  onAddNotification: (notif: { recipientEmail: string; senderName: string; ticketCode: string; ticketId: string; message: string }) => void;
  onDeleteTicket?: (ticket: Booking) => void;
}

export const JiraTicketModal: React.FC<JiraTicketModalProps> = ({
  ticket,
  userRole,
  staffList,
  onClose,
  onUpdateTicket,
  onMoveStatus,
  onAddNotification,
  onDeleteTicket
}) => {
  if (!ticket) return null;

  const [activeTab, setActiveTab] = useState<'details' | 'comments' | 'attachments'>('details');
  const [newCommentText, setNewCommentText] = useState('');
  const [selectedMentions, setSelectedMentions] = useState<string[]>([]);
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [isResendingEmail, setIsResendingEmail] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [resendCooldownSec, setResendCooldownSec] = useState(0);
  const [emailFeedback, setEmailFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const resendQuotaInfo = React.useMemo(() => {
    const now = Date.now();
    const windowMs = 24 * 60 * 60 * 1000;
    const cooldownMs = 60 * 1000;
    const valid = (ticket?.voucherResendHistory || [])
      .map((ts) => new Date(ts).getTime())
      .filter((ms) => Number.isFinite(ms) && now - ms >= 0 && now - ms < windowMs)
      .sort((a, b) => a - b);
    const sentLast24h = valid.length;
    const remainingIn24h = Math.max(0, 3 - sentLast24h);
    const lastMs = valid.length > 0 ? valid[valid.length - 1] : null;
    const cdSec = lastMs ? Math.ceil(Math.max(0, cooldownMs - (now - lastMs)) / 1000) : 0;
    return { sentLast24h, remainingIn24h, maxPer24h: 3, cdSec };
  }, [ticket?.id, ticket?.voucherResendHistory]);

  React.useEffect(() => {
    setResendCooldownSec(resendQuotaInfo.cdSec);
  }, [resendQuotaInfo.cdSec, ticket?.id]);

  React.useEffect(() => {
    if (resendCooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldownSec > 0]);

  // Admin Refund & Reschedule states
  const [adminRefundNote, setAdminRefundNote] = useState('');
  const [isProcessingRefund, setIsProcessingRefund] = useState(false);
  const [refundFeedback, setRefundFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showAdminReschedule, setShowAdminReschedule] = useState(false);
  const [adminNewDate, setAdminNewDate] = useState(ticket.date || '');
  const [adminNewShiftTime, setAdminNewShiftTime] = useState(ticket.shiftTime || '');
  const [adminRescheduleReason, setAdminRescheduleReason] = useState('');
  const [isRescheduling, setIsRescheduling] = useState(false);

  const hasPaywayTx =
    ticket.paymentDetails?.gateway === 'Payway' &&
    Boolean(ticket.paymentDetails?.transactionId);

  const handleAdminApproveRefund = async (usePayway: boolean) => {
    if (isProcessingRefund) return;
    const confirmMsg = usePayway
      ? `¿Confirmás APROBAR y ejecutar el REEMBOLSO vía Payway por $${Number(ticket.refundRequest?.amountARS || ticket.totalPriceUSD || 0).toLocaleString('es-AR')} ARS para el voucher ${ticket.code}? Esta acción devuelve el dinero al medio de pago y libera los cupos.`
      : `¿Confirmás registrar el reembolso manual/administrativo y cancelar el voucher ${ticket.code}? Esto liberará los cupos del calendario.`;
    if (!window.confirm(confirmMsg)) return;

    setIsProcessingRefund(true);
    setRefundFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(ticket.id)}/refund/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ usePayway, adminNote: adminRefundNote.trim() })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.booking) {
        onUpdateTicket(data.booking);
        setAdminRefundNote('');
        setRefundFeedback({
          type: 'ok',
          text: data.paywayRefund?.refundId
            ? `Reembolso aprobado en Payway (ID: ${data.paywayRefund.refundId}). Cupos liberados.`
            : 'Reembolso aprobado y cupos liberados.'
        });
      } else {
        setRefundFeedback({ type: 'err', text: data.error || 'No se pudo procesar el reembolso.' });
      }
    } catch (err: any) {
      setRefundFeedback({ type: 'err', text: err?.message || 'Error de conexión al reembolsar.' });
    } finally {
      setIsProcessingRefund(false);
    }
  };

  const handleAdminRejectRefund = async () => {
    if (isProcessingRefund) return;
    setIsProcessingRefund(true);
    setRefundFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(ticket.id)}/refund/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ adminNote: adminRefundNote.trim() })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.booking) {
        onUpdateTicket(data.booking);
        setAdminRefundNote('');
        setRefundFeedback({ type: 'ok', text: 'Solicitud de reembolso rechazada. El voucher vuelve a estado activo.' });
      } else {
        setRefundFeedback({ type: 'err', text: data.error || 'No se pudo rechazar la solicitud.' });
      }
    } catch (err: any) {
      setRefundFeedback({ type: 'err', text: err?.message || 'Error de conexión.' });
    } finally {
      setIsProcessingRefund(false);
    }
  };

  const handleAdminRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRescheduling || !adminNewDate) return;
    setIsRescheduling(true);
    setRefundFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(ticket.id)}/reschedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          date: adminNewDate,
          shiftTime: adminNewShiftTime.trim() || ticket.shiftTime || null,
          reason: adminRescheduleReason.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.booking) {
        onUpdateTicket(data.booking);
        setShowAdminReschedule(false);
        setAdminRescheduleReason('');
        setRefundFeedback({ type: 'ok', text: `Voucher reprogramado al ${data.booking.date}. Email enviado al pasajero.` });
      } else {
        setRefundFeedback({ type: 'err', text: data.error || 'No se pudo reprogramar.' });
      }
    } catch (err: any) {
      setRefundFeedback({ type: 'err', text: err?.message || 'Error de conexión.' });
    } finally {
      setIsRescheduling(false);
    }
  };

  const handleResendVoucherEmail = async () => {
    if (isResendingEmail || resendCooldownSec > 0) return;
    if (resendQuotaInfo.remainingIn24h <= 0) {
      setEmailFeedback({ type: 'err', text: 'Alcanzaste el límite máximo de 3 reenvíos en 24 horas para este voucher.' });
      return;
    }
    setIsResendingEmail(true);
    setEmailFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(ticket.id)}/resend-voucher`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ email: ticket.customerEmail })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        const nextCd = Number(data.resendStatus?.cooldownSecondsRemaining ?? 60);
        setResendCooldownSec(nextCd > 0 ? nextCd : 60);
        const rem = data.resendStatus?.remainingIn24h;
        setEmailFeedback({
          type: 'ok',
          text: `Voucher reenviado a ${data.to}.${typeof rem === 'number' ? ` (${rem}/${data.resendStatus.maxPer24h} disponibles en 24 hs)` : ''}`
        });
        if (data.booking) {
          onUpdateTicket(data.booking);
        }
      } else {
        if (data.resendStatus?.cooldownSecondsRemaining > 0) {
          setResendCooldownSec(Number(data.resendStatus.cooldownSecondsRemaining));
        }
        setEmailFeedback({ type: 'err', text: data.error || 'No se pudo enviar el correo.' });
      }
    } catch (err: any) {
      setEmailFeedback({ type: 'err', text: err?.message || 'Error de red al enviar correo.' });
    } finally {
      setIsResendingEmail(false);
    }
  };

  const handleDownloadVoucherPdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadVoucherPdf(ticket);
    } catch (err) {
      console.error('[JiraTicketModal] PDF error:', err);
      setEmailFeedback({ type: 'err', text: 'No se pudo generar el PDF del voucher.' });
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  // Quick mention insert
  const handleInsertMention = (staff: StaffMember) => {
    const mentionTag = `@${staff.name.split(' ')[0]}`;
    if (!newCommentText.includes(mentionTag)) {
      setNewCommentText(prev => prev ? `${prev} ${mentionTag}` : mentionTag);
    }
    if (!selectedMentions.includes(staff.email)) {
      setSelectedMentions([...selectedMentions, staff.email]);
    }
  };

  // Submit New Comment
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const newComment: TicketComment = {
      id: `c-${Date.now().toString().slice(-4)}`,
      authorName: userRole === 'admin' ? 'Operador Central' : 'Viajero VIP',
      authorEmail: userRole === 'admin' ? 'operador@grupovision.tur.ar' : ticket.customerEmail,
      avatar: userRole === 'admin' ? 'OP' : 'VIP',
      content: newCommentText,
      createdAt: 'Justo ahora',
      mentions: selectedMentions
    };

    const updatedTicket: Booking = {
      ...ticket,
      comments: [newComment, ...(ticket.comments || [])]
    };

    onUpdateTicket(updatedTicket);

    // Trigger notifications for mentioned staff
    selectedMentions.forEach(email => {
      onAddNotification({
        recipientEmail: email,
        senderName: userRole === 'admin' ? 'Operador Central' : 'Viajero VIP',
        ticketCode: ticket.code,
        ticketId: ticket.id,
        message: `te mencionó en el ticket ${ticket.code}: "${newCommentText.slice(0, 60)}..."`
      });
    });

    setNewCommentText('');
    setSelectedMentions([]);
  };

  // Upload real attachment to backend (/api/attachments/upload -> /app/data/attachments)
  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachmentError(null);
    setIsUploadingAttachment(true);
    try {
      const uploaded = await uploadBookingAttachment(file);
      const updatedTicket: Booking = {
        ...ticket,
        attachments: [...(ticket.attachments || []), { name: uploaded.name, url: uploaded.url, size: uploaded.size }]
      };
      onUpdateTicket(updatedTicket);
    } catch (err: any) {
      setAttachmentError(err?.message || 'Error al subir el archivo adjunto.');
    } finally {
      setIsUploadingAttachment(false);
      if (attachmentInputRef.current) {
        attachmentInputRef.current.value = '';
      }
    }
  };

  const handleRemoveAttachment = async (index: number) => {
    const targetAtt = (ticket.attachments || [])[index];
    if (!targetAtt) return;
    if (!confirm(`¿Eliminar el adjunto "${targetAtt.name}"?`)) return;
    if (targetAtt.url && targetAtt.url.startsWith('/attachments/')) {
      await deleteBookingAttachment(targetAtt.url);
    }
    const updatedTicket: Booking = {
      ...ticket,
      attachments: (ticket.attachments || []).filter((_, i) => i !== index)
    };
    onUpdateTicket(updatedTicket);
  };

  // Handle Move Ticket Status (Checking Admin Permission for backward move)
  const handleMove = (direction: 'next' | 'prev') => {
    if (direction === 'prev' && userRole !== 'admin') {
      setPermissionError('Solo el usuario Administrador puede mover tickets hacia etapas anteriores.');
      setTimeout(() => setPermissionError(null), 4000);
      return;
    }
    setPermissionError(null);
    onMoveStatus(ticket.id, direction);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white border border-slate-200 rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]"
      >
        {/* Header Bar */}
        <div className="p-6 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-[#00A896]/10 text-[#00A896] font-mono font-bold text-xs flex items-center gap-1.5 border border-[#00A896]/20">
              <Tag className="w-3.5 h-3.5" />
              <span>{ticket.code}</span>
            </div>
            
            <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
              ticket.ticketType === 'Incidencia' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
              ticket.ticketType === 'VIP' ? 'bg-purple-100 text-purple-800 border border-purple-300' :
              ticket.ticketType === 'Logística' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
              'bg-blue-100 text-blue-800 border border-blue-300'
            }`}>
              {ticket.ticketType || 'Reserva'}
            </span>

            <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
              ticket.priority === 'VIP' ? 'bg-purple-600 text-white' :
              ticket.priority === 'ALTA' ? 'bg-rose-600 text-white' : 'bg-slate-200 text-slate-700'
            }`}>
              Prioridad: {ticket.priority}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Stage Move Controls */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-sm text-xs font-mono">
              <button 
                onClick={() => handleMove('prev')}
                disabled={ticket.status === 'BACKLOG'}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 font-bold"
                title={userRole !== 'admin' ? 'Requiere usuario Admin para mover hacia atrás' : 'Retroceder etapa'}
              >
                {userRole !== 'admin' && <Lock className="w-3 h-3 text-amber-600" />}
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Atrás</span>
              </button>
              
              <span className="px-2 font-bold text-slate-900 text-[11px]">{ticket.status}</span>

              <button 
                onClick={() => handleMove('next')}
                disabled={ticket.status === 'COMPLETADA'}
                className="px-2.5 py-1 rounded-lg bg-[#00A896] hover:bg-[#028090] text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 font-bold"
              >
                <span>Avanzar</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button 
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-200/80 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Permission Warning Notification */}
        <AnimatePresence>
          {permissionError && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-amber-500 text-slate-950 px-6 py-2.5 text-xs font-mono font-bold flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span>{permissionError}</span>
              </div>
              <button onClick={() => setPermissionError(null)}><X className="w-4 h-4" /></button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content Body Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          
          {/* Main Column (Details, Comments, Attachments) */}
          <div className="lg:col-span-2 p-6 sm:p-8 space-y-6">
            
            {/* Title & Customer */}
            <div>
              <span className="text-[11px] font-mono text-[#00A896] font-bold uppercase tracking-wider block mb-1">
                {ticket.excursionTitle}
              </span>
              <h2 className="text-2xl font-black text-slate-900 leading-tight">
                {ticket.customerName}
              </h2>
              <div className="flex items-center gap-4 text-xs font-mono text-slate-500 mt-2 flex-wrap">
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#00A896]" /> {ticket.date}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-[#00A896]" /> 
                  <span>{ticket.guests} Pax</span>
                  {ticket.paxBreakdown && (
                    <span className="text-[10px] text-slate-400 font-normal">
                      ({ticket.paxBreakdown.adults} Ad{ticket.paxBreakdown.children ? ` · ${ticket.paxBreakdown.children} Men` : ''}{ticket.paxBreakdown.seniors ? ` · ${ticket.paxBreakdown.seniors} Jub` : ''}{ticket.paxBreakdown.infants ? ` · ${ticket.paxBreakdown.infants} Inf` : ''})
                    </span>
                  )}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-900 font-bold"><DollarSign className="w-3.5 h-3.5 text-emerald-600" /> ${ticket.totalPriceUSD.toLocaleString('es-AR')} ARS</span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs font-mono font-bold">
              <button
                onClick={() => setActiveTab('details')}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                  activeTab === 'details' ? 'bg-[#00A896] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Detalles & Notas</span>
              </button>

              <button
                onClick={() => setActiveTab('comments')}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                  activeTab === 'comments' ? 'bg-[#00A896] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Comentarios & @Menciones ({ticket.comments?.length || 0})</span>
              </button>

              <button
                onClick={() => setActiveTab('attachments')}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                  activeTab === 'attachments' ? 'bg-[#00A896] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Paperclip className="w-3.5 h-3.5" />
                <span>Adjuntos ({ticket.attachments?.length || 0})</span>
              </button>
            </div>

            {/* TAB 1: DETAILS & NOTES */}
            {activeTab === 'details' && (
              <div className="space-y-6 text-xs">
                
                {/* Banner Destacado: Emitido por (Asesor) */}
                <div className="p-4 rounded-2xl bg-[#00A896]/10 border border-[#00A896]/30 flex items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#00A896] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-[#00A896] font-bold uppercase tracking-wider block">
                        Responsable de Emisión
                      </span>
                      <span className="font-extrabold text-sm text-slate-900">
                        {ticket.emittedBy || 'Thomas González (Asesor Comercial)'}
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-white border border-[#00A896]/30 rounded-xl text-[11px] font-mono font-bold text-[#00A896] shrink-0">
                    {ticket.source === 'mostrador-san-martin' ? 'Mostrador San Martín' : (ticket.source === 'mostrador-san-martin-payway' ? 'Mostrador Payway' : 'Canal Receptivo')}
                  </span>
                </div>

                {/* Banner de Cobro Payway (Si fue cobrado online con tarjeta) */}
                {(ticket.paymentMethod === 'Payway Online' || ticket.paymentDetails) && (
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-500/30 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm shrink-0">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-emerald-700 font-bold uppercase tracking-wider block">
                          Cobro Payway Online Aprobado
                        </span>
                        <span className="font-extrabold text-sm text-slate-900">
                          {ticket.paymentDetails?.cardBrand || 'Tarjeta'} •••• {ticket.paymentDetails?.lastFourDigits || ticket.paymentDetails?.lastFour || '****'} ({ticket.paymentDetails?.installments || 1} {Number(ticket.paymentDetails?.installments) === 1 ? 'cuota' : 'cuotas'})
                        </span>
                        {ticket.paymentDetails?.authorizationCode && (
                          <span className="text-[11px] font-mono text-emerald-700 block">
                            Auth: {ticket.paymentDetails.authorizationCode}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">ID Transacción</span>
                      <span className="font-mono font-bold text-xs text-slate-800 bg-white/90 px-2.5 py-1 rounded-lg border border-emerald-200 inline-block shadow-2xs">
                        {ticket.paymentDetails?.transactionId || 'PWY-APROBADO'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Estado de Notificación por Email + Botón Reenviar Voucher (Admin/Asesor) */}
                {(userRole === 'admin' || userRole === 'asesor') && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${ticket.emailNotifications?.customerSent ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                        <Mail className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[10px] font-mono uppercase font-bold text-slate-500 block">
                          Notificación por Email (Resend)
                        </span>
                        <span className="text-xs font-semibold text-slate-800">
                          {ticket.emailNotifications?.customerSent
                            ? `Voucher enviado a ${ticket.emailNotifications.customerTo || ticket.customerEmail}`
                            : ticket.customerEmail
                              ? `Destinatario: ${ticket.customerEmail}`
                              : 'Sin correo de pasajero registrado'}
                        </span>
                        {!ticket.emailNotifications?.customerSent && ticket.emailNotifications?.customerError && (
                          <span className="block text-[11px] font-medium text-amber-700 mt-0.5">
                            No enviado: {ticket.emailNotifications.customerError}
                          </span>
                        )}
                        {emailFeedback && (
                          <span className={`block text-[11px] font-semibold mt-0.5 ${emailFeedback.type === 'ok' ? 'text-emerald-600' : 'text-red-600'}`}>
                            {emailFeedback.text}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isDownloadingPdf}
                        onClick={handleDownloadVoucherPdf}
                        className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 disabled:opacity-40 text-slate-800 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-[#00A896]" />
                        <span>{isDownloadingPdf ? 'PDF...' : 'Descargar PDF'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isResendingEmail || !ticket.customerEmail || resendCooldownSec > 0 || resendQuotaInfo.remainingIn24h <= 0}
                        onClick={handleResendVoucherEmail}
                        className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5 text-[#00A896]" />
                        <span>
                          {isResendingEmail
                            ? 'Enviando...'
                            : resendQuotaInfo.remainingIn24h <= 0
                              ? 'Límite 3/3 (24hs)'
                              : resendCooldownSec > 0
                                ? `Esperá 0:${String(resendCooldownSec).padStart(2, '0')}`
                                : `Reenviar Voucher (${resendQuotaInfo.remainingIn24h}/3)`}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Panel de Autogestión: Estado del Voucher, Reprogramaciones y Reembolso Payway (Solo Admin/Operador) */}
                {(userRole === 'admin' || userRole === 'operador') && (
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 text-[#00A896]" />
                        <span className="text-[11px] font-mono uppercase font-extrabold text-slate-800">
                          Gestión de Voucher, Reprogramación &amp; Reembolso (Payway)
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                          ticket.voucherStatus === 'REEMBOLSO_SOLICITADO'
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : ticket.voucherStatus === 'REEMBOLSADA'
                              ? 'bg-purple-100 text-purple-800 border-purple-200'
                              : ticket.voucherStatus === 'CANCELADA' || ticket.status === 'CANCELADA'
                                ? 'bg-rose-100 text-rose-800 border-rose-200'
                                : ticket.voucherStatus === 'REPROGRAMADA'
                                  ? 'bg-blue-100 text-blue-800 border-blue-200'
                                  : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {ticket.voucherStatus || (ticket.status === 'CANCELADA' ? 'CANCELADA' : 'ACTIVA')}
                      </span>
                    </div>

                    {refundFeedback && (
                      <div
                        className={`p-2.5 rounded-xl text-xs font-semibold border ${
                          refundFeedback.type === 'ok'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        {refundFeedback.text}
                      </div>
                    )}

                    {/* Refund Request Detail */}
                    {ticket.refundRequest && (
                      <div
                        className={`p-3 rounded-xl border text-xs space-y-1 ${
                          ticket.refundRequest.status === 'PENDING'
                            ? 'bg-amber-50 border-amber-200 text-amber-950'
                            : ticket.refundRequest.status === 'REFUNDED' || ticket.refundRequest.status === 'APPROVED'
                              ? 'bg-purple-50 border-purple-200 text-purple-950'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <div className="font-bold flex items-center justify-between gap-2">
                          <span>
                            Solicitud de Reembolso: {ticket.refundRequest.status} · ${Number(ticket.refundRequest.amountARS || 0).toLocaleString('es-AR')} ARS
                          </span>
                          <span className="text-[10px] font-mono opacity-75">
                            {new Date(ticket.refundRequest.requestedAt).toLocaleString('es-AR')}
                          </span>
                        </div>
                        {ticket.refundRequest.reason && (
                          <div><strong>Motivo pasajero:</strong> {ticket.refundRequest.reason}</div>
                        )}
                        {ticket.refundRequest.paywayRefundId && (
                          <div className="font-mono text-[11px]">
                            Payway Refund ID: <strong>{ticket.refundRequest.paywayRefundId}</strong>
                          </div>
                        )}
                        {ticket.refundRequest.adminNote && (
                          <div><strong>Nota Admin:</strong> {ticket.refundRequest.adminNote}</div>
                        )}
                      </div>
                    )}

                    {/* Reschedule History */}
                    {ticket.rescheduleHistory && ticket.rescheduleHistory.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase text-slate-400 font-bold flex items-center gap-1">
                          <History className="w-3 h-3" /> Historial de Reprogramaciones ({ticket.rescheduleHistory.length})
                        </span>
                        {ticket.rescheduleHistory.map((h) => (
                          <div key={h.id} className="text-[11px] bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 flex flex-wrap justify-between gap-1">
                            <span>
                              <span className="line-through text-slate-400">{h.fromDate} ({h.fromShift})</span> → <strong>{h.toDate} ({h.toShift})</strong>
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {h.by === 'admin' ? 'Admin' : 'Turista'} · {new Date(h.requestedAt).toLocaleDateString('es-AR')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Admin Actions */}
                    {userRole === 'admin' && ticket.voucherStatus !== 'REEMBOLSADA' && (
                      <div className="space-y-2.5 pt-2 border-t border-slate-100">
                        <input
                          type="text"
                          value={adminRefundNote}
                          onChange={(e) => setAdminRefundNote(e.target.value)}
                          placeholder="Nota administrativa (opcional, se envía al pasajero al aprobar/rechazar)..."
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#00A896]"
                        />

                        <div className="flex flex-wrap items-center gap-2">
                          {hasPaywayTx ? (
                            <>
                              <button
                                type="button"
                                disabled={isProcessingRefund}
                                onClick={() => handleAdminApproveRefund(true)}
                                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>{isProcessingRefund ? 'Procesando Payway...' : 'Aprobar y Reembolsar vía Payway'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isProcessingRefund}
                                onClick={() => handleAdminApproveRefund(false)}
                                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 font-bold text-[11px] cursor-pointer"
                              >
                                Reembolso Manual
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={isProcessingRefund}
                              onClick={() => handleAdminApproveRefund(false)}
                              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>{isProcessingRefund ? 'Procesando...' : 'Aprobar Reembolso / Cancelar'}</span>
                            </button>
                          )}

                          {ticket.refundRequest?.status === 'PENDING' && (
                            <button
                              type="button"
                              disabled={isProcessingRefund}
                              onClick={handleAdminRejectRefund}
                              className="px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 disabled:opacity-50 text-amber-900 font-bold text-[11px] cursor-pointer"
                            >
                              Rechazar Solicitud
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setAdminNewDate(ticket.date);
                              setAdminNewShiftTime(ticket.shiftTime || '');
                              setShowAdminReschedule((v) => !v);
                            }}
                            className="px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer ml-auto"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Reprogramar (Admin)</span>
                          </button>
                        </div>

                        {showAdminReschedule && (
                          <form onSubmit={handleAdminRescheduleSubmit} className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input
                              type="date"
                              required
                              value={adminNewDate}
                              onChange={(e) => setAdminNewDate(e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono"
                            />
                            <input
                              type="text"
                              placeholder="Horario (ej. 09:00 hs)"
                              value={adminNewShiftTime}
                              onChange={(e) => setAdminNewShiftTime(e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                            />
                            <button
                              type="submit"
                              disabled={isRescheduling}
                              className="px-3 py-1.5 rounded-lg bg-[#00A896] hover:bg-[#028090] text-white font-bold text-xs cursor-pointer"
                            >
                              {isRescheduling ? 'Guardando...' : 'Confirmar Cambio'}
                            </button>
                            <input
                              type="text"
                              placeholder="Motivo del cambio (opcional)"
                              value={adminRescheduleReason}
                              onChange={(e) => setAdminRescheduleReason(e.target.value)}
                              className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                            />
                          </form>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Nómina de Pasajeros si fue emitida con acompañantes */}
                {ticket.passengerList && ticket.passengerList.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">
                      Nómina de Pasajeros Asignados ({ticket.passengerList.length} pax)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ticket.passengerList.map((p, idx) => (
                        <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                          <span className="font-bold text-slate-800 text-xs">
                            {idx + 1}. {p.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-white border border-slate-200 text-slate-600 font-semibold">
                            {p.type} {p.dni ? `• ${p.dni}` : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="font-mono font-bold text-slate-500 text-[10px] uppercase block">Notas Operativas del Ticket</span>
                  <p className="text-slate-800 leading-relaxed font-medium">
                    {ticket.operatorNotes || 'Sin notas registradas aún por el operador.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Lugar de Pick-Up / Hotel</span>
                    <span className="font-bold text-slate-900 block">{ticket.pickupLocation}</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Fecha de Creación</span>
                    <span className="font-bold text-slate-900 block">{ticket.createdAt}</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: COMMENTS & MENTIONS */}
            {activeTab === 'comments' && (
              <div className="space-y-6">
                
                {/* New Comment Box */}
                <form onSubmit={handleAddComment} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-700">Agregar Comentario / Actualización</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-mono text-slate-400 mr-1">@Mencionar:</span>
                      {staffList.map(staff => (
                        <button
                          key={staff.id}
                          type="button"
                          onClick={() => handleInsertMention(staff)}
                          className="px-2 py-0.5 rounded-md bg-white border border-slate-200 hover:border-[#00A896] text-[10px] font-mono text-slate-700 hover:text-[#00A896] transition-colors"
                        >
                          @{staff.name.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    required
                    placeholder="Escribe tu actualización o menciona a otro miembro del equipo con @"
                    value={newCommentText}
                    onChange={e => setNewCommentText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#00A896] text-xs font-sans placeholder-slate-400"
                  />

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] font-mono text-slate-400">
                      {selectedMentions.length > 0 ? `Se notificará a ${selectedMentions.length} miembros` : 'Sin menciones directas'}
                    </span>

                    <button
                      type="submit"
                      className="bg-[#00A896] hover:bg-[#028090] text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-[#00A896]/20"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Comentar</span>
                    </button>
                  </div>
                </form>

                {/* Comment Thread List */}
                <div className="space-y-3">
                  {(ticket.comments || []).map(comment => (
                    <div key={comment.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#00A896] text-white text-[10px] font-mono font-bold flex items-center justify-center">
                            {comment.avatar}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block leading-none">{comment.authorName}</span>
                            <span className="text-[10px] font-mono text-slate-400">{comment.authorEmail}</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">{comment.createdAt}</span>
                      </div>

                      <p className="text-slate-700 leading-relaxed font-medium pl-9 whitespace-pre-line">
                        {comment.content}
                      </p>
                    </div>
                  ))}

                  {(!ticket.comments || ticket.comments.length === 0) && (
                    <div className="text-center py-8 text-slate-400 text-xs font-mono">
                      No hay comentarios registrados en este ticket. ¡Sé el primero en actualizar!
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* TAB 3: ATTACHMENTS */}
            {activeTab === 'attachments' && (
              <div className="space-y-6">
                
                {/* Real File Upload Control */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-slate-600">
                      <span className="font-bold text-slate-900 block">Subir archivo adjunto al ticket</span>
                      <span className="text-[11px] text-slate-500">PDF, imágenes, Word, Excel, TXT o CSV (máx. 20 MB). Persistido en servidor.</span>
                    </div>
                    <input
                      ref={attachmentInputRef}
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.doc,.docx,.xls,.xlsx,.txt,.csv"
                      onChange={handleFileSelected}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isUploadingAttachment}
                      onClick={() => attachmentInputRef.current?.click()}
                      className="bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isUploadingAttachment ? 'Subiendo...' : 'Subir Archivo'}</span>
                    </button>
                  </div>
                  {attachmentError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{attachmentError}</span>
                    </div>
                  )}
                </div>

                {/* Attachments Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(ticket.attachments || []).map((att, i) => (
                    <div key={i} className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <Paperclip className="w-4 h-4 text-[#00A896] shrink-0" />
                        <div className="truncate">
                          <span className="font-bold text-slate-900 block truncate">{att.name}</span>
                          <span className="text-[10px] font-mono text-slate-400">{att.size}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {att.url && att.url !== '#' ? (
                          <a 
                            href={att.url}
                            target="_blank"
                            rel="noreferrer"
                            download={att.name}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900"
                            title="Descargar adjunto"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        ) : (
                          <span className="text-[10px] font-mono text-slate-400 px-1">Legacy</span>
                        )}
                        {(userRole === 'admin' || userRole === 'operador' || userRole === 'asesor') && (
                          <button
                            type="button"
                            onClick={() => handleRemoveAttachment(i)}
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                            title="Eliminar adjunto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {(!ticket.attachments || ticket.attachments.length === 0) && (
                    <div className="col-span-2 text-center py-8 text-slate-400 text-xs font-mono">
                      No hay archivos adjuntos en este ticket.
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>

          {/* Sidebar Column (Metadata & Quick Actions) */}
          <div className="p-6 sm:p-8 space-y-6 bg-slate-50/50 text-xs">
            <div>
              <span className="font-mono font-bold text-slate-400 text-[10px] uppercase block mb-2">Clasificación & Asignación</span>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-500 font-mono text-[10px] uppercase mb-1">Tipo de Ticket</label>
                  <select
                    value={ticket.ticketType || 'Reserva'}
                    onChange={e => onUpdateTicket({ ...ticket, ticketType: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-900 focus:outline-none focus:border-[#00A896]"
                  >
                    <option value="Reserva">Reserva Receptiva</option>
                    <option value="Incidencia">Incidencia / Reclamo</option>
                    <option value="Consulta">Consulta Comercial</option>
                    <option value="Logística">Logística & Flota</option>
                    <option value="VIP">Atención VIP</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 font-mono text-[10px] uppercase mb-1">Guía Asignado</label>
                  <input
                    type="text"
                    value={ticket.assignedGuide}
                    onChange={e => onUpdateTicket({ ...ticket, assignedGuide: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-900 focus:outline-none focus:border-[#00A896]"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-mono text-[10px] uppercase mb-1">Vehículo / Flota</label>
                  <input
                    type="text"
                    value={ticket.assignedVehicle}
                    onChange={e => onUpdateTicket({ ...ticket, assignedVehicle: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-900 focus:outline-none focus:border-[#00A896]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <span className="font-mono font-bold text-slate-400 text-[10px] uppercase block">Contacto del Pasajero</span>
              
              <div className="space-y-2 font-mono text-slate-700">
                <div className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 text-[#00A896] shrink-0" />
                  <span className="truncate">{ticket.customerEmail}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#00A896] shrink-0" />
                  <span>{ticket.customerPhone}</span>
                </div>
              </div>

              <a 
                href={`https://wa.me/${ticket.customerPhone.replace(/[^0-9]/g, '')}?text=Hola%20${encodeURIComponent(ticket.customerName)},%20te%20contactamos%20respecto%20a%20tu%20reserva%20${ticket.code}`}
                target="_blank"
                rel="noreferrer"
                className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-black font-extrabold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm text-xs mt-2"
              >
                <MessageSquare className="w-4 h-4 fill-current" />
                <span>Contactar por WhatsApp</span>
              </a>

              {userRole === 'admin' && onDeleteTicket && (
                <div className="pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => onDeleteTicket(ticket)}
                    className="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-colors text-xs cursor-pointer"
                    title="Eliminar este ticket del sistema (Solo Administrador)"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                    <span>Eliminar Ticket (Solo Admin)</span>
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
};
