// Auto-generated Excursions Data from Grupo Visión Receptive Catalog

export interface ExcursionShift {
  id: string;
  name: string;          // Ej: "Turno Mañana"
  time: string;          // Ej: "09:00 hs"
  totalCapacity: number; // Ej: 15
  availableSpots: number;// Ej: 4
  enabled: boolean;      // true / false
}

export interface ExcursionTranslations {
  title?: string;
  description?: string;
  fullDetails?: string;
  highlights?: string[];
  includes?: string[];
  notIncludes?: string[];
  departureTime?: string;
}

export interface Excursion {
  id: string;
  title: string;
  category: 'Tradicional' | 'Aventura' | 'Navegación' | 'Experiencias' | 'Traslados' | 'Invierno' | 'Verano' | 'Alquileres' | 'Fuera de Temporada';
  season: 'Todo el Año' | 'Invierno' | 'Verano';
  duration: string;
  departureTime?: string;
  difficulty: 'Fácil' | 'Moderado' | 'Desafiante';
  image: string;
  description: string;
  fullDetails: string;
  highlights: string[];
  includes: string[];
  notIncludes?: string[];
  additionalInfo?: string;
  faq?: { question: string; answer: string }[];
  recommendedFor: string;
  priceNum: number;        // Tarifa base en ARS para Español y Portugués
  priceChild?: number;     // Tarifa reducida/diferenciada en ARS para Menores (opcional)
  childAgePolicy?: string; // Política/Rango de edad de menores (ej: "4 a 11 años")
  priceSenior?: number;    // Tarifa reducida/diferenciada en ARS para Jubilados (opcional)
  seniorPolicy?: string;   // Política/acreditación de jubilados (ej: "Jubilados con carnet / DNI argentino")
  infantAgePolicy?: string;// Política menores de 4 años (default: "Menores de 4 años sin cargo")
  hasEnglishGuide?: boolean; // Indica si ofrece guía bilingüe en inglés (default: false si no se especifica precio)
  priceEnglish?: number;   // Tarifa diferenciada en ARS para Inglés (guía bilingüe)
  isPublished?: boolean;   // Toggle ON/OFF para publicar en la web o dejar en borrador (default: true)
  gallery?: string[];      // Galería de fotos adicionales de la excursión
  operatingDays?: number[];// Días de la semana que opera (0=Dom, 1=Lun, ..., 6=Sáb). Default: [0,1,2,3,4,5,6]
  blockedDates?: string[]; // Fechas específicas bloqueadas o cerradas (formato YYYY-MM-DD)
  minBookingAdvanceHours?: number; // Horas mínimas de anticipación requeridas para contratar online (default: 24)
  rescheduleMinHours?: number; // Horas mínimas antes de la salida para reprogramar online (default: 24)
  maxReschedules?: number;     // Máximo de reprogramaciones online por voucher (default: 2; 0 = deshabilitado)
  refundMinHours?: number;     // Horas mínimas antes de la salida para solicitar reembolso online (default: 48; 0 = deshabilitado)
  shifts?: ExcursionShift[]; // Turnos y cupos configurables por el Admin
  translations?: {
    en?: ExcursionTranslations;
    pt?: ExcursionTranslations;
  };
  discountPercent?: number;
  promoBadge?: string;
  isFeatured?: boolean;
  customNote?: string;
}

