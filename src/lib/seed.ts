import type {
  Booking,
  DemoDB,
  JumpSession,
  Lesson,
  Order,
  Plan,
  Profile,
  Review,
  Trainer,
} from "./types";
import { buildLocalAnalysis } from "./analysis";

const now = Date.now();
const monthKey = () => new Date().toISOString().slice(0, 7);
const iso = (daysAgo: number, hour = 18) => {
  const d = new Date(now - daysAgo * 86_400_000);
  d.setHours(hour, 12, 0, 0);
  return d.toISOString();
};
const future = (days: number, hour = 18) => iso(-days, hour);

const ADMIN_ID = "a0000000-0000-4000-8000-000000000001";
const PLAYER_ID = "b0000000-0000-4000-8000-000000000002";
const TRAINER_USER_ID = "c0000000-0000-4000-8000-000000000003";
const LUCIA_ID = "d0000000-0000-4000-8000-000000000004";
const HUGO_ID = "e0000000-0000-4000-8000-000000000005";
const CARMEN_ID = "f0000000-0000-4000-8000-000000000006";

const profiles: Profile[] = [
  {
    id: ADMIN_ID,
    email: "admin@aquiles.app",
    fullName: "Marta Ibarra",
    role: "admin",
    avatarUrl: null,
    heightCm: 168,
    level: "Intermedio",
    goal: "Operar la plataforma",
    proUntil: null,
    suspended: false,
    createdAt: iso(120),
  },
  {
    id: PLAYER_ID,
    email: "jugador@aquiles.app",
    fullName: "Dayron Rodríguez",
    role: "player",
    avatarUrl: null,
    heightCm: 182,
    level: "Intermedio",
    goal: "Llegar a 60 cm con carrerilla",
    proUntil: future(22),
    suspended: false,
    twoFactorEnabled: true,
    createdAt: iso(96),
  },
  {
    id: TRAINER_USER_ID,
    email: "entrenador@aquiles.app",
    fullName: "Javier Cuevas",
    role: "trainer",
    avatarUrl: null,
    heightCm: 179,
    level: "Avanzado",
    goal: "Preparar saltadores",
    proUntil: future(12),
    suspended: false,
    createdAt: iso(110),
  },
  {
    id: LUCIA_ID,
    email: "lucia@aquiles.app",
    fullName: "Lucía Ferrer",
    role: "player",
    avatarUrl: null,
    heightCm: 171,
    level: "Principiante",
    goal: "Primeros 40 cm",
    proUntil: null,
    suspended: false,
    createdAt: iso(64),
  },
  {
    id: HUGO_ID,
    email: "hugo@aquiles.app",
    fullName: "Hugo Marín",
    role: "player",
    avatarUrl: null,
    heightCm: 188,
    level: "Avanzado",
    goal: "Salto con carrerilla de 65 cm",
    proUntil: future(40),
    suspended: false,
    createdAt: iso(58),
  },
  {
    id: CARMEN_ID,
    email: "carmen@aquiles.app",
    fullName: "Carmen Ortiz",
    role: "player",
    avatarUrl: null,
    heightCm: 165,
    level: "Intermedio",
    goal: "Volver tras esguince",
    proUntil: null,
    suspended: false,
    createdAt: iso(31),
  },
];

