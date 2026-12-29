# Laboratorio Cardiosalud · App de laboratorio clínico

App web instalable (PWA) para el laboratorio: órdenes, carga de resultados en tablet, reportes impresos, recibos en pesos, caja y envío por WhatsApp. Funciona en PC, teléfono y tablet, y **sigue funcionando sin internet**.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La app completa |
| `firebase-config.js` | **El único archivo que hay que editar**: la configuración de Firebase |
| `firebase.js` | Librería de Firebase guardada dentro del proyecto (no depende de internet para cargar) |
| `sw.js` | Hace que la app abra y funcione sin conexión |
| `manifest.json`, `icon-*.png` | Para instalarla como app en la tablet y el teléfono |
| `fonts/` | Tipografía guardada localmente |
| `firestore.rules` | Reglas de seguridad de la base de datos |
| `netlify.toml` | Configuración de Netlify |

## Puesta en marcha (una sola vez)

### 1. Firebase (proyecto **doctorhelp**, compartido con otras apps)
Los datos del laboratorio van en `labs/cardiosalud/…`, separados de las otras apps. Se entra con un **PIN de acceso de 6 números** (inicial: **092026**).
1. En la consola de Firebase, abre **doctorhelp** → **Authentication → Método de acceso** → verifica que **Correo electrónico/contraseña** esté habilitado.
2. **Firestore → Reglas**: abre `firestore.rules` y **copia solo el bloque marcado “LABORATORIO CARDIOSALUD”** dentro de las reglas que ya existen (no borres las de las otras apps). Ya trae la cuenta del laboratorio (`acceso@cardiosalud-lab.app`). Publica.
3. **⚙ Configuración del proyecto → Tus apps → App web**: copia el bloque `firebaseConfig` y pégalo en `firebase-config.js`.
4. Abre la app ya publicada **con internet** y escribe el PIN **092026**. La primera vez la app crea sola la cuenta del laboratorio en doctorhelp (el PIN es su contraseña).
5. **Cómo funciona el PIN:**
   - Se pide al abrir la app, al tocar **🔒 Bloquear** y tras 10 minutos en segundo plano (o 30 sin tocarla).
   - **Funciona sin internet:** después de entrar una vez con conexión, cada equipo verifica el PIN por sí solo (guarda solo una huella cifrada, no el PIN).
   - Un equipo **nuevo** necesita internet la primera vez.
   - Para cambiarlo: **Ajustes → PIN de acceso** (pide el actual; se necesita internet). Los otros equipos pedirán el PIN nuevo cuando se conecten.
   - Firebase bloquea temporalmente tras muchos intentos fallidos.
6. En **Ajustes → Bioanalista y recibos → Dirección de la app**, escribe la dirección de Netlify (para los enlaces y QR del portal).

### 2. GitHub + Netlify
1. Sube esta carpeta a un repositorio de GitHub.
2. En Netlify: **Add new site → Import from GitHub** → elige el repositorio. No hace falta comando de compilación; la carpeta a publicar es la raíz.
3. Cada vez que subas cambios a GitHub, Netlify publica solo y los equipos reciben la versión nueva.

### 3. Instalar en los equipos
- **Tablet / teléfono Android (Chrome):** abre la dirección de Netlify → menú ⋮ → **Instalar app** / Agregar a pantalla de inicio.
- **iPhone / iPad (Safari):** botón Compartir → **Agregar a inicio**.
- **PC (Chrome o Edge):** icono de instalar en la barra de direcciones.
- Queda con el **logo de Cardiosalud como icono** y el nombre **“Cardiosalud”** debajo.
- Si ya la habían instalado antes, bórrenla de la pantalla de inicio y vuelvan a agregarla para que tome el icono nuevo (sobre todo en iPhone).
- La primera vez cada equipo debe abrir la app **con internet** e iniciar sesión. Desde ahí funciona aunque se vaya la conexión.

