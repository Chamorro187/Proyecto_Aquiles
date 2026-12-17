// Contenido sembrado (lecciones, planes, entrenadores, reseñas, notas) y textos
// que genera el motor local de análisis.
export const content: Record<string, string> = {
  // Lecciones
  "La geometría del salto": "The geometry of jumping",
  "Qué mide un salto, por qué la altura no lo cuenta todo y cómo leer tus propios números sin engañarte.":
    "What a jump measures, why height does not tell the whole story and how to read your own numbers without fooling yourself.",
  "Altura no es lo mismo que potencia": "Height is not the same as power",
  "Un salto de 50 cm puede salir de piernas muy fuertes con mala técnica o de piernas normales con un despegue bien ordenado. La altura es el resultado, no la causa. Antes de perseguir centímetros, mira el tiempo de vuelo, el ruido al aterrizar y la consistencia entre intentos.":
    "A 50 cm jump can come from very strong legs with poor technique or from ordinary legs with a well-ordered takeoff. Height is the result, not the cause. Before chasing centimetres, look at flight time, landing noise and consistency between attempts.",
  "El test que sí puedes repetir": "The test you can actually repeat",
  "Salta siempre en la misma superficie, con el mismo calzado y tras el mismo calentamiento. Tres intentos, 45 segundos entre ellos. Si el tercero baja más de 3 cm respecto al primero, no tienes un problema de potencia: tienes fatiga acumulada.":
    "Always jump on the same surface, in the same footwear and after the same warm-up. Three attempts, 45 seconds apart. If the third drops more than 3 cm below the first, you do not have a power problem: you have accumulated fatigue.",
  "Cómo usar la regla digital": "How to use the digital ruler",
  "La regla sirve para comparar, no para presumir. Coloca la referencia a una altura conocida, revisa que el suelo y la referencia estén en el mismo plano y mide sobre el fotograma del punto más alto. Si cambias la cámara entre sesiones, cambias la medida.":
    "The ruler is for comparing, not showing off. Place the reference at a known height, check that the floor and the reference are on the same plane and measure on the frame at the highest point. If you change the camera between sessions, you change the measurement.",
  "3 saltos parados con 45 s de descanso": "3 standing jumps with 45 s rest",
  "Anota altura y sensación de aterrizaje": "Note the height and how the landing felt",
  "Repite el mismo test dentro de 7 días": "Repeat the same test within 7 days",

  "El salto empieza cuando tocas el suelo. Rodilla, cadera y tobillo tienen que absorber en ese orden.":
    "The jump starts when you touch the ground. Knee, hip and ankle must absorb in that order.",
  "El ruido es información": "Noise is information",
  "Un aterrizaje que suena a tabla no es un aterrizaje fuerte: es un aterrizaje sin amortiguación. La fuerza tiene que repartirse en tobillo, rodilla y cadera. Si oyes un golpe seco, el sistema se está comiendo el impacto en un solo punto.":
    "A landing that sounds like a plank is not a strong landing: it is a landing without cushioning. Force has to be spread across ankle, knee and hip. If you hear a sharp thud, the system is swallowing the impact at a single point.",
  "Rodilla alineada con el segundo dedo": "Knee aligned with the second toe",
  "No bloquees la rodilla ni la dejes caer hacia dentro. Mira el vídeo desde el frente: la rótula debe viajar en la misma línea que el pie. Si se mete hacia dentro, baja la altura del salto y trabaja el control antes de volver a saltar fuerte.":
    "Do not lock the knee or let it fall inwards. Look at the video from the front: the kneecap should travel in line with the foot. If it caves inwards, lower the jump height and work on control before jumping hard again.",
  "Progresión de tres pasos": "Three-step progression",
  "Empieza con saltos pequeños y aterrizaje silencioso. Cuando puedas repetir diez sin ruido, sube la altura. No al revés. El objetivo es que el aterrizaje sea tan aburrido que puedas hacerlo con los ojos cerrados.":
    "Start with small jumps and silent landings. When you can do ten in a row without noise, raise the height. Not the other way round. The goal is for the landing to be so boring you could do it with your eyes closed.",
  "10 aterrizajes desde 20 cm": "10 landings from 20 cm",
  "Sentadilla búlgara 2×8 por pierna": "Bulgarian split squat 2×8 per leg",
  "Puente de glúteo 2×12": "Glute bridge 2×12",

  "Squat jump: del talón al techo": "Squat jump: from heel to ceiling",
  "Cómo convertir una sentadilla en un despegue que sume centímetros en lugar de restarlos.":
    "How to turn a squat into a takeoff that adds centimetres instead of taking them away.",
  "El error de cargar el talón": "The mistake of loading the heel",
  "Si el peso se queda en el talón, el tobillo no puede contribuir. La cadena pierde el último eslabón. Baja con el pie completo, pero empuja desde el mediopié y termina el despegue con el tobillo extendido.":
    "If the weight stays on the heel, the ankle cannot contribute. The chain loses its last link. Lower with the whole foot, but push from the midfoot and finish the takeoff with the ankle extended.",
  "Brazos: dos tiempos, no uno": "Arms: two beats, not one",
  "El brazo baja mientras el cuerpo baja y sube cuando el cuerpo sube. Si el brazo sale antes que la cadera, el impulso se dispersa. Cuenta 'abajo, arriba' en voz alta hasta que el ritmo sea automático.":
    "The arm goes down as the body goes down and up as the body goes up. If the arm moves before the hip, the momentum scatters. Say 'down, up' out loud until the rhythm is automatic.",
  "Dosis semanal": "Weekly dose",
  "Tres series de cinco saltos de máxima calidad, dos veces por semana, es suficiente para un intermedio. Más saltos no significan más altura; significan más fatiga en el sistema nervioso. Deja de la serie cuando el salto baje 2 cm.":
    "Three sets of five maximum-quality jumps, twice a week, is enough for an intermediate athlete. More jumps do not mean more height; they mean more nervous-system fatigue. Stop the set when the jump drops 2 cm.",
  "Squat jump 3×5": "Squat jump 3×5",
  "Salto con contracción previa 3×4": "Countermovement jump 3×4",
  "Sentadilla con pausa 3×5": "Paused squat 3×5",

  "Carrerilla en tres pasos": "Three-step approach",
  "El penúltimo paso decide el salto. Aprende a llegar al despegue sin frenar.":
    "The penultimate step decides the jump. Learn to reach takeoff without braking.",
  "El penúltimo paso es el freno": "The penultimate step is the brake",
  "En un salto con carrerilla, el paso anterior al despegue suele ser más largo y bajo. Si el último paso también es largo, el cuerpo se frena y la altura cae. Acorta el último apoyo y baja la cadera justo antes de despegar.":
    "In an approach jump, the step before takeoff is usually longer and lower. If the last step is also long, the body brakes and height drops. Shorten the last plant and lower the hip just before takeoff.",
  "Tres pasos, no veinte": "Three steps, not twenty",
  "Para medir técnica no necesitas una carrera completa. Tres pasos bien ritmados te dan la misma información sobre el penúltimo apoyo y el bloqueo. Empieza desde parado y cuenta: paso, paso, despegue.":
    "To assess technique you do not need a full run-up. Three well-timed steps give you the same information about the penultimate plant and the block. Start from standing and count: step, step, takeoff.",
  "Ritmo audible": "Audible rhythm",
  "Graba el sonido de los apoyos. Un buen salto suena a 'ta, ta, TAM'. Si suena a 'ta, ta, ta', el último apoyo llegó tarde. El ritmo es más fiable que la sensación interna.":
    "Record the sound of the footfalls. A good jump sounds like 'ta, ta, TAM'. If it sounds like 'ta, ta, ta', the last plant came late. Rhythm is more reliable than how it feels inside.",
  "3 pasos + salto 4×3": "3 steps + jump 4×3",
  "Skips cortos 3×20 m": "Short skips 3×20 m",
  "Saltos con una pierna 3×5": "Single-leg jumps 3×5",

  "Pliometría sin castigo": "Plyometrics without punishment",
  "Volumen, superficies y descansos para ganar reactividad sin terminar con las rodillas gritando.":
    "Volume, surfaces and rest to gain reactivity without ending up with screaming knees.",
  "Poco y bien": "Little and well",
  "Para un deportista de equipo, 60-80 contactos por sesión son un techo razonable al empezar. No cuentes saltos como si fueran repeticiones de press banca. Cada contacto es una carga para el tendón.":
    "For a team-sport athlete, 60–80 contacts per session is a reasonable ceiling to start with. Do not count jumps as if they were bench press reps. Every contact is a load on the tendon.",
  "Superficie y calzado": "Surface and footwear",
  "Césped o pista, no hormigón. Calzado con algo de amortiguación, sin placa rígida si no estás acostumbrado. Si haces pliometría descalzo, empieza con saltos bajos y controla el ruido.":
    "Grass or track, not concrete. Footwear with some cushioning, without a stiff plate if you are not used to it. If you do plyometrics barefoot, start with low jumps and keep the noise down.",
  "Señales para parar": "Signs to stop",
  "Dolor en el tendón de Aquiles, rodilla caliente al día siguiente o pérdida de 3 cm en el test semanal son señales de que el volumen ha pasado el límite. Baja una semana y vuelve a subir.":
    "Achilles pain, a knee that feels hot the next day or a 3 cm drop in the weekly test are signs that volume has gone over the limit. Drop back for a week and build up again.",
  "Saltos al cajón 3×5": "Box jumps 3×5",
  "Saltos laterales 3×6": "Lateral jumps 3×6",
  "Drop jump desde 20 cm 3×4": "Drop jump from 20 cm 3×4",

  "Bloqueo de tobillo": "Ankle block",
  "La rigidez del tobillo en el despegue no se estira: se entrena. Aquí está el porqué y el cómo.":
    "Ankle stiffness at takeoff is not stretched: it is trained. Here is why and how.",
  "Rigidez útil": "Useful stiffness",
  "En el último apoyo, el tobillo debe transmitir fuerza sin colapsar. La rigidez no es falta de movilidad; es capacidad de sostener una posición bajo carga. Se entrena con saltos y con fuerza, no solo con estiramientos.":
    "On the last plant, the ankle must transmit force without collapsing. Stiffness is not a lack of mobility; it is the ability to hold a position under load. It is trained with jumps and strength work, not just stretching.",
  "Test de pared": "Wall test",
  "De rodillas, con los dedos del pie a 10 cm de la pared, intenta tocar la pared con la rodilla sin levantar el talón. Si no llegas, tu tobillo limita el despegue. Trabaja movilidad antes de añadir saltos.":
    "Kneeling with your toes 10 cm from the wall, try to touch the wall with your knee without lifting your heel. If you cannot reach, your ankle is limiting the takeoff. Work on mobility before adding jumps.",
  "Progresión": "Progression",
  "Empieza con isométricos de gastrocnemio, sigue con saltos de tobillo y termina con saltos con carrerilla. No mezcles la progresión con máximo volumen de sentadilla en la misma semana.":
    "Start with gastrocnemius isometrics, then ankle jumps and finish with approach jumps. Do not mix the progression with maximum squat volume in the same week.",
  "Isométrico de gemelo 3×30 s": "Calf isometric 3×30 s",
  "Saltos de tobillo 4×15": "Ankle jumps 4×15",
  "Calf raise 3×10": "Calf raise 3×10",

  "Fuerza excéntrica": "Eccentric strength",
  "Bajar bien también es entrenar. La fase excéntrica protege el tendón y mejora el frenado.":
    "Lowering well is training too. The eccentric phase protects the tendon and improves braking.",
  "El freno que te hace saltar": "The brake that makes you jump",
  "Antes de despegar, el cuerpo frena. Si ese freno es débil, el salto se dispersa. Trabajar la fase excéntrica mejora la capacidad de almacenar energía y devolverla en el despegue.":
    "Before takeoff, the body brakes. If that brake is weak, the jump falls apart. Training the eccentric phase improves the ability to store energy and return it at takeoff.",
  "Tempo 3-1-1": "Tempo 3-1-1",
  "Baja en tres segundos, mantén uno, sube en uno. Con sentadilla y peso muerto rumano. Carga moderada, técnica perfecta. No busques récords en esta fase.":
    "Lower in three seconds, hold for one, rise in one. With squats and Romanian deadlifts. Moderate load, perfect technique. Do not chase records in this phase.",
  "Cuándo no hacerlo": "When not to do it",
  "Si vienes de una tendinopatía activa, la fase excéntrica puede irritar. Habla con tu fisio y ajusta rango y carga. La fuerza no debería doler al día siguiente.":
    "If you are coming back from active tendinopathy, the eccentric phase can irritate it. Talk to your physio and adjust range and load. Strength work should not hurt the next day.",
  "Sentadilla tempo 3-1-1 3×6": "Tempo squat 3-1-1 3×6",
  "Peso muerto rumano 3×8": "Romanian deadlift 3×8",
  "Nordic curl 2×5": "Nordic curl 2×5",

  "Vuelta al salto tras una molestia": "Returning to jumping after a niggle",
  "Criterios para volver a saltar sin convertir una molestia de dos semanas en una lesión de dos meses.":
    "Criteria for returning to jumping without turning a two-week niggle into a two-month injury.",
  "Dolor no es el único semáforo": "Pain is not the only traffic light",
  "Un tobillo que duele al despegar pero no al día siguiente es distinto de uno que amanece hinchado. Usa tres señales: dolor durante, inflamación después y confianza al apoyar. Si fallan dos, vuelve atrás.":
    "An ankle that hurts at takeoff but not the next day is different from one that wakes up swollen. Use three signals: pain during, swelling afterwards and confidence when planting. If two fail, go back a step.",
  "Progresión de cargas": "Load progression",
  "Camina, trota, salta con dos piernas a baja altura, salta con una, salta fuerte. No saltes del reposo al salto máximo porque un día te sientas bien. Cada escalón necesita 48 horas de respuesta limpia.":
    "Walk, jog, jump with two legs at low height, jump on one leg, jump hard. Do not go from rest to maximum jumping because you feel good one day. Each step needs 48 hours of clean response.",
  "El test del vídeo": "The video test",
  "Graba el aterrizaje desde el frente. Si la rodilla se va hacia dentro o el pie rueda, no estás listo para volumen alto aunque no duela. La simetría se ve mejor en vídeo que en el espejo.":
    "Record the landing from the front. If the knee caves inwards or the foot rolls, you are not ready for high volume even if it does not hurt. Symmetry shows up better on video than in the mirror.",
  "Saltos bilaterales bajos 3×6": "Low bilateral jumps 3×6",
  "Equilibrio a una pierna 3×30 s": "Single-leg balance 3×30 s",
  "Aterrizaje controlado 3×8": "Controlled landing 3×8",

  // Planes
  "Primeros 50": "First 50",
  "Construir base y llegar a 50 cm": "Build a base and reach 50 cm",
  "Seis semanas para aprender a aterrizar, ordenar el despegue y medir sin obsesionarte.":
    "Six weeks to learn to land, tidy up the takeoff and measure without obsessing.",
  "Aterrizaje y tobillo": "Landing and ankle",
  "Fuerza y despegue": "Strength and takeoff",
  "Potencia y test": "Power and test",
  "Lunes": "Monday",
  "Fuerza base": "Base strength",
  "Sentadilla 3×6, puente de glúteo 3×12, plancha 3×30 s":
    "Squat 3×6, glute bridge 3×12, plank 3×30 s",
  "Miércoles": "Wednesday",
  "Técnica de salto": "Jump technique",
  "10 aterrizajes, 3×5 squat jump suaves, vídeo frontal":
    "10 landings, 3×5 easy squat jumps, front-view video",
  "Viernes": "Friday",
  "Test y movilidad": "Test and mobility",
  "3 saltos parados, tobillo y cadera, 20 min de movilidad":
    "3 standing jumps, ankle and hip, 20 min mobility",

  "Carrerilla 8": "Approach 8",
  "Sumar 8 cm al salto con carrerilla": "Add 8 cm to the approach jump",
  "Bloque de ocho semanas centrado en penúltimo paso, bloqueo y fuerza excéntrica.":
    "Eight-week block focused on the penultimate step, the block and eccentric strength.",
  "Ritmo de tres pasos": "Three-step rhythm",
  "Bloqueo y potencia": "Block and power",
  "Puesta a punto": "Taper and sharpen",
  "Martes": "Tuesday",
  "Carrerilla técnica": "Technical approach",
  "4×3 pasos + salto, vídeo lateral, 4×20 m skips":
    "4×3 steps + jump, side-view video, 4×20 m skips",
  "Jueves": "Thursday",
  "Sentadilla tempo 3-1-1 3×6, peso muerto rumano 3×8":
    "Tempo squat 3-1-1 3×6, Romanian deadlift 3×8",
  "Sábado": "Saturday",
  "Pliometría medida": "Measured plyometrics",
  "Drop jump 3×4, saltos al cajón 3×5, test semanal":
    "Drop jump 3×4, box jumps 3×5, weekly test",

  "Vuelta segura": "Safe return",
  "Volver a saltar tras una molestia": "Return to jumping after a niggle",
  "Cuatro semanas de carga progresiva con criterios de salida claros y test de simetría.":
    "Four weeks of progressive loading with clear exit criteria and a symmetry test.",
  "Caminar y trotar": "Walking and jogging",
  "Saltos bilaterales bajos": "Low bilateral jumps",
  "Una pierna y control": "Single leg and control",
  "Test y decisión": "Test and decision",
  "Carga baja": "Low load",
  "Movilidad de tobillo, equilibrio 3×30 s, trote suave 10 min":
    "Ankle mobility, balance 3×30 s, easy jog 10 min",
  "Fuerza sin impacto": "No-impact strength",
  "Isométrico de gemelo 3×30 s, sentadilla 3×6, puente 3×12":
    "Calf isometric 3×30 s, squat 3×6, bridge 3×12",
  "Salto controlado": "Controlled jump",
  "3×6 saltos bilaterales bajos, vídeo frontal, respuesta 48 h":
    "3×6 low bilateral jumps, front-view video, 48 h response",

  // Entrenadores: federaciones, especialidades, idiomas y disponibilidad
  "Federación Andaluza de Atletismo": "Andalusian Athletics Federation",
  "Federación Española de Baloncesto": "Spanish Basketball Federation",
  "Federación de Atletismo de Madrid": "Madrid Athletics Federation",
  "Federación Valenciana de Balonmano": "Valencian Handball Federation",
  "Federação Portuguesa de Atletismo": "Portuguese Athletics Federation",
  "Svenska Friidrottsförbundet": "Swedish Athletics Federation",
  "Salto vertical": "Vertical jump",
  "Velocidad": "Speed",
  "Fuerza aplicada": "Applied strength",
  "Salto y aterrizaje": "Jump and landing",
  "Baloncesto": "Basketball",
  "Prevención de lesiones": "Injury prevention",
  "Halterofilia": "Weightlifting",
  "Pliometría": "Plyometrics",
  "Balonmano": "Handball",
  "Cambio de dirección": "Change of direction",
  "Salto con carrerilla": "Approach jump",
  "Triple salto": "Triple jump",
  "Ritmo": "Rhythm",
  "Retorno a la competición": "Return to competition",
  "Tobillo": "Ankle",
  "Salto de altura": "High jump",
  "Español": "Spanish",
  "Inglés": "English",
  "Catalán": "Catalan",
  "Valenciano": "Valencian",
  "Portugués": "Portuguese",
  "Sueco": "Swedish",
  "Mar 17:00": "Tue 17:00",
  "Mar 18:30": "Tue 18:30",
  "Jue 17:00": "Thu 17:00",
  "Vie 10:00": "Fri 10:00",
  "Lun 16:00": "Mon 16:00",
  "Mié 18:00": "Wed 18:00",
  "Sáb 10:00": "Sat 10:00",
  "Mar 09:00": "Tue 09:00",
  "Jue 09:00": "Thu 09:00",
  "Jue 19:00": "Thu 19:00",
  "Lun 18:00": "Mon 18:00",
  "Mié 17:30": "Wed 17:30",
  "Vie 16:00": "Fri 16:00",
  "Sáb 11:00": "Sat 11:00",
  "Dom 11:00": "Sun 11:00",
  "Mar 08:00": "Tue 08:00",
  "Jue 08:00": "Thu 08:00",
  "Vie 15:00": "Fri 15:00",

  // Entrenadores: biografías
  "Entrenador de saltos y velocidad. Trabajo con atletas de 14 a 30 años que necesitan medir, entender y corregir su salto sin acumular carga a lo loco. Cada sesión sale con una tarea concreta y un vídeo de referencia.":
    "Jumps and speed coach. I work with athletes aged 14 to 30 who need to measure, understand and correct their jump without piling on load blindly. Every session ends with a specific task and a reference video.",
  "Exjugadora de Liga Femenina 2. Especialista en aterrizajes y control de rodilla. Si tu salto suena a leña al caer, esta es tu casa. Trabajo con vídeo y test de fuerza en la primera sesión.":
    "Former Liga Femenina 2 player. Specialist in landings and knee control. If your jump sounds like firewood landing, you are in the right place. I work with video and a strength test in the first session.",
  "Fuerza y potencia para saltar más. Programas de 6 semanas con seguimiento semanal. Sin magia: sentadilla, peso muerto y mucha técnica de despegue.":
    "Strength and power to jump higher. 6-week programmes with weekly follow-up. No magic: squat, deadlift and a lot of takeoff technique.",
  "Pliometría medida, no improvisada. Diseño bloques de 4 semanas con control de volumen y test de salto cada viernes. Jugadores de balonmano y deportes de equipo.":
    "Measured plyometrics, not improvised. I design 4-week blocks with volume control and a jump test every Friday. Handball players and team sports.",
  "Saltador de longitud y triple salto. Certificación en revisión. Especialista en carrera de aproximación y penúltimo paso.":
    "Long and triple jumper. Certification under review. Specialist in the approach run and penultimate step.",
  "Fisioterapeuta deportiva y entrenadora de salto. Trabajo con deportistas que vuelven de esguinces o tendinopatías. Primera sesión: cribado y plan de retorno.":
    "Sports physiotherapist and jump coach. I work with athletes coming back from sprains or tendinopathies. First session: screening and return plan.",

  // Reseñas
  "Nerea vio en diez minutos lo que yo llevaba meses ignorando: aterrizo con la rodilla hacia dentro. Me llevé dos correcciones y un plan de tres semanas. Repetiré.":
    "Nerea spotted in ten minutes what I had been ignoring for months: I land with my knee caving in. I left with two corrections and a three-week plan. I will be back.",
  "Sesión muy medida. Vino con el vídeo revisado y salimos con tres tareas claras. Nada de humo.":
    "A very measured session. She came with the video reviewed and we left with three clear tasks. No fluff.",
  "Buen ojo para el ritmo de carrera. La conexión se cortó a mitad, pero me mandó el resumen al día siguiente.":
    "Good eye for approach rhythm. The connection dropped halfway through, but he sent me the summary the next day.",

  // Notas de intentos y reservas sembrados
  "Primer test del bloque.": "First test of the block.",
  "Mejor salto parado del bloque.": "Best standing jump of the block.",
  "Quiero revisar el aterrizaje. Me suena la rodilla derecha.":
    "I want to review the landing. My right knee clicks.",
  "Bloque de carrerilla para pasar de 56 cm.": "Approach block to get past 56 cm.",
  "Revisión del penúltimo paso.": "Penultimate step review.",

  // Motor local de análisis: áreas, severidades y hallazgos
  "alta": "high",
  "media": "medium",
  "baja": "low",
  "La altura y el tiempo de vuelo no cuadran": "Height and flight time do not add up",
  "El vídeo da {physics} cm por tiempo de vuelo y el registro marca {height} cm. Revisa el fotograma de despegue y el de aterrizaje, o repite la captura con la cámara fija y 60 fps.":
    "The video gives {physics} cm from flight time and the record shows {height} cm. Check the takeoff and landing frames, or repeat the capture with a fixed camera at 60 fps.",
  "Carrerilla": "Approach",
  "El penúltimo paso llega largo": "The penultimate step arrives long",
  "El apoyo previo al despegue está frenando la cadera. Acorta ese paso y baja el centro de gravedad justo antes del último contacto. El ritmo debe sonar ta, ta, TAM.":
    "The plant before takeoff is braking the hip. Shorten that step and lower your centre of gravity just before the last contact. The rhythm should sound ta, ta, TAM.",
  "Bloqueo": "Block",
  "El tobillo no termina de bloquear": "The ankle does not lock fully",
  "En el último apoyo el tobillo se queda blando y parte de la fuerza se pierde en el suelo. Trabaja isométricos de gemelo y saltos de tobillo antes de añadir más carrera.":
    "On the last plant the ankle stays soft and some of the force is lost into the ground. Work on calf isometrics and ankle jumps before adding more approach speed.",
  "Contramovimiento": "Countermovement",
  "La profundidad cambia entre intentos": "Depth changes between attempts",
  "No hay dos saltos con la misma bajada. Fija una referencia: muslo paralelo al suelo y una pausa mínima de un fotograma antes de empujar. La consistencia vale más que bajar más.":
    "No two jumps share the same dip. Set a reference: thigh parallel to the floor and a minimum pause of one frame before pushing. Consistency is worth more than dipping lower.",
  "Brazos": "Arms",
  "El brazo sale antes que la cadera": "The arm moves before the hip",
  "El impulso de brazos se dispersa porque arranca antes del empuje de piernas. Cuenta abajo-arriba: el brazo sube cuando la cadera sube, no antes.":
    "The arm swing scatters because it starts before the leg drive. Count down-up: the arm rises when the hip rises, not before.",
  "Aterrizaje": "Landing",
  "La recepción carga la rodilla hacia dentro": "The landing loads the knee inwards",
  "La rodilla se escapa de la línea del segundo dedo al aterrizar. Baja la altura del salto y trabaja control de valgo antes de volver a intensidad alta. Si hay dolor al día siguiente, para y consulta.":
    "The knee drifts off the line of the second toe on landing. Lower the jump height and work on valgus control before returning to high intensity. If it hurts the next day, stop and seek advice.",
  "Recepción algo ruidosa": "Somewhat noisy landing",
  "El impacto se concentra en la parte delantera del pie. Reparte la carga en tobillo, rodilla y cadera; un aterrizaje silencioso indica que el sistema está absorbiendo bien.":
    "The impact is concentrated on the front of the foot. Spread the load across ankle, knee and hip; a silent landing shows the system is absorbing well.",

  // Recomendaciones
  "Tres pasos, cuatro series": "Three steps, four sets",
  "Haz 4×3 saltos con carrerilla de tres pasos, grabados de lado. Objetivo: que el último apoyo sea el más corto y el más ruidoso. Descansa 90 s entre series.":
    "Do 4×3 jumps with a three-step approach, filmed from the side. Goal: the last plant should be the shortest and the loudest. Rest 90 s between sets.",
  "4×3 pasos + salto · 90 s de descanso": "4×3 steps + jump · 90 s rest",
  "Fija la profundidad": "Lock in the depth",
  "Haz 3×5 squat jump con una pausa de un segundo en la bajada. Misma profundidad en los quince saltos. Si pierdes 2 cm, termina la serie.":
    "Do 3×5 squat jumps with a one-second pause at the bottom. Same depth across all fifteen jumps. If you lose 2 cm, end the set.",
  "3×5 squat jump con pausa · 90 s de descanso": "3×5 paused squat jump · 90 s rest",
  "Isométrico de gemelo 3×30 s por pierna, seguido de 4×15 saltos de tobillo sin flexión de rodilla. Dos veces por semana, nunca antes de un test máximo.":
    "Calf isometric 3×30 s per leg, followed by 4×15 ankle jumps without knee bend. Twice a week, never before a maximum test.",
  "Isométrico 3×30 s + saltos de tobillo 4×15": "Isometric 3×30 s + ankle jumps 4×15",
  "Aterrizaje silencioso": "Silent landing",
  "Diez aterrizajes desde 20 cm con la rodilla alineada con el segundo dedo. Si suena, baja la altura. Termina cuando puedas hacer diez seguidos sin ruido.":
    "Ten landings from 20 cm with the knee aligned with the second toe. If it makes noise, lower the height. Finish when you can do ten in a row without a sound.",
  "10 aterrizajes desde 20 cm · vídeo frontal": "10 landings from 20 cm · front-view video",

  // Plantillas del resumen
  "salto parado": "standing jump",
  "salto con carrerilla": "approach jump",
  "{height} cm en {modality}.": "{height} cm in the {modality}.",
  "Estás {delta} cm por encima de la referencia {level}.":
    "You are {delta} cm above the {level} benchmark.",
  "Estás {delta} cm por debajo de la referencia {level}.":
    "You are {delta} cm below the {level} benchmark.",
  "Es tu mejor registro de esta modalidad.": "It is your best record in this modality.",
  "La medición es coherente con el tiempo de vuelo.":
    "The measurement is consistent with flight time.",
  "La medición no cuadra con el tiempo de vuelo; revísala antes de sacar conclusiones.":
    "The measurement does not match the flight time; review it before drawing conclusions.",
  "El siguiente salto no es más fuerza: es ordenar el penúltimo paso.":
    "The next jump is not about more strength: it is about tidying up the penultimate step.",
  "El siguiente salto no es más fuerza: es repetir la misma bajada.":
    "The next jump is not about more strength: it is about repeating the same dip.",

  // Referencias y motor
  "Ejemplo de despegue desde el frente": "Front-view takeoff example",
  "Cámara a la altura de la cadera, 60 fps. Mira el tobillo en el último contacto antes de despegar.":
    "Camera at hip height, 60 fps. Watch the ankle at the last contact before takeoff.",
  "Serie de aterrizajes controlados": "Controlled landing series",
  "Diez recepciones desde poca altura. El objetivo es el silencio, no la altura.":
    "Ten landings from low height. The goal is silence, not height.",
  "Test de tobillo contra la pared": "Ankle wall test",
  "Rodilla a la pared sin levantar el talón. Si no llegas, el tobillo está limitando el despegue.":
    "Knee to the wall without lifting the heel. If you cannot reach, the ankle is limiting the takeoff.",
  "motor local · reglas Aquiles · Pro": "local engine · Aquiles rules · Pro",
  "motor local · reglas Aquiles": "local engine · Aquiles rules",

  // Resúmenes exactos de los análisis sembrados
  "55.6 cm en salto con carrerilla. Estás 15.6 cm por encima de la referencia principiante. Es tu mejor registro de esta modalidad. La medición es coherente con el tiempo de vuelo. El siguiente salto no es más fuerza: es ordenar el penúltimo paso.":
    "55.6 cm in the approach jump. You are 15.6 cm above the beginner benchmark. It is your best record in this modality. The measurement is consistent with flight time. The next jump is not about more strength: it is about tidying up the penultimate step.",
  "48.2 cm en salto parado. Estás 15.2 cm por encima de la referencia principiante. Es tu mejor registro de esta modalidad. La medición es coherente con el tiempo de vuelo. El siguiente salto no es más fuerza: es repetir la misma bajada.":
    "48.2 cm in the standing jump. You are 15.2 cm above the beginner benchmark. It is your best record in this modality. The measurement is consistent with flight time. The next jump is not about more strength: it is about repeating the same dip.",
};