const trainers: Trainer[] = [
  {
    id: "7a000000-0000-4000-8000-000000000001",
    userId: TRAINER_USER_ID,
    displayName: "Javier Cuevas",
    federation: "Federación Andaluza de Atletismo",
    certificationId: "FA-AT-2091",
    verified: true,
    specialties: ["Salto vertical", "Velocidad", "Fuerza aplicada"],
    languages: ["Español", "Inglés"],
    level: "Intermedio",
    priceCents: 4500,
    currency: "EUR",
    bio: "Entrenador de saltos y velocidad. Trabajo con atletas de 14 a 30 años que necesitan medir, entender y corregir su salto sin acumular carga a lo loco. Cada sesión sale con una tarea concreta y un vídeo de referencia.",
    availability: ["Mar 17:00", "Mar 18:30", "Jue 17:00", "Vie 10:00"],
    rating: 4.9,
    ratingCount: 23,
    sessionsCount: 148,
    active: true,
    createdAt: iso(300),
  },
  {
    id: "7a000000-0000-4000-8000-000000000002",
    userId: null,
    displayName: "Nerea Vidal",
    federation: "Federación Española de Baloncesto",
    certificationId: "FEB-1187",
    verified: true,
    specialties: ["Salto y aterrizaje", "Baloncesto", "Prevención de lesiones"],
    languages: ["Español", "Catalán"],
    level: "Principiante",
    priceCents: 6000,
    currency: "EUR",
    bio: "Exjugadora de Liga Femenina 2. Especialista en aterrizajes y control de rodilla. Si tu salto suena a leña al caer, esta es tu casa. Trabajo con vídeo y test de fuerza en la primera sesión.",
    availability: ["Lun 16:00", "Mié 18:00", "Sáb 10:00"],
    rating: 4.8,
    ratingCount: 41,
    sessionsCount: 212,
    active: true,
    createdAt: iso(280),
  },
  {
    id: "7a000000-0000-4000-8000-000000000003",
    userId: null,
    displayName: "Rubén Alcaraz",
    federation: "Federación de Atletismo de Madrid",
    certificationId: "FAM-8814",
    verified: true,
    specialties: ["Potencia", "Halterofilia", "Salto parado"],
    languages: ["Español"],
    level: "Avanzado",
    priceCents: 3800,
    currency: "EUR",
    bio: "Fuerza y potencia para saltar más. Programas de 6 semanas con seguimiento semanal. Sin magia: sentadilla, peso muerto y mucha técnica de despegue.",
    availability: ["Mar 09:00", "Jue 09:00", "Jue 19:00"],
    rating: 4.7,
    ratingCount: 18,
    sessionsCount: 96,
    active: true,
    createdAt: iso(240),
  },
  {
    id: "7a000000-0000-4000-8000-000000000004",
    userId: null,
    displayName: "Aitana Soler",
    federation: "Federación Valenciana de Balonmano",
    certificationId: "FVB-4402",
    verified: true,
    specialties: ["Pliometría", "Balonmano", "Cambio de dirección"],
    languages: ["Español", "Valenciano"],
    level: "Intermedio",
    priceCents: 5200,
    currency: "EUR",
    bio: "Pliometría medida, no improvisada. Diseño bloques de 4 semanas con control de volumen y test de salto cada viernes. Jugadores de balonmano y deportes de equipo.",
    availability: ["Lun 18:00", "Mié 17:30", "Vie 16:00"],
    rating: 5.0,
    ratingCount: 12,
    sessionsCount: 63,
    active: true,
    createdAt: iso(190),
  },
  {
    id: "7a000000-0000-4000-8000-000000000005",
    userId: null,
    displayName: "Marco Ferreira",
    federation: "Federação Portuguesa de Atletismo",
    certificationId: "FPA-3320",
    verified: false,
    specialties: ["Salto con carrerilla", "Triple salto", "Ritmo"],
    languages: ["Portugués", "Español", "Inglés"],
    level: "Avanzado",
    priceCents: 4800,
    currency: "EUR",
    bio: "Saltador de longitud y triple salto. Certificación en revisión. Especialista en carrera de aproximación y penúltimo paso.",
    availability: ["Sáb 11:00", "Dom 11:00"],
    rating: 4.6,
    ratingCount: 9,
    sessionsCount: 44,
    active: true,
    createdAt: iso(85),
  },
  {
    id: "7a000000-0000-4000-8000-000000000006",
    userId: null,
    displayName: "Sofía Lindqvist",
    federation: "Svenska Friidrottsförbundet",
    certificationId: "SF-9911",
    verified: true,
    specialties: ["Retorno a la competición", "Tobillo", "Salto de altura"],
    languages: ["Sueco", "Inglés", "Español"],
    level: "Todos",
    priceCents: 7000,
    currency: "EUR",
    bio: "Fisioterapeuta deportiva y entrenadora de salto. Trabajo con deportistas que vuelven de esguinces o tendinopatías. Primera sesión: cribado y plan de retorno.",
    availability: ["Mar 08:00", "Jue 08:00", "Vie 15:00"],
    rating: 4.9,
    ratingCount: 31,
    sessionsCount: 187,
    active: true,
    createdAt: iso(260),
  },
];