## Cómo funciona sin internet
- La app queda guardada en el equipo y abre normalmente sin conexión.
- Todo lo que se registre (pacientes, órdenes, resultados, pagos) se guarda al instante en el equipo. Arriba aparece el aviso **“Sin internet”**.
- Al volver la conexión, los cambios se envían solos y aparece **“Sincronizando cambios…”** mientras tanto.
- Cada resultado se guarda campo por campo: si en la tablet cargan resultados y en el PC registran un pago de la misma orden, no se pisan.
- Sin internet se puede imprimir; WhatsApp necesita conexión.
- Recomendación: no cerrar sesión en la tablet si se espera trabajar sin internet (iniciar sesión sí requiere conexión).

## Pacientes del mes
- En *Más → Pacientes* (en el PC, menú lateral) arriba se ve el mes con: **pacientes atendidos** (cada paciente distinto con al menos una orden ese mes; personas y animales aparte), **órdenes**, **pacientes nuevos** y **registrados en total**. Con ← y → se cambia de mes.
- **“Atendidos en…”** muestra la lista de los pacientes de ese mes; **“Todos”** muestra todos los registrados.
- En *Inicio* aparece el total de pacientes del mes en curso.
- Todos los pacientes quedan guardados en la nube (Firebase) y en cada equipo. Solo salen de la nube cuando se archiva lo de más de 6 meses (antes se descarga el respaldo).

## Resultados (para el personal y los médicos)
- Sección **Resultados** (en el PC en el menú lateral; en el teléfono en *Más → Resultados*): todos los resultados de todos los pacientes.
- Buscar por **paciente, cédula, N° de orden o médico**; filtrar por fechas (hoy, 7 días, este mes, entre fechas), por **médico que refiere** y ver solo los **listos** o también los que están en proceso.
- Al abrir uno se ve el reporte completo, con **Imprimir / PDF** y **Compartir por WhatsApp** (imagen). Debajo salen los otros resultados del mismo paciente. Desde aquí no se cambia nada.

## Acceso de médicos (solo resultados)
- En **Ajustes → Acceso de médicos** el administrador crea un **PIN de médicos** (6 números, distinto al del laboratorio). Se necesita internet.
- En el equipo del médico: abrir la app, tocar **“Soy médico · solo ver resultados”** y escribir ese PIN. La app muestra **solo Resultados**: no ve caja, deudores, inventario, precios ni ajustes, y no puede cambiar nada.
- Se puede **cambiar** el PIN de médicos o **desactivar** el acceso en la misma pantalla.
- Para que la base de datos tampoco deje escribir a los médicos, publica en Firebase las reglas de `firestore.rules` (bloque “LABORATORIO CARDIOSALUD”, incluye `labMedico`).
- Técnico: es la cuenta `medicos@cardiosalud-lab.app` con rol `medico` en `labs/cardiosalud/miembros`.

## Nunca en modo demo
- Si el archivo `firebase-config.js` no llega a cargar (internet lento, copia vieja en el teléfono), la app usa igual la configuración de doctorhelp y **no** cae en modo demo con datos de ejemplo.
- El modo demo solo existe si `firebase-config.js` dice a propósito `window.FIREBASE_CONFIG = null` (para pruebas).

## Uso diario
1. **Nueva orden:** buscar o crear el paciente (persona o animal) → marcar exámenes como en la orden de papel → abono y método de pago → Crear.
2. **Resultados:** abrir la orden desde *Inicio → Lista de trabajo*, escribir los valores (se marcan ALTO/BAJO solos), **Validar y marcar listo**.
3. **Reporte y envío:** imprimir o guardar como PDF; WhatsApp para avisar o enviar los resultados en texto.
4. **Caja:** lo cobrado por fechas y método, y quién debe.
5. **Ajustes:** datos y logos de los dos laboratorios, firma del bioanalista, precios, valores de referencia, horario y respaldo.

