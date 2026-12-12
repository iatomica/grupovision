export type KioskLang = 'es' | 'pt' | 'en';

export interface KioskDict {
  brandSub: string;
  attractEyebrow: string;
  attractTitle: string;
  attractSubtitle: string;
  attractCta: string;
  attractChooseLang: string;
  attractFrom: string;
  online: string;
  offline: string;
  offlineBannerTitle: string;
  offlineBannerSub: string;
  cancelRestart: string;
  staff: string;
  step1: string;
  step2: string;
  step3: string;
  step4: string;
  step1Title: string;
  step1Sub: string;
  catAll: string;
  catLakes: string;
  catMountain: string;
  catClassic: string;
  nextDeparture: string;
  adultRate: string;
  selected: string;
  selectExcursion: string;
  step2Title: string;
  step2Sub: string;
  chooseDate: string;
  moreDates: string;
  chooseShift: string;
  spotsLeft: string;
  soldOut: string;
  notOperating: string;
  advanceRequired: string;
  passengersTitle: string;
  adults: string;
  adultsSub: string;
  children: string;
  childrenSub: string;
  seniors: string;
  seniorsSub: string;
  infants: string;
  infantsSub: string;
  freeLabel: string;
  maxCapacityReached: string;
  step3Title: string;
  step3Sub: string;
  fullName: string;
  fullNamePlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  dni: string;
  dniPlaceholder: string;
  pickup: string;
  pickupPlaceholder: string;
  companionsToggle: string;
  addCompanion: string;
  companionNamePlaceholder: string;
  notes: string;
  notesPlaceholder: string;
  step4Title: string;
  step4Sub: string;
  payCardCta: string;
  payCardOffline: string;
  payCounterCta: string;
  payCounterSub: string;
  back: string;
  next: string;
  summaryTitle: string;
  excursionLabel: string;
  dateShiftLabel: string;
  paxLabel: string;
  pickupLabel: string;
  subtotal: string;
  discount: string;
  total: string;
  idleTitle: string;
  idleSubtitle: string;
  idleContinue: string;
  idleRestart: string;
  successPaidBadge: string;
  successCounterBadge: string;
  successTitle: string;
  successEmailNotice: string;
  successCounterNotice: string;
  qrTitle: string;
  qrSub: string;
  doneNewCustomer: string;
  needMoreTime: string;
  returningHomeIn: string;
  capacityConflictBanner: string;
  cartEmptyPrompt: string;
  cartViewDetails: string;
  cartHideDetails: string;
  cartStepOf: string;
  payNowShort: string;
  fullscreenEnter: string;
  fullscreenExit: string;
  whoIsTravelingTitle: string;
  whoIsTravelingSub: string;
  childReducedBadge: string;
  seniorSpecialBadge: string;
  freeBadge: string;
  standardRateTag: string;
  totalForGroup: string;
  notEnoughSpotsForGroup: string;
  adjustPaxInStep2: string;
  slotCapacityWarning: string;
  exploreTourCta: string;
  photosLabel: string;
  modalAboutTitle: string;
  modalHighlightsTitle: string;
  modalIncludesTitle: string;
  modalNotIncludesTitle: string;
  modalAdditionalInfoTitle: string;
  modalFaqTitle: string;
  modalDuration: string;
  modalDifficulty: string;
  modalDeparture: string;
  modalRecommendedFor: string;
  modalAddToCart: string;
  modalInCart: string;
  modalBookNowCta: string;
  modalTariffsTitle: string;
  modalClose: string;
  modalPrevTour: string;
  modalNextTour: string;
  modalTourCounterOf: string;
}