function jump(
  id: string,
  userId: string,
  modality: JumpSession["modality"],
  heightCm: number,
  daysAgo: number,
  flightTimeMs: number | null,
  notes: string | null = null,
): JumpSession {
  return {
    id,
    userId,
    modality,
    heightCm,
    flightTimeMs,
    source: flightTimeMs ? "video" : "manual",
    videoPath: null,
    notes,
    measuredAt: iso(daysAgo),
    createdAt: iso(daysAgo),
  };
}

const jumps: JumpSession[] = [
  jump("b1000000-0000-4000-8000-000000000001", PLAYER_ID, "standing", 41.5, 70, 582, "Primer test del bloque."),
  jump("b1000000-0000-4000-8000-000000000002", PLAYER_ID, "approach", 46.2, 63, 614),
  jump("b1000000-0000-4000-8000-000000000003", PLAYER_ID, "standing", 43.8, 56, 598),
  jump("b1000000-0000-4000-8000-000000000004", PLAYER_ID, "approach", 49.1, 49, 633),
  jump("b1000000-0000-4000-8000-000000000005", PLAYER_ID, "standing", 45.0, 42, 606),
  jump("b1000000-0000-4000-8000-000000000006", PLAYER_ID, "approach", 50.4, 35, 641),
  jump("b1000000-0000-4000-8000-000000000007", PLAYER_ID, "standing", 46.3, 28, 615, "Mejor salto parado del bloque."),
  jump("b1000000-0000-4000-8000-000000000008", PLAYER_ID, "approach", 52.8, 21, 656),
  jump("b1000000-0000-4000-8000-000000000009", PLAYER_ID, "standing", 47.4, 14, 622),
  jump("b1000000-0000-4000-8000-00000000000a", PLAYER_ID, "approach", 54.1, 10, 664),
  jump("b1000000-0000-4000-8000-00000000000b", PLAYER_ID, "standing", 48.2, 7, 627),
  jump("b1000000-0000-4000-8000-00000000000c", PLAYER_ID, "approach", 55.6, 2, 674),
  jump("c1000000-0000-4000-8000-000000000001", LUCIA_ID, "standing", 31.2, 55, 504),
  jump("c1000000-0000-4000-8000-000000000002", LUCIA_ID, "standing", 33.8, 34, 525),
  jump("c1000000-0000-4000-8000-000000000003", LUCIA_ID, "approach", 36.4, 12, 545),
  jump("c1000000-0000-4000-8000-000000000004", HUGO_ID, "approach", 61.3, 48, 707),
  jump("c1000000-0000-4000-8000-000000000005", HUGO_ID, "approach", 64.2, 19, 724),
  jump("c1000000-0000-4000-8000-000000000006", HUGO_ID, "standing", 51.8, 6, 650),
  jump("c1000000-0000-4000-8000-000000000007", CARMEN_ID, "standing", 29.4, 27, 490),
  jump("c1000000-0000-4000-8000-000000000008", CARMEN_ID, "standing", 32.1, 9, 512),
];

