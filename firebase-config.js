/* ===== Configuración de Firebase (proyecto doctorhelp) =====
   Consola de Firebase > ⚙ Configuración del proyecto > Tus apps > App web > Configuración (firebaseConfig).
   Mientras esté en null, la app funciona en MODO DEMO (solo guarda en ese navegador). */
window.FIREBASE_CONFIG = null;

/* Correo(s) del administrador del laboratorio (el dueño). Entra siempre como administrador
   y desde Ajustes > Usuarios crea las cuentas del resto del personal.
   Debe ser el mismo correo que se pone en firestore.rules. */
window.LAB_ADMINS = ['CORREO_DEL_ADMINISTRADOR'];
