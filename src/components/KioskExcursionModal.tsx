import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  Mountain,
  Users,
  Calendar,
  Check,
  CheckCircle2,
  XCircle,
  Sparkles,
  HelpCircle,
  Info,
  ShoppingBag,
  ArrowRight,
  Camera,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Excursion } from '../data/excursionsData';
import { KioskDict, KioskLang } from '../data/kioskTranslations';
import { getExcursionContent } from '../data/translations';

export interface KioskExcursionPricing {
  adultPrice: number;
  childPrice: number;
  seniorPrice: number;
  infantPrice: number;
  hasChildSpecial: boolean;
  hasSeniorSpecial: boolean;
  childIsFree: boolean;
  seniorIsFree: boolean;
  groupSubtotal: number;
  groupSavings: number;
}

interface KioskExcursionModalProps {
  excursion: Excursion | null;
  lang: KioskLang;
  t: KioskDict;
  isSelectedInCart: boolean;
  pax: {
    adults: number;
    children: number;
    seniors: number;
    infants: number;
  };
  pricing: KioskExcursionPricing | null;
  nextDepartureLabel?: string | null;
  nextDepartureFitsGroup?: boolean;
  onClose: () => void;
  onAddToCart: (ex: Excursion) => void;
  onAddAndProceed: (ex: Excursion) => void;
}