const bookings: Booking[] = [
  {
    id: "b2000000-0000-4000-8000-000000000001",
    playerId: PLAYER_ID,
    trainerId: trainers[1].id,
    status: "completed",
    amountCents: trainers[1].priceCents,
    currency: "EUR",
    scheduledAt: iso(18, 17),
    playerNotes: "Quiero revisar el aterrizaje. Me suena la rodilla derecha.",
    stripeSessionId: "cs_demo_001",
    createdAt: iso(24),
  },
  {
    id: "b2000000-0000-4000-8000-000000000002",
    playerId: PLAYER_ID,
    trainerId: trainers[0].id,
    status: "paid",
    amountCents: trainers[0].priceCents,
    currency: "EUR",
    scheduledAt: future(4, 17),
    playerNotes: "Bloque de carrerilla para pasar de 56 cm.",
    stripeSessionId: "cs_demo_002",
    createdAt: iso(5),
  },
  {
    id: "b2000000-0000-4000-8000-000000000003",
    playerId: PLAYER_ID,
    trainerId: trainers[4].id,
    status: "pending",
    amountCents: trainers[4].priceCents,
    currency: "EUR",
    scheduledAt: future(9, 11),
    playerNotes: null,
    stripeSessionId: null,
    createdAt: iso(1),
  },
  {
    id: "b2000000-0000-4000-8000-000000000004",
    playerId: HUGO_ID,
    trainerId: trainers[0].id,
    status: "paid",
    amountCents: trainers[0].priceCents,
    currency: "EUR",
    scheduledAt: future(2, 18),
    playerNotes: "Revisión del penúltimo paso.",
    stripeSessionId: "cs_demo_004",
    createdAt: iso(3),
  },
];

const reviews: Review[] = [
  {
    id: "b3000000-0000-4000-8000-000000000001",
    bookingId: bookings[0].id,
    playerId: PLAYER_ID,
    playerName: "Dayron Rodríguez",
    trainerId: trainers[1].id,
    rating: 5,
    comment: "Nerea vio en diez minutos lo que yo llevaba meses ignorando: aterrizo con la rodilla hacia dentro. Me llevé dos correcciones y un plan de tres semanas. Repetiré.",
    status: "published",
    createdAt: iso(17, 20),
  },
  {
    id: "b3000000-0000-4000-8000-000000000002",
    bookingId: "b2000000-0000-4000-8000-000000000004",
    playerId: HUGO_ID,
    playerName: "Hugo Marín",
    trainerId: trainers[0].id,
    rating: 5,
    comment: "Sesión muy medida. Vino con el vídeo revisado y salimos con tres tareas claras. Nada de humo.",
    status: "published",
    createdAt: iso(12),
  },
  {
    id: "b3000000-0000-4000-8000-000000000003",
    bookingId: "b2000000-0000-4000-8000-000000000003",
    playerId: LUCIA_ID,
    playerName: "Lucía Ferrer",
    trainerId: trainers[4].id,
    rating: 4,
    comment: "Buen ojo para el ritmo de carrera. La conexión se cortó a mitad, pero me mandó el resumen al día siguiente.",
    status: "pending",
    createdAt: iso(3),
  },
];

const orders: Order[] = [
  {
    id: "b4000000-0000-4000-8000-000000000001",
    userId: PLAYER_ID,
    kind: "pro",
    bookingId: null,
    amountCents: 990,
    currency: "EUR",
    status: "paid",
    stripeSessionId: "cs_demo_pro_001",
    createdAt: iso(45),
  },
  {
    id: "b4000000-0000-4000-8000-000000000002",
    userId: PLAYER_ID,
    kind: "booking",
    bookingId: bookings[0].id,
    amountCents: bookings[0].amountCents,
    currency: "EUR",
    status: "paid",
    stripeSessionId: "cs_demo_001",
    createdAt: iso(24),
  },
  {
    id: "b4000000-0000-4000-8000-000000000003",
    userId: PLAYER_ID,
    kind: "booking",
    bookingId: bookings[1].id,
    amountCents: bookings[1].amountCents,
    currency: "EUR",
    status: "paid",
    stripeSessionId: "cs_demo_002",
    createdAt: iso(5),
  },
];