export const KIOSK_TRANSLATIONS: Record<KioskLang, KioskDict> = {
  es: {
    brandSub: 'GRUPO VISIÓN BARILOCHE · EVT LEGAJO 12044',
    attractEyebrow: 'EXCURSIONES OFICIALES EN PATAGONIA',
    attractTitle: 'Descubrí Bariloche y reservá en 1 minuto',
    attractSubtitle: 'Disponibilidad en vivo, confirmación inmediata y voucher directo a tu email.',
    attractCta: 'Tocá para explorar y reservar',
    attractChooseLang: 'Elegí tu idioma para comenzar',
    attractFrom: 'Desde',
    online: 'En línea',
    offline: 'Sin conexión',
    offlineBannerTitle: 'Sin conexión a internet — reconectando automáticamente...',
    offlineBannerSub: 'El pago online con tarjeta está pausado hasta recuperar señal. Si necesitás ayuda, acercate a recepción.',
    cancelRestart: 'Inicio',
    staff: 'Staff',
    step1: '1. Pasajeros y Excursión',
    step2: '2. Fecha y Horario',
    step3: '3. Tus Datos',
    step4: '4. Pago',
    step1Title: 'Elegí tus pasajeros y la excursión',
    step1Sub: 'Indicá quiénes viajan para ver al instante el precio real con tarifas de menores, jubilados e infantes gratis.',
    catAll: 'Todas',
    catLakes: 'Lagos & Barco',
    catMountain: 'Montaña & Nieve',
    catClassic: 'Clásicas',
    nextDeparture: 'Próxima salida',
    adultRate: 'Tarifa Adulto',
    selected: 'Seleccionada',
    selectExcursion: 'Elegir fecha y cupos',
    step2Title: 'Elegí fecha, horario y cantidad de pasajeros',
    step2Sub: 'Los cupos se actualizan en tiempo real con nuestra flota.',
    chooseDate: 'Fecha de salida',
    moreDates: 'Otra fecha',
    chooseShift: 'Horario / Turno disponible',
    spotsLeft: 'lugares disponibles',
    soldOut: 'Agotado',
    notOperating: 'Sin salida este día',
    advanceRequired: 'Requiere reserva anticipada',
    passengersTitle: 'Cantidad de pasajeros',
    adults: 'Adultos',
    adultsSub: 'Tarifa general',
    children: 'Menores',
    childrenSub: '4 a 11 años',
    seniors: 'Jubilados / Senior',
    seniorsSub: 'Tarifa especial',
    infants: 'Infantes',
    infantsSub: 'Menores de 4 años',
    freeLabel: 'Sin cargo',
    maxCapacityReached: 'Alcanzaste el máximo de lugares disponibles para este turno.',
    step3Title: 'Tus datos para emitir el voucher',
    step3Sub: 'Te enviaremos el comprobante oficial por email al instante.',
    fullName: 'Nombre y Apellido del Titular *',
    fullNamePlaceholder: 'Ej: Mariana López',
    phone: 'WhatsApp / Teléfono *',
    phonePlaceholder: 'Ej: +54 9 11 4455-6677',
    email: 'Email (para recibir tu voucher) *',
    emailPlaceholder: 'ejemplo@gmail.com',
    dni: 'DNI / Pasaporte (opcional)',
    dniPlaceholder: 'Ej: 34819002',
    pickup: 'Hotel / Punto de Encuentro',
    pickupPlaceholder: 'Nombre de tu hotel o San Martín 398',
    companionsToggle: 'Cargar nombres de acompañantes (opcional)',
    addCompanion: '+ Sumar acompañante',
    companionNamePlaceholder: 'Nombre y apellido',
    notes: 'Comentarios especiales (opcional)',
    notesPlaceholder: 'Ej: Silla de bebé, movilidad reducida, dieta...',
    step4Title: 'Revisá tu reserva y elegí cómo abonar',
    step4Sub: 'Verificá todos los datos antes de confirmar.',
    payCardCta: 'PAGAR CON TARJETA (CRÉDITO / DÉBITO)',
    payCardOffline: 'Pago con tarjeta no disponible sin conexión',
    payCounterCta: 'Reservar y pagar en Recepción / Agencia',
    payCounterSub: 'Genera tu código de reserva para abonar en efectivo o mostrador.',
    back: 'Volver',
    next: 'Continuar',
    summaryTitle: 'TU RESERVA',
    excursionLabel: 'Excursión',
    dateShiftLabel: 'Fecha y Turno',
    paxLabel: 'Pasajeros',
    pickupLabel: 'Pick-up',
    subtotal: 'Subtotal',
    discount: 'Descuento Staff',
    total: 'TOTAL ARS',
    idleTitle: '¿Seguís ahí?',
    idleSubtitle: 'Por tu privacidad, esta pantalla se reiniciará y borrará los datos ingresados automáticamente.',
    idleContinue: 'Sí, continuar mi reserva',
    idleRestart: 'Reiniciar ahora',
    successPaidBadge: 'PAGO APROBADO · RESERVA CONFIRMADA',
    successCounterBadge: 'RESERVA REGISTRADA · PAGO EN RECEPCIÓN',
    successTitle: '¡Todo listo para tu excursión!',
    successEmailNotice: 'Enviamos tu voucher oficial al correo registrado.',
    successCounterNotice: 'Presentá este código en recepción o en San Martín 398 para completar el pago.',
    qrTitle: 'Llevá tu comprobante en tu celular',
    qrSub: 'Escaneá el QR con tu cámara para abrir tu reserva en WhatsApp.',
    doneNewCustomer: 'Listo · Finalizar',
    needMoreTime: '+30s más',
    returningHomeIn: 'Volviendo al inicio en',
    capacityConflictBanner: 'Los cupos de ese turno se agotaron recién. Elegí otro horario o fecha (tus datos siguen guardados).',
    cartEmptyPrompt: 'Elegí una excursión para comenzar',
    cartViewDetails: 'Ver detalle',
    cartHideDetails: 'Ocultar',
    cartStepOf: 'Paso',
    payNowShort: 'Pagar',
    fullscreenEnter: 'Pantalla completa',
    fullscreenExit: 'Salir pantalla completa',
    whoIsTravelingTitle: '¿Cuántos y quiénes viajan?',
    whoIsTravelingSub: 'Algunos tipos de pasajero tienen tarifa reducida y los infantes viajan sin cargo.',
    childReducedBadge: 'Tarifa diferencial',
    seniorSpecialBadge: 'Tarifa especial',
    freeBadge: 'GRATIS · $0',
    standardRateTag: 'Tarifa general',
    totalForGroup: 'Total para',
    notEnoughSpotsForGroup: 'Faltan lugares para tu grupo',
    adjustPaxInStep2: 'Modificar pasajeros',
    slotCapacityWarning: 'Este turno tiene menos cupos disponibles que tu grupo. Elegí otro horario/fecha o ajustá los pasajeros.',
    exploreTourCta: 'Ver fotos e info',
    photosLabel: 'fotos',
    modalAboutTitle: 'Sobre esta experiencia',
    modalHighlightsTitle: 'Puntos destacados',
    modalIncludesTitle: '¿Qué incluye?',
    modalNotIncludesTitle: 'No incluye',
    modalAdditionalInfoTitle: 'Itinerario e información útil',
    modalFaqTitle: 'Preguntas frecuentes',
    modalDuration: 'Duración',
    modalDifficulty: 'Dificultad',
    modalDeparture: 'Salida habitual',
    modalRecommendedFor: 'Ideal para',
    modalAddToCart: 'Agregar a mi reserva',
    modalInCart: 'Ya en tu reserva',
    modalBookNowCta: 'Elegir fecha y horario',
    modalTariffsTitle: 'Pasajeros y tarifas para tu grupo',
    modalClose: 'Cerrar',
    modalPrevTour: 'Anterior',
    modalNextTour: 'Siguiente',
    modalTourCounterOf: 'de'
  },
  pt: {
    brandSub: 'GRUPO VISIÓN BARILOCHE · AGÊNCIA OFICIAL 12044',
    attractEyebrow: 'PASSEIOS OFICIAIS NA PATAGÔNIA',
    attractTitle: 'Descubra Bariloche e reserve em 1 minuto',
    attractSubtitle: 'Disponibilidade em tempo real, confirmação imediata e voucher no seu e-mail.',
    attractCta: 'Toque para explorar e reservar',
    attractChooseLang: 'Escolha seu idioma para começar',
    attractFrom: 'A partir de',
    online: 'Online',
    offline: 'Sem conexão',
    offlineBannerTitle: 'Sem conexão com a internet — reconectando...',
    offlineBannerSub: 'O pagamento online com cartão está pausado. Se precisar de ajuda, procure a recepção.',
    cancelRestart: 'Início',
    staff: 'Staff',
    step1: '1. Passageiros e Passeio',
    step2: '2. Data e Horário',
    step3: '3. Seus Dados',
    step4: '4. Pagamento',
    step1Title: 'Escolha os passageiros e o passeio',
    step1Sub: 'Informe quem vai viajar para ver na hora o valor real com tarifas para crianças, idosos e bebês grátis.',
    catAll: 'Todos',
    catLakes: 'Lagos & Barco',
    catMountain: 'Montanha & Neve',
    catClassic: 'Clássicos',
    nextDeparture: 'Próxima saída',
    adultRate: 'Tarifa Adulto',
    selected: 'Selecionado',
    selectExcursion: 'Escolher data e vagas',
    step2Title: 'Escolha a data, horário e passageiros',
    step2Sub: 'Vagas atualizadas em tempo real com nossa frota.',
    chooseDate: 'Data de saída',
    moreDates: 'Outra data',
    chooseShift: 'Horário disponível',
    spotsLeft: 'vagas disponíveis',
    soldOut: 'Esgotado',
    notOperating: 'Sem saída neste dia',
    advanceRequired: 'Requer reserva antecipada',
    passengersTitle: 'Quantidade de passageiros',
    adults: 'Adultos',
    adultsSub: 'Tarifa geral',
    children: 'Crianças',
    childrenSub: '4 a 11 anos',
    seniors: 'Idosos / Senior',
    seniorsSub: 'Tarifa especial',
    infants: 'Bebês',
    infantsSub: 'Menores de 4 anos',
    freeLabel: 'Cortesia',
    maxCapacityReached: 'Você atingiu o limite de vagas disponíveis neste turno.',
    step3Title: 'Seus dados para emitir o voucher',
    step3Sub: 'Enviaremos o comprovante oficial imediatamente para o seu e-mail.',
    fullName: 'Nome Completo do Titular *',
    fullNamePlaceholder: 'Ex: Mariana Silva',
    phone: 'WhatsApp / Telefone *',
    phonePlaceholder: 'Ex: +55 11 99999-8888',
    email: 'E-mail (para receber seu voucher) *',
    emailPlaceholder: 'exemplo@gmail.com',
    dni: 'Passaporte / RG (opcional)',
    dniPlaceholder: 'Ex: BR123456',
    pickup: 'Hotel / Ponto de Encontro',
    pickupPlaceholder: 'Nome do seu hotel ou San Martín 398',
    companionsToggle: 'Informar nomes dos acompanhantes (opcional)',
    addCompanion: '+ Adicionar acompanhante',
    companionNamePlaceholder: 'Nome completo',
    notes: 'Observações especiais (opcional)',
    notesPlaceholder: 'Ex: Cadeirinha infantil, mobilidade reduzida...',
    step4Title: 'Revise sua reserva e escolha como pagar',
    step4Sub: 'Confira todos os detalhes antes de finalizar.',
    payCardCta: 'PAGAR COM CARTÃO (CRÉDITO / DÉBITO)',
    payCardOffline: 'Pagamento com cartão indisponível offline',
    payCounterCta: 'Reservar e pagar na Recepção / Agência',
    payCounterSub: 'Gera seu código de reserva para pagamento no balcão.',
    back: 'Voltar',
    next: 'Continuar',
    summaryTitle: 'SUA RESERVA',
    excursionLabel: 'Passeio',
    dateShiftLabel: 'Data e Turno',
    paxLabel: 'Passageiros',
    pickupLabel: 'Embarque',
    subtotal: 'Subtotal',
    discount: 'Desconto Staff',
    total: 'TOTAL ARS',
    idleTitle: 'Você ainda está aí?',
    idleSubtitle: 'Por segurança, esta tela será reiniciada e os dados informados serão apagados automaticamente.',
    idleContinue: 'Sim, continuar reserva',
    idleRestart: 'Reiniciar agora',
    successPaidBadge: 'PAGAMENTO APROVADO · RESERVA CONFIRMADA',
    successCounterBadge: 'RESERVA REGISTRADA · PAGAMENTO NA RECEPÇÃO',
    successTitle: 'Tudo pronto para o seu passeio!',
    successEmailNotice: 'Enviamos seu voucher oficial para o e-mail informado.',
    successCounterNotice: 'Apresente este código na recepção ou em San Martín 398 para concluir o pagamento.',
    qrTitle: 'Leve o comprovante no seu celular',
    qrSub: 'Escaneie o QR com sua câmera para abrir sua reserva no WhatsApp.',
    doneNewCustomer: 'Pronto · Finalizar',
    needMoreTime: '+30s extras',
    returningHomeIn: 'Voltando ao início em',
    capacityConflictBanner: 'As vagas deste turno acabaram agora. Escolha outro horário ou data (seus dados continuam salvos).',
    cartEmptyPrompt: 'Escolha um passeio para começar',
    cartViewDetails: 'Ver resumo',
    cartHideDetails: 'Fechar',
    cartStepOf: 'Etapa',
    payNowShort: 'Pagar',
    fullscreenEnter: 'Tela cheia',
    fullscreenExit: 'Sair da tela cheia',
    whoIsTravelingTitle: 'Quantos e quem vai viajar?',
    whoIsTravelingSub: 'Alguns tipos de passageiro têm tarifa diferenciada e bebês viajam grátis.',
    childReducedBadge: 'Tarifa reduzida',
    seniorSpecialBadge: 'Tarifa especial',
    freeBadge: 'GRÁTIS · $0',
    standardRateTag: 'Tarifa geral',
    totalForGroup: 'Total para',
    notEnoughSpotsForGroup: 'Vagas insuficientes para seu grupo',
    adjustPaxInStep2: 'Alterar passageiros',
    slotCapacityWarning: 'Este horário tem menos vagas do que seu grupo. Escolha outro horário/data ou ajuste os passageiros.',
    exploreTourCta: 'Ver fotos e info',
    photosLabel: 'fotos',
    modalAboutTitle: 'Sobre esta experiência',
    modalHighlightsTitle: 'Destaques do passeio',
    modalIncludesTitle: 'O que está incluído?',
    modalNotIncludesTitle: 'Não inclui',
    modalAdditionalInfoTitle: 'Roteiro e informações úteis',
    modalFaqTitle: 'Perguntas frequentes',
    modalDuration: 'Duração',
    modalDifficulty: 'Dificuldade',
    modalDeparture: 'Saída habitual',
    modalRecommendedFor: 'Recomendado para',
    modalAddToCart: 'Adicionar à reserva',
    modalInCart: 'Já na sua reserva',
    modalBookNowCta: 'Escolher data e horário',
    modalTariffsTitle: 'Passageiros e tarifas para seu grupo',
    modalClose: 'Fechar',
    modalPrevTour: 'Anterior',
    modalNextTour: 'Próximo',
    modalTourCounterOf: 'de'
  },
  en: {
    brandSub: 'GRUPO VISIÓN BARILOCHE · OFFICIAL EVT 12044',
    attractEyebrow: 'OFFICIAL PATAGONIA TOURS',
    attractTitle: 'Explore Bariloche & book in 1 minute',
    attractSubtitle: 'Live seat availability, instant confirmation & voucher sent straight to your email.',
    attractCta: 'Tap to explore & book tours',
    attractChooseLang: 'Choose your language to start',
    attractFrom: 'From',
    online: 'Online',
    offline: 'Offline',
    offlineBannerTitle: 'No internet connection — reconnecting automatically...',
    offlineBannerSub: 'Online card payments are paused until signal returns. Please ask the front desk if you need assistance.',
    cancelRestart: 'Home',
    staff: 'Staff',
    step1: '1. Guests & Tour',
    step2: '2. Date & Time',
    step3: '3. Your Details',
    step4: '4. Payment',
    step1Title: 'Select your guests & Bariloche tour',
    step1Sub: 'Set who is traveling first to see live group totals including child/senior rates & free infants.',
    catAll: 'All Tours',
    catLakes: 'Lakes & Boat',
    catMountain: 'Mountain & Snow',
    catClassic: 'Classics',
    nextDeparture: 'Next departure',
    adultRate: 'Adult Rate',
    selected: 'Selected',
    selectExcursion: 'Choose Date & Seats',
    step2Title: 'Select date, departure time & guests',
    step2Sub: 'Seat availability updates live with our local fleet.',
    chooseDate: 'Departure Date',
    moreDates: 'Other date',
    chooseShift: 'Available Departure',
    spotsLeft: 'seats left',
    soldOut: 'Sold out',
    notOperating: 'Not operating',
    advanceRequired: 'Advance notice required',
    passengersTitle: 'Number of guests',
    adults: 'Adults',
    adultsSub: 'Standard rate',
    children: 'Children',
    childrenSub: 'Ages 4 to 11',
    seniors: 'Seniors',
    seniorsSub: 'Senior rate',
    infants: 'Infants',
    infantsSub: 'Under 4 years',
    freeLabel: 'Free',
    maxCapacityReached: 'Maximum available seats reached for this departure.',
    step3Title: 'Guest details for your official voucher',
    step3Sub: 'We will email your booking confirmation immediately.',
    fullName: 'Lead Guest Full Name *',
    fullNamePlaceholder: 'e.g. Sarah Connor',
    phone: 'WhatsApp / Phone *',
    phonePlaceholder: 'e.g. +1 555 234 5678',
    email: 'Email (to receive your voucher) *',
    emailPlaceholder: 'name@example.com',
    dni: 'Passport / ID (optional)',
    dniPlaceholder: 'e.g. P12345678',
    pickup: 'Hotel / Pick-up Point',
    pickupPlaceholder: 'Your hotel name or San Martín 398',
    companionsToggle: 'Add companion names (optional)',
    addCompanion: '+ Add guest name',
    companionNamePlaceholder: 'Full name',
    notes: 'Special requests (optional)',
    notesPlaceholder: 'e.g. Child seat, accessibility needs...',
    step4Title: 'Review your booking & choose payment',
    step4Sub: 'Please verify all details before confirming.',
    payCardCta: 'PAY BY CARD (CREDIT / DEBIT)',
    payCardOffline: 'Card payment unavailable offline',
    payCounterCta: 'Reserve & pay at Front Desk / Agency',
    payCounterSub: 'Creates a reservation code to pay in cash or at the desk.',
    back: 'Back',
    next: 'Continue',
    summaryTitle: 'YOUR BOOKING',
    excursionLabel: 'Tour',
    dateShiftLabel: 'Date & Time',
    paxLabel: 'Guests',
    pickupLabel: 'Pick-up',
    subtotal: 'Subtotal',
    discount: 'Staff Discount',
    total: 'TOTAL ARS',
    idleTitle: 'Are you still there?',
    idleSubtitle: 'For your privacy, this kiosk will reset and clear all entered data automatically.',
    idleContinue: 'Yes, continue my booking',
    idleRestart: 'Reset now',
    successPaidBadge: 'PAYMENT APPROVED · BOOKING CONFIRMED',
    successCounterBadge: 'BOOKING SAVED · PAY AT FRONT DESK',
    successTitle: 'You are all set for your tour!',
    successEmailNotice: 'Your official voucher has been sent to your email.',
    successCounterNotice: 'Show this code at the hotel front desk or San Martín 398 to complete payment.',
    qrTitle: 'Take your booking on your phone',
    qrSub: 'Scan the QR with your phone camera to open your confirmation on WhatsApp.',
    doneNewCustomer: 'Done · Finish',
    needMoreTime: '+30s more',
    returningHomeIn: 'Returning to home in',
    capacityConflictBanner: 'Seats for that departure just sold out. Please pick another time or date (your details are saved).',
    cartEmptyPrompt: 'Pick a tour to start your booking',
    cartViewDetails: 'View cart',
    cartHideDetails: 'Hide',
    cartStepOf: 'Step',
    payNowShort: 'Pay',
    fullscreenEnter: 'Fullscreen',
    fullscreenExit: 'Exit fullscreen',
    whoIsTravelingTitle: 'Who is traveling?',
    whoIsTravelingSub: 'Some guest types get reduced fares and infants travel free of charge.',
    childReducedBadge: 'Reduced fare',
    seniorSpecialBadge: 'Special fare',
    freeBadge: 'FREE · $0',
    standardRateTag: 'Standard fare',
    totalForGroup: 'Total for',
    notEnoughSpotsForGroup: 'Not enough seats for group',
    adjustPaxInStep2: 'Edit guests',
    slotCapacityWarning: 'This departure has fewer seats than your group. Pick another time/date or adjust your guest count.',
    exploreTourCta: 'Explore photos & info',
    photosLabel: 'photos',
    modalAboutTitle: 'About this experience',
    modalHighlightsTitle: 'Tour highlights',
    modalIncludesTitle: 'What is included?',
    modalNotIncludesTitle: 'Not included',
    modalAdditionalInfoTitle: 'Itinerary & useful info',
    modalFaqTitle: 'Frequently asked questions',
    modalDuration: 'Duration',
    modalDifficulty: 'Difficulty',
    modalDeparture: 'Typical departure',
    modalRecommendedFor: 'Recommended for',
    modalAddToCart: 'Add to booking',
    modalInCart: 'In your booking',
    modalBookNowCta: 'Pick date & time',
    modalTariffsTitle: 'Guests & rates for your group',
    modalClose: 'Close',
    modalPrevTour: 'Previous',
    modalNextTour: 'Next',
    modalTourCounterOf: 'of'
  }
};