## Portal de resultados (QR)
- Al **validar** una orden, el reporte lleva un **código QR** y un enlace privado. El paciente lo escanea y ve sus resultados con el sello **“Resultado verificado”**; puede guardarlos como imagen o imprimirlos.
- El botón **“Enviar enlace por WhatsApp”** abre directo el chat del paciente con el enlace (no hace falta buscar el contacto).
- El enlace usa un código aleatorio de 24 caracteres: nadie puede adivinarlo ni listar los resultados de otros. La cédula aparece parcialmente oculta.
- Si se corrige un resultado validado, el enlace se actualiza solo. Al archivar órdenes de más de 6 meses, sus enlaces dejan de funcionar.
- **Importante:** publica las reglas de `firestore.rules` (incluyen el permiso de lectura del portal) y escribe en *Ajustes → Bioanalista y recibos → Dirección de la app* la dirección de Netlify (ej. `https://laboratorio-cardiosalud.netlify.app/`).
- Se puede desactivar en Ajustes.

## Inventario de reactivos
- En **Más → Inventario** (en el PC está en el menú lateral). Cada producto tiene stock por **lotes con fecha de vencimiento**.
- **+ Entrada**: compras (cantidad, lote, vencimiento, costo y proveedor). Puede registrar el costo como gasto en la caja.
- **− Salida**: uso, vencido, dañado o ajuste.
- **Descuento automático**: al editar un producto se marcan los exámenes que lo gastan y cuánto gasta cada uno. Al validar una orden se descuenta solo, usando primero el lote que vence antes.
- **Alertas** en *Inicio*: stock bajo (según el mínimo de cada producto), por vencer (30 días, configurable) y vencidos.

## Caja
1. **Abrir caja** al comenzar el día con la base en efectivo (la app sugiere lo que quedó del cierre anterior).
2. Los pagos de las órdenes entran solos. Con **+ Ingreso** se registran otros cobros y con **− Gasto** las compras (reactivos, materiales, servicios, sueldos…), indicando el método.
3. **Efectivo en caja** = base + efectivo recibido − gastos en efectivo. Lo cobrado por Nequi o Bancolombia se muestra aparte para revisarlo en la app del banco.
4. **Cerrar caja**: se escribe el efectivo contado y la app dice si cuadra, si falta o si sobra. Se puede anotar lo que se retira y una nota. Queda la hoja de cierre para imprimir o enviar por WhatsApp.
5. **Reportes**: ingresos, gastos y ganancia por hoy, semana, mes o fechas libres; gastos por categoría; exámenes que más venden; cuentas por cobrar.
6. **Cierres**: historial de todos los cierres con su diferencia.

## Bolívares
- Los precios se manejan en **pesos**. Si el paciente paga en bolívares, se elige **Pago móvil, Transferencia Bs o Tarjeta (punto)** y se escriben **a mano** dos datos: los **Bs recibidos** y cuántos **pesos cubre** ese pago, según la tasa que el laboratorio maneje ese día. La app **no calcula ninguna tasa**.
- La caja suma en pesos lo que cubre cada pago y muestra aparte el total de bolívares por método (para cuadrar con el banco).

## Precios (lista nov-26)
- Cargados de la lista en pesos del laboratorio; se editan en *Ajustes → Precios*.
- Reglas automáticas: **salen juntas** (amilasa + lipasa $60.000; CK total + CK-MB $70.000): al marcar una se marca la otra. **Precio de grupo**: PT/PTT/INR $22.000, dengue IgG/IgM $65.000, citomegalovirus $40.000, toxoplasma $50.000, Mycoplasma IgG/IgM $110.000. **Incluidas**: el frotis ($45.000) incluye la hematología; el perfil lipídico ($38.000) incluye colesterol y triglicéridos. **“Sola”**: Anti-TPO y Anti-TG $50.000 y troponina $100.000 cuando son el único examen. **Animales**: hematología $45.000 (con descarte de hemotrópicos) y coproanálisis $20.000.

## Deudores
- En *Más → Deudores* (en el PC, menú lateral): quién debe, cuánto, desde cuándo y por qué órdenes.
- **Recordar por WhatsApp** (mensaje con el detalle y las formas de pago), **Cobrar** (abre la orden en Pago), **Condonar** (solo administrador; queda registrado como descuento) e **Imprimir lista**.
- En *Inicio* aparece un aviso si alguien debe hace más de 30 días.

