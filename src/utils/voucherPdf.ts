import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

export interface VoucherPdfData {
  code: string;
  excursionTitle: string;
  date: string;
  shiftTime?: string | null;
  shiftName?: string | null;
  guests: number;
  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
  pickupLocation?: string | null;
  totalPriceUSD?: number;
  status?: string | null;
  voucherStatus?: string | null;
  paymentMethod?: string | null;
  paymentDetails?: {
    gateway?: string | null;
    cardBrand?: string | null;
    lastFour?: string | null;
    lastFourDigits?: string | null;
    installments?: number;
    transactionId?: string | number | null;
    authorizationCode?: string | null;
    amount?: number;
  } | null;
  paymentSummary?: {
    gateway?: string | null;
    cardBrand?: string | null;
    lastFour?: string | null;
    installments?: number;
    authorizationCode?: string | null;
    status?: string | null;
  } | null;
  passengerList?: Array<{
    name?: string;
    type?: string;
    dni?: string;
  }> | null;
  rescheduleHistory?: Array<{
    fromDate: string;
    fromShift?: string;
    toDate: string;
    toShift?: string;
    requestedAt: string;
  }> | null;
}

function safeText(value: unknown, fallback = '-'): string {
  const s = String(value ?? '').trim();
  return s || fallback;
}

function formatMoneyARS(amount: number): string {
  const num = Number(amount) || 0;
  return `$${num.toLocaleString('es-AR')} ARS`;
}

function getStatusLabel(booking: VoucherPdfData): string {
  const raw = String(booking.voucherStatus || booking.status || 'ACTIVA').toUpperCase();
  const map: Record<string, string> = {
    ACTIVA: 'RESERVA ACTIVA',
    CONFIRMADA: 'CONFIRMADA',
    REPROGRAMADA: 'REPROGRAMADA',
    REEMBOLSO_SOLICITADO: 'REEMBOLSO EN REVISIÓN',
    REEMBOLSADA: 'REEMBOLSADA',
    CANCELADA: 'CANCELADA',
    COMPLETADA: 'COMPLETADA'
  };
  return map[raw] || raw;
}

/**
 * Generates and immediately downloads a crisp, branded official A4 PDF voucher
 * (`Voucher_GV-XXXXXX.pdf`) with an embedded QR code linking to the self-service check-in.
 */
