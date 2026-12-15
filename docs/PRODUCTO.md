# Proyecto Aquiles

Plataforma para medir el salto vertical, conectar jugadores con entrenadores certificados y mejorar el rendimiento deportivo mediante an├ílisis de v├¡deo con IA.

> **Objetivo del repositorio:** ofrecer una base de producto y documentaci├│n con est├índar profesional, clara para desarrollo, despliegue y evaluaci├│n.

---

## Visi├│n general

**Proyecto Aquiles** es una aplicaci├│n orientada a deportistas de todos los niveles que combina medici├│n objetiva del salto, formaci├│n guiada y feedback inteligente. La aplicaci├│n permite:

- Medir la altura de salto en **cent├¡metros** en dos modalidades: **salto parado** y **salto con carrerilla**.
- Visualizar una **referencia/regla digital** sobre la captura para mostrar los cm alcanzados de forma clara y comparable.
- Acceder a un espacio de **aprendizaje y mejora** con recursos y seguimiento.
- Conectar **jugadores** con **entrenadores certificados por la federaci├│n** mediante un servicio de pago dentro de la plataforma.
- Evaluar el servicio con **rese├▒as de 0 a 5 estrellas** tras su uso.
- Grabar v├¡deo y recibir un **an├ílisis por IA** con puntos de mejora, recomendaciones pr├ícticas y ejemplos de ejecuci├│n correcta.

---

## Funcionalidades principales

### 1. Medici├│n de salto
- **Modalidades:** salto parado (Squat Jump/CMJ seg├║n configuraci├│n) y salto con carrerilla.
- **Salida:** altura estimada en cent├¡metros con visualizaci├│n de regla/escala.
- **Historial:** registro de intentos para comparar progreso en el tiempo.
- **Calidad de captura:** gu├¡as para encuadre, distancia y condiciones de luz para mejorar la precisi├│n.

### 2. Aprendizaje y mejora
- Biblioteca de contenidos por nivel (iniciaci├│n, intermedio, avanzado).
- Planes y rutinas orientadas a mejorar potencia, t├®cnica y consistencia.
- Seguimiento de objetivos y evoluci├│n del deportista.

### 3. Marketplace de entrenadores certificados
- Perfiles de entrenadores con **certificaci├│n federativa verificable**.
- B├║squeda y filtrado por disciplina, nivel, disponibilidad e idioma.
- Contrataci├│n del servicio desde la aplicaci├│n (flujo de compra integrado).
- **Rese├▒as y valoraci├│n:** sistema de 0 a 5 estrellas disponible tras completar/probar el servicio.
- Pol├¡ticas de calidad, moderaci├│n de rese├▒as y resoluci├│n de incidencias.

### 4. An├ílisis de v├¡deo con IA
- **Grabaci├│n/subida de v├¡deo** del gesto o ejercicio.
- **Detecci├│n de aspectos mejorables** (t├®cnica, postura, fase de impulso/aterrizaje, ritmo, etc.).
- **Recomendaciones personalizadas** y priorizadas.
- **Ejemplos de referencia** (clips o gu├¡as visuales) que muestran c├│mo ejecutar correctamente el movimiento.
- Comparativa antes/despu├®s para seguimiento de mejora.

---

## P├║blico objetivo

- Jugadores que quieren medir y mejorar su salto.
- Deportistas que buscan entrenamiento guiado y feedback continuo.
- Entrenadores certificados que desean ofrecer servicios y construir reputaci├│n mediante rese├▒as verificadas.
- Clubes y academias interesadas en seguimiento objetivo del rendimiento.

---

## Arquitectura propuesta (alto nivel)

> Ajustar seg├║n el stack definitivo del proyecto.