## Retención: 6 meses en la nube, lo demás en el PC
- La app guarda en la nube los últimos **6 meses** (se puede cambiar a 3, 12 o 24 en *Ajustes → Respaldo*).
- Cuando hay órdenes más viejas, en *Inicio* aparece un aviso. Desde el **PC**:
  1. **Descargar respaldo**: baja un archivo comprimido (`.json.gz`, unas 15–20 veces más pequeño).
  2. Opcional: **Descargar para Excel** (`.csv`) con todos los resultados en tabla.
  3. **Borrar de la nube**: solo se habilita después de descargar el respaldo.
- Guarda los archivos en una carpeta del PC (ej. *Documentos › Respaldos laboratorio*) y una copia en pendrive o Google Drive.
- Para ver un reporte viejo: *Ajustes → Respaldo → Abrir un respaldo para consultar*. Se puede buscar, imprimir y reenviar por WhatsApp sin volver a subirlo.
- *Restaurar a la nube* vuelve a subir un respaldo si hiciera falta.

## Ahorro de almacenamiento
- Cada orden guarda solo los valores escritos (si se borra un dato, se elimina; no quedan campos vacíos).
- Logos y firma se guardan comprimidos (WebP).
- Con la retención de 6 meses, la base de datos se mantiene pequeña y la app carga rápido en todos los equipos.

## Tiempos de coagulación (PT, INR y PTT)
- Desde dic-26 es **un solo examen**: *Tiempos de coagulación (PT, INR y PTT)*, 22.000 pesos, con PT paciente/control, razón, INR, PTT paciente/control y diferencia.
- Los exámenes viejos *Tiempo de protrombina (PT / INR)* y *Tiempo parcial de tromboplastina (PTT)* ya no aparecen para elegir; las órdenes que los tienen se siguen viendo, imprimiendo y cobrando igual.
- Un reactivo del inventario marcado con PT o PTT se descuenta también con el examen nuevo.
- El **INR no se calcula solo**: el laboratorio lo calcula y lo escribe solo cuando el paciente lo pide. Si queda vacío, no sale en el reporte, el enlace ni WhatsApp. La razón del PT y la diferencia del PTT sí se calculan solas.

## Fórmula diferencial en números enteros
- Segmentados, linfocitos, eosinófilos y monocitos/MID de la hematología, y el contaje diferencial manual del frotis, salen en el resultado como número entero (60, 35, 5). Si se escribe con decimales, se redondea solo al mostrarlo; el valor guardado no cambia.

## Observación por reporte
- Cada reporte (hematología, frotis, coagulación, química, etc.) tiene su propia casilla **Observación** en la pestaña Resultados, debajo de su último examen. Sale impresa dentro de ese reporte, tanto en hoja separada como todo junto, y en el enlace del paciente.
- La **Observación general** sigue existiendo: sale al final de la última hoja. Si una nota es de un solo reporte, va en la casilla de ese reporte.
- Las notas automáticas de un examen (por ejemplo, la del dímero D) salen en el reporte de ese examen.

## Albúmina en electrolitos (calcio corregido)
- En **Electrolitos séricos** la albúmina solo sirve para calcular el **calcio corregido**: no se imprime, no va en el WhatsApp ni en el enlace del paciente.
- Si la orden también trae **Proteínas totales y fraccionadas**, la albúmina se toma sola de ahí (se ve en electrolitos sin escribirla otra vez). Si no la trae, se escribe en la casilla de electrolitos.
- Si hay las dos, manda la de química. Las órdenes viejas con la albúmina escrita a mano en electrolitos siguen calculando igual; solo deja de imprimirse.

## PIN de resultados
- Los resultados se ven, imprimen y envían sin PIN, pero para **cargarlos, cambiarlos o borrarlos** se pide el **PIN de resultados** (4 números). Todo lo demás (órdenes, pagos, caja, estados, imprimir, enviar) funciona sin él.
- También lo piden: observaciones del reporte, *Editar cálculo*, cambiar los valores de referencia de la orden, quitar un examen que ya tiene resultados, eliminar una orden o un paciente con resultados y restaurar un respaldo.
- El permiso vale solo para la orden abierta: se quita al salir de ella, al bloquear la app o tras 5 minutos sin tocar nada. Tras 5 intentos fallidos hay que esperar 1 minuto.
- Se cambia en **Ajustes → PIN de acceso → PIN de resultados** (pide el actual). Es el mismo en todos los equipos y funciona sin internet.