export const KioskExcursionModal: React.FC<KioskExcursionModalProps> = ({
  excursion,
  lang,
  t,
  isSelectedInCart,
  pax,
  pricing,
  nextDepartureLabel,
  nextDepartureFitsGroup = true,
  onClose,
  onAddToCart,
  onAddAndProceed
}) => {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showAdditionalInfo, setShowAdditionalInfo] = useState(false);

  // Reset gallery & accordion state whenever a different excursion opens
  useEffect(() => {
    setActivePhotoIdx(0);
    setOpenFaqIdx(0);
    setShowAdditionalInfo(false);
  }, [excursion?.id]);

  // Deduplicated photo gallery
  const photos = useMemo(() => {
    if (!excursion) return [];
    const list = [excursion.image, ...(excursion.gallery || [])];
    return list.filter((u, idx, arr) => Boolean(u && u.trim()) && arr.indexOf(u) === idx);
  }, [excursion]);

  const totalGuests = pax.adults + pax.children + pax.seniors + pax.infants;

  const paxSummaryLine = useMemo(() => {
    const parts: string[] = [];
    if (pax.adults > 0) parts.push(`${pax.adults} ${t.adults}`);
    if (pax.children > 0) parts.push(`${pax.children} ${t.children}`);
    if (pax.seniors > 0) parts.push(`${pax.seniors} ${t.seniors}`);
    if (pax.infants > 0) parts.push(`${pax.infants} ${t.infants}`);
    return parts.join(' · ');
  }, [pax, t]);

  if (!excursion || !pricing) return null;

  const content = getExcursionContent(excursion, lang);
  const currentPhoto = photos[activePhotoIdx] || excursion.image;

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIdx((prev) => (prev + 1) % photos.length);
  };

  return (
    <AnimatePresence>
      <div
        onClick={onClose}
        className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-md"
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 32, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 32, scale: 0.97 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className="bg-white text-slate-900 rounded-t-3xl sm:rounded-3xl max-w-4xl w-full max-h-[94dvh] sm:max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
        >
          {/* ============================================================= */}
          {/* SCROLLABLE EXPLORATION BODY (GALLERY + FULL DETAILS)          */}
          {/* ============================================================= */}
          <div className="flex-1 overflow-y-auto overscroll-contain">
            {/* HERO PHOTO GALLERY */}
            <div className="relative h-60 sm:h-72 md:h-80 w-full bg-slate-900 overflow-hidden">
              <img
                src={currentPhoto}
                alt={content.title}
                className="w-full h-full object-cover transition-all duration-300"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/excursiones/circuito-chico.webp';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-slate-950/35" />

              {/* Top Overlay: Category, Promo, Photo Count & Close */}
              <div className="absolute top-3 inset-x-3 sm:top-4 sm:inset-x-4 flex items-start justify-between gap-2 z-10">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-3 py-1 rounded-full bg-[#00A896] text-white text-[11px] font-mono font-bold uppercase tracking-wider shadow-md">
                    {excursion.category}
                  </span>
                  {excursion.promoBadge && (
                    <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-mono font-black shadow-md">
                      {excursion.promoBadge}
                    </span>
                  )}
                  {photos.length > 1 && (
                    <span className="px-2.5 py-1 rounded-full bg-slate-950/75 text-white text-[11px] font-mono font-bold backdrop-blur-xs border border-white/15 inline-flex items-center gap-1">
                      <Camera className="w-3.5 h-3.5 text-[#00A896]" />
                      <span>
                        {activePhotoIdx + 1} / {photos.length}
                      </span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.modalClose}
                  className="w-11 h-11 rounded-2xl bg-slate-950/75 hover:bg-slate-950 text-white border border-white/20 backdrop-blur-xs flex items-center justify-center cursor-pointer active:scale-95 shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Prev / Next Gallery Arrows */}
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevPhoto}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-2xl bg-slate-950/65 hover:bg-slate-950/90 text-white border border-white/20 backdrop-blur-xs flex items-center justify-center cursor-pointer active:scale-95 z-10"
                    aria-label="Foto anterior"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPhoto}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-2xl bg-slate-950/65 hover:bg-slate-950/90 text-white border border-white/20 backdrop-blur-xs flex items-center justify-center cursor-pointer active:scale-95 z-10"
                    aria-label="Foto siguiente"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              {/* Bottom Hero Title Overlay */}
              <div className="absolute bottom-3 inset-x-4 sm:bottom-4 sm:inset-x-6 z-10 space-y-1.5">
                <h2 className="text-xl sm:text-3xl font-black text-white leading-tight drop-shadow-md">
                  {content.title}
                </h2>
                {nextDepartureLabel && (
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold backdrop-blur-xs ${
                      nextDepartureFitsGroup
                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/35'
                        : 'bg-amber-500/30 text-amber-100 border border-amber-400/40'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{nextDepartureLabel}</span>
                  </div>
                )}
              </div>
            </div>

            {/* CLICKABLE THUMBNAIL STRIP (WHEN > 1 PHOTO) */}
            {photos.length > 1 && (
              <div className="px-4 sm:px-6 py-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2 overflow-x-auto">
                {photos.map((url, idx) => {
                  const active = idx === activePhotoIdx;
                  return (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      className={`relative w-16 h-12 sm:w-20 sm:h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        active
                          ? 'border-[#00A896] ring-2 ring-[#00A896]/40 scale-105'
                          : 'border-transparent opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`${content.title} ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            '/images/excursiones/circuito-chico.webp';
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* MAIN CONTENT BODY */}
            <div className="p-5 sm:p-7 space-y-6">
              {/* QUICK FACTS STRIP */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#00A896] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                      {t.modalDuration}
                    </div>
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {excursion.duration}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                  <Mountain className="w-4 h-4 text-[#00A896] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                      {t.modalDifficulty}
                    </div>
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {excursion.difficulty}
                    </div>
                  </div>
                </div>

                {content.departureTime && (
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-[#00A896] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                        {t.modalDeparture}
                      </div>
                      <div className="text-xs font-extrabold text-slate-900 truncate">
                        {content.departureTime}
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-[#00A896] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                      Guía
                    </div>
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {excursion.hasEnglishGuide !== false ? 'ES / PT / EN' : 'ES / PT'}
                    </div>
                  </div>
                </div>
              </div>

              {/* ABOUT & FULL DETAILS */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#00A896]" />
                  <span>{t.modalAboutTitle}</span>
                </h3>
                <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                  {content.description}
                </p>
                {content.fullDetails && content.fullDetails.trim() !== content.description.trim() && (
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {content.fullDetails}
                  </p>
                )}
                {excursion.recommendedFor && (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900 font-medium">
                    <Users className="w-3.5 h-3.5 text-[#00A896] shrink-0" />
                    <span>
                      <strong>{t.modalRecommendedFor}:</strong> {excursion.recommendedFor}
                    </span>
                  </div>
                )}
              </div>

              {/* HIGHLIGHTS */}
              {content.highlights && content.highlights.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">
                    {t.modalHighlightsTitle}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {content.highlights.map((hl, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-xs text-slate-700 leading-snug"
                      >
                        <Check className="w-4 h-4 text-[#00A896] shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* INCLUDES & NOT INCLUDES */}
              {(content.includes?.length > 0 || content.notIncludes?.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {content.includes && content.includes.length > 0 && (
                    <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                      <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>{t.modalIncludesTitle}</span>
                      </h4>
                      <ul className="space-y-1.5 text-xs text-emerald-950">
                        {content.includes.map((inc, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-600 font-bold">✓</span>
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {content.notIncludes && content.notIncludes.length > 0 && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                        <XCircle className="w-4 h-4 text-rose-500" />
                        <span>{t.modalNotIncludesTitle}</span>
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        {content.notIncludes.map((ninc, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-rose-400 font-bold">✕</span>
                            <span>{ninc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* TARIFF BREAKDOWN FOR CONFIGURED GROUP */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    <span>{t.modalTariffsTitle}</span>
                  </h4>
                  <span className="text-[11px] font-mono text-slate-300">{paxSummaryLine}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-[10px] text-slate-400">{t.adults}</div>
                    <div className="font-black text-white mt-0.5">
                      ${pricing.adultPrice.toLocaleString('es-AR')}
                    </div>
                    {pax.adults > 0 && (
                      <div className="text-[10px] text-[#00A896] mt-0.5">× {pax.adults}</div>
                    )}
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-[10px] text-slate-400 truncate">
                      {t.children} ({excursion.childAgePolicy || t.childrenSub})
                    </div>
                    <div className="font-black text-amber-300 mt-0.5">
                      {pricing.childIsFree
                        ? t.freeLabel
                        : `$${pricing.childPrice.toLocaleString('es-AR')}`}
                    </div>
                    {pax.children > 0 && (
                      <div className="text-[10px] text-[#00A896] mt-0.5">× {pax.children}</div>
                    )}
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-[10px] text-slate-400 truncate">
                      {t.seniors} ({excursion.seniorPolicy || t.seniorsSub})
                    </div>
                    <div className="font-black text-indigo-300 mt-0.5">
                      {pricing.seniorIsFree
                        ? t.freeLabel
                        : `$${pricing.seniorPrice.toLocaleString('es-AR')}`}
                    </div>
                    {pax.seniors > 0 && (
                      <div className="text-[10px] text-[#00A896] mt-0.5">× {pax.seniors}</div>
                    )}
                  </div>

                  <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30">
                    <div className="text-[10px] text-emerald-200 truncate">
                      {t.infants} ({excursion.infantAgePolicy || t.infantsSub})
                    </div>
                    <div className="font-black text-emerald-300 mt-0.5">{t.freeBadge}</div>
                    {pax.infants > 0 && (
                      <div className="text-[10px] text-emerald-200 mt-0.5">× {pax.infants}</div>
                    )}
                  </div>
                </div>
              </div>

              {/* ADDITIONAL INFO / DETAILED ITINERARY (COLLAPSIBLE) */}
              {excursion.additionalInfo && excursion.additionalInfo.trim() && (
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowAdditionalInfo((prev) => !prev)}
                    className="w-full px-4 py-3.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <span className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                      <Info className="w-4 h-4 text-[#00A896]" />
                      <span>{t.modalAdditionalInfoTitle}</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 transition-transform ${
                        showAdditionalInfo ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {showAdditionalInfo && (
                    <div className="p-4 bg-white text-xs text-slate-600 leading-relaxed whitespace-pre-line border-t border-slate-200">
                      {excursion.additionalInfo}
                    </div>
                  )}
                </div>
              )}

              {/* FAQ ACCORDION */}
              {excursion.faq && excursion.faq.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-[#00A896]" />
                    <span>{t.modalFaqTitle}</span>
                  </h3>
                  <div className="space-y-2">
                    {excursion.faq.map((item, idx) => {
                      const isOpen = openFaqIdx === idx;
                      return (
                        <div
                          key={idx}
                          className="border border-slate-200 rounded-2xl overflow-hidden bg-white"
                        >
                          <button
                            type="button"
                            onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                            className="w-full px-4 py-3 text-left flex items-center justify-between gap-2 hover:bg-slate-50 cursor-pointer"
                          >
                            <span className="text-xs sm:text-sm font-bold text-slate-900">
                              {item.question}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                                isOpen ? 'rotate-180 text-[#00A896]' : ''
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <div className="px-4 pb-3.5 pt-1 text-xs text-slate-600 leading-relaxed whitespace-pre-line border-t border-slate-100">
                              {item.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ============================================================= */}
          {/* STICKY MODAL FOOTER: LIVE TOTAL + ADD TO CART / BOOK NOW      */}
          {/* ============================================================= */}
          <div className="shrink-0 bg-white border-t border-slate-200 px-4 sm:px-6 py-3.5 pb-safe shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.18)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-baseline sm:flex-col justify-between gap-1">
                <span className="text-[11px] font-mono text-slate-500">
                  {t.totalForGroup} <strong>{totalGuests} pax</strong>
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black font-mono text-slate-900">
                    ${pricing.groupSubtotal.toLocaleString('es-AR')}{' '}
                    <span className="text-xs font-bold text-slate-500">ARS</span>
                  </span>
                  {pricing.groupSavings > 0 && (
                    <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                      -${pricing.groupSavings.toLocaleString('es-AR')}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => onAddToCart(excursion)}
                  className={`flex-1 sm:flex-none px-4 py-3.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border-2 transition-all cursor-pointer active:scale-95 ${
                    isSelectedInCart
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                      : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-900'
                  }`}
                >
                  {isSelectedInCart ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <ShoppingBag className="w-4 h-4 text-[#00A896]" />
                  )}
                  <span>{isSelectedInCart ? t.modalInCart : t.modalAddToCart}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onAddAndProceed(excursion)}
                  className="flex-1 sm:flex-none px-5 py-3.5 rounded-2xl bg-[#00A896] hover:bg-[#028090] text-white font-black text-xs sm:text-sm shadow-lg shadow-[#00A896]/30 flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
                >
                  <span>{t.modalBookNowCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