const lessons: Lesson[] = [
  {
    slug: "geometria-del-salto",
    title: "La geometría del salto",
    level: "Principiante",
    category: "Técnica",
    minutes: 8,
    summary: "Qué mide un salto, por qué la altura no lo cuenta todo y cómo leer tus propios números sin engañarte.",
    content: [
      {
        heading: "Altura no es lo mismo que potencia",
        body: "Un salto de 50 cm puede salir de piernas muy fuertes con mala técnica o de piernas normales con un despegue bien ordenado. La altura es el resultado, no la causa. Antes de perseguir centímetros, mira el tiempo de vuelo, el ruido al aterrizar y la consistencia entre intentos.",
      },
      {
        heading: "El test que sí puedes repetir",
        body: "Salta siempre en la misma superficie, con el mismo calzado y tras el mismo calentamiento. Tres intentos, 45 segundos entre ellos. Si el tercero baja más de 3 cm respecto al primero, no tienes un problema de potencia: tienes fatiga acumulada.",
      },
      {
        heading: "Cómo usar la regla digital",
        body: "La regla sirve para comparar, no para presumir. Coloca la referencia a una altura conocida, revisa que el suelo y la referencia estén en el mismo plano y mide sobre el fotograma del punto más alto. Si cambias la cámara entre sesiones, cambias la medida.",
      },
    ],
    drills: ["3 saltos parados con 45 s de descanso", "Anota altura y sensación de aterrizaje", "Repite el mismo test dentro de 7 días"],
    published: true,
    position: 1,
  },
  {
    slug: "aterrizaje-sin-ruido",
    title: "Aterrizaje sin ruido",
    level: "Principiante",
    category: "Técnica",
    minutes: 10,
    summary: "El salto empieza cuando tocas el suelo. Rodilla, cadera y tobillo tienen que absorber en ese orden.",
    content: [
      {
        heading: "El ruido es información",
        body: "Un aterrizaje que suena a tabla no es un aterrizaje fuerte: es un aterrizaje sin amortiguación. La fuerza tiene que repartirse en tobillo, rodilla y cadera. Si oyes un golpe seco, el sistema se está comiendo el impacto en un solo punto.",
      },
      {
        heading: "Rodilla alineada con el segundo dedo",
        body: "No bloquees la rodilla ni la dejes caer hacia dentro. Mira el vídeo desde el frente: la rótula debe viajar en la misma línea que el pie. Si se mete hacia dentro, baja la altura del salto y trabaja el control antes de volver a saltar fuerte.",
      },
      {
        heading: "Progresión de tres pasos",
        body: "Empieza con saltos pequeños y aterrizaje silencioso. Cuando puedas repetir diez sin ruido, sube la altura. No al revés. El objetivo es que el aterrizaje sea tan aburrido que puedas hacerlo con los ojos cerrados.",
      },
    ],
    drills: ["10 aterrizajes desde 20 cm", "Sentadilla búlgara 2×8 por pierna", "Puente de glúteo 2×12"],
    published: true,
    position: 2,
  },
  {
    slug: "squat-jump-talon-techo",
    title: "Squat jump: del talón al techo",
    level: "Intermedio",
    category: "Potencia",
    minutes: 12,
    summary: "Cómo convertir una sentadilla en un despegue que sume centímetros en lugar de restarlos.",
    content: [
      {
        heading: "El error de cargar el talón",
        body: "Si el peso se queda en el talón, el tobillo no puede contribuir. La cadena pierde el último eslabón. Baja con el pie completo, pero empuja desde el mediopié y termina el despegue con el tobillo extendido.",
      },
      {
        heading: "Brazos: dos tiempos, no uno",
        body: "El brazo baja mientras el cuerpo baja y sube cuando el cuerpo sube. Si el brazo sale antes que la cadera, el impulso se dispersa. Cuenta 'abajo, arriba' en voz alta hasta que el ritmo sea automático.",
      },
      {
        heading: "Dosis semanal",
        body: "Tres series de cinco saltos de máxima calidad, dos veces por semana, es suficiente para un intermedio. Más saltos no significan más altura; significan más fatiga en el sistema nervioso. Deja de la serie cuando el salto baje 2 cm.",
      },
    ],
    drills: ["Squat jump 3×5", "Salto con contracción previa 3×4", "Sentadilla con pausa 3×5"],
    published: true,
    position: 3,
  },
  {
    slug: "carrerilla-tres-pasos",
    title: "Carrerilla en tres pasos",
    level: "Intermedio",
    category: "Técnica",
    minutes: 11,
    summary: "El penúltimo paso decide el salto. Aprende a llegar al despegue sin frenar.",
    content: [
      {
        heading: "El penúltimo paso es el freno",
        body: "En un salto con carrerilla, el paso anterior al despegue suele ser más largo y bajo. Si el último paso también es largo, el cuerpo se frena y la altura cae. Acorta el último apoyo y baja la cadera justo antes de despegar.",
      },
      {
        heading: "Tres pasos, no veinte",
        body: "Para medir técnica no necesitas una carrera completa. Tres pasos bien ritmados te dan la misma información sobre el penúltimo apoyo y el bloqueo. Empieza desde parado y cuenta: paso, paso, despegue.",
      },
      {
        heading: "Ritmo audible",
        body: "Graba el sonido de los apoyos. Un buen salto suena a 'ta, ta, TAM'. Si suena a 'ta, ta, ta', el último apoyo llegó tarde. El ritmo es más fiable que la sensación interna.",
      },
    ],
    drills: ["3 pasos + salto 4×3", "Skips cortos 3×20 m", "Saltos con una pierna 3×5"],
    published: true,
    position: 4,
  },
  {
    slug: "pliometria-sin-castigo",
    title: "Pliometría sin castigo",
    level: "Intermedio",
    category: "Potencia",
    minutes: 14,
    summary: "Volumen, superficies y descansos para ganar reactividad sin terminar con las rodillas gritando.",
    content: [
      {
        heading: "Poco y bien",
        body: "Para un deportista de equipo, 60-80 contactos por sesión son un techo razonable al empezar. No cuentes saltos como si fueran repeticiones de press banca. Cada contacto es una carga para el tendón.",
      },
      {
        heading: "Superficie y calzado",
        body: "Césped o pista, no hormigón. Calzado con algo de amortiguación, sin placa rígida si no estás acostumbrado. Si haces pliometría descalzo, empieza con saltos bajos y controla el ruido.",
      },
      {
        heading: "Señales para parar",
        body: "Dolor en el tendón de Aquiles, rodilla caliente al día siguiente o pérdida de 3 cm en el test semanal son señales de que el volumen ha pasado el límite. Baja una semana y vuelve a subir.",
      },
    ],
    drills: ["Saltos al cajón 3×5", "Saltos laterales 3×6", "Drop jump desde 20 cm 3×4"],
    published: true,
    position: 5,
  },
  {
    slug: "bloqueo-tobillo",
    title: "Bloqueo de tobillo",
    level: "Avanzado",
    category: "Potencia",
    minutes: 9,
    summary: "La rigidez del tobillo en el despegue no se estira: se entrena. Aquí está el porqué y el cómo.",
    content: [
      {
        heading: "Rigidez útil",
        body: "En el último apoyo, el tobillo debe transmitir fuerza sin colapsar. La rigidez no es falta de movilidad; es capacidad de sostener una posición bajo carga. Se entrena con saltos y con fuerza, no solo con estiramientos.",
      },
      {
        heading: "Test de pared",
        body: "De rodillas, con los dedos del pie a 10 cm de la pared, intenta tocar la pared con la rodilla sin levantar el talón. Si no llegas, tu tobillo limita el despegue. Trabaja movilidad antes de añadir saltos.",
      },
      {
        heading: "Progresión",
        body: "Empieza con isométricos de gastrocnemio, sigue con saltos de tobillo y termina con saltos con carrerilla. No mezcles la progresión con máximo volumen de sentadilla en la misma semana.",
      },
    ],
    drills: ["Isométrico de gemelo 3×30 s", "Saltos de tobillo 4×15", "Calf raise 3×10"],
    published: true,
    position: 6,
  },
  {
    slug: "fuerza-excentrica",
    title: "Fuerza excéntrica",
    level: "Avanzado",
    category: "Fuerza",
    minutes: 13,
    summary: "Bajar bien también es entrenar. La fase excéntrica protege el tendón y mejora el frenado.",
    content: [
      {
        heading: "El freno que te hace saltar",
        body: "Antes de despegar, el cuerpo frena. Si ese freno es débil, el salto se dispersa. Trabajar la fase excéntrica mejora la capacidad de almacenar energía y devolverla en el despegue.",
      },
      {
        heading: "Tempo 3-1-1",
        body: "Baja en tres segundos, mantén uno, sube en uno. Con sentadilla y peso muerto rumano. Carga moderada, técnica perfecta. No busques récords en esta fase.",
      },
      {
        heading: "Cuándo no hacerlo",
        body: "Si vienes de una tendinopatía activa, la fase excéntrica puede irritar. Habla con tu fisio y ajusta rango y carga. La fuerza no debería doler al día siguiente.",
      },
    ],
    drills: ["Sentadilla tempo 3-1-1 3×6", "Peso muerto rumano 3×8", "Nordic curl 2×5"],
    published: true,
    position: 7,
  },
  {
    slug: "vuelta-al-salto",
    title: "Vuelta al salto tras una molestia",
    level: "Avanzado",
    category: "Salud",
    minutes: 12,
    summary: "Criterios para volver a saltar sin convertir una molestia de dos semanas en una lesión de dos meses.",
    content: [
      {
        heading: "Dolor no es el único semáforo",
        body: "Un tobillo que duele al despegar pero no al día siguiente es distinto de uno que amanece hinchado. Usa tres señales: dolor durante, inflamación después y confianza al apoyar. Si fallan dos, vuelve atrás.",
      },
      {
        heading: "Progresión de cargas",
        body: "Camina, trota, salta con dos piernas a baja altura, salta con una, salta fuerte. No saltes del reposo al salto máximo porque un día te sientas bien. Cada escalón necesita 48 horas de respuesta limpia.",
      },
      {
        heading: "El test del vídeo",
        body: "Graba el aterrizaje desde el frente. Si la rodilla se va hacia dentro o el pie rueda, no estás listo para volumen alto aunque no duela. La simetría se ve mejor en vídeo que en el espejo.",
      },
    ],
    drills: ["Saltos bilaterales bajos 3×6", "Equilibrio a una pierna 3×30 s", "Aterrizaje controlado 3×8"],
    published: true,
    position: 8,
  },
];