| Capa | Responsabilidad | Tecnolog├¡as sugeridas |
|---|---|---|
| Cliente (App/Web) | Captura de v├¡deo, UI de medici├│n, perfiles, pagos y rese├▒as | Flutter / React Native / React |
| Backend/API | Autenticaci├│n, l├│gica de negocio, pagos, gesti├│n de usuarios y reservas | Node.js (NestJS) / Python (FastAPI) |
| Visi├│n por computador | Estimaci├│n de salto, calibraci├│n de escala/regla, extracci├│n de m├®tricas | OpenCV, MediaPipe, modelos propios |
| IA de an├ílisis | Feedback t├®cnico, detecci├│n de errores y recomendaciones | Modelos de pose/acci├│n + LLM para explicaciones |
| Datos | Usuarios, sesiones, m├®tricas, rese├▒as, transacciones | PostgreSQL + almacenamiento de objetos (S3 compatible) |
| Infra/DevOps | CI/CD, entornos, observabilidad y seguridad | GitHub Actions, Docker, monitorizaci├│n |

---

---

## Puesta en marcha (plantilla)

### Requisitos previos
- Git
- Runtime del stack elegido (Node.js / Python / Flutter, etc.)
- Gestor de dependencias correspondiente
- Variables de entorno configuradas (`.env`)

---

## Modelo de datos (entidades clave)

- **Usuario:** jugador, entrenador, administrador; perfil, credenciales, estado.
- **Entrenador:** certificaci├│n federativa, especialidades, disponibilidad, tarifa.
- **Sesi├│n de salto:** modalidad, v├¡deo/captura, altura en cm, fecha, metadatos.
- **An├ílisis IA:** hallazgos, recomendaciones, ejemplos sugeridos, puntuaci├│n t├®cnica.
- **Servicio contratado:** reserva, pago, estado, relaci├│n jugador-entrenador.
- **Rese├▒a:** autor, entrenador/servicio, puntuaci├│n (0ÔÇô5), comentario, fecha.

---

## Seguridad, privacidad y cumplimiento

- **Consentimiento y privacidad:** tratamiento expl├¡cito de v├¡deos e im├ígenes de usuarios.
- **Protecci├│n de datos:** cifrado en tr├ínsito y en reposo, control de accesos por rol.
- **Verificaci├│n de entrenadores:** validaci├│n de certificaci├│n federativa antes de publicar perfil.
- **Pagos:** integraci├│n con proveedor PCI-compliant; no almacenar datos sensibles de tarjeta en servidores propios.
- **Moderaci├│n:** pol├¡ticas para rese├▒as, reporte de abuso y gesti├│n de disputas.

---

## Roadmap inicial

- [ ] MVP de medici├│n de salto (parado y carrerilla) con regla en cm
- [ ] Registro de usuarios y perfiles de jugador/entrenador
- [ ] Verificaci├│n de certificaci├│n federativa
- [ ] Flujo de contrataci├│n y pagos
- [ ] Sistema de rese├▒as 0ÔÇô5 estrellas post-servicio
- [ ] Pipeline de an├ílisis de v├¡deo con IA y ejemplos de correcci├│n
- [ ] Panel de m├®tricas y progreso
- [ ] Endurecimiento de seguridad, observabilidad y escalado

---

## Contribuci├│n

1. Crear rama desde `main` (`feature/`, `fix/`, `docs/`).
2. Abrir issue o enlazar tarea existente.
3. Commits claros y at├│micos.
4. Pull Request con descripci├│n, evidencia (capturas/tests) y checklist completado.
5. Revisi├│n por al menos un responsable antes de merge.

Ver [TASKS.md](TASKS.md) para tareas asignadas y prioridades.

---

## Licencia

Definir licencia del proyecto en `LICENSE` (por ejemplo, MIT, Apache-2.0 o privada seg├║n estrategia comercial).

---

## Contacto y gobierno del proyecto

- **CEO / Responsable de producto:** Dayron
- **Repositorio:** `proyecto_aquiles`
- **Estado:** en definici├│n / desarrollo inicial

Para dudas de producto, alcance o prioridades, abrir un issue con la etiqueta `product` o `question`.