## Glicemia postprandial
- Ya existía como examen aparte (“Glicemia postprandial”, referencia 70 - 120 mg/dL), pero solo salía con **Buscar**. Ahora también está en la **orden en papel**, debajo de “Glicemia” (que es la glicemia basal).
- **Glicemia 60 minutos** (dic-26): examen aparte, $12.000, referencia 100 - 140 mg/dL (la misma de los 60 minutos de la curva de tolerancia). También está en la orden en papel.
- **Glicemia 120 minutos** (dic-26): examen aparte, referencia 70 - 120 mg/dL (la de 120 minutos de la curva de tolerancia). $12.000 (se puede cambiar en **Ajustes → Precios**). También en la orden en papel.
- **Insulina** ya traía basal, 60 y 120 minutos en un solo examen ($32.000); en la orden en papel ahora dice “Insulina (basal, 60 y 120 min)”.
- El buscador la encuentra también como “post prandial”, “postpandrial” o “pospandrial”.
- Precio de lista: $12.000 (se puede cambiar en **Ajustes → Precios**). Los valores de referencia se cambian en **Ajustes → Valores de referencia**.

## Presupuesto
- Menú **Presupuesto** (en el teléfono: **Más → Presupuesto**, o el botón en Inicio).
- Se marcan los exámenes igual que en una orden (en papel o buscando) y salen con los precios de la lista y las mismas reglas (incluidas, juntas, combos, animales). Cada precio se puede cambiar solo para ese presupuesto; los exámenes sin precio dicen “Sin precio en la lista: escríbelo” y, si se envían así, salen como “Por confirmar”.
- **WhatsApp** abre el chat con el presupuesto escrito (al número escrito o para elegir el contacto). **Descargar PDF** arma el PDF de la hoja (con el botón Compartir en el teléfono). **Imprimir** usa la hoja configurada.
- No crea una orden ni escribe en la base: el borrador queda solo en ese equipo hasta tocar “Nuevo presupuesto”.

## Perfil lipídico
- En la orden en papel la casilla se llama **Perfil lipídico (colesterol total, HDL, LDL, VLDL y triglicéridos)**: $38.000 e incluye el colesterol total y los triglicéridos.
- Al marcar el perfil se quitan solos “Colesterol total” y “Triglicéridos” sueltos, y no se dejan volver a marcar mientras esté el perfil (así no salen dos casillas de colesterol para cargar). Antes ya no se cobraban aparte (salían “incluido”), pero quedaban en la orden.
- Las órdenes ya creadas no cambian.

## Guardar precios
- En **Ajustes → Precios** hay un botón **Guardar precios** abajo, y un aviso de cuántos precios faltan por guardar. Solo se guardan las casillas que se cambiaron.
- Causa del problema: en el iPhone (Safari) las casillas de dinero no avisaban el cambio al salir porque se les ponen los puntos de miles mientras se escribe. Ahora la app lo avisa sola al salir de la casilla (también arregla el descuento de una orden ya creada).

## Anti-TG
- Valor de referencia: **Positivo > 125 UI/mL** (antes decía “Según el kit utilizado”). Si en Ajustes → Valores de referencia hay otro texto guardado, ese manda.

## Antígenos febriles cuantificados
- Se escribe el **valor** de cada antígeno (S. typhi O y H, S. paratyphi AH y BH, Brucella abortus, Proteus OX19) y la referencia dice **Valor normal: < 80**. Un valor de 80 o más sale marcado ↑.
- Las órdenes **abiertas** (pendientes o en proceso, sin validar) que traían el desplegable pasan solas al examen cuantificado al desbloquear sus resultados con el PIN; un título ya elegido (1:160) queda como 160. Las órdenes **validadas o entregadas** se siguen viendo e imprimiendo igual que antes.
- Precio: el mismo de antes ($40.000, o el que el laboratorio le haya puesto en Ajustes → Precios a los antígenos febriles).