export async function downloadVoucherPdf(booking: VoucherPdfData): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentW = pageW - margin * 2;

  const code = safeText(booking.code, 'GV-TICKET');
  const amount = Number(booking.totalPriceUSD || booking.paymentDetails?.amount || 0);
  const shiftLabel = safeText(booking.shiftTime || booking.shiftName, 'Salida programada');
  const statusLabel = getStatusLabel(booking);

  // Generate QR code pointing to self-service check-in
  let qrDataUrl: string | null = null;
  try {
    const baseUrl =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://gv-pay.iatomica.com';
    const checkInUrl = `${baseUrl}/?voucher=${encodeURIComponent(code)}`;
    qrDataUrl = await QRCode.toDataURL(checkInUrl, {
      width: 240,
      margin: 1,
      color: { dark: '#0F172A', light: '#FFFFFF' }
    });
  } catch {
    qrDataUrl = null;
  }

  // ===== TOP BRAND HEADER =====
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageW, 44, 'F');
  doc.setFillColor(0, 168, 150); // teal accent bar
  doc.rect(0, 44, pageW, 2.5, 'F');

  doc.setTextColor(94, 234, 212);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('VOUCHER DIGITAL OFICIAL · COMPROBANTE DE RESERVA', margin, 14);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(19);
  doc.text('GRUPO VISIÓN BARILOCHE', margin, 24);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Empresa de Viajes y Turismo · Legajo 12044 · Av. San Martín 398, Bariloche', margin, 31);
  doc.text('Tel / WhatsApp: +54 9 2944 71-2818 · Patagonia Argentina', margin, 36.5);

  // Ticket code badge on top-right
  const badgeW = 48;
  const badgeX = pageW - margin - badgeW;
  doc.setFillColor(2, 128, 144);
  doc.roundedRect(badgeX, 10, badgeW, 24, 3, 3, 'F');
  doc.setTextColor(204, 251, 241);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('CÓDIGO DE VOUCHER', badgeX + badgeW / 2, 17, { align: 'center' });
  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'bold');
  doc.setFontSize(13);
  doc.text(code, badgeX + badgeW / 2, 24.5, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text(statusLabel, badgeX + badgeW / 2, 30.5, { align: 'center' });

  let y = 56;

  // ===== EXCURSION HERO CARD =====
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentW, 46, 3.5, 3.5, 'FD');

  const textAreaW = qrDataUrl ? contentW - 42 : contentW - 12;

  doc.setTextColor(2, 128, 144);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('EXCURSIÓN CONTRATADA', margin + 6, y + 8);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  const titleLines = doc.splitTextToSize(safeText(booking.excursionTitle, 'Excursión'), textAreaW);
  doc.text(titleLines.slice(0, 2), margin + 6, y + 15.5);

  const metaY = y + (titleLines.length > 1 ? 28 : 24);
  const colW = textAreaW / 4;

  const drawMetaCell = (label: string, val: string, idx: number, highlight = false) => {
    const cx = margin + 6 + idx * colW;
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(label, cx, metaY);
    doc.setTextColor(highlight ? 5 : 15, highlight ? 150 : 23, highlight ? 105 : 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const valLines = doc.splitTextToSize(val, colW - 3);
    doc.text(valLines[0] || val, cx, metaY + 5.5);
  };

  drawMetaCell('FECHA DE SALIDA', safeText(booking.date), 0);
  drawMetaCell('TURNO / HORARIO', shiftLabel, 1);
  drawMetaCell('PASAJEROS', `${Number(booking.guests) || 1} pax`, 2);
  drawMetaCell('IMPORTE TOTAL', formatMoneyARS(amount), 3, true);

  if (qrDataUrl) {
    const qrSize = 32;
    const qrX = pageW - margin - qrSize - 5;
    const qrY = y + 5;
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(qrX - 1.5, qrY - 1.5, qrSize + 3, qrSize + 3, 2, 2, 'F');
    doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.text('Gestionar online', qrX + qrSize / 2, qrY + qrSize + 4.5, { align: 'center' });
  }

  y += 54;

  // ===== HOLDER & PICKUP DETAILS =====
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Datos del Titular y Punto de Encuentro', margin, y);
  y += 4;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentW, 30, 3, 3, 'FD');

  const drawRow = (label: string, val: string, rx: number, ry: number, maxW: number) => {
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(label, rx, ry);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(val, maxW);
    doc.text(lines[0] || val, rx, ry + 5);
  };

  const halfW = contentW / 2 - 8;
  drawRow('TITULAR DE LA RESERVA', safeText(booking.customerName), margin + 6, y + 7, halfW);
  drawRow('CORREO ELECTRÓNICO', safeText(booking.customerEmail), margin + contentW / 2 + 2, y + 7, halfW);
  drawRow('TELÉFONO / WHATSAPP', safeText(booking.customerPhone), margin + 6, y + 20, halfW);
  drawRow(
    'PUNTO DE PICK-UP / ALOJAMIENTO',
    safeText(booking.pickupLocation, 'Oficina Central — Av. San Martín 398, Bariloche'),
    margin + contentW / 2 + 2,
    y + 20,
    halfW
  );

  y += 38;

  // ===== PAYMENT RECEIPT =====
  const pd = booking.paymentDetails || {};
  const ps = booking.paymentSummary || {};
  const gateway = pd.gateway || ps.gateway || null;
  const cardBrand = pd.cardBrand || ps.cardBrand || '';
  const lastFour = pd.lastFourDigits || pd.lastFour || ps.lastFour || '';
  const installments = pd.installments || ps.installments || 1;
  const txId = pd.transactionId || null;
  const authCode = pd.authorizationCode || ps.authorizationCode || null;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Comprobante de Pago', margin, y);
  y += 4;

  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(margin, y, contentW, 22, 3, 3, 'FD');

  const payMethodText =
    gateway === 'Payway'
      ? `Payway · ${cardBrand || 'Tarjeta'}${lastFour ? ` •••• ${lastFour}` : ''} (${installments} ${installments === 1 ? 'pago' : 'cuotas'})`
      : safeText(booking.paymentMethod, 'Confirmado / Registrado');

  drawRow('MEDIO DE PAGO', payMethodText, margin + 6, y + 7.5, contentW * 0.55);
  drawRow(
    'REFERENCIA / AUTORIZACIÓN',
    txId || authCode ? `${txId ? `ID ${txId}` : ''}${txId && authCode ? ' · ' : ''}${authCode ? `Auth ${authCode}` : ''}` : code,
    margin + contentW * 0.62,
    y + 7.5,
    contentW * 0.34
  );

  y += 30;

  // ===== PASSENGER LIST (if available) =====
  const paxList = Array.isArray(booking.passengerList) ? booking.passengerList.filter((p) => p?.name) : [];
  if (paxList.length > 0 && y < 225) {
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(`Nómina de Pasajeros (${paxList.length})`, margin, y);
    y += 4;

    const visiblePax = paxList.slice(0, 8);
    const boxH = visiblePax.length * 6.5 + 6;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentW, boxH, 3, 3, 'FD');

    let py = y + 6.5;
    visiblePax.forEach((p, idx) => {
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text(`${idx + 1}. ${safeText(p.name)}`, margin + 6, py);
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.text(
        `${safeText(p.type, 'Adulto')}${p.dni ? ` · DNI ${p.dni}` : ''}`,
        pageW - margin - 6,
        py,
        { align: 'right' }
      );
      py += 6.5;
    });

    y += boxH + 8;
  }

  // ===== RESCHEDULE HISTORY (if available) =====
  const history = Array.isArray(booking.rescheduleHistory) ? booking.rescheduleHistory : [];
  if (history.length > 0 && y < 245) {
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('Historial de Reprogramaciones', margin, y);
    y += 4;
    const recent = history.slice(-3);
    const hBox = recent.length * 6 + 5;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentW, hBox, 2.5, 2.5, 'FD');
    let hy = y + 5.5;
    recent.forEach((h) => {
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(
        `Anterior: ${h.fromDate} (${h.fromShift || '-'})  ->  Nueva fecha: ${h.toDate} (${h.toShift || '-'})`,
        margin + 5,
        hy
      );
      hy += 6;
    });
    y += hBox + 6;
  }

  // ===== IMPORTANT INFO & FOOTER =====
  const infoY = Math.max(y + 2, 242);
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, infoY, contentW, 24, 3, 3, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('Información importante para tu excursión:', margin + 5, infoY + 6.5);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    '• Presentá este voucher digital o impreso junto con tu documento al momento del embarque.',
    margin + 5,
    infoY + 12
  );
  doc.text(
    `• Para reprogramar o consultar tu reserva ingresá a nuestra web ("Mi Reserva") con tu código ${code} y tu apellido.`,
    margin + 5,
    infoY + 16.5
  );
  doc.text(
    '• Horario exacto de pick-up coordinado por WhatsApp (+54 9 2944 71-2818) el día previo a la salida.',
    margin + 5,
    infoY + 21
  );

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(7.5);
  doc.text(
    `Emitido por Grupo Visión Bariloche EVT (Legajo 12044) · ${new Date().toLocaleString('es-AR')}`,
    pageW / 2,
    286,
    { align: 'center' }
  );

  const safeFileCode = code.replace(/[^A-Za-z0-9_-]/g, '');
  doc.save(`Voucher_${safeFileCode || 'GrupoVision'}.pdf`);
}
