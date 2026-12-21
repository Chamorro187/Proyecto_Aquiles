// Claves de la tanda de roles, alta de entrenador con título, checkout con métodos y revisión de títulos.
// Solo entran claves que aún no existen en los demás diccionarios.
export const features: Record<string, string> = {
  // Roles y registro
  "Mido y entreno mi salto": "I measure and train my jump",
  "Entreno y cobro sesiones": "I coach and charge for sessions",
  "Elige tu rol": "Choose your role",
  "Esta cuenta no es de entrenador. Entra como jugador.":
    "This account is not a coach account. Sign in as a player.",
  "Cinco minutos y tu título.": "Five minutes and your certificate.",
  "Crear cuenta de entrenador": "Create coach account",
  "Alta de entrenador: sube tu título desde el principio. El perfil queda pendiente de verificación y no recibe reservas hasta que un administrador lo apruebe.":
    "Coach sign-up: upload your certificate from the start. The profile stays pending verification and does not receive bookings until an administrator approves it.",
  "Datos profesionales": "Professional details",
  "Acepto las condiciones y el tratamiento de mis datos, mi título y mis vídeos para el análisis del salto. Puedo eliminar mis registros desde ajustes.":
    "I accept the terms and the processing of my data, my certificate and my videos for jump analysis. I can delete my records from settings.",
  "Tu cuenta queda pendiente de revisión del título. Entrarás directamente al panel de entrenador.":
    "Your account is pending certificate review. You will go straight to the coach dashboard.",
  "Acceso de entrenador: entra con la cuenta con la que subiste tu título.":
    "Coach sign-in: use the account you uploaded your certificate with.",
  "Entrar como entrenador": "Sign in as coach",
  "Entrar como jugador": "Sign in as player",

  // Selector de tema
  "Elige un tema": "Choose a theme",
  "Cambiar tema": "Change theme",
  "Cambiar tema: {theme}": "Change theme: {theme}",
  Claro: "Light",
  Oscuro: "Dark",
  Colorido: "Colorful",
  "El tema se guarda en este navegador. El modo claro es el de por defecto.":
    "The theme is saved in this browser. Light mode is the default.",
  "Claro, oscuro o colorido": "Light, dark or colorful",

  // Portada · empezar
  "Empieza ahora": "Start now",
  "Elige cómo quieres entrar.": "Choose how you want to join.",
  "Puedes empezar como jugador para medir y entrenar tu salto, o como entrenador para subir tu título y recibir reservas.":
    "You can start as a player to measure and train your jump, or as a coach to upload your certificate and receive bookings.",
  "Mide, entiende y entrena tu salto.": "Measure, understand and train your jump.",
  "Crea tu cuenta gratis, mide tu primer salto y reserva sesiones con entrenadores certificados cuando lo necesites.":
    "Create your free account, measure your first jump and book sessions with certified coaches when you need them.",
  "Medición de salto y análisis técnico desde el móvil.":
    "Jump measurement and technical analysis from your phone.",
  "Historial, progreso y planes de entrenamiento.": "History, progress and training plans.",
  "Reserva y paga sesiones con entrenadores verificados.":
    "Book and pay for sessions with verified coaches.",
  "Empezar como jugador": "Start as a player",
  "Entrena, cobra tus sesiones y gestiona tu agenda.":
    "Coach, charge for your sessions and manage your schedule.",
  "Da de alta tu perfil profesional subiendo tu título de entrenador. Un administrador revisa la certificación antes de publicar tu perfil.":
    "Set up your professional profile by uploading your coaching certificate. An administrator reviews the certification before publishing your profile.",
  "Título obligatorio desde el primer paso del registro.":
    "Certificate required from the first step of registration.",
  "Panel con agenda, ingresos y valoraciones.": "Dashboard with schedule, earnings and ratings.",
  "Cobros con tarjeta, imagin, Bizum, PayPal o carteras.":
    "Payments by card, imagin, Bizum, PayPal or wallets.",
  "Empezar como entrenador": "Start as a coach",

  // Subida de título
  "El título debe ser PDF, JPG o PNG": "The certificate must be PDF, JPG or PNG",
  "El título no puede superar 10 MB": "The certificate cannot exceed 10 MB",
  "Título de entrenador": "Coaching certificate",
  Obligatorio: "Required",
  "Sube tu título o certificación federativa. Un administrador lo revisa antes de activar tu perfil y sin este archivo no se crea la cuenta de entrenador.":
    "Upload your federation certificate or qualification. An administrator reviews it before activating your profile and without this file the coach account is not created.",
  "Elegir archivo": "Choose file",
  "PDF, JPG o PNG · máximo 10 MB": "PDF, JPG or PNG · 10 MB max",
  "Quitar archivo": "Remove file",
  "Escribe tu federación o entidad certificadora": "Enter your federation or certifying body",
  "Escribe el número de tu título": "Enter your certificate number",
  "Sube tu título de entrenador para continuar": "Upload your coaching certificate to continue",
  "No se pudo guardar el título de entrenador. Inténtalo de nuevo":
    "Could not save the coaching certificate. Please try again",

  // Datos profesionales del entrenador
  "Federación o entidad certificadora": "Federation or certifying body",
  "Número de título": "Certificate number",
  "Precio por sesión (€)": "Price per session (€)",
  "Nivel de atletas": "Athlete level",
  "Presentación (opcional)": "Presentation (optional)",
  "Experiencia, disciplinas y cómo trabajas con tus atletas.":
    "Experience, disciplines and how you work with your athletes.",
  Francés: "French",

  // Panel de entrenador · solicitud de alta
  "Cuenta sin perfil de entrenador": "Account without a coach profile",
  "El alta de entrenador se hace desde el registro como entrenador, subiendo el título desde el primer paso.":
    "Coach sign-up is done from coach registration, uploading the certificate from the first step.",
  "Hazte entrenador.": "Become a coach.",
  "Sube tu título de entrenador para solicitar el perfil profesional. Un administrador revisa la certificación antes de publicar tu perfil y permitir reservas.":
    "Upload your coaching certificate to apply for a professional profile. An administrator reviews the certification before publishing your profile and allowing bookings.",
  "Alta de entrenador": "Coach sign-up",
  "Título y datos profesionales": "Certificate and professional details",
  "Enviar solicitud de entrenador": "Submit coach application",
  "Al enviarla, tu cuenta pasa a rol entrenador y el perfil queda pendiente de verificación. Podrás usar el panel profesional desde el primer momento.":
    "Once submitted, your account switches to the coach role and the profile stays pending verification. You can use the professional dashboard straight away.",
  "Cómo funciona": "How it works",
  "Tres pasos": "Three steps",
  "Sube el título en PDF, JPG o PNG (máximo 10 MB).":
    "Upload the certificate in PDF, JPG or PNG (10 MB max).",
  "Un administrador revisa la federación, el número y el archivo.":
    "An administrator reviews the federation, the number and the file.",
  "Con el perfil verificado apareces en el marketplace y puedes recibir reservas.":
    "With the profile verified you appear in the marketplace and can receive bookings.",
  "Cobros con tarjeta, imagin, Bizum, PayPal o cartera":
    "Payments by card, imagin, Bizum, PayPal or wallet",
  "Los jugadores eligen el método de pago al reservar y el importe queda registrado en tu panel.":
    "Players choose the payment method when booking and the amount is recorded in your dashboard.",
  "Cuenta de entrenador creada. Tu título está en revisión: un administrador lo verificará antes de que puedas recibir reservas.":
    "Coach account created. Your certificate is under review: an administrator will verify it before you can receive bookings.",
  Título: "Certificate",
  "Ver título subido": "View uploaded certificate",
  "Sin archivo": "No file",
  "El jugador elige el método en el checkout. El importe se cobra al reservar y el reembolso lo puede ordenar un administrador desde pedidos.":
    "The player chooses the method at checkout. The amount is charged on booking and an administrator can order a refund from orders.",

  // Administración · títulos y pedidos
  "Revisa el título subido, la federación y el número de certificación antes de verificar. Un perfil sin verificar no aparece en el marketplace público ni acepta reservas.":
    "Review the uploaded certificate, the federation and the certification number before verifying. An unverified profile does not appear in the public marketplace and does not accept bookings.",
  "Ver título": "View certificate",
  "Sin título": "No certificate",
  "Método / referencia": "Method / reference",

  // Métodos de pago · catálogo
  "Tarjeta de crédito o débito": "Credit or debit card",
  "Visa, Mastercard y American Express. Pago protegido con verificación bancaria.":
    "Visa, Mastercard and American Express. Payment protected by bank verification.",
  imagin: "imagin",
  "Tarjeta imagin o confirmación del pago en la app de imagin (CaixaBank).":
    "imagin card or payment confirmation in the imagin app (CaixaBank).",
  Bizum: "Bizum",
  "Recibirás una solicitud en tu app Bizum para aprobar el importe.":
    "You will receive a request in your Bizum app to approve the amount.",
  PayPal: "PayPal",
  "Paga con tu saldo PayPal o con la tarjeta vinculada a tu cuenta.":
    "Pay with your PayPal balance or with the card linked to your account.",
  "Apple Pay o Google Pay": "Apple Pay or Google Pay",
  "Pago exprés con la cartera de tu móvil u ordenador.":
    "Express payment with your phone or computer wallet.",

  // Checkout · validación y textos
  "El número de tarjeta no es válido.": "The card number is not valid.",
  "Escribe el titular de la tarjeta.": "Enter the cardholder's name.",
  "La fecha de caducidad no es válida.": "The expiry date is not valid.",
  "El CVC no es válido.": "The CVC is not valid.",
  "Escribe un móvil español de 9 cifras.": "Enter a 9-digit Spanish mobile number.",
  "Acepta la solicitud de Bizum para continuar.": "Accept the Bizum request to continue.",
  "Escribe el correo de tu cuenta PayPal.": "Enter your PayPal account email.",
  "Simular aprobación en Bizum": "Simulate approval in Bizum",
  "Continuar con PayPal": "Continue with PayPal",
  "Pagar con la cartera": "Pay with wallet",
  "Pagar {amount}": "Pay {amount}",
  "Método de pago": "Payment method",
  "Elige cómo quieres pagar. Puedes cambiarlo antes de confirmar.":
    "Choose how you want to pay. You can change it before confirming.",
  "Stripe te pedirá el móvil asociado a Bizum y enviará la solicitud a tu app para confirmar el importe.":
    "Stripe will ask for the mobile number linked to Bizum and send the request to your app to confirm the amount.",
  "Te llevamos a PayPal para iniciar sesión y aprobar el importe. Al terminar vuelves a Aquiles.":
    "We'll take you to PayPal to sign in and approve the amount. When you finish you'll return to Aquiles.",
  "Apple Pay y Google Pay aparecen en Stripe Checkout cuando el dispositivo y el navegador los admiten.":
    "Apple Pay and Google Pay appear in Stripe Checkout when the device and browser support them.",
  "Al continuar se abre Stripe Checkout para introducir la tarjeta de forma segura. Aquiles no ve ni guarda los datos.":
    "Continuing opens Stripe Checkout to enter the card securely. Aquiles never sees or stores the details.",
  "Tarjeta imagin: si tu banco lo pide, confirma el pago en la app de imagin. En la simulación se aprueba al instante.":
    "imagin card: if your bank asks for it, confirm the payment in the imagin app. In the simulation it is approved instantly.",
  "Número de tarjeta": "Card number",
  Titular: "Cardholder",
  "Como aparece en la tarjeta": "As it appears on the card",
  Caducidad: "Expiry",
  "Simulación: no se cobra. Puedes usar 4242 4242 4242 4242 con cualquier fecha futura y CVC de 3 cifras.":
    "Simulation: nothing is charged. You can use 4242 4242 4242 4242 with any future date and a 3-digit CVC.",
  "Móvil asociado a Bizum": "Mobile number linked to Bizum",
  "Acepto recibir la solicitud de Bizum en mi app y confirmar el importe para completar el pago.":
    "I agree to receive the Bizum request in my app and confirm the amount to complete the payment.",
  "Simulación: al confirmar se simula la aprobación en tu app Bizum sin cargo real.":
    "Simulation: confirming simulates approval in your Bizum app with no real charge.",
  "Correo de tu cuenta PayPal": "Your PayPal account email",
  "Simulación: no se abre PayPal de verdad. Al confirmar se marca el pedido como pagado.":
    "Simulation: PayPal does not actually open. Confirming marks the order as paid.",
  "Simulación: se usa la cartera del dispositivo como método de prueba sin cargo real.":
    "Simulation: the device wallet is used as a test method with no real charge.",
  "Recordar este método de pago en este dispositivo": "Remember this payment method on this device",
  "Pago cifrado y protegido": "Encrypted, protected payment",
  "Aquiles no guarda los datos de tu tarjeta": "Aquiles does not store your card details",
  "Continuar con {method}": "Continue with {method}",
  "Te llevamos a Stripe para completar el pago con {method}.":
    "We'll take you to Stripe to complete the payment with {method}.",
  "Modo demo: no se realiza ningún cargo real.": "Demo mode: no real charge is made.",
  "Acceso inmediato tras confirmar el pago.": "Immediate access once payment is confirmed.",
  "Puedes retomar el pago más tarde desde tu panel.":
    "You can resume payment later from your dashboard.",

  // Página de checkout
  "Pago seguro": "Secure payment",
  "Stripe no tiene activado ese método en esta cuenta. Prueba con tarjeta o inténtalo de nuevo.":
    "Stripe has not enabled that method on this account. Try card or try again.",
  "Resumen del pedido": "Order summary",
  "Tu pedido": "Your order",
  "Fecha de la sesión": "Session date",
  Total: "Total",
  "IVA incluido. Sin cargos ocultos.": "VAT included. No hidden fees.",
  "Volver a suscripción": "Back to subscription",
  "Volver a reservas": "Back to bookings",
  Checkout: "Checkout",
  "Elige cómo quieres pagar.": "Choose how you want to pay.",
  "Selecciona tu método, revisa el resumen y confirma. El pedido queda guardado en tu cuenta.":
    "Select your method, review the summary and confirm. The order is saved to your account.",
  "Volver al pago": "Back to payment",

  // Suscripción, precios y ficha de entrenador
  "El plan Base incluye tres análisis al mes. Pro quita el límite y añade comparativas completas. Paga con tarjeta, imagin, Bizum, PayPal o Apple/Google Pay.":
    "The Base plan includes three analyses a month. Pro removes the limit and adds full comparisons. Pay by card, imagin, Bizum, PayPal or Apple/Google Pay.",
  "Métodos aceptados": "Accepted methods",
  "Los pagos se procesan con Stripe o en modo demo con el correo":
    "Payments are processed with Stripe or, in demo mode, with the email",
  "Pago seguro con tarjeta, imagin, Bizum, PayPal o cartera":
    "Secure payment by card, imagin, Bizum, PayPal or wallet",
  "Con Stripe: tarjeta, imagin, Bizum, PayPal, Apple Pay o Google Pay. Eliges el método en el checkout antes de pagar y Aquiles no guarda datos de tarjeta.":
    "With Stripe: card, imagin, Bizum, PayPal, Apple Pay or Google Pay. You choose the method at checkout before paying and Aquiles does not store card details.",
  "Pago seguro: tarjeta, imagin, Bizum, PayPal o cartera":
    "Secure payment: card, imagin, Bizum, PayPal or wallet",
};