const plans: Plan[] = [
  {
    slug: "primeros-50",
    title: "Primeros 50",
    weeks: 6,
    level: "Principiante",
    goal: "Construir base y llegar a 50 cm",
    summary: "Seis semanas para aprender a aterrizar, ordenar el despegue y medir sin obsesionarte.",
    weeksData: Array.from({ length: 6 }, (_, i) => ({
      week: i + 1,
      focus: i < 2 ? "Aterrizaje y tobillo" : i < 4 ? "Fuerza y despegue" : "Potencia y test",
      sessions: [
        { day: "Lunes", title: "Fuerza base", detail: "Sentadilla 3×6, puente de glúteo 3×12, plancha 3×30 s" },
        { day: "Miércoles", title: "Técnica de salto", detail: "10 aterrizajes, 3×5 squat jump suaves, vídeo frontal" },
        { day: "Viernes", title: "Test y movilidad", detail: "3 saltos parados, tobillo y cadera, 20 min de movilidad" },
      ],
    })),
    published: true,
  },
  {
    slug: "carrerilla-8",
    title: "Carrerilla 8",
    weeks: 8,
    level: "Intermedio",
    goal: "Sumar 8 cm al salto con carrerilla",
    summary: "Bloque de ocho semanas centrado en penúltimo paso, bloqueo y fuerza excéntrica.",
    weeksData: Array.from({ length: 8 }, (_, i) => ({
      week: i + 1,
      focus: i < 3 ? "Ritmo de tres pasos" : i < 6 ? "Bloqueo y potencia" : "Puesta a punto",
      sessions: [
        { day: "Martes", title: "Carrerilla técnica", detail: "4×3 pasos + salto, vídeo lateral, 4×20 m skips" },
        { day: "Jueves", title: "Fuerza excéntrica", detail: "Sentadilla tempo 3-1-1 3×6, peso muerto rumano 3×8" },
        { day: "Sábado", title: "Pliometría medida", detail: "Drop jump 3×4, saltos al cajón 3×5, test semanal" },
      ],
    })),
    published: true,
  },
  {
    slug: "vuelta-segura",
    title: "Vuelta segura",
    weeks: 4,
    level: "Avanzado",
    goal: "Volver a saltar tras una molestia",
    summary: "Cuatro semanas de carga progresiva con criterios de salida claros y test de simetría.",
    weeksData: Array.from({ length: 4 }, (_, i) => ({
      week: i + 1,
      focus: i === 0 ? "Caminar y trotar" : i === 1 ? "Saltos bilaterales bajos" : i === 2 ? "Una pierna y control" : "Test y decisión",
      sessions: [
        { day: "Lunes", title: "Carga baja", detail: "Movilidad de tobillo, equilibrio 3×30 s, trote suave 10 min" },
        { day: "Miércoles", title: "Fuerza sin impacto", detail: "Isométrico de gemelo 3×30 s, sentadilla 3×6, puente 3×12" },
        { day: "Viernes", title: "Salto controlado", detail: "3×6 saltos bilaterales bajos, vídeo frontal, respuesta 48 h" },
      ],
    })),
    published: true,
  },
];