export const EXCURSIONS_DATA: Excursion[] = [
  {
    "id": "refugio-roca-negra",
    "title": "Roca Negra —Travesia en  4x4, Raquetas de Nieve y Fondue",
    "category": "Invierno",
    "season": "Invierno",
    "duration": "Día Completo (8h)",
    "difficulty": "Fácil",
    "image": "/images/excursiones/refugio-roca-negra.webp",
    "description": "Descubrí la cara invernal del Cerro López en una experiencia de día completo que combina ascenso en Land Rover 4x4, caminata con raquetas de nieve y fondue en el refugio Roca Negra. Una propuesta ideal para disfrutar la nieve, los bosques y las vistas de la Cordillera.",
    "fullDetails": "Roca Negra es una experiencia diurna pensada para disfrutar la nieve y los paisajes del Cerro López sin necesidad de tener experiencia previa. La aventura comienza con el traslado desde Bariloche hasta la base del cerro, donde subirás en vehículos Land Rover 4x4 por caminos de montaña rodeados de bosque nativo.\n\nAl llegar al área del refugio, recibirás las raquetas de nieve para realizar una caminata guiada por senderos nevados. El recorrido permite descubrir el entorno de lenga y coihue, contemplar las vistas de la Cordillera y vivir la nieve de una manera activa, accesible y segura.\n\nLa experiencia finaliza en el refugio Roca Negra con una propuesta de fondue. El turno de la mañana incluye fondue de queso y el turno de la tarde, fondue de chocolate. Las bebidas no están incluidas.\n\nUna opción excelente para familias, parejas y grupos que buscan una jornada diferente de nieve, naturaleza y gastronomía patagónica.",
    "highlights": [
      "Te trasladarás desde Bariloche hasta la base del Cerro López.",
      "Ascenderás en vehículos Land Rover 4x4.",
      "Recorrerás senderos nevados con raquetas de nieve.",
      "Descubrirás bosques nativos y vistas de la Cordillera.",
      "Disfrutarás una propuesta de fondue en el refugio.",
      "Elegirás entre la experiencia de mañana con fondue de queso o la de tarde con fondue de chocolate."
    ],
    "includes": [
      "Traslado ida y vuelta entre Bariloche y la base del Cerro López.",
      "Ascenso y descenso en vehículos Land Rover 4x4.",
      "Caminata guiada con raquetas de nieve.",
      "Raquetas de nieve durante la actividad.",
      "Guías especializados.",
      "Fondue de queso en el turno de la mañana.",
      "Fondue de chocolate en el turno de la tarde."
    ],
    "notIncludes": [
      "Bebidas.",
      "Indumentaria de nieve, salvo que se indique expresamente al momento de reservar.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Traslado desde Bariloche hacia la base del Cerro López.\n• Recepción e inicio del ascenso en Land Rover 4x4.\n• Llegada al área del refugio y entrega de raquetas de nieve.\n• Caminata guiada por senderos habilitados, según las condiciones de nieve.\n• Regreso al refugio Roca Negra.\n• Fondue según el turno elegido.\n• Descenso en 4x4 y traslado de regreso a Bariloche.\n• El orden de las actividades puede variar por condiciones de nieve, clima y operación del complejo.\n• Roca Negra Travesia en 4x4 Raquetas de Nieve y Fondue\n\nTURNOS Y MODALIDADES:\n• Turno mañana — 10:00 a 16:00 hs\n• Incluye ascenso en Land Rover 4x4, caminata guiada con raquetas de nieve y fondue de queso.\n• Turno tarde — 14:00 a 20:00 hs\n• Incluye ascenso en Land Rover 4x4, caminata guiada con raquetas de nieve y fondue de chocolate.\n\nRECOMENDACIONES:\n• Usar ropa de abrigo, campera impermeable, guantes, gorro y calzado apto para nieve.\n• Informar con anticipación alergias, restricciones alimentarias o dietas especiales.\n• Consultar previamente si hay indumentaria de nieve disponible.\n• Seguir siempre las indicaciones de los guías.\n• La actividad está sujeta a condiciones de nieve, clima y operación del complejo.\n\nDATOS DE LA EXPERIENCIA:\n• Temporada: invierno, sujeta a condiciones de nieve.\n• Ubicación: Cerro López, Bariloche.\n• Turno mañana: 10:00 a 16:00 hs.\n• Turno tarde: 14:00 a 20:00 hs.\n• Actividad física: baja a moderada.\n• Dificultad: baja; no se requiere experiencia previa.\n• Edad tarifaria: adultos y menores de 4 a 11 años.\n• Público recomendado: familias, parejas, grupos y viajeros que buscan una experiencia de nieve durante el día.",
    "faq": [
      {
        "question": "¿Incluye comidas?",
        "answer": "Sí, de acuerdo con el horario elegido para el paseo, podrá disfrutar de una rica Fondue de Queso o de una Fondue de Chocolate"
      },
      {
        "question": "¿Se suspende por lluvia?",
        "answer": "No. no se suspende"
      },
      {
        "question": "¿Es necesario llevar ropa de nieve?",
        "answer": "Si, ropa de nieve, abrigada e impermeable."
      }
    ],
    "recommendedFor": "familias, parejas, grupos y viajeros que buscan una experiencia de nieve durante el día.",
    "departureTime": "14:00 hs",
    "priceNum": 300000,
    "priceEnglish": 250000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/refugio-roca-negra.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "refugio-roca-negra-shift-1",
        "name": "Turno Mañana",
        "time": "14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "refugio-roca-negra-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Roca Negra — 4x4 Ride, Snowshoeing and Fondue",
        "description": "Discover the winter side of Cerro López on a full-day experience that combines a Land Rover 4x4 ascent, a snowshoe walk and fondue at the Roca Negra lodge. An ideal choice for enjoying the snow, the forests and the views of the Andes Mountains.",
        "fullDetails": "Roca Negra is a daytime experience designed to enjoy the snow and landscapes of Cerro López with no previous experience required. The adventure begins with the transfer from Bariloche to the base of the mountain, where you will board Land Rover 4x4 vehicles for a ride along mountain roads surrounded by native forest.\n\nUpon reaching the lodge area, you will receive snowshoes for a guided walk along snowy trails. The route lets you discover the lenga and coihue forest, take in the views of the Andes Mountains and experience the snow in an active, accessible and safe way.\n\nThe experience ends at the Roca Negra lodge with a fondue. The morning shift includes cheese fondue and the afternoon shift includes chocolate fondue. Drinks are not included.\n\nAn excellent option for families, couples and groups looking for a different day of snow, nature and Patagonian gastronomy.",
        "highlights": [
          "You will be transferred from Bariloche to the base of Cerro López.",
          "You will ride up in Land Rover 4x4 vehicles.",
          "You will walk snowy trails on snowshoes.",
          "You will discover native forests and views of the Andes Mountains.",
          "You will enjoy a fondue at the lodge.",
          "You will choose between the morning experience with cheese fondue or the afternoon one with chocolate fondue."
        ],
        "includes": [
          "Round-trip transfer between Bariloche and the base of Cerro López.",
          "Ascent and descent in Land Rover 4x4 vehicles.",
          "Guided snowshoe walk.",
          "Snowshoes during the activity.",
          "Specialized guides.",
          "Cheese fondue on the morning shift.",
          "Chocolate fondue on the afternoon shift."
        ],
        "notIncludes": [
          "Drinks.",
          "Snow clothing, unless expressly stated at the time of booking.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "14:00 hs"
      },
      "pt": {
        "title": "Roca Negra — Travessia em 4x4, Raquetes de Neve e Fondue",
        "description": "Descubra a face invernal do Cerro López em uma experiência de dia inteiro que combina subida em Land Rover 4x4, caminhada com raquetes de neve e fondue no refúgio Roca Negra. Uma proposta ideal para aproveitar a neve, os bosques e as vistas da Cordilheira.",
        "fullDetails": "Roca Negra é uma experiência diurna pensada para aproveitar a neve e as paisagens do Cerro López sem necessidade de ter experiência prévia. A aventura começa com o traslado de Bariloche até a base do morro, onde você subirá em veículos Land Rover 4x4 por caminhos de montanha cercados de bosque nativo.\n\nAo chegar à área do refúgio, você receberá as raquetes de neve para fazer uma caminhada guiada por trilhas nevadas. O percurso permite descobrir o entorno de lenga e coihue, contemplar as vistas da Cordilheira e viver a neve de uma maneira ativa, acessível e segura.\n\nA experiência termina no refúgio Roca Negra com uma proposta de fondue. O turno da manhã inclui fondue de queijo e o turno da tarde, fondue de chocolate. As bebidas não estão incluídas.\n\nUma excelente opção para famílias, casais e grupos que buscam um dia diferente de neve, natureza e gastronomia patagônica.",
        "highlights": [
          "Você será levado de Bariloche até a base do Cerro López.",
          "Você subirá em veículos Land Rover 4x4.",
          "Você percorrerá trilhas nevadas com raquetes de neve.",
          "Você descobrirá bosques nativos e vistas da Cordilheira.",
          "Você desfrutará de uma proposta de fondue no refúgio.",
          "Você escolherá entre a experiência da manhã com fondue de queijo ou a da tarde com fondue de chocolate."
        ],
        "includes": [
          "Traslado de ida e volta entre Bariloche e a base do Cerro López.",
          "Subida e descida em veículos Land Rover 4x4.",
          "Caminhada guiada com raquetes de neve.",
          "Raquetes de neve durante a atividade.",
          "Guias especializados.",
          "Fondue de queijo no turno da manhã.",
          "Fondue de chocolate no turno da tarde."
        ],
        "notIncludes": [
          "Bebidas.",
          "Roupa de neve, salvo se indicado expressamente no momento da reserva.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "14:00 hs"
      }
    },
    "priceChild": 250000,
    "childAgePolicy": "4 a 11 años"
  },
  {
    "id": "cabalgata-la-fragua",
    "title": "Cabalgata \"La Fragua\" y Asado Patagónico",
    "category": "Aventura",
    "season": "Todo el Año",
    "duration": "Medio Día (4h)",
    "difficulty": "Moderado",
    "image": "/images/excursiones/cabalgata-la-fragua.webp",
    "description": "Cabalgar en el medio de la estepa patagónica y disfrutar de un auténtico asado de campo en las históricas instalaciones de La Fragua.",
    "fullDetails": "Salida 09:30 hs Regreso 15:00 hs Nivel de Dificultad: Bajo Traslados desde el centro de la ciudad hasta la Estancia San Ramón, a 30 Kmts.  de distancia. Realizaremos una cabalgata de aproximadamente 2 hs. por un paisaje único, en plena estepa patagónica, que nos permite admirar la flora la fauna y el característico paisaje que nos rodea. Al mediodía disfrutaremos un asado de campo en las instalaciones de la antigua escuela rural de la zona llamada La Fragua.",
    "highlights": [
      "Traslado a La Fragua",
      "Charla Técnica",
      "Cabalgata",
      "Asado"
    ],
    "includes": [
      "Traslados ida y vuelta desde Bariloche",
      "Cabalgata guiada de 2 horas",
      "Almuerzo criollo (Asado) con bebidas incluidas"
    ],
    "notIncludes": [
      "Fotografías"
    ],
    "additionalInfo": "* Valor: $190.000.- \n*Ser mayor de 04 años\n*Menores de 5 años sin cargo",
    "faq": [
      {
        "question": "En qué momento del año se puede realizar ?",
        "answer": "Este paseo se realiza todo el año"
      },
      {
        "question": "Opera todos los días ?",
        "answer": "Si, opera todos los días"
      },
      {
        "question": "Cuales son horarios de la excursión ?",
        "answer": "Salida a las 09:30 hs regresa 15:00 hs"
      },
      {
        "question": "Que debo llevar a la excursión?",
        "answer": "Se debe llevar, ropa y calzado cómodo para la montaña, no llevar vestidos ni faldas"
      },
      {
        "question": "Es necesario tener experiencia previa?",
        "answer": "No, no es necesario tener experiencia en este paseo."
      },
      {
        "question": "Incluye alguna comida o snacks ?",
        "answer": "Si , incluye almuerzo con bebidas"
      },
      {
        "question": "La excursión se suspende por lluvia?",
        "answer": "No, no se suspende por lluvia"
      },
      {
        "question": "Se puede llevar cámaras fotográficas?",
        "answer": "Sí, se puede, hay lugares muy lindos para fotografiar"
      }
    ],
    "recommendedFor": "Parejas, Familias y Grupos",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 240000,
    "priceEnglish": 90000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/cabalgata-la-fragua.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "cabalgata-la-fragua-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "cabalgata-la-fragua-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Patagonian Horseback Riding at La Fragua & Country Asado",
        "description": "Experience an authentic horseback ride through the Patagonian steppe at Estancia San Ramón, followed by a traditional Argentine country barbecue at La Fragua.",
        "fullDetails": "Immerse yourself in traditional gaucho culture on a memorable day in the vast Patagonian steppe. Departing from central Bariloche, travel 30 km east to the historic Estancia San Ramón. Here, experienced local wranglers will pair you with gentle, sure-footed horses suited to your riding level.\n\nEmbark on a scenic 2-hour ride across open golden plateaus, crossing streams and observing native wildlife such as guanacos, rheas, and eagles against the backdrop of distant Andean summits. At midday, arrive at La Fragua, the estancia's restored historic rural schoolhouse, to savor a feast of traditional Argentine wood-fired asado (beef barbecue), fresh salads, regional desserts, and local beverages.",
        "highlights": [
          "2-hour guided horseback ride across the scenic Patagonian steppe.",
          "Gentle, trained horses suitable for beginners and seasoned riders alike.",
          "Stunning open landscape with native flora and wildlife sightings.",
          "Traditional Argentine country asado (barbecue) with drinks included.",
          "Visit the historic rural schoolhouse of La Fragua."
        ],
        "includes": [
          "Round-trip transfers from central Bariloche.",
          "2-hour guided horseback ride with experienced local baqueanos.",
          "Complete riding equipment and safety briefing.",
          "Traditional Argentine barbecue (asado) with salads, desserts, and drinks."
        ],
        "notIncludes": [
          "Professional souvenir photographs.",
          "Personal expenses."
        ],
        "departureTime": "09:30 hs"
      },
      "pt": {
        "title": "Cavalgada na Estepe em La Fragua e Churrasco Típico",
        "description": "Viva a autêntica cultura gaúcha cavalgando pela imensidão da estepe patagônica na Estância San Ramón, com um tradicional churrasco argentino em La Fragua.",
        "fullDetails": "Conecte-se com a tradição rural da Patagônia em uma experiência inesquecível a 30 km do centro de Bariloche, na histórica Estância San Ramón. Após receber as instruções e ser apresentado ao seu cavalo — selecionado conforme sua experiência — começará uma cavalgada de aproximadamente 2 horas por paisagens amplas e douradas da estepe.\n\nDurante o percurso, é possível admirar a fauna nativa, avistar guanacos, emas e aves de rapina, contemplando a imensidão da cordilheira ao longe. Ao meio-dia, chegaremos às aconchegantes instalações de La Fragua, a antiga escola rural restaurada, para desfrutar de um farto churrasco tradicional argentino (asado) preparado na brasa, acompanhado de saladas, sobremesas e bebidas.",
        "highlights": [
          "Cavalgada guiada de 2 horas pela típica estepe patagônica.",
          "Cavalos mansos e treinados, ideal para iniciantes e famílias.",
          "Observação de paisagens abertas e fauna nativa em liberdade.",
          "Churrasco argentino completo (asado) com carnes nobres e bebidas inclusas.",
          "Visita ao espaço histórico da antiga escola rural La Fragua."
        ],
        "includes": [
          "Traslado ida e volta a partir do centro de Bariloche.",
          "Cavalgada guiada com guias campeiros locais.",
          "Equipamento de montaria e instruções de segurança.",
          "Almoço completo de churrasco campeiro com bebidas incluídas."
        ],
        "notIncludes": [
          "Fotografias profissionais.",
          "Despesas pessoais."
        ],
        "departureTime": "09:30 hs"
      }
    },
    "priceChild": 230000,
    "childAgePolicy": "4 a 12 años"
  },
  {
    "id": "camino-de-los-7-lagos-san-martin-de-los-andes",
    "title": "San Martín de los Andes por la Ruta de los 7 Lagos",
    "category": "Tradicional",
    "season": "Todo el Año",
    "duration": "11 a 12 horas.",
    "difficulty": "Fácil",
    "image": "/images/excursiones/camino-de-los-7-lagos-san-martin-de-los-andes.webp",
    "description": "Recorré una de las rutas panorámicas más espectaculares de la Patagonia en una excursión de día completo. Lagos de montaña, bosques andinos, miradores inolvidables y tiempo libre para conocer San Martín de los Andes, a orillas del lago Lácar.",
    "fullDetails": "San Martín de los Andes por la Ruta de los 7 Lagos es una de las excursiones más completas y paisajísticas de la región. Durante el día recorrerás un tramo inolvidable de la Ruta Nacional 40, atravesando los Parques Nacionales Nahuel Huapi y Lanín, entre lagos de origen glaciar, bosques nativos, montañas y miradores.\n\nEl camino une Bariloche con San Martín de los Andes y permite disfrutar de algunos de los lagos más bellos de la Patagonia, como Nahuel Huapi, Correntoso, Espejo, Escondido, Falkner, Villarino y Machónico, entre otros paisajes de montaña. Durante el recorrido se realizan paradas panorámicas para contemplar el entorno y tomar fotografías.\n\nAntes de llegar a destino, se visita la zona de Villa La Angostura, reconocida por su arquitectura de montaña y su entorno natural. Finalmente se llega a San Martín de los Andes, una ciudad encantadora ubicada a orillas del lago Lácar, donde tendrás tiempo libre para almorzar, caminar por el centro y disfrutar de la tranquilidad de la cordillera.\n\nEs una experiencia ideal para quienes desean descubrir la Patagonia en su máxima expresión: naturaleza, lagos, montañas y pueblos de montaña en una jornada inolvidable.",
    "highlights": [
      "Recorrerás la famosa Ruta de los 7 Lagos.",
      "Disfrutarás lagos de origen glaciar, bosques andinos y paisajes de montaña.",
      "Realizarás paradas panorámicas para tomar fotografías.",
      "Conocerás la zona de Villa La Angostura.",
      "Tendrás tiempo libre en San Martín de los Andes, a orillas del lago Lácar.",
      "Recorrerás paisajes de los Parques Nacionales Nahuel Huapi y Lanín."
    ],
    "includes": [
      "Traslado ida y vuelta desde Bariloche.",
      "Guía de turismo.",
      "Paradas panorámicas previstas en el itinerario.",
      "Tiempo libre en San Martín de los Andes."
    ],
    "notIncludes": [
      "Comidas y bebidas.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Salida desde Bariloche por la mañana.\n• Inicio del recorrido por la Ruta Nacional 40, bordeando el lago Nahuel Huapi.\n• Paso por la zona de Villa La Angostura.\n• Continuación por la Ruta de los 7 Lagos, con paradas panorámicas en distintos lagos y miradores del camino.\n• Llegada a San Martín de los Andes, a orillas del lago Lácar.\n• Tiempo libre para almorzar, recorrer el centro de la ciudad y disfrutar del entorno.\n• Regreso a Bariloche por la tarde.\n• El orden de las paradas, los lagos visitados y los tiempos puede variar por razones climáticas, de tránsito u operativas.\n• San Martín de los Andes por la Ruta de los 7 Lagos\n\nRECOMENDACIONES:\n• Usar calzado cómodo y ropa adecuada al clima.\n• Llevar abrigo, incluso en verano, ya que las temperaturas pueden variar durante el recorrido.\n• Llevar agua, protector solar, anteojos de sol y cámara fotográfica.\n• Llevar dinero o un medio de pago para almuerzo y consumos personales.\n• Es una excursión de día completo: se recomienda llevar lo necesario para pasar varias horas fuera del hotel.\n\nDATOS DE LA EXPERIENCIA:\n• Duración aproximada: 11 a 12 horas.\n• Modalidad: servicio regular o privado.\n• Temporada: todo el año, sujeto a condiciones climáticas y de acceso.\n• Dificultad: baja.\n• Actividad física: baja, con caminatas cortas y opcionales.\n• Público recomendado: familias, parejas, grupos y personas de todas las edades.",
    "faq": [
      {
        "question": "Cuales son los horarios de la excursión?",
        "answer": "Sale a las 08:00 am y regresa 18:30 pm"
      },
      {
        "question": "Cuantos kilómetros se recorren en total ?",
        "answer": "Se recorren aproximadamente 360  kmts en el día"
      },
      {
        "question": "Incluye almuerzo ?",
        "answer": "No, no incluye almuerzo"
      }
    ],
    "recommendedFor": "familias, parejas, grupos y personas de todas las edades.",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 100000,
    "priceEnglish": 180000,
    "hasEnglishGuide": true,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/camino-de-los-7-lagos-san-martin-de-los-andes.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "camino-de-los-7-lagos-san-martin-de-los-andes-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "camino-de-los-7-lagos-san-martin-de-los-andes-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "San Martín de los Andes via the Seven Lakes Route",
        "description": "Travel one of the most spectacular scenic routes in Patagonia on a full-day excursion. Mountain lakes, Andean forests, unforgettable viewpoints and free time to explore San Martín de los Andes, on the shores of Lácar Lake.",
        "fullDetails": "San Martín de los Andes via the Seven Lakes Route is one of the most complete and scenic excursions in the region. During the day you will travel an unforgettable stretch of National Route 40, crossing Nahuel Huapi and Lanín National Parks, among glacial lakes, native forests, mountains and viewpoints.\n\nThe road links Bariloche with San Martín de los Andes and lets you enjoy some of the most beautiful lakes in Patagonia, such as Nahuel Huapi, Correntoso, Espejo, Escondido, Falkner, Villarino and Machónico, among other mountain landscapes. Along the way there are scenic stops to take in the surroundings and take photographs.\n\nBefore reaching the destination, the tour visits the Villa La Angostura area, known for its mountain architecture and natural setting. Finally you arrive in San Martín de los Andes, a charming town on the shores of Lácar Lake, where you will have free time for lunch, a stroll through the town center and to enjoy the tranquility of the mountains.\n\nIt is an ideal experience for those who want to discover Patagonia at its best: nature, lakes, mountains and mountain villages in one unforgettable day.",
        "highlights": [
          "You will travel the famous Seven Lakes Route.",
          "You will enjoy glacial lakes, Andean forests and mountain scenery.",
          "You will make scenic stops to take photographs.",
          "You will see the Villa La Angostura area.",
          "You will have free time in San Martín de los Andes, on the shores of Lácar Lake.",
          "You will see landscapes of Nahuel Huapi and Lanín National Parks."
        ],
        "includes": [
          "Round-trip transfer from Bariloche.",
          "Tour guide.",
          "Scenic stops included in the itinerary.",
          "Free time in San Martín de los Andes."
        ],
        "notIncludes": [
          "Meals and drinks.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "San Martín de los Andes pela Rota dos 7 Lagos",
        "description": "Percorra uma das rotas panorâmicas mais espetaculares da Patagônia em uma excursão de dia inteiro. Lagos de montanha, bosques andinos, mirantes inesquecíveis e tempo livre para conhecer San Martín de los Andes, às margens do Lago Lácar.",
        "fullDetails": "San Martín de los Andes pela Rota dos 7 Lagos é uma das excursões mais completas e paisagísticas da região. Durante o dia você percorrerá um trecho inesquecível da Rota Nacional 40, atravessando os Parques Nacionais Nahuel Huapi e Lanín, entre lagos de origem glacial, bosques nativos, montanhas e mirantes.\n\nO caminho liga Bariloche a San Martín de los Andes e permite aproveitar alguns dos lagos mais belos da Patagônia, como Nahuel Huapi, Correntoso, Espejo, Escondido, Falkner, Villarino e Machónico, entre outras paisagens de montanha. Durante o percurso são feitas paradas panorâmicas para contemplar o entorno e tirar fotografias.\n\nAntes de chegar ao destino, visita-se a região de Villa La Angostura, reconhecida por sua arquitetura de montanha e seu entorno natural. Por fim, chega-se a San Martín de los Andes, uma cidade encantadora localizada às margens do Lago Lácar, onde você terá tempo livre para almoçar, caminhar pelo centro e desfrutar da tranquilidade da cordilheira.\n\nÉ uma experiência ideal para quem deseja descobrir a Patagônia em sua máxima expressão: natureza, lagos, montanhas e povoados de montanha em um dia inesquecível.",
        "highlights": [
          "Você percorrerá a famosa Rota dos 7 Lagos.",
          "Você aproveitará lagos de origem glacial, bosques andinos e paisagens de montanha.",
          "Você fará paradas panorâmicas para tirar fotografias.",
          "Você conhecerá a região de Villa La Angostura.",
          "Você terá tempo livre em San Martín de los Andes, às margens do Lago Lácar.",
          "Você percorrerá paisagens dos Parques Nacionais Nahuel Huapi e Lanín."
        ],
        "includes": [
          "Traslado de ida e volta desde Bariloche.",
          "Guia de turismo.",
          "Paradas panorâmicas previstas no roteiro.",
          "Tempo livre em San Martín de los Andes."
        ],
        "notIncludes": [
          "Refeições e bebidas.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    }
  },
  {
    "id": "cerro-catedral",
    "title": "Cerro Catedral Panorámico",
    "category": "Tradicional",
    "season": "Invierno",
    "duration": "medio día.",
    "difficulty": "Fácil",
    "image": "/images/excursiones/cerro-catedral.webp",
    "description": "Descubrí uno de los centros de montaña más importantes de Sudamérica en una excursión panorámica de medio día al Cerro Catedral. Disfrutá paisajes de altura, vistas de los lagos y la Cordillera de los Andes, con la posibilidad de realizar un ascenso opcional en medios de elevación.",
    "fullDetails": "Cerro Catedral Panorámico es una excursión de medio día pensada para quienes desean conocer uno de los paisajes de montaña más imponentes de Bariloche durante la temporada invernal. El recorrido se dirige hacia la base del Cerro Catedral, atravesando un entorno de bosques, montañas y vistas abiertas hacia el Parque Nacional Nahuel Huapi.\n\nAl llegar al cerro tendrás tiempo para recorrer la base, disfrutar del ambiente de montaña y contemplar los paisajes que rodean uno de los centros de ski más reconocidos de Sudamérica. Quienes lo deseen podrán realizar, de manera opcional, un ascenso en los medios de elevación habilitados para acceder a vistas panorámicas de la Cordillera de los Andes, los lagos y las cumbres de la región.\n\nEs una propuesta ideal para viajeros que quieren conocer Cerro Catedral sin practicar ski o snowboard, disfrutar de la nieve cuando las condiciones lo permiten y vivir una experiencia de montaña accesible y memorable.",
    "highlights": [
      "Viajarás desde Bariloche hacia la base del Cerro Catedral.",
      "Disfrutarás paisajes de bosque, montaña y vistas del Parque Nacional Nahuel Huapi.",
      "Conocerás uno de los centros de ski más importantes de Sudamérica.",
      "Tendrás tiempo libre para recorrer la base y disfrutar del ambiente de montaña.",
      "Podrás realizar opcionalmente un ascenso en medios de elevación habilitados."
    ],
    "includes": [
      "Traslado ida y vuelta desde Bariloche.",
      "Guía de turismo.",
      "Tiempo libre en la base del Cerro Catedral."
    ],
    "notIncludes": [
      "Ascenso en medios de elevación.",
      "Alquiler de ropa o equipamiento de nieve.",
      "Ski, snowboard, clases o pases de medios de elevación para actividades de nieve.",
      "Comidas y bebidas.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Salida desde Bariloche en horario a confirmar.\n• Traslado hacia el Cerro Catedral, disfrutando del paisaje de montaña durante el camino.\n• Llegada a la base del cerro y tiempo libre para recorrer el área.\n• Posibilidad de realizar el ascenso opcional en medios de elevación, sujeto a disponibilidad, condiciones climáticas y operación del centro de montaña.\n• Tiempo para disfrutar del paisaje y tomar fotografías.\n• Regreso a Bariloche.\n• El orden de las actividades y los tiempos pueden variar por razones climáticas, de tránsito u operativas.\n• Cerro Catedral Panorámico\n\nRECOMENDACIONES:\n• Usar calzado cerrado, cómodo e impermeable o apto para nieve.\n• Llevar abrigo, campera impermeable, guantes, gorro y anteojos de sol.\n• Consultar previamente el estado de los medios de elevación y las condiciones meteorológicas.\n• Llevar agua y dinero o un medio de pago para consumos personales.\n• El ascenso está sujeto a disponibilidad y se abona por separado.\n\nDATOS DE LA EXPERIENCIA:\n• Duración aproximada: medio día.\n• Temporada: de julio a septiembre.\n• Modalidad: servicio regular o privado.\n• Dificultad: baja.\n• Actividad física: baja.\n• Público recomendado: familias, parejas, grupos y personas de todas las edades.\n• Ascenso en medios de elevación: opcional y abonado por separado.",
    "faq": [
      {
        "question": "Cuales son los horarios de la excursión ?",
        "answer": "Sale a las 13:00 pm , regresa 17:00 pm"
      },
      {
        "question": "Cuantos kilómetros se recorren en total ?",
        "answer": "Se recorren de ida y vuelta  50 kmts"
      },
      {
        "question": "Incluye medios de elevación ?",
        "answer": "No, no los incluye"
      },
      {
        "question": "Si no uso los medios de elevación que actividad se puede realizar ?",
        "answer": "Se realizan caminatas recorriendo la base y la villa Catedral"
      }
    ],
    "recommendedFor": "familias, parejas, grupos y personas de todas las edades.",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 45000,
    "priceEnglish": 20000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/cerro-catedral.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "cerro-catedral-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "cerro-catedral-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Cerro Catedral Panoramic Tour",
        "description": "Discover one of the most important mountain resorts in South America on a half-day panoramic excursion to Cerro Catedral. Enjoy high-altitude scenery and views of the lakes and the Andes Mountains, with the option of an optional ride on the lifts.",
        "fullDetails": "The Cerro Catedral Panoramic Tour is a half-day excursion designed for those who want to see one of the most impressive mountain landscapes in Bariloche during the winter season. The route heads to the base of Cerro Catedral, passing through a setting of forests, mountains and open views over Nahuel Huapi National Park.\n\nUpon arrival at the mountain you will have time to explore the base, enjoy the mountain atmosphere and take in the landscapes surrounding one of South America's best-known ski resorts. Those who wish can optionally ride the available lifts to reach panoramic views of the Andes Mountains, the lakes and the peaks of the region.\n\nIt is an ideal choice for travelers who want to see Cerro Catedral without skiing or snowboarding, enjoy the snow when conditions allow and have an accessible and memorable mountain experience.",
        "highlights": [
          "You will travel from Bariloche to the base of Cerro Catedral.",
          "You will enjoy forest and mountain scenery and views of Nahuel Huapi National Park.",
          "You will see one of the most important ski resorts in South America.",
          "You will have free time to explore the base and enjoy the mountain atmosphere.",
          "You will have the option of riding the available lifts."
        ],
        "includes": [
          "Round-trip transfer from Bariloche.",
          "Tour guide.",
          "Free time at the base of Cerro Catedral."
        ],
        "notIncludes": [
          "Lift rides.",
          "Rental of snow clothing or equipment.",
          "Skiing, snowboarding, lessons or lift passes for snow activities.",
          "Meals and drinks.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "Cerro Catedral Panorâmico",
        "description": "Descubra um dos centros de montanha mais importantes da América do Sul em uma excursão panorâmica de meio dia ao Cerro Catedral. Aproveite paisagens de altitude, vistas dos lagos e da Cordilheira dos Andes, com a possibilidade de uma subida opcional nos meios de elevação.",
        "fullDetails": "O Cerro Catedral Panorâmico é uma excursão de meio dia pensada para quem deseja conhecer uma das paisagens de montanha mais imponentes de Bariloche durante a temporada de inverno. O percurso segue até a base do Cerro Catedral, atravessando um cenário de bosques, montanhas e vistas abertas para o Parque Nacional Nahuel Huapi.\n\nAo chegar ao morro, você terá tempo para percorrer a base, aproveitar o clima de montanha e contemplar as paisagens que cercam um dos centros de esqui mais reconhecidos da América do Sul. Quem desejar poderá fazer, opcionalmente, uma subida nos meios de elevação em funcionamento para acessar vistas panorâmicas da Cordilheira dos Andes, dos lagos e dos cumes da região.\n\nÉ uma proposta ideal para viajantes que querem conhecer o Cerro Catedral sem praticar esqui ou snowboard, aproveitar a neve quando as condições permitem e viver uma experiência de montanha acessível e memorável.",
        "highlights": [
          "Você viajará de Bariloche até a base do Cerro Catedral.",
          "Você aproveitará paisagens de bosque, montanha e vistas do Parque Nacional Nahuel Huapi.",
          "Você conhecerá um dos centros de esqui mais importantes da América do Sul.",
          "Você terá tempo livre para percorrer a base e aproveitar o clima de montanha.",
          "Você poderá fazer opcionalmente uma subida nos meios de elevação em funcionamento."
        ],
        "includes": [
          "Traslado de ida e volta desde Bariloche.",
          "Guia de turismo.",
          "Tempo livre na base do Cerro Catedral."
        ],
        "notIncludes": [
          "Subida nos meios de elevação.",
          "Aluguel de roupa ou equipamento de neve.",
          "Esqui, snowboard, aulas ou passes de meios de elevação para atividades de neve.",
          "Refeições e bebidas.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    }
  },
  {
    "id": "cerro-tronador-y-glaciares",
    "title": "Cerro Tronador y Ventisquero Negro",
    "category": "Tradicional",
    "season": "Todo el Año",
    "duration": "10 a 11 horas.",
    "difficulty": "Fácil",
    "image": "/images/excursiones/cerro-tronador-y-glaciares.webp",
    "description": "Viví una jornada inolvidable en el corazón del Parque Nacional Nahuel Huapi. Recorré lagos, bosques y valles de montaña hasta llegar al imponente Cerro Tronador y al Ventisquero Negro, uno de los paisajes glaciares más impactantes de Bariloche.",
    "fullDetails": "Cerro Tronador y Ventisquero Negro es una excursión de día completo hacia uno de los escenarios naturales más impresionantes de la Patagonia. El recorrido atraviesa la zona sur del Parque Nacional Nahuel Huapi, entre lagos, bosques nativos, ríos y montañas, con paisajes que cambian a cada tramo del camino.\n\nDurante el viaje se bordean los lagos Gutiérrez y Mascardi, se atraviesa Villa Mascardi y se continúa hacia Pampa Linda, un valle de montaña rodeado de bosques y cumbres andinas. Desde allí, el paisaje se vuelve cada vez más imponente hasta llegar al área del Cerro Tronador, cuyo nombre proviene del estruendo que producen los desprendimientos de hielo en sus glaciares.\n\nUno de los momentos más especiales de la excursión es la visita al Ventisquero Negro, un glaciar de tonalidades oscuras formado por sedimentos que descienden desde el hielo. Tendrás tiempo para contemplar este paisaje único, tomar fotografías y disfrutar de la inmensidad de la montaña.\n\nUna experiencia ideal para quienes buscan conocer la naturaleza más salvaje y espectacular de Bariloche.",
    "highlights": [
      "Recorrerás la zona sur del Parque Nacional Nahuel Huapi.",
      "Disfrutarás vistas de los lagos Gutiérrez y Mascardi.",
      "Conocerás Villa Mascardi y el valle de Pampa Linda.",
      "Llegarás a la base del imponente Cerro Tronador.",
      "Visitarás el Ventisquero Negro y sus paisajes glaciares.",
      "Tendrás tiempo para tomar fotografías y disfrutar de la naturaleza patagónica."
    ],
    "includes": [
      "Traslado ida y vuelta desde Bariloche.",
      "Guía de turismo.",
      "Paradas panorámicas previstas en el itinerario.",
      "Visita al área del Ventisquero Negro."
    ],
    "notIncludes": [
      "Entrada al Parque Nacional Nahuel Huapi.",
      "Comidas y bebidas.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Salida desde Bariloche por la mañana.\n• Recorrido junto al lago Gutiérrez y continuación hacia la zona de Villa Mascardi.\n• Bordeo del lago Mascardi y tránsito por caminos de montaña dentro del Parque Nacional Nahuel Huapi.\n• Llegada a Pampa Linda, un valle rodeado de bosques y cumbres andinas.\n• Continuación hacia el área del Cerro Tronador, con tiempo para contemplar el paisaje y tomar fotografías.\n• Visita al Ventisquero Negro.\n• Tiempo libre para almorzar, sujeto a la disponibilidad operativa de los servicios del área.\n• Regreso a Bariloche por la tarde.\n• El orden de las paradas y los tiempos puede variar por razones climáticas, de tránsito u operativas.\n• Cerro Tronador y Ventisquero Negro\n\nRECOMENDACIONES:\n• Usar calzado cómodo y cerrado, adecuado para terreno irregular.\n• Llevar abrigo, campera impermeable y ropa en capas.\n• Llevar agua, protector solar, anteojos de sol y cámara fotográfica.\n• Llevar dinero o un medio de pago para el ingreso al Parque Nacional y consumos personales.\n• Es una excursión de día completo: se recomienda llevar lo necesario para pasar varias horas fuera del hotel.\n• El recorrido está sujeto a las condiciones climáticas y al estado de los caminos.\n\nDATOS DE LA EXPERIENCIA:\n• Duración aproximada: 10 a 11 horas.\n• Modalidad: servicio regular o privado.\n• Temporada: todo el año, sujeto a condiciones climáticas y de acceso.\n• Dificultad: baja.\n• Actividad física: baja, con caminatas cortas y opcionales.\n• Público recomendado: familias, parejas, grupos y personas de todas las edades.",
    "faq": [
      {
        "question": "Cuales son los horarios de la excursión ?",
        "answer": "Sale a las 09:00 am y regresa 18:00 pm"
      },
      {
        "question": "Cuantos kilómetros se recorren en total ?",
        "answer": "Se recorren aproximadamente 180  kmts en el día"
      },
      {
        "question": "Incluye almuerzo ?",
        "answer": "No, no incluye almuerzo"
      }
    ],
    "recommendedFor": "familias, parejas, grupos y personas de todas las edades.",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 90000,
    "priceEnglish": 140000,
    "hasEnglishGuide": true,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/cerro-tronador-y-glaciares.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "cerro-tronador-y-glaciares-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "cerro-tronador-y-glaciares-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Cerro Tronador and Ventisquero Negro",
        "description": "Enjoy an unforgettable day in the heart of Nahuel Huapi National Park. Travel through lakes, forests and mountain valleys to reach the imposing Cerro Tronador and the Ventisquero Negro, one of the most striking glacier landscapes in Bariloche.",
        "fullDetails": "Cerro Tronador and Ventisquero Negro is a full-day excursion to one of the most impressive natural settings in Patagonia. The route crosses the southern part of Nahuel Huapi National Park, among lakes, native forests, rivers and mountains, with landscapes that change at every stretch of the road.\n\nAlong the way you will follow the shores of Gutiérrez and Mascardi lakes, pass through Villa Mascardi and continue to Pampa Linda, a mountain valley surrounded by forests and Andean peaks. From there, the landscape becomes ever more imposing until you reach the Cerro Tronador area, whose name (\"Thunderer\") comes from the roar produced by ice breaking off its glaciers.\n\nOne of the most special moments of the excursion is the visit to the Ventisquero Negro (\"Black Glacier\"), a dark-toned glacier colored by the sediment that descends from the ice. You will have time to take in this unique landscape, take photographs and enjoy the immensity of the mountain.\n\nAn ideal experience for those looking to discover the wildest and most spectacular nature in Bariloche.",
        "highlights": [
          "You will travel through the southern area of Nahuel Huapi National Park.",
          "You will enjoy views of Gutiérrez and Mascardi lakes.",
          "You will see Villa Mascardi and the Pampa Linda valley.",
          "You will reach the base of the imposing Cerro Tronador.",
          "You will visit the Ventisquero Negro and its glacier landscapes.",
          "You will have time to take photographs and enjoy Patagonian nature."
        ],
        "includes": [
          "Round-trip transfer from Bariloche.",
          "Tour guide.",
          "Scenic stops included in the itinerary.",
          "Visit to the Ventisquero Negro area."
        ],
        "notIncludes": [
          "Entrance to Nahuel Huapi National Park.",
          "Meals and drinks.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "Cerro Tronador e Ventisquero Negro",
        "description": "Viva um dia inesquecível no coração do Parque Nacional Nahuel Huapi. Percorra lagos, bosques e vales de montanha até chegar ao imponente Cerro Tronador e ao Ventisquero Negro, uma das paisagens glaciais mais impressionantes de Bariloche.",
        "fullDetails": "Cerro Tronador e Ventisquero Negro é uma excursão de dia inteiro a um dos cenários naturais mais impressionantes da Patagônia. O percurso atravessa a zona sul do Parque Nacional Nahuel Huapi, entre lagos, bosques nativos, rios e montanhas, com paisagens que mudam a cada trecho do caminho.\n\nDurante a viagem margeiam-se os lagos Gutiérrez e Mascardi, atravessa-se Villa Mascardi e segue-se até Pampa Linda, um vale de montanha cercado de bosques e cumes andinos. A partir dali, a paisagem se torna cada vez mais imponente até chegar à área do Cerro Tronador, cujo nome (\"Trovejador\") vem do estrondo produzido pelos desprendimentos de gelo em suas geleiras.\n\nUm dos momentos mais especiais da excursão é a visita ao Ventisquero Negro (\"Geleira Negra\"), uma geleira de tonalidades escuras formada por sedimentos que descem do gelo. Você terá tempo para contemplar esta paisagem única, tirar fotografias e desfrutar da imensidão da montanha.\n\nUma experiência ideal para quem busca conhecer a natureza mais selvagem e espetacular de Bariloche.",
        "highlights": [
          "Você percorrerá a zona sul do Parque Nacional Nahuel Huapi.",
          "Você aproveitará vistas dos lagos Gutiérrez e Mascardi.",
          "Você conhecerá Villa Mascardi e o vale de Pampa Linda.",
          "Você chegará à base do imponente Cerro Tronador.",
          "Você visitará o Ventisquero Negro e suas paisagens glaciais.",
          "Você terá tempo para tirar fotografias e aproveitar a natureza patagônica."
        ],
        "includes": [
          "Traslado de ida e volta desde Bariloche.",
          "Guia de turismo.",
          "Paradas panorâmicas previstas no roteiro.",
          "Visita à área do Ventisquero Negro."
        ],
        "notIncludes": [
          "Entrada no Parque Nacional Nahuel Huapi.",
          "Refeições e bebidas.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    }
  },
  {
    "id": "circuito-chico",
    "title": "Circuito Chico",
    "category": "Tradicional",
    "season": "Todo el Año",
    "duration": "4 horas.",
    "difficulty": "Fácil",
    "image": "/images/excursiones/circuito-chico.webp",
    "description": "Descubrí los paisajes más emblemáticos de Bariloche en una excursión panorámica por la Avenida Bustillo, entre lagos, bosques y montañas. Conocé la Capilla San Eduardo, la zona de Llao Llao y el Punto Panorámico, con tiempo para disfrutar cada vista y tomar fotografías inolvidables.",
    "fullDetails": "Circuito Chico es una de las excursiones imprescindibles de Bariloche y la mejor manera de descubrir, en pocas horas, los paisajes que hacen única a esta ciudad patagónica. El recorrido bordea el lago Nahuel Huapi por la Avenida Bustillo, atravesando bosques de montaña y miradores con vistas a lagos, penínsulas y cumbres andinas.\n\nDurante la excursión se visita la zona de Llao Llao, Puerto Pañuelo y la Capilla San Eduardo, donde se realiza una parada para contemplar el Hotel Llao Llao y su entorno natural. El paseo continúa hacia el Punto Panorámico, uno de los miradores más fotografiados de la región, con una vista privilegiada del lago Moreno, la península Llao Llao y las montañas.\n\nA lo largo del recorrido, un guía compartirá información sobre la historia, la naturaleza y las curiosidades de Bariloche. De manera opcional, quienes lo deseen podrán realizar el ascenso en aerosilla al Cerro Campanario, reconocido por ofrecer una de las mejores vistas panorámicas de la ciudad.",
    "highlights": [
      "Recorrerás la Avenida Bustillo junto al lago Nahuel Huapi.",
      "Conocerás la zona de Llao Llao, Puerto Pañuelo y la Capilla San Eduardo.",
      "Disfrutarás una parada con vista al Hotel Llao Llao y su entorno.",
      "Visitarás el Punto Panorámico, con vistas al lago Moreno y la península Llao Llao.",
      "Tendrás la posibilidad de realizar opcionalmente el ascenso al Cerro Campanario."
    ],
    "includes": [
      "Traslado durante todo el recorrido.",
      "Guía de turismo.",
      "Paradas panorámicas previstas en el itinerario."
    ],
    "notIncludes": [
      "Ascenso en aerosilla al Cerro Campanario.",
      "Comidas y bebidas.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Salida desde Bariloche e inicio del recorrido por la Avenida Bustillo, bordeando el lago Nahuel Huapi.\n• Paso por Playa Bonita y continuación hacia la península Llao Llao.\n• Parada en la Capilla San Eduardo, con vistas al Hotel Llao Llao, Puerto Pañuelo y el lago Nahuel Huapi.\n• Recorrido por el área de Llao Llao, entre bosques, lagos y montañas.\n• Parada en el Punto Panorámico para contemplar el lago Moreno, la península Llao Llao y el paisaje andino.\n• Opción de realizar el ascenso en aerosilla al Cerro Campanario, sujeto a disponibilidad y condiciones operativas.\n• Regreso a Bariloche.\n• El orden de las paradas y los tiempos puede variar por razones climáticas u operativas.\n• Circuito Chico\n\nRECOMENDACIONES:\n• Usar calzado cómodo y ropa adecuada al clima.\n• Llevar abrigo durante todo el año.\n• Llevar agua, protector solar, anteojos de sol y cámara fotográfica.\n• Consultar previamente el horario y punto de encuentro.\n• El ascenso al Cerro Campanario es opcional y se abona por separado.\n\nDATOS DE LA EXPERIENCIA:\n• Duración aproximada: 4 horas.\n• Modalidad: servicio regular o privado.\n• Temporada: todo el año.\n• Dificultad: baja.\n• Actividad física: mínima.\n• Público recomendado: familias, parejas, grupos y personas de todas las edades.",
    "faq": [
      {
        "question": "Cuantos kilómetros se recorren ?",
        "answer": "60 kilómetros es todo  el recorrido."
      },
      {
        "question": "Se puede realizar durante todo el año ?",
        "answer": "Si ,  opera todo el año"
      },
      {
        "question": "Los guías son bilingues ?",
        "answer": "Usualmente los guías hablan español y portugués, en la excursión  con salida a las 15:00 hs es acompañada por guía con idioma español e ingles"
      },
      {
        "question": "Se ingresa al hotel Llao Llao",
        "answer": "No, el hotel no permite en ingreso de excursiones"
      }
    ],
    "recommendedFor": "familias, parejas, grupos y personas de todas las edades.",
    "departureTime": "08:30 hs",
    "priceNum": 45000,
    "priceEnglish": 80000,
    "hasEnglishGuide": true,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/circuito-chico.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "circuito-chico-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "circuito-chico-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Circuito Chico",
        "description": "Discover the most emblematic landscapes of Bariloche on a scenic tour along Avenida Bustillo, among lakes, forests and mountains. Visit San Eduardo Chapel, the Llao Llao area and the Punto Panorámico viewpoint, with time to enjoy every view and take unforgettable photos.",
        "fullDetails": "Circuito Chico is one of Bariloche's must-do excursions and the best way to discover, in just a few hours, the landscapes that make this Patagonian city unique. The route runs along Nahuel Huapi Lake on Avenida Bustillo, passing through mountain forests and viewpoints with views of lakes, peninsulas and Andean peaks.\n\nDuring the excursion you will visit the Llao Llao area, Puerto Pañuelo and San Eduardo Chapel, where there is a stop to take in the Llao Llao Hotel and its natural surroundings. The tour continues to the Punto Panorámico viewpoint, one of the most photographed lookouts in the region, with a privileged view of Moreno Lake, the Llao Llao peninsula and the mountains.\n\nAlong the way, a guide will share information about the history, nature and curiosities of Bariloche. Optionally, those who wish to can take the chairlift up Cerro Campanario, known for offering one of the best panoramic views of the city.",
        "highlights": [
          "You will travel along Avenida Bustillo beside Nahuel Huapi Lake.",
          "You will see the Llao Llao area, Puerto Pañuelo and San Eduardo Chapel.",
          "You will enjoy a stop with a view of the Llao Llao Hotel and its surroundings.",
          "You will visit the Punto Panorámico viewpoint, with views of Moreno Lake and the Llao Llao peninsula.",
          "You will have the option to take the chairlift up Cerro Campanario."
        ],
        "includes": [
          "Transportation throughout the entire tour.",
          "Tour guide.",
          "Scenic stops included in the itinerary."
        ],
        "notIncludes": [
          "Chairlift ride up Cerro Campanario.",
          "Meals and drinks.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "08:30 hs"
      },
      "pt": {
        "title": "Circuito Chico",
        "description": "Descubra as paisagens mais emblemáticas de Bariloche em uma excursão panorâmica pela Avenida Bustillo, entre lagos, bosques e montanhas. Conheça a Capela San Eduardo, a região de Llao Llao e o Punto Panorámico, com tempo para aproveitar cada vista e tirar fotografias inesquecíveis.",
        "fullDetails": "O Circuito Chico é uma das excursões imperdíveis de Bariloche e a melhor maneira de descobrir, em poucas horas, as paisagens que tornam única esta cidade patagônica. O percurso margeia o Lago Nahuel Huapi pela Avenida Bustillo, atravessando bosques de montanha e mirantes com vistas para lagos, penínsulas e cumes andinos.\n\nDurante a excursão visita-se a região de Llao Llao, Puerto Pañuelo e a Capela San Eduardo, onde é feita uma parada para contemplar o Hotel Llao Llao e seu entorno natural. O passeio continua até o Punto Panorámico, um dos mirantes mais fotografados da região, com uma vista privilegiada do Lago Moreno, da península de Llao Llao e das montanhas.\n\nAo longo do percurso, um guia compartilhará informações sobre a história, a natureza e as curiosidades de Bariloche. Opcionalmente, quem desejar poderá subir de teleférico ao Cerro Campanario, reconhecido por oferecer uma das melhores vistas panorâmicas da cidade.",
        "highlights": [
          "Você percorrerá a Avenida Bustillo ao lado do Lago Nahuel Huapi.",
          "Você conhecerá a região de Llao Llao, Puerto Pañuelo e a Capela San Eduardo.",
          "Você aproveitará uma parada com vista para o Hotel Llao Llao e seu entorno.",
          "Você visitará o Punto Panorámico, com vistas para o Lago Moreno e a península de Llao Llao.",
          "Você terá a possibilidade de subir opcionalmente ao Cerro Campanario."
        ],
        "includes": [
          "Traslado durante todo o percurso.",
          "Guia de turismo.",
          "Paradas panorâmicas previstas no roteiro."
        ],
        "notIncludes": [
          "Subida de teleférico ao Cerro Campanario.",
          "Refeições e bebidas.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "08:30 hs"
      }
    }
  },
  {
    "id": "circuito-grande-villa-traful-villa-la-angostura",
    "title": "Circuito Grande — Villa Traful y Villa La Angostura",
    "category": "Tradicional",
    "season": "Todo el Año",
    "duration": "día completo.",
    "difficulty": "Fácil",
    "image": "/images/excursiones/circuito-grande-villa-traful-villa-la-angostura.webp",
    "description": "Descubrí una de las rutas más sorprendentes del norte patagónico en una excursión de día completo por Villa Traful y Villa La Angostura. Recorré estepa, ríos, bosques andinos, lagos y miradores únicos, con tiempo para conocer dos de las villas más pintorescas de Neuquén.",
    "fullDetails": "Circuito Grande es una excursión de día completo que une algunos de los paisajes más variados y sorprendentes de la región. El recorrido comienza saliendo de Bariloche hacia el noreste, hasta llegar a la desembocadura del lago Nahuel Huapi, donde nace el río Limay y se marca el límite natural entre las provincias de Río Negro y Neuquén.\n\nEl camino continúa junto al río Limay, atravesando paisajes de estepa y formaciones rocosas únicas como el Anfiteatro y el Valle Encantado. Allí la naturaleza creó siluetas que los pobladores identifican con nombres como el Dedo de Dios, el Centinela y los Siameses.\n\nLuego se llega a la confluencia de los ríos Limay y Traful. A partir de ese punto, el recorrido avanza por caminos de ripio y el paisaje se transforma gradualmente: la estepa da paso al bosque andino, los valles se vuelven más cerrados y las cumbres acompañan el trayecto hasta Villa Traful. Desde el Mirador del Viento se obtiene una de las panorámicas más imponentes del lago Traful.\n\nEn Villa Traful tendrás tiempo para caminar por su pintoresco muelle y disfrutar de la tranquilidad de esta pequeña villa. El regreso se realiza por el Camino de los Siete Lagos, visitando lugares como Puerto Arrayán, Paso Portezuelo, el lago Correntoso, el puente Ruca Malén y el lago Espejo. Finalmente se llega a Villa La Angostura, con tiempo para conocer sus puntos más representativos, y a Puerto Manzano antes de regresar a Bariloche.",
    "highlights": [
      "Conocerás el nacimiento del río Limay en la desembocadura del lago Nahuel Huapi.",
      "Descubrirás el Anfiteatro y las formaciones rocosas del Valle Encantado.",
      "Contemplarás la confluencia de los ríos Limay y Traful.",
      "Visitarás el Mirador del Viento, con una vista excepcional del lago Traful.",
      "Tendrás tiempo libre en Villa Traful y su muelle.",
      "Recorrerás parte del Camino de los Siete Lagos.",
      "Conocerás Villa La Angostura, Puerto Manzano y la costa norte del lago Nahuel Huapi."
    ],
    "includes": [
      "Recorrido completo de la excursión.",
      "Guía durante la actividad.",
      "Paradas panorámicas previstas en el itinerario.",
      "Tiempo libre en Villa Traful.",
      "Tiempo libre en Villa La Angostura."
    ],
    "notIncludes": [
      "Comidas y bebidas.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Salida desde Bariloche a las 08:30 hs.\n• Recorrido hacia el noreste hasta la desembocadura del lago Nahuel Huapi y el nacimiento del río Limay.\n• Paso por el Anfiteatro y el Valle Encantado.\n• Parada en la confluencia de los ríos Limay y Traful.\n• Continuación por caminos de ripio hacia el Mirador del Viento y Villa Traful.\n• Tiempo libre para caminar por Villa Traful y su muelle.\n• Recorrido hacia el oeste por Puerto Arrayán y Paso Portezuelo, ingresando al Camino de los Siete Lagos.\n• Paradas panorámicas en el lago Correntoso, puente Ruca Malén y lago Espejo.\n• Llegada a Villa La Angostura, con tiempo para recorrer sus puntos destacados.\n• Visita a Puerto Manzano y Bahía Manzano.\n• Regreso a Bariloche, bordeando el lago Nahuel Huapi.\n• El orden de las paradas y los tiempos puede variar por razones climáticas, de tránsito u operativas.\n• Circuito Grande Villa Traful y Villa La Angostura\n\nRECOMENDACIONES:\n• Usar calzado cómodo y ropa adecuada para caminar.\n• Llevar abrigo, campera impermeable y protección solar.\n• Llevar agua, anteojos de sol y cámara fotográfica.\n• Llevar dinero o un medio de pago para almuerzo y consumos personales.\n• Es una excursión de día completo con tramos de camino de ripio.\n• Consultar previamente las condiciones climáticas y el estado de los caminos.\n\nDATOS DE LA EXPERIENCIA:\n• Duración aproximada: día completo.\n• Horario: 08:30 a 18:00 hs.\n• Días de salida: lunes, miércoles y viernes.\n• Temporada: de noviembre a abril.\n• Distancia aproximada: 250 km.\n• Modalidad: servicio regular o privado.\n• Dificultad: baja.\n• Actividad física: baja, con caminatas cortas y opcionales.\n• Público recomendado: familias, parejas, grupos y personas de todas las edades.",
    "faq": [
      {
        "question": "Cuales son los horarios de la excursión ?",
        "answer": "Sale a las 08:30 am y regresa 18:00 pm"
      },
      {
        "question": "Cuantos kilómetros se recorren en total ?",
        "answer": "Se recorren aproximadamente 250  kmts en el día"
      },
      {
        "question": "Incluye almuerzo ?",
        "answer": "No, no incluye almuerzo"
      },
      {
        "question": "Opera todo el año ?",
        "answer": "No, opera desde Noviembre hasta Abril"
      },
      {
        "question": "Opera todos los dias ?",
        "answer": "No, opera Lunes, Miércoles y Viernes"
      },
      {
        "question": "Se visita el Bosque de los Arrayanes ?",
        "answer": "No, esa visita se realiza en otras excursiones"
      }
    ],
    "recommendedFor": "familias, parejas, grupos y personas de todas las edades.",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 60000,
    "priceEnglish": 60000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/circuito-grande-villa-traful-villa-la-angostura.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "circuito-grande-villa-traful-villa-la-angostura-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "circuito-grande-villa-traful-villa-la-angostura-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Circuito Grande — Villa Traful and Villa La Angostura",
        "description": "Discover one of the most surprising routes in northern Patagonia on a full-day excursion to Villa Traful and Villa La Angostura. Travel through steppe, rivers, Andean forests, lakes and unique viewpoints, with time to explore two of the most picturesque villages in Neuquén.",
        "fullDetails": "Circuito Grande is a full-day excursion that links some of the most varied and surprising landscapes in the region. The route begins by leaving Bariloche toward the northeast, to the mouth of Nahuel Huapi Lake, where the Limay River begins and the natural border between the provinces of Río Negro and Neuquén is marked.\n\nThe road continues alongside the Limay River, crossing steppe landscapes and unique rock formations such as the Anfiteatro and the Valle Encantado (Enchanted Valley). There, nature has carved silhouettes that locals know by names such as the Dedo de Dios (Finger of God), the Centinela (Sentinel) and the Siameses (Siamese Twins).\n\nNext you reach the confluence of the Limay and Traful rivers. From that point, the route follows gravel roads and the landscape gradually transforms: the steppe gives way to Andean forest, the valleys become narrower and the peaks accompany the journey to Villa Traful. From the Mirador del Viento viewpoint you get one of the most impressive panoramic views of Traful Lake.\n\nIn Villa Traful you will have time to walk along its picturesque pier and enjoy the tranquility of this small village. The return trip follows the Seven Lakes Road, visiting places such as Puerto Arrayán, Paso Portezuelo, Correntoso Lake, the Ruca Malén bridge and Espejo Lake. Finally you arrive in Villa La Angostura, with time to see its most representative sights, and in Puerto Manzano before returning to Bariloche.",
        "highlights": [
          "You will see the source of the Limay River at the mouth of Nahuel Huapi Lake.",
          "You will discover the Anfiteatro and the rock formations of the Valle Encantado.",
          "You will see the confluence of the Limay and Traful rivers.",
          "You will visit the Mirador del Viento viewpoint, with an exceptional view of Traful Lake.",
          "You will have free time in Villa Traful and on its pier.",
          "You will travel part of the Seven Lakes Road.",
          "You will see Villa La Angostura, Puerto Manzano and the northern shore of Nahuel Huapi Lake."
        ],
        "includes": [
          "Full route of the excursion.",
          "Guide during the activity.",
          "Scenic stops included in the itinerary.",
          "Free time in Villa Traful.",
          "Free time in Villa La Angostura."
        ],
        "notIncludes": [
          "Meals and drinks.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "Circuito Grande — Villa Traful e Villa La Angostura",
        "description": "Descubra uma das rotas mais surpreendentes do norte patagônico em uma excursão de dia inteiro por Villa Traful e Villa La Angostura. Percorra estepe, rios, bosques andinos, lagos e mirantes únicos, com tempo para conhecer duas das vilas mais pitorescas de Neuquén.",
        "fullDetails": "O Circuito Grande é uma excursão de dia inteiro que une algumas das paisagens mais variadas e surpreendentes da região. O percurso começa saindo de Bariloche rumo ao nordeste, até chegar à desembocadura do Lago Nahuel Huapi, onde nasce o rio Limay e se marca o limite natural entre as províncias de Río Negro e Neuquén.\n\nO caminho continua ao lado do rio Limay, atravessando paisagens de estepe e formações rochosas únicas como o Anfiteatro e o Valle Encantado (Vale Encantado). Ali a natureza criou silhuetas que os moradores identificam com nomes como o Dedo de Dios (Dedo de Deus), o Centinela (Sentinela) e os Siameses (Gêmeos Siameses).\n\nEm seguida chega-se à confluência dos rios Limay e Traful. A partir desse ponto, o percurso avança por estradas de cascalho e a paisagem se transforma gradualmente: a estepe dá lugar ao bosque andino, os vales se tornam mais fechados e os cumes acompanham o trajeto até Villa Traful. Do Mirador del Viento obtém-se uma das vistas panorâmicas mais imponentes do Lago Traful.\n\nEm Villa Traful você terá tempo para caminhar por seu pitoresco píer e desfrutar da tranquilidade desta pequena vila. O retorno é feito pelo Caminho dos Sete Lagos, visitando lugares como Puerto Arrayán, Paso Portezuelo, o Lago Correntoso, a ponte Ruca Malén e o Lago Espejo. Por fim, chega-se a Villa La Angostura, com tempo para conhecer seus pontos mais representativos, e a Puerto Manzano antes de voltar a Bariloche.",
        "highlights": [
          "Você conhecerá a nascente do rio Limay na desembocadura do Lago Nahuel Huapi.",
          "Você descobrirá o Anfiteatro e as formações rochosas do Valle Encantado.",
          "Você contemplará a confluência dos rios Limay e Traful.",
          "Você visitará o Mirador del Viento, com uma vista excepcional do Lago Traful.",
          "Você terá tempo livre em Villa Traful e em seu píer.",
          "Você percorrerá parte do Caminho dos Sete Lagos.",
          "Você conhecerá Villa La Angostura, Puerto Manzano e a costa norte do Lago Nahuel Huapi."
        ],
        "includes": [
          "Percurso completo da excursão.",
          "Guia durante a atividade.",
          "Paradas panorâmicas previstas no roteiro.",
          "Tempo livre em Villa Traful.",
          "Tempo livre em Villa La Angostura."
        ],
        "notIncludes": [
          "Refeições e bebidas.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    }
  },
  {
    "id": "el-bolson-chacras-lago-puelo",
    "title": "El Bolsón y Lago Puelo",
    "category": "Tradicional",
    "season": "Todo el Año",
    "duration": "día completo.",
    "difficulty": "Fácil",
    "image": "/images/excursiones/el-bolson-chacras-lago-puelo.webp",
    "description": "Recorré la Comarca Andina del Paralelo 42 en una excursión de día completo hacia El Bolsón y Lago Puelo. Conocé la feria regional, los sabores de la producción local y las aguas turquesa del Parque Nacional Lago Puelo, rodeadas de bosques y Cordillera.",
    "fullDetails": "El Bolsón y Lago Puelo es una excursión de día completo que invita a descubrir una de las regiones más auténticas y pintorescas de la Patagonia. El recorrido parte desde Bariloche hacia el sur por la Ruta Nacional 40, atravesando valles, lagos y paisajes de bosque nativo hasta llegar a la Comarca Andina del Paralelo 42.\n\nLa primera visita es El Bolsón, una localidad reconocida por su ambiente relajado, su producción artesanal, sus frutas finas y su identidad ligada a la naturaleza. Tendrás tiempo libre para recorrer el centro, conocer comercios locales y, en los días de funcionamiento, visitar la Feria Regional de Artesanos en Plaza Pagano.\n\nLa excursión continúa hacia Lago Puelo, en la provincia de Chubut. Allí se visita el área del Parque Nacional Lago Puelo, donde las aguas de tonalidades turquesa, los bosques y las cumbres crean uno de los paisajes más característicos de la Comarca Andina.\n\nEs una propuesta ideal para quienes desean combinar naturaleza, cultura local, productos regionales y paisajes diferentes a los de Bariloche en una misma jornada.",
    "highlights": [
      "Recorrerás la Ruta Nacional 40 hacia el sur de Bariloche.",
      "Descubrirás paisajes de lagos, valles y bosque nativo.",
      "Conocerás El Bolsón y su identidad artesanal.",
      "Tendrás tiempo libre para visitar la feria regional, cuando se encuentre operativa.",
      "Podrás conocer productos locales y propuestas gastronómicas de la Comarca Andina.",
      "Visitarás el Parque Nacional Lago Puelo y sus aguas turquesa."
    ],
    "includes": [
      "Traslado ida y vuelta desde Bariloche.",
      "Guía de turismo.",
      "Visita a El Bolsón.",
      "Tiempo libre en el centro de la localidad.",
      "Visita al área del Parque Nacional Lago Puelo."
    ],
    "notIncludes": [
      "Entrada al Parque Nacional Lago Puelo.",
      "Comidas y bebidas.",
      "Compras en feria, comercios o puestos locales.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Salida desde Bariloche por la mañana.\n• Recorrido hacia el sur por la Ruta Nacional 40, con vistas de lagos, valles y bosque nativo.\n• Llegada a El Bolsón.\n• Tiempo libre para recorrer el centro, conocer comercios locales y visitar la Feria Regional de Artesanos, según día y horario de funcionamiento.\n• Tiempo libre para almorzar o disfrutar productos regionales.\n• Traslado hacia Lago Puelo.\n• Visita al área del Parque Nacional Lago Puelo y tiempo para disfrutar del paisaje.\n• Regreso a Bariloche por la tarde.\n• El orden de las paradas y los tiempos puede variar por razones climáticas, de tránsito u operativas.\n• El Bolsón y Lago Puelo\n\nRECOMENDACIONES:\n• Usar calzado cómodo y ropa adecuada al clima.\n• Llevar abrigo y una campera impermeable; las condiciones pueden variar durante el recorrido.\n• Llevar agua, protector solar, anteojos de sol y cámara fotográfica.\n• Llevar dinero o un medio de pago para almuerzo, ingreso al Parque Nacional y consumos personales.\n• Consultar previamente los días y horarios de la Feria Regional de Artesanos.\n• La excursión está sujeta a las condiciones climáticas y al estado de las rutas.\n\nDATOS DE LA EXPERIENCIA:\n• Duración aproximada: día completo.\n• Modalidad: servicio regular o privado.\n• Temporada: todo el año, sujeta a condiciones climáticas y de acceso.\n• Dificultad: baja.\n• Actividad física: baja, con caminatas cortas y opcionales.\n• Público recomendado: familias, parejas, grupos y personas de todas las edades.",
    "faq": [
      {
        "question": "Cuales son los horarios de la excursión?",
        "answer": "Sale a las 08:30 am y regresa 18:00 pm"
      },
      {
        "question": "Opera todo el año ?",
        "answer": "Si, opera todo el año"
      },
      {
        "question": "Opera todos los dias ?",
        "answer": "No, opera Jueves y Sabados"
      },
      {
        "question": "Cuantos kilómetros se recorren en total ?",
        "answer": "Se recorren aproximadamente 250  kmts en el día"
      },
      {
        "question": "Incluye almuerzo ?",
        "answer": "No, no incluye almuerzo"
      },
      {
        "question": "Se visita el Lago Puelo ?",
        "answer": "Si, se visita"
      },
      {
        "question": "Esta incluida la entrada al Parque Nacional Lago Puelo ?",
        "answer": "No , No está Incluida"
      }
    ],
    "recommendedFor": "familias, parejas, grupos y personas de todas las edades.",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 85000,
    "priceEnglish": 60000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/el-bolson-chacras-lago-puelo.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "el-bolson-chacras-lago-puelo-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "el-bolson-chacras-lago-puelo-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "El Bolsón and Lago Puelo",
        "description": "Travel through the Comarca Andina del Paralelo 42 on a full-day excursion to El Bolsón and Lago Puelo. Discover the regional fair, the flavors of local produce and the turquoise waters of Lago Puelo National Park, surrounded by forests and mountains.",
        "fullDetails": "El Bolsón and Lago Puelo is a full-day excursion that invites you to discover one of the most authentic and picturesque regions of Patagonia. The route leaves Bariloche heading south on National Route 40, crossing valleys, lakes and native forest landscapes until it reaches the Comarca Andina del Paralelo 42.\n\nThe first visit is El Bolsón, a town known for its relaxed atmosphere, its artisan production, its berries and its identity closely tied to nature. You will have free time to explore the center, see local shops and, on operating days, visit the Regional Artisans' Fair at Plaza Pagano.\n\nThe excursion continues to Lago Puelo, in Chubut Province. There you will visit the Lago Puelo National Park area, where turquoise waters, forests and peaks create one of the most characteristic landscapes of the Comarca Andina.\n\nIt is an ideal choice for those who want to combine nature, local culture, regional products and landscapes different from those of Bariloche in a single day.",
        "highlights": [
          "You will travel National Route 40 south of Bariloche.",
          "You will discover landscapes of lakes, valleys and native forest.",
          "You will see El Bolsón and its artisan identity.",
          "You will have free time to visit the regional fair, when it is open.",
          "You will be able to try local products and dining options from the Comarca Andina.",
          "You will visit Lago Puelo National Park and its turquoise waters."
        ],
        "includes": [
          "Round-trip transfer from Bariloche.",
          "Tour guide.",
          "Visit to El Bolsón.",
          "Free time in the town center.",
          "Visit to the Lago Puelo National Park area."
        ],
        "notIncludes": [
          "Entrance to Lago Puelo National Park.",
          "Meals and drinks.",
          "Purchases at the fair, shops or local stands.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "El Bolsón e Lago Puelo",
        "description": "Percorra a Comarca Andina do Paralelo 42 em uma excursão de dia inteiro a El Bolsón e Lago Puelo. Conheça a feira regional, os sabores da produção local e as águas turquesa do Parque Nacional Lago Puelo, cercadas de bosques e Cordilheira.",
        "fullDetails": "El Bolsón e Lago Puelo é uma excursão de dia inteiro que convida a descobrir uma das regiões mais autênticas e pitorescas da Patagônia. O percurso parte de Bariloche rumo ao sul pela Rota Nacional 40, atravessando vales, lagos e paisagens de bosque nativo até chegar à Comarca Andina do Paralelo 42.\n\nA primeira visita é El Bolsón, uma localidade reconhecida por seu ambiente descontraído, sua produção artesanal, suas frutas vermelhas e sua identidade ligada à natureza. Você terá tempo livre para percorrer o centro, conhecer comércios locais e, nos dias de funcionamento, visitar a Feira Regional de Artesãos na Plaza Pagano.\n\nA excursão continua até Lago Puelo, na província de Chubut. Ali visita-se a área do Parque Nacional Lago Puelo, onde as águas de tonalidade turquesa, os bosques e os cumes criam uma das paisagens mais características da Comarca Andina.\n\nÉ uma proposta ideal para quem deseja combinar natureza, cultura local, produtos regionais e paisagens diferentes das de Bariloche em um mesmo dia.",
        "highlights": [
          "Você percorrerá a Rota Nacional 40 ao sul de Bariloche.",
          "Você descobrirá paisagens de lagos, vales e bosque nativo.",
          "Você conhecerá El Bolsón e sua identidade artesanal.",
          "Você terá tempo livre para visitar a feira regional, quando estiver em funcionamento.",
          "Você poderá conhecer produtos locais e propostas gastronômicas da Comarca Andina.",
          "Você visitará o Parque Nacional Lago Puelo e suas águas turquesa."
        ],
        "includes": [
          "Traslado de ida e volta desde Bariloche.",
          "Guia de turismo.",
          "Visita a El Bolsón.",
          "Tempo livre no centro da localidade.",
          "Visita à área do Parque Nacional Lago Puelo."
        ],
        "notIncludes": [
          "Entrada no Parque Nacional Lago Puelo.",
          "Refeições e bebidas.",
          "Compras na feira, em comércios ou barracas locais.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    }
  },
  {
    "id": "el-refugio",
    "title": "Refugio Arelauquen — 4x4, Moto de Nieve y Cena",
    "category": "Invierno",
    "season": "Invierno",
    "duration": "Día Completo (8h)",
    "difficulty": "Fácil",
    "image": "/images/excursiones/el-refugio.webp",
    "description": "Viví una noche de aventura en el entorno nevado de Arelauquen. Ascendé en vehículos 4x4, recorré senderos invernales en moto de nieve y disfrutá una cena en un refugio de montaña rodeado de bosque y Cordillera.",
    "fullDetails": "Refugio Arelauquen combina tres momentos inolvidables en una misma experiencia: un ascenso en vehículos 4x4, una travesía guiada en moto de nieve y una cena en un refugio de montaña.\n\nLa aventura comienza con el ascenso en 4x4 por caminos de nieve y bosque, una forma diferente de ingresar al entorno andino de Arelauquen. Al llegar al punto de partida de la travesía, recibirás las indicaciones de seguridad y conducción antes de subir a la moto de nieve.\n\nCada vehículo es compartido por dos pasajeros. Acompañado por guías especializados, recorrerás senderos nevados entre lengas y paisajes invernales hasta llegar al refugio. Allí podrás relajarte, disfrutar del ambiente cálido del interior y compartir una cena en plena naturaleza.\n\nEs una propuesta ideal para quienes buscan una experiencia nocturna completa, con aventura, nieve y gastronomía patagónica.",
    "highlights": [
      "Ascenderás en vehículos 4x4 por caminos de nieve.",
      "Recibirás instrucciones de seguridad y conducción.",
      "Realizarás una travesía guiada en moto de nieve.",
      "Compartirás una moto de nieve con otro pasajero.",
      "Recorrerás bosques nevados y paisajes del entorno de Arelauquen.",
      "Disfrutarás una cena en un refugio de montaña."
    ],
    "includes": [
      "Ascenso en vehículos 4x4.",
      "Travesía guiada en moto de nieve.",
      "Una moto de nieve doble cada dos pasajeros.",
      "Instrucciones de seguridad y conducción.",
      "Guías especializados durante la actividad.",
      "Cena en refugio de montaña."
    ],
    "notIncludes": [
      "Traslados desde o hacia el complejo, salvo que se indiquen expresamente al momento de reservar.",
      "Bebidas no especificadas dentro de la cena.",
      "Indumentaria de nieve, salvo que se indique expresamente.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Presentación en el punto de encuentro del complejo.\n• Recepción e inicio del ascenso en vehículos 4x4.\n• Llegada al punto de partida de la travesía.\n• Charla de seguridad, asignación de motos e inicio del recorrido guiado.\n• Llegada al refugio de montaña.\n• Cena y tiempo para disfrutar del entorno.\n• Regreso al punto de partida según el circuito operativo.\n• El orden de las actividades puede variar por condiciones de nieve, clima y operación del complejo.\n• Refugio Arelauquen 4x4 Moto de Nieve y Cena\n\nRECOMENDACIONES:\n• Usar ropa de abrigo, campera impermeable, guantes, gorro y calzado apto para nieve.\n• Informar con anticipación alergias, restricciones alimentarias o dietas especiales.\n• Consultar previamente si el servicio incluye indumentaria de nieve o traslados.\n• Seguir siempre las indicaciones de los guías.\n• La actividad está sujeta a las condiciones de nieve, clima y operación del complejo.\n• La conducción de la moto de nieve se realiza bajo las condiciones y requisitos establecidos por el prestador.\n\nDATOS DE LA EXPERIENCIA:\n• Temporada: invierno, sujeta a condiciones de nieve.\n• Ubicación: Arelauquen, Bariloche.\n• Actividad física: baja a moderada.\n• Dificultad: baja; no se requiere experiencia previa.\n• Vehículo: moto de nieve doble, compartida por dos pasajeros.\n• Público recomendado: parejas, grupos de amigos, familias y viajeros que buscan una experiencia de nieve completa.",
    "faq": [
      {
        "question": "¿Incluye comida?",
        "answer": "Si, la cena está incluida en la tarifa"
      },
      {
        "question": "¿Se suspende por lluvia?",
        "answer": "No"
      }
    ],
    "recommendedFor": "parejas, grupos de amigos, familias y viajeros que buscan una experiencia de nieve completa.",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 520000,
    "priceEnglish": 520000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/el-refugio.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "el-refugio-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "el-refugio-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Arelauquen Lodge — 4x4, Snowmobile and Dinner",
        "description": "Enjoy a night of adventure in the snowy surroundings of Arelauquen. Ride up in 4x4 vehicles, travel winter trails by snowmobile and enjoy dinner in a mountain lodge surrounded by forest and mountains.",
        "fullDetails": "Arelauquen Lodge combines three unforgettable moments in a single experience: a 4x4 ride up the mountain, a guided snowmobile ride and dinner in a mountain lodge.\n\nThe adventure begins with a 4x4 ascent along snow and forest roads, a different way to enter the Andean setting of Arelauquen. Upon reaching the starting point of the ride, you will receive safety and driving instructions before getting on the snowmobile.\n\nEach vehicle is shared by two passengers. Accompanied by specialized guides, you will travel snowy trails among lenga trees and winter landscapes until you reach the lodge. There you can relax, enjoy the warm atmosphere indoors and share a dinner in the middle of nature.\n\nIt is an ideal choice for those seeking a complete night-time experience, with adventure, snow and Patagonian cuisine.",
        "highlights": [
          "You will ride up in 4x4 vehicles along snow-covered roads.",
          "You will receive safety and driving instructions.",
          "You will take a guided snowmobile ride.",
          "You will share a snowmobile with another passenger.",
          "You will travel through snowy forests and landscapes around Arelauquen.",
          "You will enjoy dinner in a mountain lodge."
        ],
        "includes": [
          "4x4 vehicle ascent.",
          "Guided snowmobile ride.",
          "One two-seater snowmobile for every two passengers.",
          "Safety and driving instructions.",
          "Specialized guides during the activity.",
          "Dinner in a mountain lodge."
        ],
        "notIncludes": [
          "Transfers to or from the resort, unless expressly stated at the time of booking.",
          "Drinks not specified in the dinner.",
          "Snow clothing, unless expressly stated.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "Refugio Arelauquen — 4x4, Moto de Neve e Jantar",
        "description": "Viva uma noite de aventura no entorno nevado de Arelauquen. Suba em veículos 4x4, percorra trilhas de inverno de moto de neve e desfrute de um jantar em um refúgio de montanha cercado de bosque e Cordilheira.",
        "fullDetails": "O Refugio Arelauquen combina três momentos inesquecíveis em uma mesma experiência: uma subida em veículos 4x4, um passeio guiado de moto de neve e um jantar em um refúgio de montanha.\n\nA aventura começa com a subida em 4x4 por caminhos de neve e bosque, uma forma diferente de entrar no cenário andino de Arelauquen. Ao chegar ao ponto de partida do passeio, você receberá as instruções de segurança e de condução antes de subir na moto de neve.\n\nCada veículo é compartilhado por dois passageiros. Acompanhado por guias especializados, você percorrerá trilhas nevadas entre lengas e paisagens de inverno até chegar ao refúgio. Ali poderá relaxar, aproveitar o ambiente aconchegante do interior e compartilhar um jantar em plena natureza.\n\nÉ uma proposta ideal para quem busca uma experiência noturna completa, com aventura, neve e gastronomia patagônica.",
        "highlights": [
          "Você subirá em veículos 4x4 por caminhos de neve.",
          "Você receberá instruções de segurança e de condução.",
          "Você fará um passeio guiado de moto de neve.",
          "Você compartilhará uma moto de neve com outro passageiro.",
          "Você percorrerá bosques nevados e paisagens do entorno de Arelauquen.",
          "Você desfrutará de um jantar em um refúgio de montanha."
        ],
        "includes": [
          "Subida em veículos 4x4.",
          "Passeio guiado de moto de neve.",
          "Uma moto de neve dupla para cada dois passageiros.",
          "Instruções de segurança e de condução.",
          "Guias especializados durante a atividade.",
          "Jantar em refúgio de montanha."
        ],
        "notIncludes": [
          "Traslados de ou para o complexo, salvo se indicados expressamente no momento da reserva.",
          "Bebidas não especificadas no jantar.",
          "Roupa de neve, salvo se indicado expressamente.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    }
  },
  {
    "id": "free-walking-tour",
    "title": "Walking Tour Bariloche · Historia, Arquitectura y Lago Nahuel Huapi",
    "category": "Tradicional",
    "season": "Todo el Año",
    "duration": "2 horas",
    "difficulty": "Fácil",
    "image": "/images/excursiones/free-walking-tour.webp",
    "description": "Descubrí Bariloche caminando por las calles de su casco histórico. Un recorrido guiado que combina historia, arquitectura y paisajes para conocer la esencia de la Joya de la Patagonia.",
    "fullDetails": "Conocé Bariloche desde una mirada local en una caminata guiada por los rincones más emblemáticos de su centro histórico. Durante dos horas recorreremos el Centro Cívico, la Catedral Nuestra Señora del Nahuel Huapi, la tradicional calle Mitre y la costanera del lago Nahuel Huapi, descubriendo las historias, personajes y curiosidades que dieron identidad a la ciudad.\n\nA lo largo del recorrido, un guía profesional compartirá la evolución de Bariloche, su arquitectura de inspiración alpina, el desarrollo del montañismo, la cultura patagónica y los secretos que muchas veces pasan desapercibidos para quienes la visitan por primera vez.\n\nLa experiencia finaliza junto al lago, con una de las postales más representativas de la Patagonia y recomendaciones personalizadas para seguir disfrutando Bariloche.",
    "highlights": [
      "Recorrido guiado por el casco histórico de Bariloche.",
      "Centro Cívico, Calle Mitre, Iglesia Catedral y costanera del Lago Nahuel Huapi.",
      "Historia, arquitectura y cultura local contadas por un guía profesional.",
      "Ideal para comenzar tu viaje y descubrir la ciudad desde otra perspectiva."
    ],
    "includes": [
      "Guía profesional",
      "Caminata guiada de aproximadamente 2 horas",
      "Recomendaciones gastronómicas y culturales"
    ],
    "notIncludes": [
      "Comidas y bebidas",
      "Traslado al punto de encuentro",
      "Gastos personales"
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Centro Cívico\n• Historia fundacional y arquitectura patagónica.\n• Calle Mitre\n• Vida local, chocolaterías y patrimonio urbano.\n• Catedral\n• Uno de los edificios más emblemáticos de la ciudad.\n• Lago Nahuel Huapi\n• Miradores, fotografías y recomendaciones locales.\n• Walking Tour Bariloche Historia Arquitectura y Lago Nahuel Huapi\n\nDATOS DE LA EXPERIENCIA:\n• Duración: 2 horas\n• Modalidad: Caminata guiada\n• Salidas: 10:15 y 17:45\n• Dificultad: Baja\n• Ideal para: Primer día en Bariloche\n• Punto de encuentro: Av. San Martín 398",
    "faq": [
      {
        "question": "En qué momento del año se puede realizar ?",
        "answer": "Este paseo se realiza todo el año"
      },
      {
        "question": "Opera todos los días ?",
        "answer": "Opera de lunes a sábados."
      },
      {
        "question": "Cuales son horarios de la excursión ?",
        "answer": "Los horarios son 09:45hs. a 12:30 hs  y de 17:45 a 20:00 hs"
      },
      {
        "question": "de donde sale el paseo ?",
        "answer": "El paseo comienza en el local de nuestra empresa en San Martín 398"
      },
      {
        "question": "¿Que debo llevar a la excursión?",
        "answer": "Ropa adecuada al clima reinante y calzado cómodo"
      },
      {
        "question": "Cuanto dura la caminata?",
        "answer": "La caminata tiene una distancia de 3500 mts., con subidas, bajadas por las calles de la ciudad con una duración de 02 horas y 30 minutos"
      },
      {
        "question": "Incluye alguna comida o snacks ?",
        "answer": "No , No incluye"
      },
      {
        "question": "La excursión se suspende por condiciones climáticas?",
        "answer": "Si, esta excursión puede suspenderse con antelación o sobre la partida por condiciones climáticas adversa"
      },
      {
        "question": "Pueden concurrir personas con discapacidad motrices?",
        "answer": "Lamentablemente el recorrido se realiza por calles de la ciudad que tienen marcados desniveles y escaleras, las cuales no son están muy preparadas para personas con discapacidad, pero si los acompañantes consideran que lo pueden realizar no hay ninguna restricción de nuestra parte"
      },
      {
        "question": "Se puede llevar cámaras fotográficas?",
        "answer": "Sí, se puede, hay lugares muy lindos para fotografiar"
      }
    ],
    "recommendedFor": "Parejas, Familias y Grupos",
    "departureTime": "12:30 hs",
    "priceNum": 0,
    "priceEnglish": 0,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/free-walking-tour.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "free-walking-tour-shift-1",
        "name": "Turno Mañana",
        "time": "12:30 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "free-walking-tour-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Walking Tour Bariloche · History, Architecture and Nahuel Huapi Lake",
        "description": "Discover Bariloche on foot through the streets of its historic center. A guided tour that combines history, architecture and landscapes to get to know the essence of the Jewel of Patagonia.",
        "fullDetails": "Experience Bariloche from a local perspective on a guided walk through the most emblematic corners of its historic center. Over two hours we will visit the Civic Center, Our Lady of Nahuel Huapi Cathedral, the traditional Mitre Street and the shores of Nahuel Huapi Lake, discovering the stories, characters and curiosities that shaped the identity of the city.\n\nAlong the way, a professional guide will share the evolution of Bariloche, its Alpine-inspired architecture, the development of mountaineering, Patagonian culture and the secrets that often go unnoticed by those visiting for the first time.\n\nThe experience ends by the lake, with one of the most representative postcard views of Patagonia and personalized recommendations to keep enjoying Bariloche.",
        "highlights": [
          "Guided tour of Bariloche's historic center.",
          "Civic Center, Mitre Street, the Cathedral and the shores of Nahuel Huapi Lake.",
          "History, architecture and local culture told by a professional guide.",
          "Ideal for starting your trip and discovering the city from a different perspective."
        ],
        "includes": [
          "Professional guide",
          "Guided walk of approximately 2 hours",
          "Food and cultural recommendations"
        ],
        "notIncludes": [
          "Meals and drinks",
          "Transfer to the meeting point",
          "Personal expenses"
        ],
        "departureTime": "12:30 hs"
      },
      "pt": {
        "title": "Walking Tour Bariloche · História, Arquitetura e Lago Nahuel Huapi",
        "description": "Descubra Bariloche caminhando pelas ruas do seu centro histórico. Um passeio guiado que combina história, arquitetura e paisagens para conhecer a essência da Joia da Patagônia.",
        "fullDetails": "Conheça Bariloche com um olhar local, em uma caminhada guiada pelos cantos mais emblemáticos do seu centro histórico. Durante duas horas percorreremos o Centro Cívico, a Catedral Nossa Senhora do Nahuel Huapi, a tradicional Rua Mitre e a orla do Lago Nahuel Huapi, descobrindo as histórias, os personagens e as curiosidades que deram identidade à cidade.\n\nAo longo do percurso, um guia profissional compartilhará a evolução de Bariloche, sua arquitetura de inspiração alpina, o desenvolvimento do montanhismo, a cultura patagônica e os segredos que muitas vezes passam despercebidos para quem a visita pela primeira vez.\n\nA experiência termina junto ao lago, com um dos cartões-postais mais representativos da Patagônia e recomendações personalizadas para continuar aproveitando Bariloche.",
        "highlights": [
          "Passeio guiado pelo centro histórico de Bariloche.",
          "Centro Cívico, Rua Mitre, Catedral e orla do Lago Nahuel Huapi.",
          "História, arquitetura e cultura local contadas por um guia profissional.",
          "Ideal para começar a sua viagem e descobrir a cidade a partir de outra perspectiva."
        ],
        "includes": [
          "Guia profissional",
          "Caminhada guiada de aproximadamente 2 horas",
          "Recomendações gastronômicas e culturais"
        ],
        "notIncludes": [
          "Refeições e bebidas",
          "Traslado até o ponto de encontro",
          "Despesas pessoais"
        ],
        "departureTime": "12:30 hs"
      }
    }
  },
  {
    "id": "isla-victoria-y-bosque-de-arrayanes",
    "title": "Isla Victoria y Bosque de Arrayanes",
    "category": "Navegación",
    "season": "Todo el Año",
    "duration": "día completo.",
    "difficulty": "Fácil",
    "image": "/images/excursiones/isla-victoria-y-bosque-de-arrayanes.webp",
    "description": "Navegá por el lago Nahuel Huapi y descubrí dos de los paisajes más encantadores de Bariloche: Isla Victoria y el Bosque de Arrayanes. Una experiencia de día completo que combina navegación, senderos de baja dificultad y bosques únicos de la Patagonia.",
    "fullDetails": "Isla Victoria y Bosque de Arrayanes es una de las excursiones lacustres más tradicionales y fascinantes de Bariloche. La experiencia comienza con una navegación desde Puerto Pañuelo por las aguas del lago Nahuel Huapi, rodeado de montañas, bosques y paisajes del Parque Nacional.\n\nLa primera parte de la jornada permite descubrir Isla Victoria, una isla de gran valor natural e histórico. Allí podrás recorrer senderos de bosque, contemplar el lago desde distintos puntos y disfrutar del paisaje patagónico en un entorno tranquilo y protegido.\n\nLa navegación continúa hacia la península de Quetrihue, donde se encuentra el Bosque de Arrayanes. Este bosque es uno de los pocos del mundo con ejemplares de arrayán de gran tamaño y antigüedad, reconocibles por su corteza color canela y su aspecto singular. Una caminata suave por sus senderos permite apreciar de cerca este paisaje único.\n\nEs una excursión ideal para quienes desean combinar navegación, naturaleza y caminatas accesibles, disfrutando una jornada diferente en el corazón del Parque Nacional Nahuel Huapi.",
    "highlights": [
      "Navegarás por el lago Nahuel Huapi desde Puerto Pañuelo.",
      "Descubrirás los paisajes de Isla Victoria.",
      "Recorrerás senderos de bosque de baja dificultad.",
      "Visitarás la península de Quetrihue.",
      "Caminarás por el Bosque de Arrayanes, uno de los más singulares de la Patagonia.",
      "Disfrutarás vistas del lago, las montañas y la naturaleza del Parque Nacional."
    ],
    "includes": [
      "Navegación por el lago Nahuel Huapi.",
      "Visita a Isla Victoria.",
      "Visita al Bosque de Arrayanes.",
      "Guía durante la excursión.",
      "Caminatas por senderos habilitados."
    ],
    "notIncludes": [
      "Traslado desde o hacia el hotel, salvo que se contrate expresamente.",
      "Entrada al Parque Nacional Nahuel Huapi.",
      "Tasa de embarque.",
      "Comidas y bebidas.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Presentación en Puerto Pañuelo y embarque.\n• Navegación por el lago Nahuel Huapi con vistas de la península Llao Llao y el paisaje montañoso de la región.\n• Desembarco en Isla Victoria y tiempo para recorrer senderos habilitados, según el circuito operativo del día.\n• Navegación hacia la península de Quetrihue.\n• Desembarco y caminata por los senderos del Bosque de Arrayanes.\n• Tiempo para tomar fotografías y disfrutar del entorno.\n• Navegación de regreso a Puerto Pañuelo.\n• El orden de los desembarcos, senderos y tiempos puede variar por razones climáticas, de navegación u operativas.\n• Isla Victoria y Bosque de Arrayanes\n\nRECOMENDACIONES:\n• Usar calzado cómodo y cerrado, apto para caminar por senderos.\n• Llevar abrigo, campera impermeable y ropa adecuada al clima.\n• Llevar agua, protector solar, anteojos de sol y cámara fotográfica.\n• Llevar dinero o un medio de pago para el ingreso al Parque Nacional, la tasa de embarque y consumos personales.\n• Llegar con anticipación al puerto para realizar el embarque.\n• La excursión depende de las condiciones climáticas y de navegación.\n\nDATOS DE LA EXPERIENCIA:\n• Duración aproximada: día completo.\n• Modalidad: navegación regular o privada.\n• Temporada: todo el año, sujeta a condiciones de navegación.\n• Dificultad: baja.\n• Actividad física: baja, con caminatas suaves por senderos.\n• Público recomendado: familias, parejas, grupos y personas de todas las edades.",
    "faq": [
      {
        "question": "Opera todo el año ?",
        "answer": "Si, opera todo el año"
      },
      {
        "question": "Opera todos los dias ?",
        "answer": "Si, opera todos los días"
      },
      {
        "question": "Cuales son horarios de la excursión desde Puerto Pañuelo?",
        "answer": "Existen dos horarios diferentes : \nTemporada Alta (Verano e Invierno) \nDesde Puerto Pañuelo sale a las 10:30hs regresa 17:00 y 13:30hs regresa 18:30 hs\nDesde el centro sale a las 09:00hs regresa 18:00 PM y 12:30hs regresa 19:30 hs\nTemporada Baja ( Otoño y Prmavera) \nDesde Puerto Pañuelo sale a las 11:45hs regresa 18:30 PM y 13:30hs regresa 18:30 hs\nDesde el centro sale a las 10:30hs regresa 18:00 PM y 12:30hs regresa 19:30 hs"
      },
      {
        "question": "Por qué existen precios con y sin traslado al puerto?",
        "answer": "Las embarcaciones parte de Puerto Pañuelo que queda a 25 km de la ciudad, si no posees movilidad propia te recomendamos reservar el TICKET DE NAVEGACIÓN CON TRASLADO A PUERTO. También existe un colectivo de línea que va hasta el Puerto."
      },
      {
        "question": "Por qué existen 2 horarios y cuál es la diferencia entre ambos?",
        "answer": "El recorrido en ambos casos es exactamente el mismo, la diferencia es que la salida más temprana te da un tiempo libre extra de permanencia en la Isla Victoria"
      },
      {
        "question": "Incluye almuerzo ?",
        "answer": "No, no incluye almuerzo"
      },
      {
        "question": "Existe la posibilidad de comprar alimento ó llevar vianda?",
        "answer": "Si, las embarcaciones ofrecen algunas opciones básicas al igual que los lugares que visitas (Isla Victoria y Bosque de los Arrayanes) además podes llevar tu propia vianda."
      },
      {
        "question": "Qué dificultad y duración tienen las caminatas?",
        "answer": "La excursión es para todo público, en el Bosque la caminata dura unos 30 minutos por un sendero escalonado y en la Isla Victoria es de aproximadamente 1 hora , ambas son de baja dificultad"
      },
      {
        "question": "La excursión se suspende por lluvia ò nieve?",
        "answer": "La excursión se realiza con todo tipo de clima, las lluvias, nieve y los intensos vientos son muy comunes en la Patagonia."
      },
      {
        "question": "En qué embarcación se realiza la navegación?",
        "answer": "Se puede realizar en Catamarán y/ò en el Barco Modesta Victoria"
      },
      {
        "question": "Qué costo tiene el Ingreso a Parques Nacionales y la tasa de embarque y donde se paga?",
        "answer": "Costo del Ingreso al Parque Nacional: $ 5500 (extranjeros)  $ 1500 (residentes nacionales)  \nMenores de 6 a 12 años: $1000. Menores hasta los 5 años y jubilados argentinos no abonan.\nCosto de la Tasa de Embarque : $ 1060.- pagan todos\nEl Ingreso al Parque y la tasa de embarque se abonan en el Puerto el día de la excursión, únicamente en efectivo."
      },
      {
        "question": "La tarifa de jubilado es solo para residentes Argentinos?",
        "answer": "Sí. La tarifa de jubilados es exclusiva para residentes Argentinos. La misma NO aplica para personas que residan en otros países aunque estas sean jubilados y pensionados. Se deberá presentar la credencial de jubilado al momento de embarque."
      }
    ],
    "recommendedFor": "familias, parejas, grupos y personas de todas las edades.",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 162000,
    "priceEnglish": 60000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/isla-victoria-y-bosque-de-arrayanes.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "isla-victoria-y-bosque-de-arrayanes-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "isla-victoria-y-bosque-de-arrayanes-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Isla Victoria and Arrayanes Forest",
        "description": "Sail across Nahuel Huapi Lake and discover two of Bariloche's most enchanting landscapes: Isla Victoria and the Arrayanes Forest. A full-day experience that combines boat travel, easy trails and unique Patagonian forests.",
        "fullDetails": "Isla Victoria and Arrayanes Forest is one of the most traditional and fascinating lake excursions in Bariloche. The experience begins with a boat trip from Puerto Pañuelo across the waters of Nahuel Huapi Lake, surrounded by mountains, forests and National Park landscapes.\n\nThe first part of the day lets you discover Isla Victoria, an island of great natural and historical value. There you can walk forest trails, view the lake from different points and enjoy the Patagonian scenery in a peaceful, protected setting.\n\nThe boat trip continues to the Quetrihue peninsula, home to the Arrayanes Forest. This forest is one of the few in the world with arrayán trees of such large size and age, recognizable by their cinnamon-colored bark and distinctive appearance. A gentle walk along its trails lets you appreciate this unique landscape up close.\n\nIt is an ideal excursion for those who want to combine boating, nature and accessible walks, enjoying a different kind of day in the heart of Nahuel Huapi National Park.",
        "highlights": [
          "You will sail on Nahuel Huapi Lake from Puerto Pañuelo.",
          "You will discover the landscapes of Isla Victoria.",
          "You will walk easy forest trails.",
          "You will visit the Quetrihue peninsula.",
          "You will walk through the Arrayanes Forest, one of the most unique in Patagonia.",
          "You will enjoy views of the lake, the mountains and the nature of the National Park."
        ],
        "includes": [
          "Boat trip on Nahuel Huapi Lake.",
          "Visit to Isla Victoria.",
          "Visit to the Arrayanes Forest.",
          "Guide during the excursion.",
          "Walks on open trails."
        ],
        "notIncludes": [
          "Transfer to or from the hotel, unless specifically booked.",
          "Entrance to Nahuel Huapi National Park.",
          "Boarding fee.",
          "Meals and drinks.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "Isla Victoria e Bosque de Arrayanes",
        "description": "Navegue pelo Lago Nahuel Huapi e descubra duas das paisagens mais encantadoras de Bariloche: a Isla Victoria e o Bosque de Arrayanes. Uma experiência de dia inteiro que combina navegação, trilhas de baixa dificuldade e bosques únicos da Patagônia.",
        "fullDetails": "Isla Victoria e Bosque de Arrayanes é uma das excursões lacustres mais tradicionais e fascinantes de Bariloche. A experiência começa com uma navegação a partir de Puerto Pañuelo pelas águas do Lago Nahuel Huapi, cercado de montanhas, bosques e paisagens do Parque Nacional.\n\nA primeira parte do dia permite descobrir a Isla Victoria, uma ilha de grande valor natural e histórico. Ali você poderá percorrer trilhas de bosque, contemplar o lago de diferentes pontos e aproveitar a paisagem patagônica em um entorno tranquilo e protegido.\n\nA navegação continua até a península de Quetrihue, onde fica o Bosque de Arrayanes. Este bosque é um dos poucos do mundo com exemplares de arrayán de grande tamanho e antiguidade, reconhecíveis por sua casca cor de canela e seu aspecto singular. Uma caminhada suave por suas trilhas permite apreciar de perto esta paisagem única.\n\nÉ uma excursão ideal para quem deseja combinar navegação, natureza e caminhadas acessíveis, desfrutando de um dia diferente no coração do Parque Nacional Nahuel Huapi.",
        "highlights": [
          "Você navegará pelo Lago Nahuel Huapi a partir de Puerto Pañuelo.",
          "Você descobrirá as paisagens da Isla Victoria.",
          "Você percorrerá trilhas de bosque de baixa dificuldade.",
          "Você visitará a península de Quetrihue.",
          "Você caminhará pelo Bosque de Arrayanes, um dos mais singulares da Patagônia.",
          "Você aproveitará vistas do lago, das montanhas e da natureza do Parque Nacional."
        ],
        "includes": [
          "Navegação pelo Lago Nahuel Huapi.",
          "Visita à Isla Victoria.",
          "Visita ao Bosque de Arrayanes.",
          "Guia durante a excursão.",
          "Caminhadas por trilhas liberadas."
        ],
        "notIncludes": [
          "Traslado de ou para o hotel, salvo se contratado expressamente.",
          "Entrada no Parque Nacional Nahuel Huapi.",
          "Taxa de embarque.",
          "Refeições e bebidas.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    },
    "priceChild": 92000,
    "childAgePolicy": "Menores y Jubilados (hasta 4 años sin cargo)"
  },
  {
    "id": "kayac-lago-gutierrez",
    "title": "Kayak en Lago Gutiérrez",
    "category": "Aventura",
    "season": "Verano",
    "duration": "medio día.",
    "difficulty": "Moderado",
    "image": "/images/excursiones/kayac-lago-gutierrez.webp",
    "description": "Descubrí el Lago Gutiérrez desde el agua en una experiencia de kayak de medio día. Navegá rodeado de bosques y paisajes patagónicos, con instrucción previa, dos horas de actividad y merienda incluida.",
    "fullDetails": "Viví una tarde diferente en el Lago Gutiérrez, uno de los espejos de agua más atractivos de Bariloche. La experiencia comienza con el traslado hacia el punto de inicio, donde recibirás una instrucción previa antes de salir a navegar.\n\nDurante dos horas, recorrerás el lago en kayak y podrás disfrutar del entorno desde una perspectiva única: el agua, los bosques de la costa y las vistas que ofrece este rincón de la Patagonia. No se trata solo de una actividad deportiva, sino de una forma tranquila y cercana de conectar con el paisaje.\n\nAl finalizar la navegación, disfrutarás de una merienda antes del regreso a Bariloche. Es una propuesta ideal para quienes buscan combinar actividad al aire libre, naturaleza y un momento de desconexión durante la tarde.",
    "highlights": [
      "Navegarás en kayak por el Lago Gutiérrez.",
      "Recibirás una instrucción previa antes de comenzar.",
      "Disfrutarás dos horas de actividad en el agua.",
      "Compartirás una merienda al finalizar la experiencia."
    ],
    "includes": [
      "Traslado ida y vuelta.",
      "Instrucción previa a la actividad.",
      "Dos horas de navegación en kayak.",
      "Merienda."
    ],
    "notIncludes": [
      "Servicios no detallados expresamente como incluidos.",
      "Gastos personales."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Traslado hacia Lago Gutiérrez.\n• Instrucción previa.\n• Navegación en kayak.\n• Merienda.\n• Regreso a Bariloche.\n• Kayak en Lago Gutiérrez\n\nRECOMENDACIONES:\n• Llevar ropa cómoda y adecuada para actividades al aire libre.\n• Se recomienda llevar abrigo liviano, protección solar y una muda de ropa.\n• Seguir siempre las indicaciones del equipo a cargo.\n• La actividad puede modificarse o reprogramarse según las condiciones climáticas y del lago.\n\nDATOS DE LA EXPERIENCIA:\n• Modalidad: kayak en lago.\n• Duración: medio día.\n• Horario estimado: de 13 a 17 h.\n• Tiempo de navegación: 2 horas.\n• Ubicación: Lago Gutiérrez, Bariloche.\n• Temporada: primavera, verano y otoño, sujeta a condiciones climáticas.",
    "faq": [
      {
        "question": "Que debo llevar a la excursión?",
        "answer": "La vestimenta debe ser acorde a la época del año en que escojas hacer la travesía, siempre teniendo en cuenta de que puede refrescar y llover en cualquier estación del año. Vestirse con varias capas (como una cebolla). Recomendamos evitar el algodón, ya que al mojarse tarda mucho en secar y nos mantiene mojados, dándonos la sensación de frío. Un material ideal, aún mojado, como primera capa pegada al cuerpo, es la Lycra, el Polipropileno, Nylon, o Polyester."
      },
      {
        "question": "Es necesario tener experiencia previa?",
        "answer": "No, no es necesario tener experiencia en este paseo."
      },
      {
        "question": "Qué requisitos necesito para realizar una travesía?",
        "answer": "Necesitas un estado físico acorde a la actividad a realizar. Saber nadar (no es un requisito excluyente).Estar dispuesto a cumplir estrictamente las explicaciones de los guías y la mejor predisposición para vivir una aventura en la Patagonia\nP : Incluye alguna comida o snacks ?\nR : No incluye"
      },
      {
        "question": "La excursión se suspende por lluvia?",
        "answer": "No, no se suspende por lluvia"
      },
      {
        "question": "La excursión se puede suspender por vientos",
        "answer": "Depende las condiciones reinantes al momento de la salida, si son adversas para la navegación puede suspenderse por parte del organizador"
      },
      {
        "question": "Se puede llevar cámaras fotográficas?",
        "answer": "Sí, se puede, hay lugares muy lindos para fotografiar"
      }
    ],
    "recommendedFor": "Parejas, Familias y Grupos",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 99500,
    "priceEnglish": 40000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/kayac-lago-gutierrez.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "kayac-lago-gutierrez-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "kayac-lago-gutierrez-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Kayaking on Gutiérrez Lake",
        "description": "Discover Gutiérrez Lake from the water on a half-day kayaking experience. Paddle surrounded by forests and Patagonian landscapes, with a prior briefing, two hours of activity and an afternoon snack included.",
        "fullDetails": "Enjoy a different afternoon on Gutiérrez Lake, one of the most attractive bodies of water in Bariloche. The experience begins with the transfer to the starting point, where you will receive a briefing before heading out on the water.\n\nFor two hours, you will paddle across the lake by kayak and enjoy the surroundings from a unique perspective: the water, the forests along the shore and the views this corner of Patagonia offers. It is not just a sporting activity, but a calm, close-up way of connecting with the landscape.\n\nAt the end of the paddle, you will enjoy an afternoon snack before returning to Bariloche. It is an ideal choice for those looking to combine outdoor activity, nature and a moment of disconnection during the afternoon.",
        "highlights": [
          "You will kayak on Gutiérrez Lake.",
          "You will receive a briefing before starting.",
          "You will enjoy two hours of activity on the water.",
          "You will share an afternoon snack at the end of the experience."
        ],
        "includes": [
          "Round-trip transfer.",
          "Briefing before the activity.",
          "Two hours of kayaking.",
          "Afternoon snack."
        ],
        "notIncludes": [
          "Services not expressly listed as included.",
          "Personal expenses."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "Caiaque no Lago Gutiérrez",
        "description": "Descubra o Lago Gutiérrez a partir da água em uma experiência de caiaque de meio dia. Reme cercado de bosques e paisagens patagônicas, com instrução prévia, duas horas de atividade e lanche incluído.",
        "fullDetails": "Viva uma tarde diferente no Lago Gutiérrez, um dos espelhos d'água mais atraentes de Bariloche. A experiência começa com o traslado até o ponto de início, onde você receberá uma instrução prévia antes de sair para remar.\n\nDurante duas horas, você percorrerá o lago de caiaque e poderá desfrutar do entorno a partir de uma perspectiva única: a água, os bosques da costa e as vistas que este canto da Patagônia oferece. Não se trata apenas de uma atividade esportiva, mas de uma forma tranquila e próxima de se conectar com a paisagem.\n\nAo final do passeio, você desfrutará de um lanche antes do retorno a Bariloche. É uma proposta ideal para quem busca combinar atividade ao ar livre, natureza e um momento de desconexão durante a tarde.",
        "highlights": [
          "Você remará de caiaque pelo Lago Gutiérrez.",
          "Você receberá uma instrução prévia antes de começar.",
          "Você aproveitará duas horas de atividade na água.",
          "Você compartilhará um lanche ao final da experiência."
        ],
        "includes": [
          "Traslado de ida e volta.",
          "Instrução prévia à atividade.",
          "Duas horas de passeio de caiaque.",
          "Lanche."
        ],
        "notIncludes": [
          "Serviços não detalhados expressamente como incluídos.",
          "Despesas pessoais."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    }
  },
  {
    "id": "motos-de-nieve",
    "title": "La Cueva — After Ski y Cena",
    "category": "Invierno",
    "season": "Invierno",
    "duration": "Día Completo (8h)",
    "difficulty": "Fácil",
    "image": "/images/excursiones/motos-de-nieve.webp",
    "description": "Disfrutá una experiencia invernal en Cerro Catedral que combina una travesía guiada en moto de nieve y una propuesta gastronómica en La Cueva. Elegí entre el ambiente relajado del After Ski al atardecer o una cena nocturna de varios pasos en un refugio rodeado de nieve.",
    "fullDetails": "La Cueva propone dos maneras de disfrutar una experiencia diferente en Cerro Catedral: After Ski o Nocturno & Cena. Ambas combinan una travesía guiada en moto de nieve por un sector exclusivo del centro de ski con una propuesta gastronómica en un ambiente cálido y acogedor.\n\nLa experiencia comienza con el traslado hacia Cerro Catedral y la recepción en La Cueva. Luego de recibir las indicaciones de seguridad y conducción, se inicia el recorrido en moto de nieve por caminos nevados, bosques y paisajes de altura. Cada moto es compartida por dos pasajeros, siempre acompañados por guías especializados.\n\nEn la modalidad After Ski, la travesía se combina con una propuesta gastronómica para disfrutar el atardecer y el ambiente de la cordillera. En la opción Nocturno & Cena, el recorrido se realiza de noche y finaliza con una cena de varios pasos, inspirada en sabores regionales.\n\nEs una experiencia ideal para quienes quieren combinar nieve, aventura y gastronomía sin necesidad de practicar ski o snowboard.",
    "highlights": [
      "Te trasladarás desde Bariloche hacia Cerro Catedral.",
      "Recibirás indicaciones de seguridad y conducción.",
      "Realizarás una travesía guiada en moto de nieve.",
      "Recorrerás bosques y senderos nevados dentro de un sector exclusivo del centro de ski.",
      "Compartirás una moto de nieve con otro pasajero.",
      "Disfrutarás una propuesta gastronómica en La Cueva.",
      "Podrás elegir entre la modalidad After Ski o Nocturno & Cena."
    ],
    "includes": [
      "Traslado ida y vuelta entre Bariloche y Cerro Catedral.",
      "Travesía guiada en moto de nieve.",
      "Una moto de nieve doble cada dos pasajeros.",
      "Instrucciones de seguridad y conducción.",
      "Guías especializados durante la actividad.",
      "Propuesta gastronómica según la modalidad elegida.",
      "Cena de varios pasos en la modalidad Nocturno & Cena."
    ],
    "notIncludes": [
      "Indumentaria de nieve, salvo que se indique expresamente al momento de reservar.",
      "Bebidas no especificadas dentro de la propuesta gastronómica.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Traslado desde Bariloche hacia Cerro Catedral.\n• Recepción en La Cueva e indicaciones de seguridad.\n• Asignación de motos e inicio de la travesía guiada.\n• Recorrido por caminos nevados y bosques del centro de ski.\n• Regreso a La Cueva.\n• Propuesta gastronómica según la modalidad elegida: After Ski o Nocturno & Cena.\n• Traslado de regreso a Bariloche.\n• El orden de las actividades puede variar por condiciones climáticas, de nieve u operativas.\n• La Cueva After Ski y Cena\n\nTURNOS Y MODALIDADES:\n• After Ski\n• Una travesía guiada en moto de nieve seguida de una propuesta gastronómica en el living de La Cueva. Ideal para disfrutar de la tarde, el entorno nevado y los últimos colores del día en Cerro Catedral.\n• Nocturno & Cena\n• Una travesía guiada en moto de nieve por paisajes nocturnos de Cerro Catedral, seguida de una cena de varios pasos en La Cueva. Una propuesta pensada para vivir la nieve desde una perspectiva diferente, en un ambiente íntimo y cálido.\n\nRECOMENDACIONES:\n• Usar ropa de abrigo, campera impermeable, guantes, gorro y calzado apto para nieve.\n• Informar con anticipación alergias, restricciones alimentarias o dietas especiales.\n• Seguir en todo momento las indicaciones de los guías.\n• Consultar previamente qué indumentaria está incluida o disponible.\n• La actividad está sujeta a las condiciones de nieve, clima y operación del centro de ski.\n• La conducción de la moto de nieve se realiza bajo las condiciones y requisitos establecidos por el prestador.\n\nDATOS DE LA EXPERIENCIA:\n• Temporada: invierno, sujeta a condiciones de nieve.\n• Modalidades: After Ski y Nocturno & Cena.\n• Ubicación: Base de Cerro Catedral, Bariloche.\n• Actividad física: baja.\n• Dificultad: baja; no se requiere experiencia previa.\n• Vehículo: moto de nieve doble, compartida por dos pasajeros.\n• Público recomendado: parejas, grupos de amigos, familias y viajeros que buscan una experiencia invernal diferente.",
    "faq": [
      {
        "question": "¿Dónde se realiza la actividad?",
        "answer": "En el centro de ski Cerro Catedral."
      },
      {
        "question": "¿A partir de qué edad se permite conducir la moto?",
        "answer": "A partir de los 18 años en adelante"
      },
      {
        "question": "¿A partir de qué edad pueden realizar la actividad los niños?",
        "answer": "A partir de los 6 años"
      }
    ],
    "recommendedFor": "parejas, grupos de amigos, familias y viajeros que buscan una experiencia invernal diferente.",
    "departureTime": "10:00 hs",
    "priceNum": 220000,
    "priceEnglish": 220000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/motos-de-nieve.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "motos-de-nieve-shift-1",
        "name": "Turno Mañana",
        "time": "10:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "motos-de-nieve-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "La Cueva — After Ski and Dinner",
        "description": "Enjoy a winter experience at Cerro Catedral that combines a guided snowmobile ride with a dining experience at La Cueva. Choose between the relaxed atmosphere of the After Ski at sunset or a multi-course night dinner in a lodge surrounded by snow.",
        "fullDetails": "La Cueva offers two ways to enjoy a different experience at Cerro Catedral: After Ski or Night & Dinner. Both combine a guided snowmobile ride through an exclusive area of the ski resort with a dining experience in a warm, cozy setting.\n\nThe experience begins with the transfer to Cerro Catedral and a welcome at La Cueva. After receiving safety and driving instructions, the snowmobile tour starts along snowy trails, forests and high-altitude landscapes. Each snowmobile is shared by two passengers, always accompanied by specialized guides.\n\nIn the After Ski option, the ride is combined with a dining experience to enjoy the sunset and the mountain atmosphere. In the Night & Dinner option, the tour takes place at night and ends with a multi-course dinner inspired by regional flavors.\n\nIt is an ideal experience for those who want to combine snow, adventure and gastronomy without needing to ski or snowboard.",
        "highlights": [
          "You will be transferred from Bariloche to Cerro Catedral.",
          "You will receive safety and driving instructions.",
          "You will take a guided snowmobile ride.",
          "You will travel through snowy forests and trails within an exclusive area of the ski resort.",
          "You will share a snowmobile with another passenger.",
          "You will enjoy a dining experience at La Cueva.",
          "You can choose between the After Ski or Night & Dinner options."
        ],
        "includes": [
          "Round-trip transfer between Bariloche and Cerro Catedral.",
          "Guided snowmobile ride.",
          "One two-seater snowmobile for every two passengers.",
          "Safety and driving instructions.",
          "Specialized guides during the activity.",
          "Dining experience according to the chosen option.",
          "Multi-course dinner in the Night & Dinner option."
        ],
        "notIncludes": [
          "Snow clothing, unless expressly stated at the time of booking.",
          "Drinks not specified in the dining experience.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "10:00 hs"
      },
      "pt": {
        "title": "La Cueva — After Ski e Jantar",
        "description": "Desfrute de uma experiência de inverno no Cerro Catedral que combina um passeio guiado de moto de neve e uma proposta gastronômica em La Cueva. Escolha entre o clima descontraído do After Ski ao entardecer ou um jantar noturno de vários pratos em um refúgio cercado de neve.",
        "fullDetails": "La Cueva propõe duas maneiras de desfrutar uma experiência diferente no Cerro Catedral: After Ski ou Noturno e Jantar. Ambas combinam um passeio guiado de moto de neve por um setor exclusivo do centro de esqui com uma proposta gastronômica em um ambiente caloroso e aconchegante.\n\nA experiência começa com o traslado até o Cerro Catedral e a recepção em La Cueva. Depois de receber as instruções de segurança e de condução, inicia-se o passeio de moto de neve por caminhos nevados, bosques e paisagens de altitude. Cada moto é compartilhada por dois passageiros, sempre acompanhados por guias especializados.\n\nNa modalidade After Ski, o passeio se combina com uma proposta gastronômica para aproveitar o entardecer e o clima da cordilheira. Na opção Noturno e Jantar, o percurso é feito à noite e termina com um jantar de vários pratos, inspirado em sabores regionais.\n\nÉ uma experiência ideal para quem quer combinar neve, aventura e gastronomia sem precisar praticar esqui ou snowboard.",
        "highlights": [
          "Você será levado de Bariloche até o Cerro Catedral.",
          "Você receberá instruções de segurança e de condução.",
          "Você fará um passeio guiado de moto de neve.",
          "Você percorrerá bosques e trilhas nevadas dentro de um setor exclusivo do centro de esqui.",
          "Você compartilhará uma moto de neve com outro passageiro.",
          "Você desfrutará de uma proposta gastronômica em La Cueva.",
          "Você poderá escolher entre a modalidade After Ski ou Noturno e Jantar."
        ],
        "includes": [
          "Traslado de ida e volta entre Bariloche e o Cerro Catedral.",
          "Passeio guiado de moto de neve.",
          "Uma moto de neve dupla para cada dois passageiros.",
          "Instruções de segurança e de condução.",
          "Guias especializados durante a atividade.",
          "Proposta gastronômica conforme a modalidade escolhida.",
          "Jantar de vários pratos na modalidade Noturno e Jantar."
        ],
        "notIncludes": [
          "Roupa de neve, salvo se indicado expressamente no momento da reserva.",
          "Bebidas não especificadas na proposta gastronômica.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "10:00 hs"
      }
    }
  },
  {
    "id": "navegacion-en-brazo-tristeza",
    "title": "Navegación en Brazo Tristeza y Cascada Frey",
    "category": "Navegación",
    "season": "Todo el Año",
    "duration": "Día Completo (8h)",
    "difficulty": "Fácil",
    "image": "/images/excursiones/navegacion-en-brazo-tristeza.webp",
    "description": "Travesía por el increíble y salvaje brazo Tristeza del lago Nahuel Huapi, con caminata guiada por la selva valdiviana hasta la cascada Frey.",
    "fullDetails": "Excursión de medio día Salidas:  10:00 hs \nNivel de Dificultad: Bajo - Medio La excursión comienza y termina en el Puerto Bahía López (Circuito Chico a 30 kmts de la ciudad) La partida se realiza desde el histórico puerto construido en 1929 y en 10 minutos de navegación nos internamos en el increíble y agreste paisaje del Brazo Tristeza, un profundo fiordo glaciario en el sector suroeste del lago Nahuel Huapi.  Las aguas del lago se aquietan, protegidas del viento por las escarpadas montañas, a medida que avanzamos nos reciben numerosas cascadas y el bosque va transformándose en selva, denominada “Valdiviana”, debido a la cantidad de precipitaciones que recibe el lugar\nPodremos realizar avistajes de numerosas especies de aves, inclusive es común ver majestuosos cóndores en las cimas de las montañas y ver como las laderas llegan de forma abrupta a las costas del lago donde podremos apreciar los surcos dejados por el paso de los glaciares. Si el clima lo permite, es posible observar el majestuoso Monte Tronador de 3450 metros, que se eleva sobre el paisaje con sus glaciares y nieves eternas.\nArribados al final del brazo, desembarcamos para realizar una sencilla caminata de 1500 mts, por un sendero agreste, con escasas subidas y bajadas, hasta llegar a la gran cascada del Arroyo Frey, sorprendente e increíble, en el corazón de la selva, un lugar idílico y de naturaleza imponente, muy apreciado por todos los que disfrutan de esta excursión. Luego de un generoso momento de contemplación, regresamos por el mismo camino, para embarcar y navegar de regreso.  \nLa embarcación “Kaiken Patagonia” es muy confortable y se logra un estrecho contacto entre la tripulación, guía y los asistentes.",
    "highlights": [
      "Salida desde Puerto Pañuelo Av.Bustillo kmt. 25,000)",
      "Navegación 01 hora por el Brazo Tristeza del Lago Nahuel Huapi",
      "Caminata al arroyo y cascada Frey ( 01:30 hs)"
    ],
    "includes": [
      "Navegación por el fiorde en embarcación Kaiken Patagonia",
      "Caminata guiada a la Cascada Frey",
      "Guías profesionales"
    ],
    "notIncludes": [
      "Traslado a Puerto Pañuelo",
      "Almuerzo"
    ],
    "additionalInfo": "*Mayor $ 120.000.-\n*Menor $ 84.000.-\n*Jubilado $ 60.000.-\n*Ropa y Calzado Cómodo\n*Llevar: En verano traje de baño, Protector Solar, Campera ò Rompeviento, en invierno ropa de abrigo.",
    "faq": [
      {
        "question": "Que debo llevar a la excursión?",
        "answer": "Ropa, Calzado Cómodo, en verano: Traje de baño, Protector Solar, campera ò rompeviento y en invierno, ropa de abrigo"
      },
      {
        "question": "Cuanto dura la caminata?",
        "answer": "La caminata tiene una distancia de 1500 mts., ondulados y agreste con una duración de 01 hora de ida y 30 minutos al regreso\nP : Incluye alguna comida o snacks ?\nR : No , No incluye \nP : Hay algún lugar donde comprar el almuerzo ?\nR : No, recomendamos llevar su propio almuerzo"
      },
      {
        "question": "La excursión se suspende por condiciones climáticas?",
        "answer": "Si, esta excursión puede suspenderse con antelación o sobre la partida por condiciones adversas para la navegación"
      },
      {
        "question": "Las embarcaciones cuentan con seguros y habilitaciones correspondientes?",
        "answer": "Si, nuestro barco se encuentra con todas las habilitaciones correspondientes, tanto de Parques Nacionales como de Prefectura Naval Argentina.  Así mismo contamos con todos los seguros que requieren las autoridades."
      },
      {
        "question": "Pueden concurrir personas con discapacidad motrices?",
        "answer": "Lamentablemente las instalaciones portuarias como la embarcación y el\nsendero no están preparadas para personas con discapacidades motrices."
      },
      {
        "question": "Se puede llevar cámaras fotográficas?",
        "answer": "Sí, se puede, hay lugares muy lindos para fotografiar"
      }
    ],
    "recommendedFor": "Parejas, Familias y Grupos",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 70000,
    "priceEnglish": 70000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/navegacion-en-brazo-tristeza.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "navegacion-en-brazo-tristeza-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "navegacion-en-brazo-tristeza-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Brazo Tristeza Sailing & Cascada Frey Trek",
        "description": "Sail through the wild, untouched fjord of Brazo Tristeza on Lake Nahuel Huapi, followed by a guided walk through the Valdivian rainforest to Cascada Frey.",
        "fullDetails": "A half-day expedition departing from Bahía López into one of the most secluded and pristine arms of Lake Nahuel Huapi. Navigating aboard the comfortable Kaiken Patagonia, you will enter Brazo Tristeza, a deep glacial fjord surrounded by sheer granite walls, cascading waterfalls, and dense Valdivian rainforest.\n\nKeep an eye out for majestic Andean condors soaring above the peaks and, weather permitting, take in breathtaking views of Mount Tronador's hanging glaciers. Upon reaching the end of the fjord, disembark for an accessible 1.5 km guided hike through lush native forest to the spectacular Arroyo Frey waterfall, an idyllic haven of untamed nature. After taking time to enjoy this hidden paradise, return along the forest trail to embark and sail back across the calm, sheltered waters.",
        "highlights": [
          "Scenic navigation through the secluded Brazo Tristeza glacial fjord.",
          "Up-close views of waterfalls, granite cliffs, and possible condor sightings.",
          "Guided nature walk through the lush Valdivian rainforest.",
          "Visit the stunning Arroyo Frey waterfall in the heart of the forest.",
          "Panoramic vistas of Mount Tronador and its glaciers (weather permitting)."
        ],
        "includes": [
          "Glacial fjord navigation aboard Kaiken Patagonia.",
          "Guided nature hike to Arroyo Frey waterfall.",
          "Professional bilingual guide (Spanish / English).",
          "Navigation insurance."
        ],
        "notIncludes": [
          "Transfer to Puerto Bahía López (optional addon).",
          "Meals and drinks.",
          "Personal expenses."
        ],
        "departureTime": "10:00 hs"
      },
      "pt": {
        "title": "Navegação no Brazo Tristeza e Trilha da Cascata Frey",
        "description": "Navegue pelo incrível e selvagem fiorde Brazo Tristeza no Lago Nahuel Huapi, com caminhada guiada pela selva valdiviana até a imponente Cascata Frey.",
        "fullDetails": "Uma expedição de meio dia partindo de Bahía López para um dos braços mais isolados e intocados do Lago Nahuel Huapi. A bordo da confortável embarcação Kaiken Patagonia, você navegará pelo Brazo Tristeza, um profundo fiorde glaciar protegido dos ventos por montanhas escarpadas, cercado por densa floresta nativa e cachoeiras.\n\nDurante o percurso, é frequente avistar condores sobrevoando os picos e contemplar as geleiras eternas do imponente Monte Tronador. Ao chegar ao final do braço, desembarcaremos para uma caminhada leve e acessível de 1.500 metros pela trilha na selva valdiviana até a grandiosa Cascata do Arroyo Frey, um cenário paradisíaco no coração da natureza patagônica. Após um tempo de contemplação e fotos, retornaremos pelo mesmo caminho para reembarcar e navegar de volta.",
        "highlights": [
          "Navegação panorâmica pelo fiorde glaciar Brazo Tristeza.",
          "Vistas espetaculares de cachoeiras, encostas rochosas e avistamento de condores.",
          "Caminhada guiada de baixo impacto pela selva valdiviana.",
          "Visita à impressionante Cascata do Arroyo Frey.",
          "Vista panorâmica do Monte Tronador e suas geleiras (sujeito ao clima)."
        ],
        "includes": [
          "Navegação pelo fiorde glaciar na embarcação Kaiken Patagonia.",
          "Caminhada guiada até a Cascata Frey.",
          "Guia profissional bilíngue.",
          "Seguro de navegação."
        ],
        "notIncludes": [
          "Traslado até Puerto Bahía López (opcional).",
          "Alimentação e bebidas.",
          "Despesas pessoais."
        ],
        "departureTime": "10:00 hs"
      }
    }
  },
  {
    "id": "piedras-blancas",
    "title": "Piedras Blancas — Trineos y Magic Carpet",
    "category": "Invierno",
    "season": "Invierno",
    "duration": "Día Completo (8h)",
    "difficulty": "Fácil",
    "image": "/images/excursiones/piedras-blancas.webp",
    "description": "Disfrutá una jornada de nieve en Piedras Blancas, uno de los complejos invernales más tradicionales de Bariloche. El ingreso incluye ascensos para las pistas de trineo y para Magic Carpet, una propuesta ideal para compartir en familia y vivir la nieve de forma divertida.",
    "fullDetails": "Piedras Blancas es una experiencia de nieve pensada para quienes quieren disfrutar del invierno en Bariloche de una manera entretenida y accesible. El complejo cuenta con pistas especialmente preparadas para descender en trineo y sectores con Magic Carpet, un sistema de ascenso que permite volver cómodamente a las áreas de actividad.\n\nCon el ingreso tendrás acceso al complejo, cuatro ascensos para las pistas de trineo y dos ascensos en Magic Carpet. Es una propuesta ideal para familias, parejas y grupos que desean pasar tiempo en la nieve, jugar, deslizarse y disfrutar del entorno invernal sin necesidad de practicar ski o snowboard.\n\nEl traslado desde Bariloche puede contratarse como servicio adicional, con diferentes franjas horarias de ida y vuelta para adaptarse a la duración de tu visita.",
    "highlights": [
      "Ingresarás al complejo invernal Piedras Blancas.",
      "Disfrutarás cuatro ascensos para las pistas de trineo.",
      "Contarás con dos ascensos en Magic Carpet.",
      "Vivirás una actividad de nieve ideal para compartir en familia o con amigos.",
      "Podrás sumar el traslado ida y vuelta desde Bariloche como adicional."
    ],
    "includes": [
      "Entrada al complejo Piedras Blancas.",
      "Cuatro ascensos para trineo.",
      "Dos ascensos en Magic Carpet."
    ],
    "notIncludes": [
      "Traslado desde o hacia el complejo, salvo que se contrate como adicional.",
      "Comidas y bebidas.",
      "Indumentaria de nieve.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Piedras Blancas Trineos y Magic Carpet\n\nRECOMENDACIONES:\n• Usar ropa de abrigo, campera impermeable, guantes, gorro y calzado apto para nieve.\n• Consultar previamente la disponibilidad de indumentaria y equipamiento en el complejo.\n• Llegar con anticipación al horario de traslado o ingreso seleccionado.\n• Seguir siempre las indicaciones del personal del complejo.\n• La actividad está sujeta a condiciones de nieve, clima y operación.\n\nDATOS DE LA EXPERIENCIA:\n• Temporada: invierno, sujeta a condiciones de nieve.\n• Ubicación: Piedras Blancas, Bariloche.\n• Actividad física: baja.\n• Dificultad: baja.\n• Público recomendado: familias, parejas, grupos y personas de todas las edades.\n• Traslado: adicional opcional.",
    "faq": [
      {
        "question": "¿Incluye almuerzo?",
        "answer": "No, no incluye. El complejo cuenta con puntos gastronómicos"
      },
      {
        "question": "¿Se suspende por lluvia?",
        "answer": "No, no se suspende"
      },
      {
        "question": "¿Es necesaria la ropa de nieve?",
        "answer": "Si, ropa de nieve, abrigada e impermeable"
      }
    ],
    "recommendedFor": "familias, parejas, grupos y personas de todas las edades.",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 150000,
    "priceEnglish": 90000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/piedras-blancas.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "piedras-blancas-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "piedras-blancas-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Piedras Blancas — Sledding and Magic Carpet",
        "description": "Enjoy a day in the snow at Piedras Blancas, one of Bariloche's most traditional winter resorts. Admission includes rides up for the sled runs and the Magic Carpet, an ideal activity to share as a family and enjoy the snow in a fun way.",
        "fullDetails": "Piedras Blancas is a snow experience designed for those who want to enjoy winter in Bariloche in an entertaining and accessible way. The resort has runs specially prepared for sledding and areas with a Magic Carpet, a lift system that lets you comfortably get back up to the activity areas.\n\nWith your admission you will have access to the resort, four rides up for the sled runs and two rides on the Magic Carpet. It is an ideal choice for families, couples and groups who want to spend time in the snow, play, slide and enjoy the winter setting without needing to ski or snowboard.\n\nThe transfer from Bariloche can be booked as an additional service, with different round-trip time slots to fit the length of your visit.",
        "highlights": [
          "You will enter the Piedras Blancas winter resort.",
          "You will enjoy four rides up for the sled runs.",
          "You will have two rides on the Magic Carpet.",
          "You will enjoy a snow activity ideal for sharing with family or friends.",
          "You can add the round-trip transfer from Bariloche as an extra."
        ],
        "includes": [
          "Admission to the Piedras Blancas resort.",
          "Four sled rides up.",
          "Two rides on the Magic Carpet."
        ],
        "notIncludes": [
          "Transfer to or from the resort, unless booked as an extra.",
          "Meals and drinks.",
          "Snow clothing.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "Piedras Blancas — Trenós e Magic Carpet",
        "description": "Desfrute de um dia de neve em Piedras Blancas, um dos complexos de inverno mais tradicionais de Bariloche. O ingresso inclui subidas para as pistas de trenó e para o Magic Carpet, uma proposta ideal para compartilhar em família e viver a neve de forma divertida.",
        "fullDetails": "Piedras Blancas é uma experiência de neve pensada para quem quer aproveitar o inverno em Bariloche de uma maneira divertida e acessível. O complexo conta com pistas especialmente preparadas para descer de trenó e setores com Magic Carpet, um sistema de subida que permite voltar com conforto às áreas de atividade.\n\nCom o ingresso você terá acesso ao complexo, quatro subidas para as pistas de trenó e duas subidas no Magic Carpet. É uma proposta ideal para famílias, casais e grupos que desejam passar tempo na neve, brincar, deslizar e aproveitar o cenário invernal sem precisar praticar esqui ou snowboard.\n\nO traslado desde Bariloche pode ser contratado como serviço adicional, com diferentes faixas de horário de ida e volta para se adaptar à duração da sua visita.",
        "highlights": [
          "Você entrará no complexo de inverno Piedras Blancas.",
          "Você aproveitará quatro subidas para as pistas de trenó.",
          "Você terá duas subidas no Magic Carpet.",
          "Você viverá uma atividade de neve ideal para compartilhar em família ou com amigos.",
          "Você poderá acrescentar o traslado de ida e volta desde Bariloche como adicional."
        ],
        "includes": [
          "Ingresso no complexo Piedras Blancas.",
          "Quatro subidas para trenó.",
          "Duas subidas no Magic Carpet."
        ],
        "notIncludes": [
          "Traslado de ou para o complexo, salvo se contratado como adicional.",
          "Refeições e bebidas.",
          "Roupa de neve.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    }
  },
  {
    "id": "puerto-blest-y-cascada-de-los-cantaros",
    "title": "Puerto Blest y Cascada de los Cántaros",
    "category": "Navegación",
    "season": "Todo el Año",
    "duration": "día completo.",
    "difficulty": "Moderado",
    "image": "/images/excursiones/puerto-blest-y-cascada-de-los-cantaros.webp",
    "description": "Navegá por el lago Nahuel Huapi hasta Puerto Blest, uno de los rincones más verdes y espectaculares del Parque Nacional. Descubrí la Cascada de los Cántaros entre senderos de bosque y sumá, de manera opcional, la navegación por las aguas color esmeralda del Lago Frías.",
    "fullDetails": "Puerto Blest y Cascada de los Cántaros es una excursión lacustre de día completo que invita a descubrir uno de los sectores más húmedos, verdes y sorprendentes del Parque Nacional Nahuel Huapi. La experiencia comienza con una navegación desde Puerto Pañuelo por el brazo Blest del lago Nahuel Huapi, rodeado de montañas, bosques nativos y paisajes patagónicos.\n\nEl primer desembarco se realiza en Puerto Blest, un lugar de gran belleza natural ubicado al pie de la Cordillera de los Andes. Allí tendrás tiempo para recorrer el área, disfrutar del entorno y apreciar la vegetación característica de esta región.\n\nLa excursión continúa hacia la Cascada de los Cántaros, donde un sendero de bosque conduce junto al arroyo que alimenta la cascada. Durante la caminata podrás observar distintos saltos de agua, vegetación nativa y vistas del lago, hasta llegar al sector principal de la cascada. El recorrido incluye tramos con escaleras y desnivel moderado.\n\nDe manera opcional, podrás sumar una navegación por el Lago Frías, reconocido por el color turquesa de sus aguas, originado en los sedimentos de los glaciares del Cerro Tronador. Una experiencia ideal para combinar navegación, bosque, cascadas y paisajes de montaña en una jornada inolvidable.",
    "highlights": [
      "Navegarás por el brazo Blest del lago Nahuel Huapi.",
      "Desembarcarás en Puerto Blest, al pie de la Cordillera de los Andes.",
      "Recorrerás senderos rodeados de vegetación nativa.",
      "Visitarás la Cascada de los Cántaros y sus distintos saltos de agua.",
      "Disfrutarás vistas de lagos, bosques y montañas.",
      "Podrás sumar opcionalmente la navegación por el Lago Frías."
    ],
    "includes": [
      "Navegación por el lago Nahuel Huapi hacia Puerto Blest.",
      "Visita a Puerto Blest.",
      "Visita a la Cascada de los Cántaros.",
      "Guía durante la excursión.",
      "Caminata por senderos habilitados."
    ],
    "notIncludes": [
      "Traslado desde o hacia el hotel, salvo que se contrate expresamente.",
      "Entrada al Parque Nacional Nahuel Huapi.",
      "Tasa de embarque.",
      "Navegación por el Lago Frías.",
      "Comidas y bebidas.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Presentación en Puerto Pañuelo y embarque.\n• Navegación por el lago Nahuel Huapi hacia Puerto Blest.\n• Desembarco en Puerto Blest y tiempo para recorrer el área.\n• Navegación o traslado hacia el sector de la Cascada de los Cántaros, según el circuito operativo.\n• Caminata por el sendero de la cascada, con tiempo para disfrutar del bosque, los saltos de agua y las vistas.\n• Navegación opcional por el Lago Frías, sujeto a disponibilidad y condiciones operativas.\n• Navegación de regreso a Puerto Pañuelo.\n• El orden de los desembarcos, senderos y tiempos puede variar por razones climáticas, de navegación u operativas.\n• Puerto Blest y Cascada de los Cántaros\n\nRECOMENDACIONES:\n• Usar calzado cómodo, cerrado y con buena suela para caminar por senderos y escaleras.\n• Llevar abrigo, campera impermeable y ropa adecuada al clima.\n• Llevar agua, protector solar, anteojos de sol y cámara fotográfica.\n• Llevar dinero o un medio de pago para la entrada al Parque Nacional, la tasa de embarque, la navegación opcional por Lago Frías y consumos personales.\n• La caminata a la Cascada de los Cántaros incluye escaleras y tramos de desnivel moderado.\n• Llegar con anticipación al puerto para realizar el embarque.\n• La excursión depende de las condiciones climáticas y de navegación.\n\nDATOS DE LA EXPERIENCIA:\n• Duración aproximada: día completo.\n• Modalidad: navegación regular o privada.\n• Temporada: todo el año, sujeta a condiciones de navegación.\n• Dificultad: baja a moderada.\n• Actividad física: moderada en el recorrido a la Cascada de los Cántaros.\n• Público recomendado: personas con movilidad suficiente para caminar por senderos y subir escaleras.\n• Navegación por Lago Frías: opcional y abonada por separado.",
    "faq": [
      {
        "question": "Opera todo el año ?",
        "answer": "Si, opera todo el año"
      },
      {
        "question": "Opera todos los dias ?",
        "answer": "Si, opera todos los días"
      },
      {
        "question": "Cuales son horarios de la excursión desde Puerto Pañuelo?",
        "answer": "Existen dos horarios diferentes : \nTemporada Alta (Verano e Invierno) \nDesde Puerto Pañuelo sale a las 09:30hs regresa 17:00 y sale 12:30hs regresa 19:30 hs\nDesde el centro sale a las 08:30hs regresa 18:00 PM y sale 11:30hs regresa 20:30 hs\nTemporada Baja ( Otoño y Primavera) \nDesde Puerto Pañuelo sale a las 09:30hs regresa 18:00\nDesde el centro sale a las 08:30hs regresa 18:30"
      },
      {
        "question": "Por qué existen precios con y sin traslado al puerto?",
        "answer": "Las embarcaciones parte de Puerto Pañuelo que queda a 25 km de la ciudad, si no posees movilidad propia te recomendamos reservar el TICKET DE NAVEGACIÓN CON TRASLADO A PUERTO. También existe un colectivo de línea que va hasta el Puerto."
      },
      {
        "question": "Por qué existen 2 horarios y cuál es la diferencia entre ambos?",
        "answer": "El recorrido en ambos casos es exactamente el mismo"
      },
      {
        "question": "Incluye almuerzo ?",
        "answer": "No, no incluye almuerzo"
      },
      {
        "question": "Existe la posibilidad de comprar alimento ó llevar vianda?",
        "answer": "Si, la embarcación ofrece algunas opciones básicas , la Hosteria cuenta con Snack Bar , restaurante y  además se puede  llevar su propia vianda."
      },
      {
        "question": "Qué dificultad y duración tienen las caminatas?",
        "answer": "La excursión es para todo público, La caminata a la Cascada de los Cantaros dura unos 45 minutos por un sendero escalonado, si bien el trayecto cuenta con unos 700 escalones, hay 4 miradores en los que se puede ir parando y descansar un poco antes de seguir avanzando. Cada persona decide hasta donde caminar."
      },
      {
        "question": "La excursión se suspende por lluvia ò nieve?",
        "answer": "La excursión se realiza con todo tipo de clima, las lluvias, nieve y los intensos vientos son muy comunes en la Patagonia."
      },
      {
        "question": "En qué embarcación se realiza la navegación?",
        "answer": "Se realiza en Catamarán"
      },
      {
        "question": "Esta incluida la entrada al Parque Nacional y la tasa de Embarque ?",
        "answer": "No , No están Incluidas"
      },
      {
        "question": "Qué costo tiene el Ingreso a Parques Nacionales y la tasa de embarque y donde se paga?",
        "answer": "Costo del Ingreso al Parque Nacional: $ 15.000 (extranjeros)  $ 6.000 (residentes nacionales) Menores de 6 a 12 años: $ 3000. Menores hasta los 5 años y jubilados argentinos no abonan.\nCosto de la Tasa de Embarque : $ 1400.- pagan todos\nEl Ingreso al Parque y la tasa de embarque se abonan en el Puerto el día de la excursión, únicamente en efectivo."
      },
      {
        "question": "La tarifa de jubilado es solo para residentes Argentinos?",
        "answer": "Sí. La tarifa de jubilados es exclusiva para residentes Argentinos. La misma NO aplica para personas que residan en otros países aunque estas sean jubilados y pensionados. Se deberá presentar la credencial de jubilado al momento de embarque."
      }
    ],
    "recommendedFor": "personas con movilidad suficiente para caminar por senderos y subir escaleras.",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 162000,
    "priceEnglish": 70000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/puerto-blest-y-cascada-de-los-cantaros.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "puerto-blest-y-cascada-de-los-cantaros-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "puerto-blest-y-cascada-de-los-cantaros-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Puerto Blest and Los Cántaros Waterfall",
        "description": "Sail across Nahuel Huapi Lake to Puerto Blest, one of the greenest and most spectacular corners of the National Park. Discover Los Cántaros Waterfall along forest trails and, optionally, add a boat trip on the emerald waters of Frías Lake.",
        "fullDetails": "Puerto Blest and Los Cántaros Waterfall is a full-day lake excursion that invites you to discover one of the dampest, greenest and most surprising areas of Nahuel Huapi National Park. The experience begins with a boat trip from Puerto Pañuelo along the Blest arm of Nahuel Huapi Lake, surrounded by mountains, native forests and Patagonian landscapes.\n\nThe first landing is at Puerto Blest, a place of great natural beauty at the foot of the Andes Mountains. There you will have time to explore the area, enjoy the surroundings and appreciate the vegetation characteristic of this region.\n\nThe excursion continues to Los Cántaros Waterfall, where a forest trail runs alongside the stream that feeds the falls. During the walk you will see several cascades, native vegetation and views of the lake, until you reach the main section of the waterfall. The route includes stretches with stairs and moderate elevation changes.\n\nOptionally, you can add a boat trip on Frías Lake, known for the turquoise color of its waters, which comes from the glacial sediments of Cerro Tronador. An ideal experience that combines boating, forest, waterfalls and mountain scenery in an unforgettable day.",
        "highlights": [
          "You will sail on the Blest arm of Nahuel Huapi Lake.",
          "You will disembark at Puerto Blest, at the foot of the Andes Mountains.",
          "You will walk trails surrounded by native vegetation.",
          "You will visit Los Cántaros Waterfall and its several cascades.",
          "You will enjoy views of lakes, forests and mountains.",
          "You can optionally add a boat trip on Frías Lake."
        ],
        "includes": [
          "Boat trip on Nahuel Huapi Lake to Puerto Blest.",
          "Visit to Puerto Blest.",
          "Visit to Los Cántaros Waterfall.",
          "Guide during the excursion.",
          "Walk on open trails."
        ],
        "notIncludes": [
          "Transfer to or from the hotel, unless specifically booked.",
          "Entrance to Nahuel Huapi National Park.",
          "Boarding fee.",
          "Boat trip on Frías Lake.",
          "Meals and drinks.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "Puerto Blest e Cascata de Los Cántaros",
        "description": "Navegue pelo Lago Nahuel Huapi até Puerto Blest, um dos cantos mais verdes e espetaculares do Parque Nacional. Descubra a Cascata de Los Cántaros entre trilhas de bosque e acrescente, opcionalmente, a navegação pelas águas cor de esmeralda do Lago Frías.",
        "fullDetails": "Puerto Blest e Cascata de Los Cántaros é uma excursão lacustre de dia inteiro que convida a descobrir um dos setores mais úmidos, verdes e surpreendentes do Parque Nacional Nahuel Huapi. A experiência começa com uma navegação a partir de Puerto Pañuelo pelo braço Blest do Lago Nahuel Huapi, cercado de montanhas, bosques nativos e paisagens patagônicas.\n\nO primeiro desembarque é feito em Puerto Blest, um lugar de grande beleza natural situado ao pé da Cordilheira dos Andes. Ali você terá tempo para percorrer a área, aproveitar o entorno e apreciar a vegetação característica desta região.\n\nA excursão continua até a Cascata de Los Cántaros, onde uma trilha de bosque conduz ao lado do riacho que alimenta a cascata. Durante a caminhada você poderá observar diferentes quedas d'água, vegetação nativa e vistas do lago, até chegar ao setor principal da cascata. O percurso inclui trechos com escadas e desnível moderado.\n\nOpcionalmente, você poderá acrescentar uma navegação pelo Lago Frías, reconhecido pela cor turquesa de suas águas, originada nos sedimentos das geleiras do Cerro Tronador. Uma experiência ideal para combinar navegação, bosque, cascatas e paisagens de montanha em um dia inesquecível.",
        "highlights": [
          "Você navegará pelo braço Blest do Lago Nahuel Huapi.",
          "Você desembarcará em Puerto Blest, ao pé da Cordilheira dos Andes.",
          "Você percorrerá trilhas cercadas de vegetação nativa.",
          "Você visitará a Cascata de Los Cántaros e suas diferentes quedas d'água.",
          "Você aproveitará vistas de lagos, bosques e montanhas.",
          "Você poderá acrescentar opcionalmente a navegação pelo Lago Frías."
        ],
        "includes": [
          "Navegação pelo Lago Nahuel Huapi até Puerto Blest.",
          "Visita a Puerto Blest.",
          "Visita à Cascata de Los Cántaros.",
          "Guia durante a excursão.",
          "Caminhada por trilhas liberadas."
        ],
        "notIncludes": [
          "Traslado de ou para o hotel, salvo se contratado expressamente.",
          "Entrada no Parque Nacional Nahuel Huapi.",
          "Taxa de embarque.",
          "Navegação pelo Lago Frías.",
          "Refeições e bebidas.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    },
    "priceChild": 92000,
    "childAgePolicy": "Menores y Jubilados (hasta 4 años sin cargo)"
  },
  {
    "id": "rafting-rio-manso-al-limite",
    "title": "Rafting Río Manso \"Al Límite\" (Clase III-IV)",
    "category": "Aventura",
    "season": "Todo el Año",
    "duration": "Día Completo (8h)",
    "difficulty": "Moderado",
    "image": "/images/excursiones/rafting-rio-manso-al-limite.webp",
    "description": "Pura adrenalina en los rápidos del río Manso Inferior hasta el hito fronterizo con Chile. ¡La máxima aventura de montaña!",
    "fullDetails": "Excursión de Todo el día Salida 08:30 hs Regreso 18:30 hs Nivel de Dificultad: Grado III – IV ( Medio /Alto) Este paseo se inicia en el hotel, con un traslado hacia el sur de Bariloche , de 60 kmts aproximadamente hasta el Valle del Manso Al llegar tomaremos un desayuno (Tostadas, café, té etc.), tendremos la charla técnica y luego de equiparnos, comienza la aventura!! Navegaremos 12km. por la sección del Manso inferior con rápidos potentes y emocionantes! Durante el recorrido podrás disfrutar de la belleza del cañón del Manso atravesando el cañón de terciopelo y 9 rápidos espectaculares, que nos harán sentir la fuerza de los rápidos, luego de unas 2hs. de navegación llegaremos al hito fronterizo con Chile, donde nos esperan para trasladarnos de regreso al punto de partida, donde podremos almorzar y disfrutar de las costas de este maravilloso rio. Al atardecer regresamos a Bariloche.",
    "highlights": [
      "Traslado al Rio Manso",
      "Desayuno",
      "Equipamento",
      "Charla Técnica",
      "Rafting",
      "Hito Limítrofe con Chile",
      "Guías Bilingües"
    ],
    "includes": [
      "Traslados ida y vuelta desde Bariloche",
      "Desayuno de bienvenida",
      "Equipamiento térmico completo",
      "Guías bilingües certificados",
      "Navegación de 12 km por rápidos clase III y IV"
    ],
    "notIncludes": [
      "Almuerzo",
      "Fotografía"
    ],
    "additionalInfo": "* Valor del Paseo $ 150.000\n*Ser mayor de 14 años\n*Saber Nadar\n*Tener  estado físico aceptable\n*Llevar  Documento de Identidad\n*Llevar Calzado que se pueda mojar (se navega con calzado) \n*Llevar Traje de Baño ò Short \n*Llevar Toalla\n*Llevar Protector Solar",
    "faq": [
      {
        "question": "Que debo llevar a la excursión?",
        "answer": "Se debe llevar, una muda de ropa completa, toalla, traje de baño y calzado que se pueda mojar (no está permitido ir descalzo). Documento de identidad o pasaporte."
      },
      {
        "question": "Es Seguro la navegación en las balsas?",
        "answer": "En el Manso a la frontera hay riesgos de ir al agua o que se dé vuelta la balsa, pero no va más allá de un chapuzón, ya que aquí tenemos Kayaks de apoyo que te rescatan inmediatamente."
      },
      {
        "question": "Es necesario tener experiencia previa?",
        "answer": "Recomendamos para la salida de rafting Manso a la frontera (clase III/IV) haber tenido una experiencia previa de navegación, sobre todo para tener una referencia de qué se trata, pero no es indispensable. \nP : Es necesario saber nadar ?\nR : Si, es una de las condiciones obligatorias\nP : Pueden ir menores de edad ?\nR : La edad mínima para realizar esta actividad son 14 años\nP : Incluye almuerzo ?\nR : No, no incluye almuerzo"
      },
      {
        "question": "Existe la posibilidad de comprar alimentos o llevar vianda?",
        "answer": "Si, en nuestro campamento base existe un bar - restaurant donde poder almorzar y  además podes llevar tu propia vianda."
      },
      {
        "question": "La excursión se suspende por lluvia?",
        "answer": "Las excursiones de rafting están pensadas para poder efectuarse aún con lluvia, dado que los equipos (trajes de neoprene y/o chaquetas impermeables según corresponda) sirven para resguardar del agua a los clientes (sea del río o de lluvia) cuando están navegando en el río"
      },
      {
        "question": "Se puede llevar cámaras fotográficas?",
        "answer": "Sí, se puede, durante el camino hay lugares muy lindos para fotografiar y en la balsa se colocan en bolsas secas, si no te animás la dejas en el vehículo. De todas maneras tenemos servicio de fotografía."
      }
    ],
    "recommendedFor": "Parejas, Familias y Grupos",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 140000,
    "priceEnglish": 140000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/rafting-rio-manso-al-limite.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "rafting-rio-manso-al-limite-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "rafting-rio-manso-al-limite-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Manso River Rafting to the Border — Class III-IV (To the Limit)",
        "description": "The ultimate whitewater rafting adventure in Patagonia: tackle Class III and IV rapids through deep granite canyons all the way to the border with Chile.",
        "fullDetails": "For thrill-seekers looking for maximum adrenaline, Manso River 'Al Límite' offers the most intense and breathtaking whitewater rafting in Northern Patagonia. The journey begins with a 60 km scenic drive south of Bariloche through Nahuel Huapi National Park to the lush Manso Valley.\n\nAfter a hearty energizing breakfast and a comprehensive safety briefing, gear up in professional thermal wetsuits, life vests, and helmets. Launch onto the Lower Manso River for an exhilarating 12 km descent through 9 thunderous Class III and IV rapids, including the spectacular Velvet Canyon. The thrilling descent culminates right at the international border milestone between Argentina and Chile. Vehicles will be waiting to take you back to the riverside base for a well-deserved lunch before returning to Bariloche.",
        "highlights": [
          "12 km of intense whitewater rafting on Class III and IV rapids.",
          "Navigate through the awe-inspiring Manso Canyon and Velvet Gorge.",
          "Paddle all the way to the international border milestone with Chile.",
          "Includes morning breakfast and full professional cold-water river gear.",
          "Led by certified international whitewater river guides (IRF)."
        ],
        "includes": [
          "Round-trip transfers from central Bariloche.",
          "Complete technical rafting gear (wetsuit, windbreaker, neoprene boots, helmet, life vest).",
          "Welcome breakfast at the river base.",
          "Professional certified bilingual whitewater guides and safety kayaker.",
          "Safety briefing and 2 hours on the river."
        ],
        "notIncludes": [
          "Riverside lunch (available for purchase or bring packed lunch).",
          "Souvenir photo/video package."
        ],
        "departureTime": "08:30 hs"
      },
      "pt": {
        "title": "Rafting no Rio Manso até a Fronteira — Classe III-IV (Ao Limite)",
        "description": "A aventura definitiva de águas bravas na Patagônia: enfrente corredeiras emocionantes de Classe III e IV através de cânions até a fronteira com o Chile.",
        "fullDetails": "Se você busca adrenalina pura e esportes de aventura em cenários intocados, o Rafting no Rio Manso 'Al Límite' é a experiência mais intensa da região. Partindo do hotel rumo ao sul de Bariloche, viajaremos 60 km pelo Parque Nacional até o pitoresco Vale do Rio Manso.\n\nNa base, desfrutaremos de um café da manhã revigorante antes de receber as instruções técnicas de remada e segurança. Equipados com roupas de neoprene, capacetes e coletes homologados, iniciaremos uma descida de 12 km pelo trecho inferior do rio, vencendo 9 corredeiras potentes de Classe III e IV e atravessando o deslumbrante Cânion de Veludo. A aventura termina no marco fronteiriço com o Chile, onde os veículos estarão aguardando para nos levar de volta à base à beira do rio.",
        "highlights": [
          "12 km de pura adrenalina navegando corredeiras de Classe III e IV.",
          "Travessia pelo impressionante Cânion do Manso e Garganta de Veludo.",
          "Chegada ao marco fronteiriço internacional entre Argentina e Chile.",
          "Café da manhã de boas-vindas e equipamento térmico profissional incluídos.",
          "Guias experientes e caiaque de segurança em todo o percurso."
        ],
        "includes": [
          "Traslados ida e volta a partir de Bariloche.",
          "Equipamento térmico completo (roupa de neoprene, bota, jaqueta corta-vento, colete e capacete).",
          "Café da manhã na base do rio.",
          "Descida guiada de rafting com guias bilíngues certificados.",
          "Acompanhamento de caiaquista de resgate e segurança."
        ],
        "notIncludes": [
          "Almoço pós-rafting.",
          "Serviço de foto e vídeo."
        ],
        "departureTime": "08:30 hs"
      }
    }
  },
  {
    "id": "rafting-rio-manso-desde-villegas",
    "title": "Rafting Río Manso desde Villegas (Clase II-III)",
    "category": "Aventura",
    "season": "Todo el Año",
    "duration": "Día Completo (8h)",
    "difficulty": "Moderado",
    "image": "/images/excursiones/rafting-rio-manso-desde-villegas.webp",
    "description": "La excursión de rafting más divertida y accesible para todas las edades: aguas cristalinas, playas de arena y emocionantes rápidos en el Valle del Manso.",
    "fullDetails": "Excursión de Todo el día Salida 9:00-14:00 o 11:30-17:00Nivel de Dificultad: Grado II – III (Bajo /Medio) Partiendo desde Bariloche nos dirigimos por la ruta 40 hacia el sur hasta llegar al Paraje Villegas. Este recorrido implica 70 km aproximadamente de ruta asfaltada, trayecto en el que podrás ir disfrutando del paisaje de lagos y montañas.Al llegar al paraje será necesario desviarse por camino de ripio durante 1,5km hasta el punto de embarque. Allí los guías te proveerán del equipamiento necesario para realizar la excursión. Una vez equipado recibirás las instrucciones y la charla de seguridad para luego subirte a la balsa donde comienza la diversión!Banda de Billar, Diente de Hipopótamo, Montaña Rusa y Roca Magnética son algunos de los rápidos que navegaremos durante los 6 km de recorrido.\nEl escenario que nos rodeara es fascinante: aguas cristalinas, pozones, bosques frondosos, montañas….\nAl llegar al valle del Manso Inferior finalizaremos la navegación desembarcando en el campo de la Familia Lanfré donde podrás secarte y cambiarte antes de compartir un refrigerio. Finalmente emprenderemos el regreso a Bariloche con una nueva anécdota de vacaciones.",
    "highlights": [
      "Valor $95.000.- por persona",
      "Traslado al Rio Villegas",
      "Equipamiento",
      "Charla Técnica",
      "Rafting por el rio Manso"
    ],
    "includes": [
      "Traslados ida y vuelta desde Bariloche",
      "Equipamiento térmico completo",
      "Guías bilingües certificados",
      "Navegación de 6 km por rápidos clase II y III",
      "Refrigerio de campo"
    ],
    "notIncludes": [
      "Servicio  Fotografía"
    ],
    "additionalInfo": "* Valor $95.000.- por persona\n*Ser mayor de 05 años\n*Llevar  Documento de Identidad\n*Llevar Calzado que se pueda mojar (se navega con calzado) \n*Llevar Traje de Baño ò Short \n*Llevar Toalla\n*Llevar Protector Solar",
    "faq": [
      {
        "question": "Que debo llevar a la excursión?",
        "answer": "Se debe llevar, una muda de ropa completa, toalla, traje de baño y calzado que se pueda mojar (no está permitido ir descalzo). Documento de identidad o pasaporte."
      },
      {
        "question": "Es Seguro la navegación en las balsas?",
        "answer": "Si es seguro, van niños a partir de los 5 años de edad aproximadamente y nos acompaña kayak de seguridad en todo el recorrido"
      },
      {
        "question": "Es necesario tener experiencia previa?",
        "answer": "No, este paseo es  ideal para principiantes y para aquellos que aún no tomaron confianza.\nP : Es necesario saber nadar ?\nR : No , no es necesario"
      },
      {
        "question": "La excursión se suspende por lluvia?",
        "answer": "Las excursiones de rafting están pensadas para poder efectuarse aún con lluvia, dado que los equipos (trajes de neoprene y/o chaquetas impermeables según corresponda) sirven para resguardar del agua a los clientes (sea del río o de lluvia) cuando están navegando en el río"
      },
      {
        "question": "Se puede llevar cámaras fotográficas?",
        "answer": "Sí, se puede, durante el camino hay lugares muy lindos para fotografiar y en la balsa se colocan en bolsas secas, si no te animás la dejas en el vehículo. De todas maneras tenemos servicio de fotografía."
      }
    ],
    "recommendedFor": "Parejas, Familias y Grupos",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 120000,
    "priceEnglish": 120000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/rafting-rio-manso-desde-villegas.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "rafting-rio-manso-desde-villegas-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "rafting-rio-manso-desde-villegas-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Manso River Rafting from Villegas — Class II-III (Family Fun)",
        "description": "The most popular and enjoyable rafting trip for all ages: crystal-clear waters, splashy Class II-III rapids, and scenic mountain beaches in the Manso Valley.",
        "fullDetails": "Enjoy a fun-filled day of gentle thrills and stunning Patagonian scenery, perfect for families, couples, and first-time rafters. Travel south from Bariloche along iconic Route 40, enjoying vistas of Lake Gutiérrez, Lake Mascardi, and the Andes until reaching Paraje Villegas in the Manso Valley.\n\nAfter gearing up with neoprene suits and life vests, listen to a friendly safety talk before boarding the rafts. Paddle along 6 km of crystal-clear river, navigating lively Class II and III rapids with whimsical names like 'Banda de Billar', 'Diente de Hipopótamo', and 'Montaña Rusa'. In between rapids, relax as you float past white-pebble beaches and emerald swimming pools surrounded by lush native forests. The journey ends at the Lanfré family estancia, where warm changing rooms and a snack await before heading back to Bariloche.",
        "highlights": [
          "6 km of fun, accessible rafting on Class II and III rapids.",
          "Perfect for beginners, children, families, and mixed groups.",
          "Crystal-clear mountain waters and scenic swimming spots in summer.",
          "Scenic drive along Route 40 and through Nahuel Huapi National Park.",
          "Changing facilities and post-tour snack at an authentic Patagonian ranch."
        ],
        "includes": [
          "Round-trip transfers from Bariloche.",
          "Complete rafting gear (neoprene suit, boots, life vest, helmet).",
          "Certified bilingual guides and safety instructions.",
          "6 km river descent with support crew.",
          "Post-tour snack at the ranch."
        ],
        "notIncludes": [
          "Professional photo service.",
          "Personal expenses."
        ],
        "departureTime": "09:00 hs"
      },
      "pt": {
        "title": "Rafting no Rio Manso a partir de Villegas — Classe II-III (Familiar)",
        "description": "A descida de rafting mais divertida e acessível para todas as idades: águas cristalinas, corredeiras Classe II-III e paisagens deslumbrantes no Vale do Manso.",
        "fullDetails": "Uma aventura ideal para famílias, crianças e quem deseja vivenciar a emoção do rafting em um ritmo seguro, divertido e cercado pela exuberante natureza patagônica. Saindo de Bariloche pela famosa Rota 40 sul, contornaremos os lagos Gutiérrez e Mascardi até chegar ao Paraje Villegas, no Vale do Rio Manso.\n\nApós vestir o equipamento térmico e receber as orientações da equipe de guias, embarcaremos nos botes para uma descida de 6 km. Você se divertirá com corredeiras animadas de Classe II e III como 'Montanha-Russa', 'Dente de Hipopótamo' e 'Pedra Magnética', intercaladas com trechos calmos de águas esmeraldas perfeitas para fotos e banho nos dias quentes. A navegação termina na histórica fazenda da Família Lanfré, com vestiários para troca de roupa e um lanche antes do retorno a Bariloche.",
        "highlights": [
          "6 km de navegação em corredeiras divertidas de Classe II e III.",
          "Acessível para crianças a partir de 5 anos, iniciantes e famílias.",
          "Águas límpidas, piscinas naturais e praias de montanha.",
          "Trajeto panorâmico pela Rota 40 através do Parque Nacional.",
          "Vestiários confortáveis e lanche campestre ao término do passeio."
        ],
        "includes": [
          "Traslados ida e volta a partir de Bariloche.",
          "Equipamento completo de neoprene, colete salva-vidas e capacete.",
          "Guias profissionais bilíngues certificados.",
          "Navegação com apoio e segurança na água.",
          "Lanche campestre de encerramento."
        ],
        "notIncludes": [
          "Serviço de fotos profissionais.",
          "Despesas pessoais."
        ],
        "departureTime": "09:00 hs"
      }
    }
  },
  {
    "id": "ski-nordico",
    "title": "Día de Ski Nórdico en Cerro Otto",
    "category": "Invierno",
    "season": "Invierno",
    "duration": "Día Completo (8h)",
    "difficulty": "Fácil",
    "image": "/images/excursiones/ski-nordico.webp",
    "description": "Descubrí el esquí de fondo en un entorno de bosque nevado, a pocos kilómetros del centro de Bariloche. Recibí una clase grupal, el equipo completo y acceso a las pistas para disfrutar una jornada diferente sobre la nieve.",
    "fullDetails": "Viví una experiencia de invierno distinta en el Centro de Ski Nórdico, ubicado en Cerro Otto, a solo 6 km del centro de Bariloche. Esta actividad propone iniciarse o disfrutar del esquí de fondo, una modalidad que permite desplazarse tanto en terrenos llanos como en suaves subidas y bajadas.\n\nAl llegar, recibirás el equipo completo —esquíes, botas y bastones— y participarás de una clase grupal con instructor. Durante aproximadamente 1 hora y 15 minutos aprenderás las técnicas iniciales, el manejo del equipo y las nociones necesarias para desplazarte con seguridad sobre la nieve.\n\nLuego de la clase, podrás continuar recorriendo las pistas preparadas hasta las 17 h. El circuito atraviesa un bosque de lengas y ofrece espacios para conectar con el paisaje invernal de Cerro Otto. Es una propuesta ideal para realizar en familia, con amigos o en pareja, tanto para quienes se acercan por primera vez a esta modalidad como para quienes desean seguir practicándola.",
    "highlights": [
      "Aprenderás los fundamentos del esquí de fondo con un instructor.",
      "Recibirás el equipo completo para realizar la actividad.",
      "Recorrerás pistas trazadas entre bosques nevados.",
      "Continuarás disfrutando de las pistas luego de la clase, hasta las 17 h."
    ],
    "includes": [
      "Equipo de ski nórdico: esquíes, botas y bastones.",
      "Clase grupal con instructor de aproximadamente 1 hora y 15 minutos.",
      "Derecho de uso de pistas hasta las 17 h."
    ],
    "notIncludes": [
      "Traslado al Centro de Ski Nórdico.",
      "Ropa de nieve.",
      "Lockers.",
      "Servicio de fotografía.",
      "Comidas y bebidas.",
      "Gastos personales."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Llegada al Centro de Ski Nórdico en Cerro Otto.\n• Entrega y ajuste de esquíes, botas y bastones.\n• Clase grupal de ski nórdico con instructor.\n• Recorrido acompañado por las pistas del bosque.\n• Tiempo libre para continuar utilizando las pistas hasta las 17 h.\n• Día de Ski Nórdico en Cerro Otto\n\nRECOMENDACIONES:\n• Actividad apta para mayores de 5 años.\n• No apta para mujeres embarazadas.\n• Llevar ropa adecuada para nieve, campera y pantalón impermeables, guantes, antiparras o lentes de sol y protector solar.\n• No se recomienda realizar la actividad con bolsos o mochilas pesadas, ya que pueden afectar la estabilidad.\n• El traslado puede contratarse de forma opcional, sujeto a disponibilidad.\n\nDATOS DE LA EXPERIENCIA:\n• Modalidad: ski nórdico o esquí de fondo.\n• Nivel: apto para principiantes y personas con experiencia previa.\n• Clase: grupal, no individual, de hasta 14 participantes.\n• Duración de la clase: aproximadamente 1 hora y 15 minutos.\n• Ubicación: Cerro Otto, a 6 km del centro de Bariloche.\n• Temporada: invierno, sujeta a condiciones de nieve.",
    "faq": [
      {
        "question": "¿QUÉ INCLUYE?",
        "answer": "El día de Ski Nórdico incluye una clase grupal de 1:30hs de duración con un instructor capacitado, botas, bastones y esquíes, y luego pase a pista."
      },
      {
        "question": "¿QUÉ INCLUYE EL PASEO EN CUATRICICLOS?",
        "answer": "Un paseo en cuadriciclos guiado por el bosque, de aproximadamente 40 minutos de duración, haciendo paradas para sacarse fotos en miradores con hermosas vistas."
      },
      {
        "question": "¿INCLUYE ROPA DE NIEVE?",
        "answer": "No, la ropa de nieve debe conseguirla el pasajero por su cuenta. Se recomienda llevar guantes, gorro, calzado impermeable, antiparras, campera y pantalón impermeables."
      },
      {
        "question": "EDAD MÍNIMA PARA CONDUCIR",
        "answer": "Los vehículos sólo pueden ser conducidos por mayores de 18 años, y sólo niños mayores a 6 años pueden ir de acompañantes en los mismos."
      },
      {
        "question": "CAPACIDAD DE LOS CUATRICICLOS",
        "answer": "Las unidades son para dos personas. En caso de contratar para una persona, deberá abonar el vehículo entero."
      },
      {
        "question": "SOBRE EL TRANSPORTE",
        "answer": "El rango de búsqueda deL transporte abarca hasta el KM 11 de Avenida de los Pioneros y Avenida Bustillo."
      }
    ],
    "recommendedFor": "Parejas, Familias y Grupos",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 160000,
    "priceEnglish": 160000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/ski-nordico.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "ski-nordico-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "ski-nordico-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Nordic Ski Day at Cerro Otto",
        "description": "Discover cross-country skiing in a snowy forest setting, just a few kilometers from downtown Bariloche. Receive a group lesson, full equipment and access to the trails to enjoy a different day on the snow.",
        "fullDetails": "Enjoy a different winter experience at the Nordic Ski Center, located on Cerro Otto, just 6 km from downtown Bariloche. This activity lets you get started with, or simply enjoy, cross-country skiing, a discipline that allows you to travel over flat terrain as well as gentle climbs and descents.\n\nUpon arrival, you will receive the full equipment — skis, boots and poles — and take part in a group lesson with an instructor. Over approximately 1 hour and 15 minutes you will learn the basic techniques, how to handle the equipment and the fundamentals needed to move safely on the snow.\n\nAfter the lesson, you can continue exploring the groomed trails until 5:00 p.m. The circuit runs through a lenga forest and offers spaces to connect with the winter landscape of Cerro Otto. It is an ideal activity to do with family, friends or as a couple, both for those trying this discipline for the first time and for those who want to keep practicing it.",
        "highlights": [
          "You will learn the basics of cross-country skiing with an instructor.",
          "You will receive the full equipment for the activity.",
          "You will travel groomed trails through snowy forests.",
          "You will keep enjoying the trails after the lesson, until 5:00 p.m."
        ],
        "includes": [
          "Nordic ski equipment: skis, boots and poles.",
          "Group lesson with an instructor of approximately 1 hour and 15 minutes.",
          "Trail access until 5:00 p.m."
        ],
        "notIncludes": [
          "Transfer to the Nordic Ski Center.",
          "Snow clothing.",
          "Lockers.",
          "Photography service.",
          "Meals and drinks.",
          "Personal expenses."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "Dia de Esqui Nórdico no Cerro Otto",
        "description": "Descubra o esqui cross-country em um cenário de bosque nevado, a poucos quilômetros do centro de Bariloche. Receba uma aula em grupo, o equipamento completo e acesso às pistas para desfrutar de um dia diferente na neve.",
        "fullDetails": "Viva uma experiência de inverno diferente no Centro de Esqui Nórdico, localizado no Cerro Otto, a apenas 6 km do centro de Bariloche. Esta atividade propõe iniciar-se ou desfrutar do esqui cross-country, uma modalidade que permite se deslocar tanto em terrenos planos quanto em subidas e descidas suaves.\n\nAo chegar, você receberá o equipamento completo — esquis, botas e bastões — e participará de uma aula em grupo com instrutor. Durante aproximadamente 1 hora e 15 minutos você aprenderá as técnicas iniciais, o manuseio do equipamento e as noções necessárias para se deslocar com segurança na neve.\n\nApós a aula, você poderá continuar percorrendo as pistas preparadas até as 17h. O circuito atravessa um bosque de lengas e oferece espaços para se conectar com a paisagem invernal do Cerro Otto. É uma proposta ideal para fazer em família, com amigos ou a dois, tanto para quem se aproxima desta modalidade pela primeira vez quanto para quem deseja continuar praticando.",
        "highlights": [
          "Você aprenderá os fundamentos do esqui cross-country com um instrutor.",
          "Você receberá o equipamento completo para realizar a atividade.",
          "Você percorrerá pistas traçadas entre bosques nevados.",
          "Você continuará aproveitando as pistas depois da aula, até as 17h."
        ],
        "includes": [
          "Equipamento de esqui nórdico: esquis, botas e bastões.",
          "Aula em grupo com instrutor de aproximadamente 1 hora e 15 minutos.",
          "Direito de uso das pistas até as 17h."
        ],
        "notIncludes": [
          "Traslado até o Centro de Esqui Nórdico.",
          "Roupa de neve.",
          "Armários (lockers).",
          "Serviço de fotografia.",
          "Refeições e bebidas.",
          "Despesas pessoais."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    }
  },
  {
    "id": "teleferico-cerro-otto",
    "title": "Teleférico Cerro Otto y Confitería Giratoria",
    "category": "Tradicional",
    "season": "Todo el Año",
    "duration": "Día Completo (8h)",
    "difficulty": "Fácil",
    "image": "/images/excursiones/teleferico-cerro-otto.webp",
    "description": "Ascenso en teleférico panorámico hasta los 1.405 msnm y acceso a la famosa confitería giratoria con vistas 360° de Bariloche y los lagos.",
    "fullDetails": "Confitería Giratoria:\nA 1.405 metros de altura s.n.m., la exclusiva Confitería gira en un radio de 360° en un tiempo de 20 o 40 minutos (sus dos velocidades pre establecidas) y a una velocidad casi imperceptible, mientras los pasajeros degustan alguna de las variadas opciones gastronómicas, al tiempo que se maravillan con una postal única y fascinante de todo el Parque Nacional Nahuel Huapi. Lleno de incomparables tesoros para los sentidos, el lugar ofrece a los visitantes imponentes espectáculos naturales los 365 días del año. Cada estación con su encanto particular y variadas actividades para la familia, convierten a este complejo en la excursión tradicional por excelencia de San Carlos de Bariloche.\nMontañas; lagos; bosques y cielos increíbles hacen de este lugar un verdadero paraíso terrenal.Sus actividades, diferentes según la época del año, permiten además divertirse en perfecta armonía con la naturaleza.\nTeleférico:\nAscenso confortable en cualquier época\nEstación Inferior: a 800 m.s.n.m., en el km 5,000 de Av. De los Pioneros.\nEstación Superior: a 1.405 m.s.n.m., en la cima del Cerro Otto. Este medio de elevación cubre el recorrido desde la Estación Inferior (a 800 m.s.n.m.), hasta la Estación Superior, ubicada en la cima del Cerro Otto (a 1.405 m.s.n.m.), sobre una distancia de 2.100 m., a una velocidad de 3 m./segundo aproximadamente, pudiendo transportar hasta 500 pasajeros/hora. Incomparables imágenes del entorno natural y del Lago Nahuel Huapi\nEl Deck Panorámico es uno de los espacios más visitados por los turistas, ya que desde el mismo se cuenta con una espectacular vista hacia el sector sur del lago Nahuel Huapi, la estepa patagónica, los cerros Ñireco, Carbón y Ventana y a toda la ciudad de San Carlos de Bariloche, en su mejor imagen. Actividades: \nEn Teleférico Cerro Otto se puede disfrutar de distintas actividades tanto en el interior como en el exterior, muchas de ellas con el ticket de ascenso/descenso. En el Interior: Exclusiva Confitería Giratoria, donde degustar exquisita gastronomía durante todo el día; \nGalería de Arte con calcos exactos en tamaño original de las tres obras más importantes del artista italiano M.A. Buonarroti: El David, La Piedad y El Moisés; Otto House Music: Disco y Microcine, en donde se vive la noche más divertida pero de día y en la que se proyectan distintos documentales de la región, sobre la historia de Teleférico Cerro Otto y su propietaria la Fundación Sara María Furman; vistosos locales de Merchandising y Regionales.Rincón Homenaje al creador de esta gran obra: Don Boris Furman. En el Exterior: Pistas de trineos para deslizarse por la pendiente de la montaña en época invernal, o en vistosos inflables (Otto Kart) el resto del año; Funicular de la Cumbre, único medio de transporte en la cima de la montaña; Caminatas con raquetas para nieve o trekking cuando la nieve se retira; Circuito Otto:  Puente Colgante, Laberinto del Bosque, Cabaña de los Espejos Deformantes y caminata guiada; Deck y Terrazas Panorámicas donde poder disfrutar de las espectaculares vistas del entorno  natural.",
    "highlights": [
      "Traslados desde el centro de la ciudad",
      "Ascensos en Teleférico",
      "Acceso a la Confitería Giratoria",
      "Acceso a la galería de arte",
      "Actividades opcionales en la cumbre"
    ],
    "includes": [
      "Traslado de cortesía desde el centro de Bariloche cada 40 minutos",
      "Pase ida y vuelta en Teleférico (ascenso y descenso)",
      "Acceso a la Confitería Giratoria",
      "Acceso a la Galería de Arte con réplicas de Miguel Ángel"
    ],
    "notIncludes": [
      "Actividades opcionales en la cumbre",
      "Consumiciones en la confitería giratoria"
    ],
    "additionalInfo": "*Salidas todos los días con traslados desde el centro cada 40 minutos\nDe 10:00 hs. a 16:30 hs.\n*Llevar ropa y calzado cómodo. \n*Costo del Ascenso:  Mayores $40.000.- Menores $ 20.000.- (entre 06 a 12 años) Mayores de 65 años $ 20.000.-",
    "faq": [
      {
        "question": "Se puede realizar durante todo el año?",
        "answer": "Si, opera todo el año"
      },
      {
        "question": "El traslado desde el centro a la base tiene costo?",
        "answer": "No, no tiene ningún costo"
      },
      {
        "question": "Cual es el horario del traslado?",
        "answer": "Los traslados funcionan desde la 10:00 hasta las 16:30 hs, todos los días"
      },
      {
        "question": "Se suspende por mal tiempo?",
        "answer": "Si, si las condiciones climáticas no son óptimas se puede suspender en el momento"
      },
      {
        "question": "Lo pueden realizar personas con discapacidad motora?",
        "answer": "Personas con Discapacidad y/o que pudieren requerir algún tipo de asistencia especial.\nAscenso: las personas con Certificado de cualquier tipo de discapacidad, con menores de 6 años, con muletas, bastones, etc. y embarazo avanzado, podrán ascender y disfrutar de nuestro Complejo, siempre y cuando el funcionamiento del medio de elevación sea de forma NORMAL.\nPor decisión de la Fundación Sara María Furman, el ascenso de las personas con discapacidad, con certificado, es Gratuito.\nSiendo esta una excursión de montaña, con los riesgos inherentes a la misma, las personas con discapacidad deberán ascender con un acompañante mayor de edad que no tenga restricciones.\nLos acompañantes de las personas con discapacidad pagarán una tarifa con descuento de residente, y deberán firmar un formulario donde constan las normas aplicables\nLos menores de 16 años podrán ascender con un acompañante mayor de edad.\nPOR NORMAS DE LOS MEDIOS DE TRANSPORTE DE PERSONAS POR CABLE, y al sólo efecto de la seguridad de los usuarios, EL JEFE DE ESTACIÓN/OPERACIONES DEL MEDIO DE ELEVACIÓN, podrá limitar el ascenso DE PERSONAS, en función de la condición Técnica que OBSERVE de los mismos, en relación a la situación climática y de funcionamiento del medio de elevación."
      }
    ],
    "recommendedFor": "Parejas, Familias y Grupos",
    "departureTime": "10:00 hs",
    "priceNum": 60000,
    "priceEnglish": 20000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/teleferico-cerro-otto.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "teleferico-cerro-otto-shift-1",
        "name": "Turno Mañana",
        "time": "10:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "teleferico-cerro-otto-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Cerro Otto Cable Car & Rotating Cafeteria",
        "description": "Ascend Cerro Otto in panoramic cable cars to 1,405 meters above sea level and enjoy 360-degree views from Bariloche’s iconic rotating cafeteria and art gallery.",
        "fullDetails": "One of Bariloche's most classic and accessible excursions, located just 5 km from downtown. Board panoramic red gondolas at the base station and gently glide upward for 12 minutes over native cypress and lenga forests to the summit at 1,405 meters.\n\nAt the summit complex, enter the famous Rotating Cafeteria, which turns a full 360 degrees every 20 or 40 minutes, allowing you to admire Lake Nahuel Huapi, the city of Bariloche, Lake Gutiérrez, and the towering Andes while enjoying hot chocolate, regional pastries, or a light lunch. The complex also features an art gallery with exact cast replicas of Michelangelo's masterpieces (David, Pietà, and Moses), panoramic outdoor decks, and seasonal mountain activities.",
        "highlights": [
          "Panoramic cable car ride to 1,405 meters altitude.",
          "World-famous Rotating Cafeteria with continuous 360-degree views.",
          "Breathtaking lookouts over Lake Nahuel Huapi, Bariloche, and the Andes.",
          "Art Gallery featuring exact full-scale replicas of Michelangelo’s sculptures.",
          "Complimentary shuttle service from downtown Bariloche every 40 minutes."
        ],
        "includes": [
          "Round-trip shuttle transfer from downtown Bariloche.",
          "Round-trip Cable Car ascent and descent tickets.",
          "Admission to the summit complex and Rotating Cafeteria.",
          "Access to the Michelangelo Art Gallery."
        ],
        "notIncludes": [
          "Food and drinks at the rotating cafeteria.",
          "Optional summit activities (Otto Kart, snowshoeing in winter, ziplines)."
        ],
        "departureTime": "10:00 hs"
      },
      "pt": {
        "title": "Teleférico Cerro Otto e Confeitaria Giratória",
        "description": "Suba a 1.405 metros de altitude em gôndolas panorâmicas e desfrute de vistas 360° da famosa Confeitaria Giratória e galeria de arte de Bariloche.",
        "fullDetails": "Um dos passeios mais tradicionais e encantadores de Bariloche, localizado a apenas 5 km do centro cívico. Na estação base, embarque nas famosas gôndolas vermelhas para uma subida suave e panorâmica de 12 minutos sobre florestas nativas até o cume do Cerro Otto, a 1.405 metros de altitude.\n\nNo topo, o destaque é a icônica Confeitaria Giratória, que completa uma volta lenta de 360 graus a cada 20 ou 40 minutos, permitindo apreciar o Lago Nahuel Huapi, a cidade de Bariloche, o Lago Gutiérrez e as cordilheiras andinas enquanto saboreia um chocolate quente ou delícias regionais. O complexo conta ainda com uma Galeria de Arte com réplicas exatas das esculturas de Michelangelo (David, Pietà e Moisés), mirantes ao ar livre e trilhas na montanha.",
        "highlights": [
          "Subida panorâmica de teleférico até 1.405 metros de altitude.",
          "Acesso à famosa Confeitaria Giratória com vistas panorâmicas em 360°.",
          "Mirantes espetaculares para o Lago Nahuel Huapi, Bariloche e a Cordilheira.",
          "Galeria de arte com réplicas em tamanho real das obras de Michelangelo.",
          "Traslado de cortesia partindo do centro de Bariloche a cada 40 minutos."
        ],
        "includes": [
          "Traslado de cortesia ida e volta a partir do centro da cidade.",
          "Passagem de ida e volta no Teleférico (subida e descida).",
          "Acesso ao complexo do cume e à Confeitaria Giratória.",
          "Entrada na Galeria de Arte Michelangelo."
        ],
        "notIncludes": [
          "Consumo de alimentos e bebidas na confeitaria.",
          "Atividades opcionais no topo (bóias Otto Kart, trilhas guiadas)."
        ],
        "departureTime": "10:00 hs"
      }
    },
    "priceChild": 30000,
    "childAgePolicy": "Menores hasta 12 años y mayores de 65 años"
  },
  {
    "id": "velero-el-orgulloso",
    "title": "Navegación en Velero por el Lago Nahuel Huapi (El Orgulloso)",
    "category": "Navegación",
    "season": "Todo el Año",
    "duration": "2 horas.",
    "difficulty": "Fácil",
    "image": "/images/excursiones/velero-el-orgulloso.webp",
    "description": "Navegá por las aguas del Lago Nahuel Huapi en velero y descubrí Bariloche desde una perspectiva diferente. Una experiencia tranquila que combina paisajes, navegación y una merienda a bordo.",
    "fullDetails": "Viví una experiencia de navegación a vela desde Puerto Petunia, sobre las aguas del Lago Nahuel Huapi. La travesía recorre el Brazo Campanario, bordeando la península de San Pedro y disfrutando de vistas abiertas hacia la Cordillera de los Andes.\n\nDurante dos horas, el velero navega por sectores de lago abierto y bahías tranquilas, siempre de acuerdo con las condiciones climáticas. El recorrido permite apreciar el entorno natural de la costa de Bariloche, los bosques que rodean el lago y distintos puntos panorámicos de la zona.\n\nEn una pausa de la navegación, disfrutarás de una merienda a bordo. Es una propuesta ideal para quienes buscan conocer el Nahuel Huapi de una forma diferente, relajada y cercana a la naturaleza.",
    "highlights": [
      "Navegarás a vela por el Lago Nahuel Huapi.",
      "Recorrerás el Brazo Campanario.",
      "Disfrutarás vistas de la península de San Pedro y el entorno andino.",
      "Harás una pausa para compartir una merienda a bordo."
    ],
    "includes": [
      "Navegación en velero por el Lago Nahuel Huapi.",
      "Tripulación profesional.",
      "Merienda a bordo."
    ],
    "notIncludes": [
      "Traslado hasta Puerto Petunia.",
      "Gastos personales."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Encuentro en Puerto Petunia.\n• Embarque.\n• Navegación por Brazo Campanario.\n• Merienda a bordo.\n• Regreso a Puerto Petunia.\n• Navegación en Velero por el Lago Nahuel Huapi El Orgulloso\n\nRECOMENDACIONES:\n• Llevar ropa cómoda y abrigo o cortaviento.\n• Se recomienda protector solar, lentes de sol y gorro.\n• La navegación está sujeta a condiciones climáticas y de seguridad.\n\nDATOS DE LA EXPERIENCIA:\n• Modalidad: navegación a vela.\n• Duración: 2 horas.\n• Punto de salida: Puerto Petunia, Av. Bustillo km 13.500.\n• Ubicación: Lago Nahuel Huapi, Bariloche.\n• Traslado: no incluido.\n• Temporada: todo el año, sujeto a condiciones climáticas.",
    "faq": [
      {
        "question": "Que debo llevar a la excursión?",
        "answer": "Ropa, Calzado Cómodo, Traje de baño, Protector Solar, Campera ò Rompeviento"
      },
      {
        "question": "Es necesario tener experiencia previa?",
        "answer": "No, no es necesario tener experiencia en este paseo.\nP : Incluye alguna comida o snacks ?\nR : Si , incluye infusiones con Snacks"
      },
      {
        "question": "La excursión se suspende por condiciones climáticas?",
        "answer": "Si, esta excursión puede suspenderse con antelación o sobre la partida por condiciones adversas para la navegación"
      },
      {
        "question": "Las embarcaciones cuentan con seguros y habilitaciones correspondientes?",
        "answer": "Si, Nuestros barcos se encuentran con todas las habilitaciones correspondientes, tanto de Parques Nacionales como de Prefectura Naval Argentina.  Así mismo contamos con todos los seguros que requieren las autoridades."
      },
      {
        "question": "Que capacidad tiene el velero?",
        "answer": "06 Pasajeros y 02 Tripulantes \nP : Incluye alguna comida o snacks ?\nR : Si , incluye infusiones con Snacks"
      },
      {
        "question": "Se puede llevar cámaras fotográficas?",
        "answer": "Sí, se puede, hay lugares muy lindos para fotografiar"
      }
    ],
    "recommendedFor": "Parejas, Familias y Grupos",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 70000,
    "priceEnglish": 60000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/velero-el-orgulloso.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "velero-el-orgulloso-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "velero-el-orgulloso-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Sailing on Nahuel Huapi Lake (El Orgulloso)",
        "description": "Sail the waters of Nahuel Huapi Lake and discover Bariloche from a different perspective. A relaxed experience that combines scenery, sailing and an afternoon snack on board.",
        "fullDetails": "Enjoy a sailing experience from Puerto Petunia, on the waters of Nahuel Huapi Lake. The trip follows the Campanario Arm, along the San Pedro peninsula, with open views toward the Andes Mountains.\n\nFor two hours, the sailboat travels through areas of open lake and calm bays, always according to weather conditions. The route lets you appreciate the natural setting of the Bariloche shoreline, the forests surrounding the lake and various scenic points in the area.\n\nDuring a pause in the sailing, you will enjoy an afternoon snack on board. It is an ideal choice for those looking to experience Nahuel Huapi in a different, relaxed way, close to nature.",
        "highlights": [
          "You will sail on Nahuel Huapi Lake.",
          "You will travel along the Campanario Arm.",
          "You will enjoy views of the San Pedro peninsula and the Andean surroundings.",
          "You will pause to share an afternoon snack on board."
        ],
        "includes": [
          "Sailing on Nahuel Huapi Lake.",
          "Professional crew.",
          "Afternoon snack on board."
        ],
        "notIncludes": [
          "Transfer to Puerto Petunia.",
          "Personal expenses."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "Navegação de Veleiro pelo Lago Nahuel Huapi (El Orgulloso)",
        "description": "Navegue pelas águas do Lago Nahuel Huapi de veleiro e descubra Bariloche a partir de uma perspectiva diferente. Uma experiência tranquila que combina paisagens, navegação e um lanche a bordo.",
        "fullDetails": "Viva uma experiência de navegação a vela a partir de Puerto Petunia, sobre as águas do Lago Nahuel Huapi. A travessia percorre o Brazo Campanario, margeando a península de San Pedro e desfrutando de vistas abertas para a Cordilheira dos Andes.\n\nDurante duas horas, o veleiro navega por trechos de lago aberto e baías tranquilas, sempre de acordo com as condições climáticas. O percurso permite apreciar o entorno natural da costa de Bariloche, os bosques que cercam o lago e diferentes pontos panorâmicos da região.\n\nEm uma pausa da navegação, você desfrutará de um lanche a bordo. É uma proposta ideal para quem busca conhecer o Nahuel Huapi de uma forma diferente, relaxada e próxima da natureza.",
        "highlights": [
          "Você navegará a vela pelo Lago Nahuel Huapi.",
          "Você percorrerá o Brazo Campanario.",
          "Você aproveitará vistas da península de San Pedro e do entorno andino.",
          "Você fará uma pausa para compartilhar um lanche a bordo."
        ],
        "includes": [
          "Navegação de veleiro pelo Lago Nahuel Huapi.",
          "Tripulação profissional.",
          "Lanche a bordo."
        ],
        "notIncludes": [
          "Traslado até Puerto Petunia.",
          "Despesas pessoais."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    }
  },
  {
    "id": "villa-la-angostura-y-cerro-bayo",
    "title": "Villa La Angostura y Cerro Bayo",
    "category": "Invierno",
    "season": "Todo el Año",
    "duration": "día completo.",
    "difficulty": "Fácil",
    "image": "/images/excursiones/villa-la-angostura-y-cerro-bayo.webp",
    "description": "Conocé Villa La Angostura, uno de los pueblos de montaña más encantadores de la Patagonia, y descubrí los paisajes del Cerro Bayo. Una excursión de día completo entre lagos, bosques, arquitectura andina y vistas inolvidables de la Cordillera.",
    "fullDetails": "Villa La Angostura y Cerro Bayo es una excursión de día completo que combina paisajes patagónicos, pueblos de montaña y vistas de la Cordillera de los Andes. El recorrido parte desde Bariloche por la Ruta Nacional 40, bordeando el lago Nahuel Huapi y atravesando entornos de bosque nativo y montaña.\n\nAl llegar a Villa La Angostura, tendrás tiempo para conocer su centro, reconocido por su arquitectura, sus comercios, su gastronomía y su ambiente tranquilo. La localidad se encuentra rodeada de lagos, bosques y montañas, lo que la convierte en uno de los destinos más atractivos de la región.\n\nEl paseo continúa hacia Cerro Bayo, el centro de ski de Villa La Angostura. Allí podrás disfrutar del entorno, contemplar las vistas hacia el lago Nahuel Huapi y la Cordillera, y optar por ascender en los medios de elevación habilitados.\n\nEs una propuesta ideal para quienes desean descubrir la belleza de Villa La Angostura y vivir una experiencia de montaña durante su estadía en Bariloche.",
    "highlights": [
      "Recorrerás la Ruta Nacional 40 junto al lago Nahuel Huapi.",
      "Conocerás Villa La Angostura y su arquitectura de montaña.",
      "Tendrás tiempo libre para caminar por el centro y disfrutar de sus comercios o gastronomía.",
      "Visitarás Cerro Bayo, uno de los centros de ski  más reconocidos de la región.",
      "Disfrutarás paisajes de lagos, bosques y Cordillera.",
      "Podrás realizar opcionalmente un ascenso en medios de elevación habilitados."
    ],
    "includes": [
      "Traslado ida y vuelta desde Bariloche.",
      "Guía de turismo.",
      "Visita a Villa La Angostura.",
      "Tiempo libre en el centro de la localidad.",
      "Visita al área de Cerro Bayo."
    ],
    "notIncludes": [
      "Ascenso en medios de elevación en Cerro Bayo.",
      "Comidas y bebidas.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Salida desde Bariloche por la mañana.\n• Recorrido por la Ruta Nacional 40, con vistas del lago Nahuel Huapi y paisajes de montaña.\n• Llegada a Villa La Angostura.\n• Tiempo libre para recorrer el centro de la localidad, disfrutar de la gastronomía y conocer su arquitectura característica.\n• Traslado hacia Cerro Bayo.\n• Tiempo libre para disfrutar del paisaje de montaña y posibilidad de realizar el ascenso opcional en medios de elevación, sujeto a disponibilidad y condiciones operativas.\n• Regreso a Bariloche por la tarde.\n• El orden de las paradas y los tiempos puede variar por razones climáticas, de tránsito u operativas.\n• Villa La Angostura y Cerro Bayo\n\nRECOMENDACIONES:\n• Usar calzado cómodo y ropa adecuada al clima.\n• Llevar abrigo; las temperaturas pueden variar en la montaña.\n• Llevar agua, protector solar, anteojos de sol y cámara fotográfica.\n• Llevar dinero o un medio de pago para almuerzo y consumos personales.\n• Consultar previamente la disponibilidad de los medios de elevación en Cerro Bayo.\n• El ascenso es opcional y se abona por separado.\n\nDATOS DE LA EXPERIENCIA:\n• Duración aproximada: día completo.\n• Modalidad: servicio regular o privado.\n• Temporada: de Junio a Septiembre\n• Dificultad: baja.\n• Actividad física: baja, con caminatas cortas y opcionales.\n• Público recomendado: familias, parejas, grupos y personas de todas las edades.",
    "faq": [
      {
        "question": "Cuales son los horarios de la excursión?",
        "answer": "Sale a las 08:30 am y regresa 18:00 pm"
      },
      {
        "question": "Opera todo el año?",
        "answer": "No, únicamente de Junio a Septiembre"
      },
      {
        "question": "Opera todos los días?",
        "answer": "Si, opera todos los días"
      },
      {
        "question": "Cuantos kilómetros se recorren en total ?",
        "answer": "Se recorren aproximadamente 200  kmts en el día"
      },
      {
        "question": "Incluye almuerzo?",
        "answer": "No, no incluye almuerzo"
      },
      {
        "question": "Se visita el Cerro Bayo ?",
        "answer": "Si, se visita"
      },
      {
        "question": "Esta incluido el ascenso a la cumbre del Cerro Bayo ?",
        "answer": "No , No está Incluido ( el valor varía de acuerdo a las fechas)"
      },
      {
        "question": "Que actividades se pueden desarrollar en la visita al Cerro Bayo ?",
        "answer": "Se puede visitar la cumbre como visitante peatón , jugar en el aérea de los trineos y si bien el tiempo que visitamos el cerro Bayo, es acotado, se puede esquiar o practicar Snowboard"
      }
    ],
    "recommendedFor": "familias, parejas, grupos y personas de todas las edades.",
    "departureTime": "08:30 hs / 14:00 hs",
    "priceNum": 90000,
    "priceEnglish": 100000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/villa-la-angostura-y-cerro-bayo.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "villa-la-angostura-y-cerro-bayo-shift-1",
        "name": "Turno Mañana",
        "time": "08:30 hs / 14:00 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "villa-la-angostura-y-cerro-bayo-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Villa La Angostura and Cerro Bayo",
        "description": "Discover Villa La Angostura, one of the most charming mountain villages in Patagonia, and explore the landscapes of Cerro Bayo. A full-day excursion among lakes, forests, Andean architecture and unforgettable views of the mountain range.",
        "fullDetails": "Villa La Angostura and Cerro Bayo is a full-day excursion that combines Patagonian landscapes, mountain villages and views of the Andes Mountains. The route leaves Bariloche on National Route 40, following Nahuel Huapi Lake and passing through native forest and mountain settings.\n\nUpon arriving in Villa La Angostura, you will have time to explore its center, known for its architecture, shops, dining and relaxed atmosphere. The town is surrounded by lakes, forests and mountains, making it one of the most attractive destinations in the region.\n\nThe tour continues to Cerro Bayo, the ski resort of Villa La Angostura. There you can enjoy the surroundings, take in the views of Nahuel Huapi Lake and the mountain range, and choose to ride the available lifts.\n\nIt is an ideal choice for those who want to discover the beauty of Villa La Angostura and have a mountain experience during their stay in Bariloche.",
        "highlights": [
          "You will travel along National Route 40 beside Nahuel Huapi Lake.",
          "You will see Villa La Angostura and its mountain architecture.",
          "You will have free time to stroll through the town center and enjoy its shops and dining.",
          "You will visit Cerro Bayo, one of the best-known ski resorts in the region.",
          "You will enjoy landscapes of lakes, forests and mountains.",
          "You can optionally ride the available lifts."
        ],
        "includes": [
          "Round-trip transfer from Bariloche.",
          "Tour guide.",
          "Visit to Villa La Angostura.",
          "Free time in the town center.",
          "Visit to the Cerro Bayo area."
        ],
        "notIncludes": [
          "Lift rides at Cerro Bayo.",
          "Meals and drinks.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      },
      "pt": {
        "title": "Villa La Angostura e Cerro Bayo",
        "description": "Conheça Villa La Angostura, um dos povoados de montanha mais encantadores da Patagônia, e descubra as paisagens do Cerro Bayo. Uma excursão de dia inteiro entre lagos, bosques, arquitetura andina e vistas inesquecíveis da Cordilheira.",
        "fullDetails": "Villa La Angostura e Cerro Bayo é uma excursão de dia inteiro que combina paisagens patagônicas, povoados de montanha e vistas da Cordilheira dos Andes. O percurso parte de Bariloche pela Rota Nacional 40, margeando o Lago Nahuel Huapi e atravessando cenários de bosque nativo e montanha.\n\nAo chegar a Villa La Angostura, você terá tempo para conhecer seu centro, reconhecido por sua arquitetura, seus comércios, sua gastronomia e seu ambiente tranquilo. A localidade é cercada de lagos, bosques e montanhas, o que a torna um dos destinos mais atraentes da região.\n\nO passeio continua até o Cerro Bayo, o centro de esqui de Villa La Angostura. Ali você poderá aproveitar o entorno, contemplar as vistas para o Lago Nahuel Huapi e a Cordilheira, e optar por subir nos meios de elevação em funcionamento.\n\nÉ uma proposta ideal para quem deseja descobrir a beleza de Villa La Angostura e viver uma experiência de montanha durante sua estadia em Bariloche.",
        "highlights": [
          "Você percorrerá a Rota Nacional 40 ao lado do Lago Nahuel Huapi.",
          "Você conhecerá Villa La Angostura e sua arquitetura de montanha.",
          "Você terá tempo livre para caminhar pelo centro e aproveitar seus comércios ou sua gastronomia.",
          "Você visitará o Cerro Bayo, um dos centros de esqui mais reconhecidos da região.",
          "Você aproveitará paisagens de lagos, bosques e Cordilheira.",
          "Você poderá fazer opcionalmente uma subida nos meios de elevação em funcionamento."
        ],
        "includes": [
          "Traslado de ida e volta desde Bariloche.",
          "Guia de turismo.",
          "Visita a Villa La Angostura.",
          "Tempo livre no centro da localidade.",
          "Visita à área do Cerro Bayo."
        ],
        "notIncludes": [
          "Subida nos meios de elevação do Cerro Bayo.",
          "Refeições e bebidas.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "08:30 hs / 14:00 hs"
      }
    }
  },
  {
    "id": "winter-park",
    "title": "Winter Park — Escuela de Esquí y Parque de Nieve",
    "category": "Invierno",
    "season": "Invierno",
    "duration": "Día Completo (8h)",
    "difficulty": "Fácil",
    "image": "/images/excursiones/winter-park.webp",
    "description": "Escuela de esquí exclusiva para principiantes y familias en Cerro Otto. Pistas suaves, clases personalizadas y garantía de nieve.",
    "fullDetails": "El cerro Otto\nse prepara de la mejor manera para el invierno que ya llegó. Una de las\nopciones que ofrece es Winter Park, sobre su ladera sur, en el complejo Piedras\nBlancas.\n\nWinter Park,\nubicado a sólo cinco kilómetros del Centro Cívico y en medio de un paisaje\nincomparable, rodeado de lengas y cipreses, cuenta con tres pistas de esquí\nalpino con leves pendientes pensadas para principiantes y para esquiadores\nrecién iniciados. \n\nAdemás, tiene\ndos medios de elevación, un pisanieve y cuatro máquinas que generan nieve\nartificial, lo que asegura un invierno a pura actividad todos los días.\n\nSe trata de\nuna excelente opción para los turistas y residentes de la ciudad que quieran\naprender los secretos del esquí. Al mismo tiempo es un lugar ideal y tranquilo\npara disfrutar en familia. Es importante señalar que cualquiera puede\nintentarlo, ya que las clases se imparten tanto a niños como adultos, de forma\ngrupal e individual.",
    "highlights": [
      "Cerro Otto",
      "Winter Park",
      "Piedras Blancas",
      "Escuela de esquí para principiantes",
      "Pistas de esquí alpino"
    ],
    "includes": [
      "Equipo de esquí completo (tablas, botas y bastones)",
      "Clase de esquí de 2 horas con instructor profesional",
      "Pase de medios de elevación de medio día"
    ],
    "notIncludes": [
      "Ropa de nieve",
      "Comidas"
    ],
    "additionalInfo": "*Valor clase colectiva- hasta 8 pax- \n*Traslado- \n*Horario de traslados:  8:30 a 12:30 hs / 12:30 a 18:00 hs",
    "faq": [
      {
        "question": "¿Incluye comidas?",
        "answer": "No, no incluye"
      },
      {
        "question": "¿Es necesario llevar ropa de nieve?",
        "answer": "Sí, ropa de nieve, impermeable y abrigada"
      },
      {
        "question": "¿Se puede conectar con actividades de piedras blancas?",
        "answer": "Sí, se puede conectar"
      },
      {
        "question": "¿Se suspende por lluvia?",
        "answer": "No, no se suspende"
      }
    ],
    "recommendedFor": "Parejas, Familias y Grupos",
    "departureTime": "12:30 hs",
    "priceNum": 260000,
    "priceEnglish": 150000,
    "hasEnglishGuide": false,
    "isPublished": true,
    "gallery": [
      "/images/excursiones/winter-park.webp"
    ],
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "shifts": [
      {
        "id": "winter-park-shift-1",
        "name": "Turno Mañana",
        "time": "12:30 hs",
        "totalCapacity": 16,
        "availableSpots": 6,
        "enabled": true
      },
      {
        "id": "winter-park-shift-2",
        "name": "Turno Tarde",
        "time": "14:30 hs",
        "totalCapacity": 16,
        "availableSpots": 11,
        "enabled": true
      }
    ],
    "translations": {
      "en": {
        "title": "Winter Park — Beginner Ski School & Snow Fun",
        "description": "Learn to ski in a friendly, uncrowded alpine setting on Cerro Otto with gentle beginner slopes, dedicated instructors, and snowmaking guarantees.",
        "fullDetails": "Located on the southern slopes of Cerro Otto within the Piedras Blancas mountain complex, Winter Park is Bariloche's premier boutique ski center specifically designed for beginners and families taking their very first steps on snow.\n\nSurrounded by ancient lenga and cypress forests just 5 km from downtown Bariloche, Winter Park features gentle, wide slopes, two dedicated surface ski lifts, snow grooming machines, and artificial snowmaking cannons that ensure excellent snow coverage throughout the winter season. Qualified instructors provide patient, personalized 2-hour group or private lessons, making learning to ski safe, easy, and fun for all ages without the crowds of larger ski resorts.",
        "highlights": [
          "Specialized beginner-friendly ski center on Cerro Otto.",
          "Gentle, safe slopes with dedicated surface lifts.",
          "2-hour ski lesson with certified professional instructors.",
          "Complete ski equipment rental included (skis, boots, poles).",
          "Ideal for children, adults, and families experiencing snow for the first time."
        ],
        "includes": [
          "Complete ski gear rental (skis, boots, poles).",
          "2-hour beginner ski lesson in small groups.",
          "Half-day ski lift pass at Winter Park.",
          "Access to beginner slope facilities."
        ],
        "notIncludes": [
          "Winter clothing (waterproof jacket, pants, gloves, goggles).",
          "Meals and drinks.",
          "Round-trip transfers to Cerro Otto base (available upon request)."
        ],
        "departureTime": "12:30 hs"
      },
      "pt": {
        "title": "Winter Park — Escola de Esqui para Iniciantes e Parque de Neve",
        "description": "Aprenda a esquiar em um ambiente tranquilo e exclusivo no Cerro Otto, com pistas suaves para iniciantes, instrutores dedicados e garantia de neve.",
        "fullDetails": "Situado na encosta sul do Cerro Otto, junto ao complexo Piedras Blancas, o Winter Park é o parque de neve ideal em Bariloche para quem deseja ter seu primeiro contato com o esqui alpino em um ambiente tranquilo, seguro e sem o ritmo agitado dos grandes centros de esqui.\n\nA apenas 5 km do centro da cidade, o complexo conta com pistas de inclinação suave projetadas especialmente para quem nunca esquiou, dois meios de elevação próprios, máquinas de pisar neve e canhões de neve artificial que garantem ótimas condições durante todo o inverno. Os experientes instrutores ministram aulas de 2 horas para adultos e crianças, garantindo um aprendizado prazeroso, divertido e com total segurança.",
        "highlights": [
          "Parque exclusivo para iniciantes e famílias no Cerro Otto.",
          "Pistas suaves e seguras com meios de elevação exclusivos.",
          "Aula de esqui de 2 horas com instrutores profissionais certificados.",
          "Aluguel de equipamento completo de esqui incluso (esquis, botas e bastões).",
          "Perfeito para quem quer aprender a esquiar de maneira divertida e sem estresse."
        ],
        "includes": [
          "Equipamento completo de esqui (esquis, botas e bastões).",
          "Aula de esqui para iniciantes de 2 horas.",
          "Passe de meio dia para os meios de elevação do Winter Park.",
          "Acesso às pistas exclusivas do complexo."
        ],
        "notIncludes": [
          "Roupas impermeáveis de neve (jaqueta, calça, luvas e óculos).",
          "Refeições e bebidas.",
          "Traslado até a montanha (opcional sob consulta)."
        ],
        "departureTime": "12:30 hs"
      }
    }
  },
  {
    "id": "circuito-chico-y-colonia-suiza",
    "title": "Circuito Chico y Colonia Suiza",
    "category": "Tradicional",
    "season": "Todo el Año",
    "duration": "día completo.",
    "difficulty": "Fácil",
    "image": "/images/excursiones/circuito-chico.webp",
    "description": "Descubrí los paisajes más emblemáticos de Bariloche y el encanto de Colonia Suiza en una excursión de día completo. Recorré lagos, bosques y miradores, realizá una parada en el Cerro Campanario y conocé la histórica Capilla San Eduardo, con vistas hacia el Hotel Llao Llao.",
    "fullDetails": "Circuito Chico y Colonia Suiza reúne en una sola jornada dos de las experiencias más representativas de Bariloche: sus paisajes clásicos de montaña y el encanto de su primer asentamiento europeo.\n\nLa excursión comienza por la Avenida Bustillo, bordeando el lago Nahuel Huapi y atravesando un entorno de bosques, bahías y montañas. Se realiza una parada en el Cerro Campanario, donde quienes lo deseen podrán ascender opcionalmente en aerosilla para disfrutar de una de las vistas panorámicas más reconocidas de la ciudad.\n\nEl recorrido continúa hacia la zona de Llao Llao, Puerto Pañuelo y la Capilla San Eduardo. Allí se realiza una parada para contemplar el Hotel Llao Llao, el lago Nahuel Huapi y el entorno natural que caracteriza a esta región. Más adelante, el Punto Panorámico ofrece una de las postales más buscadas de Bariloche, con vistas al lago Moreno, la península Llao Llao y las montañas andinas.\n\nLuego, la excursión se dirige a Colonia Suiza, un pintoresco pueblo de montaña fundado por inmigrantes europeos a fines del siglo XIX. Tendrás tiempo libre para caminar por sus calles, conocer sus construcciones tradicionales, visitar ferias de artesanos y disfrutar de la gastronomía regional. Según el día de visita, también podrás encontrar la tradicional preparación del curanto.\n\nEs una propuesta ideal para quienes desean combinar naturaleza, historia, cultura y tiempo libre en uno de los rincones más auténticos de Bariloche.",
    "highlights": [
      "Recorrerás la Avenida Bustillo junto al lago Nahuel Huapi.",
      "Harás una parada en el Cerro Campanario, con posibilidad de ascenso opcional en aerosilla.",
      "Conocerás la zona de Llao Llao, Puerto Pañuelo y la Capilla San Eduardo.",
      "Disfrutarás una parada con vista al Hotel Llao Llao y su entorno.",
      "Visitarás el Punto Panorámico, con vistas al lago Moreno y la península Llao Llao.",
      "Tendrás tiempo libre para recorrer Colonia Suiza, sus ferias y propuestas gastronómicas."
    ],
    "includes": [
      "Traslado durante todo el recorrido.",
      "Guía de turismo.",
      "Paradas panorámicas previstas en el itinerario.",
      "Tiempo libre en Colonia Suiza."
    ],
    "notIncludes": [
      "Ascenso en aerosilla al Cerro Campanario.",
      "Comidas y bebidas.",
      "Consumos en Colonia Suiza.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Salida desde Bariloche e inicio del recorrido por la Avenida Bustillo, bordeando el lago Nahuel Huapi.\n• Paso por Playa Bonita y parada en el Cerro Campanario. Tiempo disponible para realizar, de manera opcional, el ascenso en aerosilla.\n• Continuación hacia la zona de Llao Llao, rodeada de bosques, lagos y montañas.\n• Parada en la Capilla San Eduardo, con vistas al Hotel Llao Llao, Puerto Pañuelo y el lago Nahuel Huapi.\n• Parada en el Punto Panorámico para contemplar el lago Moreno, la península Llao Llao y el paisaje andino.\n• Traslado hacia Colonia Suiza.\n• Tiempo libre para recorrer el pueblo, visitar ferias artesanales, almorzar o probar productos regionales.\n• Regreso a Bariloche.\n• El orden de las paradas y los tiempos puede variar por razones climáticas u operativas.\n• Circuito Chico y Colonia Suiza\n\nRECOMENDACIONES:\n• Usar calzado cómodo, apto para caminar por calles de montaña.\n• Llevar abrigo y ropa adecuada al clima durante todo el año.\n• Llevar agua, protector solar, anteojos de sol y cámara fotográfica.\n• Llevar dinero o un medio de pago para consumos personales en Colonia Suiza.\n• Consultar previamente horarios, días de salida y punto de encuentro.\n• La disponibilidad de ferias, restaurantes y curanto depende del día de visita y de la operación de cada establecimiento.\n\nDATOS DE LA EXPERIENCIA:\n• Duración aproximada: día completo.\n• Modalidad: servicio regular o privado.\n• Temporada: todo el año.\n• Dificultad: baja.\n• Actividad física: baja, con caminatas cortas y opcionales.\n• Público recomendado: familias, parejas, grupos y personas de todas las edades.\n• Ascenso al Cerro Campanario: opcional y abonado por separado.",
    "recommendedFor": "familias, parejas, grupos y personas de todas las edades.",
    "departureTime": "09:00 hs",
    "priceNum": 90000,
    "shifts": [
      {
        "id": "circuito-chico-y-colonia-suiza-shift-1",
        "name": "Turno Mañana",
        "time": "09:00 hs",
        "totalCapacity": 18,
        "availableSpots": 18,
        "enabled": true
      },
      {
        "id": "circuito-chico-y-colonia-suiza-shift-2",
        "name": "Turno Tarde",
        "time": "14:00 hs",
        "totalCapacity": 18,
        "availableSpots": 18,
        "enabled": true
      }
    ],
    "gallery": [
      "/images/excursiones/circuito-chico.webp"
    ],
    "isPublished": true,
    "priceEnglish": 45000,
    "hasEnglishGuide": false,
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "translations": {
      "en": {
        "title": "Circuito Chico and Colonia Suiza",
        "description": "Discover the most emblematic landscapes of Bariloche and the charm of Colonia Suiza on a full-day excursion. Explore lakes, forests and viewpoints, stop at Cerro Campanario and visit the historic San Eduardo Chapel, with views of the Llao Llao Hotel.",
        "fullDetails": "Circuito Chico and Colonia Suiza brings together, in a single day, two of Bariloche's most representative experiences: its classic mountain landscapes and the charm of its first European settlement.\n\nThe excursion begins on Avenida Bustillo, following Nahuel Huapi Lake through a setting of forests, bays and mountains. There is a stop at Cerro Campanario, where those who wish can optionally take the chairlift up to enjoy one of the city's best-known panoramic views.\n\nThe tour continues to the Llao Llao area, Puerto Pañuelo and San Eduardo Chapel. There is a stop here to take in the Llao Llao Hotel, Nahuel Huapi Lake and the natural surroundings that characterize this region. Further along, the Punto Panorámico viewpoint offers one of Bariloche's most sought-after postcard views, overlooking Moreno Lake, the Llao Llao peninsula and the Andean mountains.\n\nThe excursion then heads to Colonia Suiza, a picturesque mountain village founded by European immigrants in the late nineteenth century. You will have free time to stroll its streets, see its traditional buildings, visit artisan fairs and enjoy regional cuisine. Depending on the day of your visit, you may also find the traditional curanto, a regional dish cooked underground.\n\nIt is an ideal choice for those who want to combine nature, history, culture and free time in one of the most authentic corners of Bariloche.",
        "highlights": [
          "You will travel along Avenida Bustillo beside Nahuel Huapi Lake.",
          "You will stop at Cerro Campanario, with the option of taking the chairlift up.",
          "You will see the Llao Llao area, Puerto Pañuelo and San Eduardo Chapel.",
          "You will enjoy a stop with a view of the Llao Llao Hotel and its surroundings.",
          "You will visit the Punto Panorámico viewpoint, with views of Moreno Lake and the Llao Llao peninsula.",
          "You will have free time to explore Colonia Suiza, its fairs and its dining options."
        ],
        "includes": [
          "Transportation throughout the entire tour.",
          "Tour guide.",
          "Scenic stops included in the itinerary.",
          "Free time in Colonia Suiza."
        ],
        "notIncludes": [
          "Chairlift ride up Cerro Campanario.",
          "Meals and drinks.",
          "Purchases in Colonia Suiza.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "09:00 hs"
      },
      "pt": {
        "title": "Circuito Chico e Colonia Suiza",
        "description": "Descubra as paisagens mais emblemáticas de Bariloche e o encanto de Colonia Suiza em uma excursão de dia inteiro. Percorra lagos, bosques e mirantes, faça uma parada no Cerro Campanario e conheça a histórica Capela San Eduardo, com vistas para o Hotel Llao Llao.",
        "fullDetails": "O Circuito Chico e Colonia Suiza reúne em um só dia duas das experiências mais representativas de Bariloche: suas paisagens clássicas de montanha e o encanto do seu primeiro povoado europeu.\n\nA excursão começa pela Avenida Bustillo, margeando o Lago Nahuel Huapi e atravessando um cenário de bosques, baías e montanhas. Faz-se uma parada no Cerro Campanario, onde quem desejar poderá subir opcionalmente de teleférico para desfrutar de uma das vistas panorâmicas mais conhecidas da cidade.\n\nO percurso continua em direção à região de Llao Llao, Puerto Pañuelo e à Capela San Eduardo. Ali é feita uma parada para contemplar o Hotel Llao Llao, o Lago Nahuel Huapi e o entorno natural que caracteriza esta região. Mais adiante, o Punto Panorámico oferece um dos cartões-postais mais procurados de Bariloche, com vistas para o Lago Moreno, a península de Llao Llao e as montanhas andinas.\n\nEm seguida, a excursão segue para Colonia Suiza, um pitoresco povoado de montanha fundado por imigrantes europeus no final do século XIX. Você terá tempo livre para caminhar por suas ruas, conhecer suas construções tradicionais, visitar feiras de artesãos e desfrutar da gastronomia regional. Dependendo do dia da visita, também poderá encontrar o tradicional curanto, um preparo típico da região cozido sob a terra.\n\nÉ uma proposta ideal para quem deseja combinar natureza, história, cultura e tempo livre em um dos cantos mais autênticos de Bariloche.",
        "highlights": [
          "Você percorrerá a Avenida Bustillo ao lado do Lago Nahuel Huapi.",
          "Você fará uma parada no Cerro Campanario, com possibilidade de subida opcional de teleférico.",
          "Você conhecerá a região de Llao Llao, Puerto Pañuelo e a Capela San Eduardo.",
          "Você aproveitará uma parada com vista para o Hotel Llao Llao e seu entorno.",
          "Você visitará o Punto Panorámico, com vistas para o Lago Moreno e a península de Llao Llao.",
          "Você terá tempo livre para conhecer Colonia Suiza, suas feiras e suas opções gastronômicas."
        ],
        "includes": [
          "Traslado durante todo o percurso.",
          "Guia de turismo.",
          "Paradas panorâmicas previstas no roteiro.",
          "Tempo livre em Colonia Suiza."
        ],
        "notIncludes": [
          "Subida de teleférico ao Cerro Campanario.",
          "Refeições e bebidas.",
          "Consumos em Colonia Suiza.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "09:00 hs"
      }
    }
  },
  {
    "id": "colonia-suiza",
    "title": "Colonia Suiza",
    "category": "Tradicional",
    "season": "Todo el Año",
    "duration": "4 horas.",
    "difficulty": "Fácil",
    "image": "/images/excursiones/circuito-chico.webp",
    "description": "Descubrí uno de los rincones más auténticos de Bariloche en una excursión de medio día a Colonia Suiza, el primer asentamiento europeo de la Patagonia. Recorré sus calles de montaña, conocé su historia, visitá ferias, disfrutá propuestas gastronómicas locales y admir á los paisajes de bosque que rodean este tradicional pueblo.",
    "fullDetails": "A pocos kilómetros de Bariloche se encuentra Colonia Suiza, un pintoresco pueblo de montaña fundado por inmigrantes europeos a fines del siglo XIX. Esta excursión de medio día propone descubrir una faceta diferente de la ciudad, donde la historia de sus primeros pobladores se combina con paisajes de bosque, arquitectura tradicional y una atmósfera relajada.\n\nAl llegar, tendrás tiempo libre para recorrer sus calles, observar las construcciones típicas, visitar ferias de artesanos y conocer productos regionales. También podrás disfrutar de las propuestas gastronómicas del lugar en restaurantes, cervecerías o puestos tradicionales. Según el día de visita y la operación de cada establecimiento, es posible encontrar el curanto, una preparación típica de la región cocida bajo tierra.\n\nColonia Suiza es una experiencia ideal para quienes buscan un paseo tranquilo, con identidad local, naturaleza y tiempo para disfrutar a su propio ritmo.",
    "highlights": [
      "Visitarás Colonia Suiza, el primer asentamiento europeo de la Patagonia.",
      "Conocerás la historia y las tradiciones de este pueblo de montaña.",
      "Recorrerás sus calles y construcciones típicas.",
      "Visitarás ferias de artesanos y comercios locales.",
      "Disfrutarás propuestas gastronómicas regionales.",
      "Admirarás los paisajes de bosque que rodean al pueblo."
    ],
    "includes": [
      "Traslado ida y vuelta desde Bariloche.",
      "Guía de turismo.",
      "Tiempo libre en Colonia Suiza."
    ],
    "notIncludes": [
      "Comidas y bebidas.",
      "Curanto u otros consumos gastronómicos.",
      "Compras en ferias, comercios o puestos de artesanos.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Salida desde Bariloche a las 11:00 hs.\n• Traslado hacia Colonia Suiza.\n• Llegada al pueblo e introducción sobre su historia y sus primeros pobladores.\n• Tiempo libre para recorrer las calles, visitar ferias, conocer comercios locales y disfrutar de la gastronomía regional.\n• Regreso hacia Bariloche.\n• Llegada estimada a las 15:00 hs.\n• Los tiempos y el orden del recorrido pueden variar por razones climáticas u operativas.\n• Colonia Suiza\n\nRECOMENDACIONES:\n• Usar calzado cómodo para caminar.\n• Llevar abrigo y ropa adecuada al clima.\n• Llevar agua, protector solar, anteojos de sol y cámara fotográfica.\n• Llevar dinero o un medio de pago para consumos personales.\n• Consultar previamente la disponibilidad de curanto, ferias y restaurantes para el día de la excursión.\n\nDATOS DE LA EXPERIENCIA:\n• Duración: 4 horas.\n• Horario: de 11:00 a 15:00 hs.\n• Modalidad: servicio regular o privado.\n• Temporada: todo el año.\n• Dificultad: baja.\n• Actividad física: baja, con caminatas cortas y opcionales.\n• Público recomendado: familias, parejas, grupos y personas de todas las edades.",
    "recommendedFor": "familias, parejas, grupos y personas de todas las edades.",
    "departureTime": "09:00 hs",
    "priceNum": 45000,
    "shifts": [
      {
        "id": "colonia-suiza-shift-1",
        "name": "Turno Mañana",
        "time": "09:00 hs",
        "totalCapacity": 18,
        "availableSpots": 18,
        "enabled": true
      },
      {
        "id": "colonia-suiza-shift-2",
        "name": "Turno Tarde",
        "time": "14:00 hs",
        "totalCapacity": 18,
        "availableSpots": 18,
        "enabled": true
      }
    ],
    "gallery": [
      "/images/excursiones/circuito-chico.webp"
    ],
    "isPublished": true,
    "priceEnglish": 30000,
    "hasEnglishGuide": false,
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "translations": {
      "en": {
        "title": "Colonia Suiza",
        "description": "Discover one of the most authentic corners of Bariloche on a half-day excursion to Colonia Suiza, the first European settlement in Patagonia. Stroll its mountain streets, learn about its history, visit fairs, enjoy local dining and admire the forest landscapes surrounding this traditional village.",
        "fullDetails": "A few kilometers from Bariloche lies Colonia Suiza, a picturesque mountain village founded by European immigrants in the late nineteenth century. This half-day excursion reveals a different side of the city, where the history of its first settlers blends with forest landscapes, traditional architecture and a relaxed atmosphere.\n\nUpon arrival, you will have free time to walk its streets, see the typical buildings, visit artisan fairs and discover regional products. You can also enjoy the local food offerings at restaurants, breweries or traditional stands. Depending on the day of your visit and how each establishment operates, you may find curanto, a typical regional dish cooked underground.\n\nColonia Suiza is an ideal experience for those seeking a relaxed outing with local character, nature and time to enjoy at their own pace.",
        "highlights": [
          "You will visit Colonia Suiza, the first European settlement in Patagonia.",
          "You will learn about the history and traditions of this mountain village.",
          "You will stroll its streets and typical buildings.",
          "You will visit artisan fairs and local shops.",
          "You will enjoy regional dining options.",
          "You will admire the forest landscapes surrounding the village."
        ],
        "includes": [
          "Round-trip transfer from Bariloche.",
          "Tour guide.",
          "Free time in Colonia Suiza."
        ],
        "notIncludes": [
          "Meals and drinks.",
          "Curanto or other food and drink purchases.",
          "Purchases at fairs, shops or artisan stands.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "09:00 hs"
      },
      "pt": {
        "title": "Colonia Suiza",
        "description": "Descubra um dos cantos mais autênticos de Bariloche em uma excursão de meio dia a Colonia Suiza, o primeiro povoado europeu da Patagônia. Percorra suas ruas de montanha, conheça sua história, visite feiras, desfrute de propostas gastronômicas locais e admire as paisagens de bosque que cercam este tradicional povoado.",
        "fullDetails": "A poucos quilômetros de Bariloche encontra-se Colonia Suiza, um pitoresco povoado de montanha fundado por imigrantes europeus no final do século XIX. Esta excursão de meio dia propõe descobrir uma faceta diferente da cidade, onde a história dos seus primeiros habitantes se combina com paisagens de bosque, arquitetura tradicional e uma atmosfera descontraída.\n\nAo chegar, você terá tempo livre para percorrer suas ruas, observar as construções típicas, visitar feiras de artesãos e conhecer produtos regionais. Também poderá desfrutar das propostas gastronômicas do local em restaurantes, cervejarias ou barracas tradicionais. Dependendo do dia da visita e do funcionamento de cada estabelecimento, é possível encontrar o curanto, um preparo típico da região cozido sob a terra.\n\nColonia Suiza é uma experiência ideal para quem busca um passeio tranquilo, com identidade local, natureza e tempo para aproveitar no próprio ritmo.",
        "highlights": [
          "Você visitará Colonia Suiza, o primeiro povoado europeu da Patagônia.",
          "Você conhecerá a história e as tradições deste povoado de montanha.",
          "Você percorrerá suas ruas e construções típicas.",
          "Você visitará feiras de artesãos e comércios locais.",
          "Você desfrutará de propostas gastronômicas regionais.",
          "Você admirará as paisagens de bosque que cercam o povoado."
        ],
        "includes": [
          "Traslado de ida e volta desde Bariloche.",
          "Guia de turismo.",
          "Tempo livre em Colonia Suiza."
        ],
        "notIncludes": [
          "Refeições e bebidas.",
          "Curanto ou outros consumos gastronômicos.",
          "Compras em feiras, comércios ou barracas de artesãos.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "09:00 hs"
      }
    }
  },
  {
    "id": "noche-nordica",
    "title": "Noche Nórdica — Aventura y Cena en Refugio",
    "category": "Invierno",
    "season": "Invierno",
    "duration": "Medio Día (4h)",
    "difficulty": "Fácil",
    "image": "/images/excursiones/ski-nordico.webp",
    "description": "Viví una noche diferente en el Centro de Ski Nórdico con una travesía guiada por bosques nevados y una cena en refugio. Según las condiciones de nieve, la aventura se realiza en moto de nieve o cuatriciclo, siempre acompañada por guías especializados.",
    "fullDetails": "Noche Nórdica es una experiencia invernal que combina aventura, paisajes nocturnos y gastronomía en el Centro de Ski Nórdico de Bariloche. La propuesta comienza con el traslado desde la ciudad hacia el complejo, ubicado en un entorno de bosque y Cordillera.\n\nAl llegar, recibirás las indicaciones de seguridad antes de iniciar una travesía guiada por caminos de nieve y bosques de lengas. Según las condiciones del terreno y la nieve, el recorrido se realiza en moto de nieve o cuatriciclo. Cada vehículo es compartido por dos pasajeros y el grupo está acompañado en todo momento por guías especializados.\n\nLuego de la travesía, llegarás al refugio para disfrutar de una cena en un ambiente cálido y acogedor. La combinación de aventura, nieve, bosque nocturno y gastronomía convierte a Noche Nórdica en una propuesta ideal para vivir Bariloche de una manera diferente.",
    "highlights": [
      "Te trasladarás desde Bariloche al Centro de Ski Nórdico.",
      "Recibirás indicaciones de seguridad y conducción.",
      "Realizarás una travesía guiada en moto de nieve o cuatriciclo.",
      "Recorrerás senderos de nieve y bosques de lengas.",
      "Compartirás un vehículo con otro pasajero.",
      "Disfrutarás una cena en refugio."
    ],
    "includes": [
      "Traslado ida y vuelta desde Bariloche.",
      "Travesía guiada en moto de nieve o cuatriciclo, según las condiciones operativas.",
      "Un vehículo doble cada dos pasajeros.",
      "Instrucciones de seguridad y conducción.",
      "Guías especializados durante la actividad.",
      "Cena en refugio."
    ],
    "notIncludes": [
      "Bebidas no especificadas dentro de la cena.",
      "Indumentaria de nieve, salvo que se indique expresamente al momento de reservar.",
      "Gastos personales.",
      "Propinas.",
      "Servicios no mencionados como incluidos."
    ],
    "additionalInfo": "ITINERARIO DETALLADO:\n• Traslado desde Bariloche hacia el Centro de Ski Nórdico.\n• Recepción en el complejo e indicaciones de seguridad.\n• Asignación de vehículos e inicio de la travesía guiada.\n• Recorrido por senderos de nieve o caminos habilitados, según las condiciones operativas.\n• Llegada al refugio.\n• Cena y tiempo para disfrutar del entorno.\n• Traslado de regreso a Bariloche.\n• El orden de las actividades puede variar por condiciones de nieve, clima y operación del complejo.\n• Noche Nórdica Aventura y Cena en Refugio\n\nRECOMENDACIONES:\n• Usar ropa de abrigo, campera impermeable, guantes, gorro y calzado apto para nieve.\n• Informar con anticipación alergias, restricciones alimentarias o dietas especiales.\n• Seguir siempre las indicaciones de los guías.\n• La elección entre moto de nieve y cuatriciclo depende de las condiciones de nieve y del terreno.\n• La actividad está sujeta a condiciones climáticas y operativas.\n• La conducción se realiza bajo las condiciones y requisitos establecidos por el prestador.\n\nDATOS DE LA EXPERIENCIA:\n• Temporada: invierno, sujeta a condiciones de nieve.\n• Ubicación: Centro de Ski Nórdico, Bariloche.\n• Actividad física: baja a moderada.\n• Dificultad: baja; no se requiere experiencia previa.\n• Vehículo: moto de nieve o cuatriciclo doble, compartido por dos pasajeros.\n• Público recomendado: parejas, grupos de amigos, familias y viajeros que buscan una experiencia nocturna de nieve.",
    "recommendedFor": "parejas, grupos de amigos, familias y viajeros que buscan una experiencia nocturna de nieve.",
    "departureTime": "09:00 hs",
    "priceNum": 170000,
    "shifts": [
      {
        "id": "noche-nordica-shift-1",
        "name": "Turno Mañana",
        "time": "09:00 hs",
        "totalCapacity": 18,
        "availableSpots": 18,
        "enabled": true
      },
      {
        "id": "noche-nordica-shift-2",
        "name": "Turno Tarde",
        "time": "14:00 hs",
        "totalCapacity": 18,
        "availableSpots": 18,
        "enabled": true
      }
    ],
    "gallery": [
      "/images/excursiones/ski-nordico.webp"
    ],
    "isPublished": true,
    "priceEnglish": 170000,
    "hasEnglishGuide": false,
    "operatingDays": [
      0,
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "blockedDates": [],
    "minBookingAdvanceHours": 24,
    "translations": {
      "en": {
        "title": "Nordic Night — Adventure and Lodge Dinner",
        "description": "Enjoy a different kind of night at the Nordic Ski Center with a guided ride through snowy forests and dinner at a lodge. Depending on snow conditions, the adventure is done by snowmobile or quad bike, always accompanied by specialized guides.",
        "fullDetails": "Nordic Night is a winter experience that combines adventure, night-time landscapes and gastronomy at Bariloche's Nordic Ski Center. The experience begins with the transfer from the city to the resort, set in a forest and mountain environment.\n\nUpon arrival, you will receive safety instructions before starting a guided ride along snow trails and through lenga forests. Depending on terrain and snow conditions, the tour is done by snowmobile or quad bike. Each vehicle is shared by two passengers and the group is accompanied at all times by specialized guides.\n\nAfter the ride, you will arrive at the lodge to enjoy dinner in a warm and cozy setting. The combination of adventure, snow, night-time forest and gastronomy makes Nordic Night an ideal way to experience Bariloche differently.",
        "highlights": [
          "You will be transferred from Bariloche to the Nordic Ski Center.",
          "You will receive safety and driving instructions.",
          "You will take a guided ride by snowmobile or quad bike.",
          "You will travel along snow trails and through lenga forests.",
          "You will share a vehicle with another passenger.",
          "You will enjoy dinner at a lodge."
        ],
        "includes": [
          "Round-trip transfer from Bariloche.",
          "Guided ride by snowmobile or quad bike, depending on operating conditions.",
          "One two-seater vehicle for every two passengers.",
          "Safety and driving instructions.",
          "Specialized guides during the activity.",
          "Dinner at the lodge."
        ],
        "notIncludes": [
          "Drinks not specified in the dinner.",
          "Snow clothing, unless expressly stated at the time of booking.",
          "Personal expenses.",
          "Gratuities.",
          "Services not listed as included."
        ],
        "departureTime": "09:00 hs"
      },
      "pt": {
        "title": "Noite Nórdica — Aventura e Jantar em Refúgio",
        "description": "Viva uma noite diferente no Centro de Esqui Nórdico com um passeio guiado por bosques nevados e um jantar em refúgio. Conforme as condições de neve, a aventura é feita de moto de neve ou quadriciclo, sempre acompanhada por guias especializados.",
        "fullDetails": "A Noite Nórdica é uma experiência de inverno que combina aventura, paisagens noturnas e gastronomia no Centro de Esqui Nórdico de Bariloche. A proposta começa com o traslado da cidade até o complexo, situado em um entorno de bosque e Cordilheira.\n\nAo chegar, você receberá as instruções de segurança antes de iniciar um passeio guiado por caminhos de neve e bosques de lengas. Conforme as condições do terreno e da neve, o percurso é feito de moto de neve ou quadriciclo. Cada veículo é compartilhado por dois passageiros e o grupo é acompanhado o tempo todo por guias especializados.\n\nDepois do passeio, você chegará ao refúgio para desfrutar de um jantar em um ambiente caloroso e aconchegante. A combinação de aventura, neve, bosque noturno e gastronomia faz da Noite Nórdica uma proposta ideal para viver Bariloche de uma maneira diferente.",
        "highlights": [
          "Você será levado de Bariloche ao Centro de Esqui Nórdico.",
          "Você receberá instruções de segurança e de condução.",
          "Você fará um passeio guiado de moto de neve ou quadriciclo.",
          "Você percorrerá trilhas de neve e bosques de lengas.",
          "Você compartilhará um veículo com outro passageiro.",
          "Você desfrutará de um jantar em refúgio."
        ],
        "includes": [
          "Traslado de ida e volta desde Bariloche.",
          "Passeio guiado de moto de neve ou quadriciclo, conforme as condições operacionais.",
          "Um veículo duplo para cada dois passageiros.",
          "Instruções de segurança e de condução.",
          "Guias especializados durante a atividade.",
          "Jantar em refúgio."
        ],
        "notIncludes": [
          "Bebidas não especificadas no jantar.",
          "Roupa de neve, salvo se indicado expressamente no momento da reserva.",
          "Despesas pessoais.",
          "Gorjetas.",
          "Serviços não mencionados como incluídos."
        ],
        "departureTime": "09:00 hs"
      }
    }
  }
];

export function normalizeExcursion(e: Excursion): Excursion {
  // Mantener el precio exacto en ARS configurado por el usuario (respetando tarifa $0 para tours gratuitos)
  const priceNum = typeof e.priceNum === 'number' ? e.priceNum : 35000;

  // Guía en inglés: si está explícitamente configurada o si cuenta con tarifa en inglés diferenciada
  const hasEnglishGuide = e.hasEnglishGuide !== undefined
    ? e.hasEnglishGuide
    : (typeof e.priceEnglish === 'number' && e.priceEnglish > priceNum);

  // Si no dispone de guía bilingüe, la tarifa en inglés es idéntica a la tarifa estándar en pesos
  const priceEnglish = hasEnglishGuide
    ? (typeof e.priceEnglish === 'number' ? e.priceEnglish : Math.max(priceNum, Math.round((priceNum * 1.25) / 1000) * 1000))
    : priceNum;

  const priceChild = typeof e.priceChild === 'number' ? e.priceChild : undefined;
  const childAgePolicy = e.childAgePolicy || undefined;
  const priceSenior = typeof e.priceSenior === 'number' ? e.priceSenior : undefined;
  const seniorPolicy = e.seniorPolicy || undefined;
  const infantAgePolicy = e.infantAgePolicy || 'Menores de 4 años sin cargo';

  const defaultShifts: ExcursionShift[] = [
    {
      id: `${e.id}-shift-1`,
      name: 'Turno Mañana',
      time: e.departureTime && e.departureTime.includes(':') ? e.departureTime : '09:00 hs',
      totalCapacity: 16,
      availableSpots: 6,
      enabled: true
    },
    {
      id: `${e.id}-shift-2`,
      name: 'Turno Tarde',
      time: '14:30 hs',
      totalCapacity: 16,
      availableSpots: 11,
      enabled: true
    }
  ];

  const isPublished = e.isPublished !== undefined ? e.isPublished : true;
  const gallery = (Array.isArray(e.gallery) && e.gallery.length > 0)
    ? e.gallery
    : [e.image];
  const operatingDays = (Array.isArray(e.operatingDays) && e.operatingDays.length > 0)
    ? e.operatingDays
    : [0, 1, 2, 3, 4, 5, 6];
  const blockedDates = Array.isArray(e.blockedDates) ? e.blockedDates : [];
  const minBookingAdvanceHours = typeof e.minBookingAdvanceHours === 'number' ? e.minBookingAdvanceHours : 24;

  return {
    ...e,
    priceNum,
    priceEnglish,
    priceChild,
    childAgePolicy,
    priceSenior,
    seniorPolicy,
    infantAgePolicy,
    hasEnglishGuide,
    isPublished,
    gallery,
    operatingDays,
    blockedDates,
    minBookingAdvanceHours,
    shifts: (Array.isArray(e.shifts) && e.shifts.length > 0) ? e.shifts : defaultShifts,
    translations: e.translations || {}
  };
}