const analyses = [
  buildLocalAnalysis(jumps[11], profiles[1], { used: 1, limit: 3, remaining: 2, pro: true }),
  buildLocalAnalysis(jumps[10], profiles[1], { used: 0, limit: 3, remaining: 3, pro: true }),
];

const db: DemoDB = {
  users: profiles.map((p) => ({ ...p, password: "" })),
  trainers,
  jumps,
  analyses,
  bookings,
  reviews,
  orders,
  lessons,
  plans,
  lessonProgress: [
    { userId: PLAYER_ID, lessonSlug: "geometria-del-salto", completedAt: iso(30) },
    { userId: PLAYER_ID, lessonSlug: "aterrizaje-sin-ruido", completedAt: iso(22) },
    { userId: PLAYER_ID, lessonSlug: "squat-jump-talon-techo", completedAt: iso(15) },
    { userId: PLAYER_ID, lessonSlug: "carrerilla-tres-pasos", completedAt: iso(6) },
    { userId: LUCIA_ID, lessonSlug: "geometria-del-salto", completedAt: iso(20) },
  ],
  planProgress: [
    { userId: PLAYER_ID, planSlug: "carrerilla-8", week: 1, completedAt: iso(28) },
    { userId: PLAYER_ID, planSlug: "carrerilla-8", week: 2, completedAt: iso(21) },
    { userId: PLAYER_ID, planSlug: "carrerilla-8", week: 3, completedAt: iso(14) },
  ],
  aiUsage: [{ userId: PLAYER_ID, monthKey: monthKey(), used: 1 }],
};

const passwords: Record<string, string> = {
  "admin@aquiles.app": "Admin123!",
  "jugador@aquiles.app": "Jugador123!",
  "entrenador@aquiles.app": "Entrenador123!",
  "lucia@aquiles.app": "Demo123!",
  "hugo@aquiles.app": "Demo123!",
  "carmen@aquiles.app": "Demo123!",
};

for (const user of db.users) {
  user.password = passwords[user.email] ?? "Demo123!";
}

// La cuota sembrada no debe superar el uso real de análisis del usuario demo.
db.aiUsage = [{ userId: PLAYER_ID, monthKey: monthKey(), used: 1 }];

export function createSeedDb(): DemoDB {
  return structuredClone(db);
}

export function demoCredentials() {
  return [
    { email: "jugador@aquiles.app", password: "Jugador123!", role: "Jugador" },
    { email: "entrenador@aquiles.app", password: "Entrenador123!", role: "Entrenador" },
    { email: "admin@aquiles.app", password: "Admin123!", role: "Admin" },
  ] as const;
}

export { ADMIN_ID, PLAYER_ID, TRAINER_USER_ID };

