# Mi Voz - TataCare

App web (PWA) de comunicación aumentativa con **un solo botón**: toda la pantalla.
Está hecha para una persona que tuvo un ACV, que entiende todo pero no puede hablar,
usa solo la mano izquierda, ve muy borroso y no ve el lado derecho del campo visual.

Sirve para que pueda **iniciar** la conversación y decir qué necesita cuando nadie le
está preguntando. El sí / no lo responde con la cabeza, por eso no está en la app.

- **Dominio activo** — https://voz.tatacare.app/
- **Pruebas en Vercel** — https://tatacare-voz.vercel.app/
- **GitHub Pages** — https://kevincastle.github.io/tatacare-voz/

### Cambio de teléfono o dominio

Antes de cambiar el acceso de la familia, comprobar que el dominio de destino abre con HTTPS.
Instalar desde ese dominio definitivo. Cada origen tiene su propia caché y sus propios datos.
Los mensajes pendientes y la conexión de Telegram no se transfieren con el cambio de nombre.
Comprobar los pendientes en la instalación anterior y volver a conectar los avisos en la nueva
si se utilizaban. Probar con la familia la voz sin conexión y la alarma antes de retirar
el acceso anterior. Conservar el icono anterior como respaldo sin usar ambos para el mismo pedido.
La vinculación requiere que ambas aplicaciones tengan publicada la fase 2.

## Vincular Voz a una ficha de TataCare

1. En TataCare, el propietario abre **Más → TataCare Voz**. Elige a cada destinatario de
   esa ficha, incluido él mismo si corresponde. Nadie se selecciona automáticamente.
2. Cada persona elegida abre **Más → TataCare Voz** y activa los avisos en su teléfono.
   Puede revisar sus alertas de los últimos siete días aunque no active Web Push.
3. El propietario pulsa **Crear código de vinculación**. Caduca en cinco minutos y solo
   sirve una vez. Crear otro invalida el anterior.
4. Abrir la app instalada y tocar **Vincular con TataCare** arriba del tablero.
   Para usar Voz en el navegador, abrir [Vincular este teléfono](https://voz.tatacare.app/vincular/).
   El navegador y la app instalada pueden guardar conexiones distintas.
5. Escanear el QR si la cámara y el navegador lo permiten, o escribir los diez caracteres.
   Confirmar y comprobar que el dispositivo aparece en la ficha. Hacer una prueba acordada
   con los destinatarios antes de usarla con la familia.

Ayuda se comparte con los destinatarios seleccionados y conserva prioridad durante
el silencio nocturno si llega a tiempo. Para cada persona se pueden habilitar
Necesito, Me siento, Personas, Quiero, Otra cosa y Quiero decir. El teléfono
consulta las categorías habilitadas antes de enviar el identificador de una
opción. La alarma, la voz local y Telegram son independientes de las respuestas.

### Seguimiento de solicitudes

En **TataCare → Más → TataCare Voz** los destinatarios de cada solicitud pueden
pulsar **Voy yo** y **Atendido**. También se puede marcar la atención directamente.
Los mensajes sociales como «Gracias» aparecen en la actividad. «Quiero compañía»
sí se muestra como solicitud. Los avisos anteriores al cambio quedan en el historial.

El teléfono de origen consulta las respuestas recientes mientras está visible.
Al recibir «Voy yo» puede decir el nombre de pila una vez, durante los primeros
dos minutos y cuando el tablero esté libre. El propietario puede desmarcar
**Anunciar respuestas en voz alta** en cada dispositivo vinculado. La familia
puede seguir respondiendo con esa opción desactivada.

**Me equivoqué** corrige la última elección de la sesión sin cancelar Ayuda.
**Ayuda atendida** registra la atención en el propio teléfono. Una respuesta
remota no apaga la alarma local ni permite controlar el teléfono.

Sin red, Voz conserva en el dispositivo los identificadores pendientes hasta
24 horas. Reintenta con espera creciente, al abrir o recuperar conexión.
Comprueba las categorías antes de compartir, da prioridad a Ayuda y descarta
pendientes de vínculos retirados. Los avisos de más de dos minutos se marcan
como retrasados. La ficha muestra los pendientes de las últimas 24 horas
y el historial de siete días. Para cambiar de ficha, desconectar desde la
pantalla de vinculación con internet.

Para pruebas locales, servir solo los recursos públicos de Voz en `http://127.0.0.1:55742`,
TataCare en `http://127.0.0.1:55743` y configurar `VOICE_ORIGIN` en TataCare con el origen
de Voz. Usar una base de prueba. Ejecutar `node --test tests/*.test.mjs` en Voz.

---

## Modos

La app tiene tres formas de uso. Las opciones, frases, colores y Ayuda son las mismas en
los tres.

| Modo | Para quién | Cómo funciona |
|------|------------|---------------|
| **Barrido** (por defecto) | Ve poco, no puede apuntar, no debe tener que contar | Toda la pantalla es un botón; la app recorre las opciones y se toca para elegir |
| **Pulsaciones** | No puede apuntar, pero cuenta y recuerda bien | N toques seguidos = opción N; luego un toque más para confirmar |
| **Cuadrícula** | Ve bien y puede apuntar con la mano | Cuadros con pictogramas; se toca directo la opción |

### Cambiar de modo

Sin indicar modo, la app abre **siempre** en `modoPorDefecto` (barrido). No guarda en el
teléfono el último modo usado, así el ícono normal nunca queda en un modo de prueba.

- **En el teléfono:** mantener presionado el ícono de *Mi Voz* en la pantalla de inicio y
  elegir *Barrido*, *Pulsaciones* o *Cuadrícula*. Vale solo para esa vez.
- **A distancia:** cambiar `modoPorDefecto` en `CONFIG` (en `index.html`), subir `VERSION`
  en `sw.js` y publicar. Cuando el teléfono abra la app con internet, abre en el modo nuevo.
- **Para probar o compartir:** usar los enlaces de abajo.

### Enlaces para compartir

Cada enlace muestra en WhatsApp su propio título (*"Mi Voz - TataCare · Modo pulsaciones"*, etc.).
WhatsApp no ejecuta la app, solo lee el título de la página, por eso cada uno es una página
aparte que lleva a la app.

| Enlace | Título en WhatsApp | Abre |
|--------|--------------------|------|
| `https://voz.tatacare.app/` | Mi Voz - TataCare · Modo barrido | Barrido |
| `https://voz.tatacare.app/pulsaciones/` | Mi Voz - TataCare · Modo pulsaciones | Pulsaciones |
| `https://voz.tatacare.app/cuadricula/` | Mi Voz - TataCare · Modo cuadrícula | Cuadrícula |
| `https://voz.tatacare.app/conectar/#bot=TOKEN` | Mi Voz - TataCare · Conectar avisos de Telegram | Barrido, y conecta los avisos |

A cualquiera se le puede agregar `#bot=TOKEN` (o `#bot=no`). El título nunca muestra el token:
lo que va después de `#` no sale del teléfono. WhatsApp guarda la vista previa de cada enlace
por un tiempo, así que un cambio de título puede tardar en verse.

### Señal de sonido

Mientras la app habla o suena un pitido, aparece arriba a la derecha un **parlante en un
círculo azul con borde blanco**, para quien no oye o no sabe si está sonando algo.

## Cómo se usa (modo barrido)

1. **Tocar** la pantalla en reposo ("Toca") inicia el recorrido.
2. La app muestra cada **categoría** a pantalla completa (color fuerte, ícono y palabra
   grande), la dice en voz alta y suena un tono propio de esa categoría.
3. **Tocar** mientras se ve una categoría entra a sus **opciones**, que se recorren igual.
   Arriba de cada opción aparece el nombre de la categoría.
4. **Tocar** mientras se ve una opción la elige: la pantalla parpadea, el teléfono vibra
   y dice la frase completa 2 veces (por ejemplo, "Quiero agua").
5. El último paso de cada categoría es **Volver** (gris, flecha a la izquierda): al elegirlo
   regresa a las categorías, por si entró a la que no era.
6. Si pasan **2 vueltas** sin elegir nada, vuelve a reposo.

**Ayuda:** mantener presionado **3 segundos** en cualquier momento hace sonar una alarma,
vibra y dice "¡Vengan, por favor!". Nunca queda bloqueada.

## Modo pulsaciones

1. Tocar tantas veces como el número de la categoría (cada toque suena y el número se ve
   grande arriba; la fila correspondiente se destaca).
2. Tras 1,5 s sin tocar, la app dice la categoría y pide **un toque para confirmar**.
   Si no se confirma en 5 s, se cancela y se puede volver a contar.
3. Dentro de la categoría, lo mismo con la opción. Al confirmar, dice la frase.
4. Si se toca más veces que opciones, dice "No hay".
5. La última fila de cada categoría es **Volver**. También vuelve al inicio tras 10 s de inactividad.

## Modo cuadrícula

- Primera pantalla: las categorías, *Otra cosa*, *Me equivoqué* y un cuadro amarillo de **Ayuda**.
- Al tocar una categoría aparecen sus opciones y un cuadro **Volver**.
- Al tocar una opción, se muestra a pantalla completa y dice la frase 2 veces.
- Se elige el cuadro donde se **apoyó** el dedo. Sin tocar nada por 20 s dentro de una
  categoría, vuelve a la primera pantalla.

En los tres modos, **mantener presionado 3 s** en cualquier parte es Ayuda, y tras un
mensaje la pantalla queda bloqueada 4 s y vuelve sola al inicio a los 8 s (o antes con
un toque). La excepción es Ayuda si se activa la repetición opcional.

**Corregir una elección.** Si entró en otra categoría, puede elegir *Volver* al final
de la lista. Si ya dijo una frase, puede elegir *Me equivoqué* en el inicio (opción 7).
Se escucha la corrección y, si hay Telegram configurado, se envía un nuevo aviso
que cita la última frase de esta sesión. El original se conserva. Después de Ayuda,
otra corrección o una recarga, se dice y envía solo «Me equivoqué». Nunca cancela Ayuda.

**Alarma repetida opcional.** Con `CONFIG.repetirAyuda` en `true`, Ayuda se queda
en pantalla y vuelve a sonar cada 15 segundos hasta tocar **Ayuda atendida** en el
teléfono. Mientras tanto, los toques normales no cambian de pantalla. La repetición
es local. Telegram recibe la solicitud y una confirmación silenciosa al atenderla.
La app debe permanecer abierta y activa. Al cerrarla se interrumpe la repetición.

### Opciones

| Categoría  | Opciones                                         |
|------------|--------------------------------------------------|
| Necesito   | Agua, Comida, Baño, Silencio                     |
| Me siento  | Calambres, Dolor, Frío, Calor, Incómodo, Cansado |
| Personas   | Enfermera, Gretty (G), María (MT), Maritza (M)   |
| Quiero     | Acostarme, Sentarme, Subir las piernas, Televisión, Música, Salir |
| Otra cosa  | Dice "Quiero decir otra cosa. Pregúntenme." para que le pregunten con sí / no |
| Quiero decir | Te quiero, Gracias, Estoy bien, Estoy triste, Quiero compañía |
| Me equivoqué | Comunica que la elección anterior fue un error |

---

## Avisos a la familia por Telegram (opcional)

La app puede enviar cada elección a un grupo de Telegram, para que la familia sepa qué ha ido
pidiendo aunque esté lejos, por ejemplo *"💧 Necesito › Agua"* o *"🔔 AYUDA: pidió que vengan"*.
El grupo queda como historial. **Viene apagado:** sin configurar, la app no envía nada.
Las cinco frases de *Quiero decir* también se comparten si los avisos están activos.
Cada familia usa **su propio bot**, que crea en Telegram; el código no trae ninguno.

- Lo normal llega **sin sonido**. **Ayuda llega con sonido.** No silencien el grupo, porque
  eso también silencia la Ayuda.
- **Sin internet:** cada elección se guarda en el teléfono y se envía al volver la conexión
  (revisa cada minuto). Si llega tarde, el mensaje dice a qué hora se eligió y cuánto se retrasó.
- **No reemplaza la alarma de la casa.** Es para estar informados. Con cortes de luz e
  internet, una Ayuda puede llegar horas después.
- **Ayuda tiene prioridad** sobre los avisos pendientes, sin interrumpir un envío en curso.
  Si se llena la cola de 300 avisos, se descarta primero el mensaje normal más antiguo.

### Configurarlo (una vez)

1. En Telegram, escribe a **@BotFather**, envía `/newbot`, elige un nombre y un usuario
   (el usuario debe terminar en `bot`) y guarda el **token** que te da (algo como `123456:ABC-xyz`).
   No lo publiques: con él se puede escribir en el grupo.
2. Crea el grupo familiar y agrega al bot. Si no aparece al buscarlo, ábrelo con
   `https://t.me/USUARIO_DEL_BOT`, toca su nombre → **⋮** → **Agregar a un grupo**. Si esa opción
   no está, envía `/setjoingroups` a @BotFather y elige **Enable**.
3. En el grupo, escribe `/hola@USUARIO_DEL_BOT`.
4. Antes de 24 horas, en el teléfono de tu abuelo, abre en Chrome (por ejemplo, enviándolo por
   WhatsApp a quien esté allá):

   ```
   https://voz.tatacare.app/conectar/#bot=TOKEN
   ```

   (Si publicaste tu propia copia, usa tu dirección en lugar de esta.)

   La app busca sola el grupo y avisa en el grupo *"✅ Mi Voz - TataCare quedó conectada en este teléfono
   y en el grupo «…»"*. Si algo falla, muestra un mensaje en pantalla (token inválido, grupo
   no encontrado o sin internet); repite el paso 3 y vuelve a abrir el enlace.

   Si tienes varios grupos con el bot, usa el último donde escribiste. Para fijarlo a mano:
   `#bot=TOKEN&chat=ID` (el ID sale en `https://api.telegram.org/botTOKEN/getUpdates`, en
   `"chat":{"id":-100...`).

La clave va después de `#`, así que no se envía al alojamiento web ni queda en el código. La app la
guarda en el teléfono y la borra de la dirección. Para desconectar: `https://voz.tatacare.app/#bot=no`.
Si el token se filtra, en @BotFather usa `/revoke` y repite el paso 4 con el token nuevo.

### Cómo funciona

El token es la llave del bot: con él, cualquiera puede enviar mensajes como el bot. Por eso
no está en el código (el repositorio es público) y se entrega por el enlace.

1. Al abrir el enlace, la app le pregunta a Telegram, con el token, en qué grupo le escribieron
   al bot, y guarda el token y el grupo **solo en ese teléfono** (`localStorage`).
2. Cada vez que se elige algo, `elegir()` llama a `avisar()`, que arma el texto y lo pone en
   una cola en el teléfono. Si no hay token guardado, no hace nada.
3. `enviarCola()` envía la cola directo del teléfono a Telegram (`sendMessage`), sin
   servidores intermedios. Si no hay internet, reintenta cada minuto y al volver la conexión.

### Si no funciona

| Síntoma | Causa y solución |
|---------|------------------|
| La app dice "el token del bot no es válido" | El token está incompleto o mal copiado. Va entero, con el `:` del medio. |
| La app dice "no encontré el grupo" | Telegram no le pasó ningún mensaje del grupo al bot. En @BotFather: `/mybots` → tu bot → **Bot Settings** → **Group Privacy** → **Turn off**. Saca al bot del grupo, agrégalo de nuevo, escribe algo en el grupo y abre el enlace otra vez. |
| `getUpdates` en el navegador da `404 Not Found` | La dirección está mal armada: `bot` va pegado al token, sin espacios, `<>` ni `/` de más: `https://api.telegram.org/bot123456:ABC-xyz/getUpdates`. |
| `getUpdates` da `"result":[]` | Igual que "no encontré el grupo". Además, Telegram solo guarda los mensajes 24 horas. |
| No llega el ✅ | Revisa que el teléfono tenga internet. Si se abrió sin conexión, abre el enlace otra vez. |

## Instalar en el teléfono (Android)

1. Abrir https://voz.tatacare.app/ en **Chrome**, con internet.
2. Tocar **Instalar** en el aviso flotante y confirmar. Si Chrome todavía no ofrece
   el diálogo, usar el menú ⋮ → **Agregar a la pantalla principal** (o "Instalar app").
   El aviso se oculta al cerrarlo o al empezar a usar la página. Para volver a verlo,
   recargar en el navegador. No aparece al abrir la aplicación instalada desde su ícono.
3. **Descargar la voz en español para usar sin internet:**
   Ajustes → Texto a voz (o "Salida de texto a voz") → Motor de Google →
   Instalar datos de voz → Español. Los menús cambian según la marca del teléfono.
   **Sin esto, cuando no hay internet la app no habla, tampoco en Ayuda.**
4. Abrir la app desde el ícono y **tocarla una vez**. Hasta que alguien toca la pantalla,
   Chrome no deja sonar ni vibrar (si la primera acción es mantener presionado para Ayuda,
   el sonido sale al soltar el dedo).
5. Subir el volumen de multimedia.

### Prueba sin internet (hacerla antes de dejarla en uso)

1. Activar el **modo avión**.
2. Cerrar Chrome y la app por completo (desde la lista de apps recientes).
3. Abrir la app desde el ícono.
4. Elegir una opción y probar Ayuda: tiene que **verse, sonar, vibrar y hablar**.

### Consejos para quien lo cuida

- Mi Voz - TataCare pide mantener la pantalla encendida mientras está visible. El teléfono puede
  denegarlo por batería baja o ahorro de energía. Comprobar que la pantalla sigue
  encendida pasado el tiempo de apagado habitual y tener el cargador cerca.
- Si apoya la mano y se activa Ayuda sin querer, avisar para ajustar el tiempo
  (`msMantenerAyuda`).
- Anotar qué opciones usa, cuáles busca y no encuentra, y si las velocidades le alcanzan.

---

## Funciona sin internet

Después de abrirla **una vez con internet**, la app queda guardada en el teléfono
(service worker) y abre sin conexión.

- Si hay internet, descarga la versión nueva; si la red tarda más de 4 s, usa la copia
  guardada y actualiza en segundo plano.
- Pide almacenamiento persistente para que Android no borre la copia si falta espacio.
- Prefiere voces instaladas en el teléfono, que funcionan sin internet.

---

## Cambiar opciones, frases o velocidades

En **Más → TataCare Voz → Configurar tablero**, el propietario puede cambiar el orden,
ocultar categorías y opciones, editar etiquetas, frases y nombres, ajustar tiempos, voz
y repetición de Ayuda, y elegir el modo inicial. La vista previa no avisa a la familia.
Cambiar un nombre en Personas no vincula una cuenta. Para dirigir una opción en
TataCare, el propietario elige una cuenta en Personas o una o varias en Quiero decir.
Primero debe activar Voz y la categoría para esas cuentas. Sin selección específica,
se mantiene el reparto por categoría. **Sin envío en TataCare** evita el aviso dentro
de TataCare. Telegram sigue recibiendo todas las opciones y correcciones si está
conectado. Ayuda, Volver y Me equivoqué
siguen disponibles. Las preferencias de destinatarios se gestionan por separado.

**Publicar configuración** crea una versión para todos los teléfonos vinculados a esa
ficha. Si otra sesión se adelantó, se conserva el borrador y se pide revisar la versión
publicada. Para deshacer, cargar una de las últimas diez versiones o el tablero de
fábrica y publicar de nuevo. La versión aplicada y la última consulta de cada teléfono
se muestran por separado. No indican conexión en tiempo real.

Voz consulta al abrir, al volver a primer plano y mientras sigue visible. Espera a que
el tablero esté en reposo y conserva la última versión válida del vínculo sin conexión.
Los accesos directos conservan el modo elegido en su URL. Cada solicitud lleva la versión
que estaba en uso, incluso si se envía después de publicar otros cambios.

### Valores de fábrica

Se definen en [`index.html`](index.html) y se mantienen en paridad con el catálogo de TataCare.

| Objeto        | Qué contiene |
|---------------|--------------|
| `CONFIG`      | Modo por defecto, velocidades, vueltas, antirrebote, tiempo para Ayuda, voz, tiempos de pulsaciones y cuadrícula |
| `ATAJOS`      | Opciones de un toque al inicio del primer nivel (vacío a propósito) |
| `CATEGORIAS`  | Cada categoría con `palabra`, `icono`, `color`, `tono` (Hz) y sus `opciones` |
| `OTRA_COSA`   | Petición abierta en la quinta posición |
| `QUIERO_DECIR` | Frases personales en la sexta posición |
| `AYUDA`       | Lo que pasa al mantener presionado |

Cada opción tiene esta forma:

```js
{ palabra: 'Agua', icono: 'droplet', emoji: '💧', color: '#0050ff', frase: 'Quiero agua' }
```

- `palabra`: lo que se ve y se dice durante el recorrido (corto). El tamaño de la letra se
  ajusta solo para que la palabra entre completa, sin cortarla.
- `frase`: lo que dice al elegirla, 2 veces.
- `icono`: nombre de un ícono del objeto `ICONOS` (ver abajo). Se muestra en blanco en los tres modos.
- `emoji`: se usa en los avisos de Telegram.
- `inicial`: en lugar de `icono`, muestra una o dos letras grandes. Se usa para las
  personas (`inicial: 'G'`), porque un mismo ícono de persona no las distingue.
- `color`: fondo. El texto queda blanco o negro, el que contraste más (WCAG). El fondo se
  dibuja con un degradado que se carga hacia el lado que ayuda al texto (con texto blanco,
  de casi igual arriba a bastante más oscuro abajo; con texto negro, al revés), para que
  el contraste no baje. Al elegir un color nuevo, conviene que sea al menos 4.5:1.

### Agregar un ícono

Los íconos combinan dibujos propios y diseños de [Tabler Icons](https://tabler.io/icons) (estilo *outline*) y están
copiados dentro de `index.html`, en el objeto `ICONOS`, para que funcionen sin internet.

1. Buscar el ícono en tabler.io/icons y copiar su SVG.
2. En `ICONOS`, agregar una línea con su nombre y lo que está **dentro** de `<svg>…</svg>`
   (sin la primera línea `<path stroke="none" d="M0 0h24v24H0z" fill="none"/>`).
3. Usar ese nombre en `icono`.

### Valores de `CONFIG`

| Clave                  | Valor | Qué hace |
|------------------------|-------|----------|
| `msPorCategoria`       | 2500  | Tiempo que se muestra cada categoría |
| `msPorOpcion`          | 2500  | Tiempo que se muestra cada opción |
| `vueltasMaximas`       | 2     | Vueltas sin elegir antes de volver a reposo |
| `msAntirrebote`        | 350   | Ignora toques más seguidos que esto (temblor) |
| `msMantenerAyuda`      | 3000  | Tiempo presionado para Ayuda |
| `repetirAyuda` | `false` | Repetir cada 15 s hasta confirmar en el teléfono |
| `velocidadVoz`         | 0.85  | 1 = normal |
| `repeticionesAlElegir` | 2     | Veces que dice la frase elegida |
| `modoPorDefecto`       | `'barrido'` | Modo con el que abre la app (ver "Cambiar de modo") |
| `msEsperaPulsos`       | 1500  | Pausa sin tocar que cierra la cuenta de toques |
| `msConfirmar`          | 5000  | Tiempo para confirmar; si no, se cancela |
| `msInactivoPulsos`     | 10000 | Sin tocar dentro de una categoría: vuelve a las categorías |
| `msAntirrebotePulsos`  | 150   | Antirrebote en pulsaciones (más corto, porque se toca rápido) |
| `msInactivoCuadricula` | 20000 | Sin tocar dentro de una categoría: vuelve a la primera pantalla |
| `avisosSilenciosos`    | `true` | Avisos de Telegram sin sonido, salvo Ayuda |

### Probar velocidades sin tocar código

Agregar parámetros a la dirección (no se guardan, sirven para probar):

```
https://voz.tatacare.app/?cat=3000&op=3500
```

---

## Publicar un cambio

1. Editar `index.html` (o lo que corresponda).
2. **Subir `VERSION` en [`sw.js`](sw.js)** (por ejemplo, `mivoz-v3` → `mivoz-v4`). Si no, el teléfono
   puede seguir mostrando la versión anterior.
3. Desde este repositorio, comprobar con `vercel project inspect tatacare-voz` que se usa el proyecto
   de Voz. Para una prueba, ejecutar `vercel deploy` y revisar en un navegador. Tras validar,
   publicar con `vercel deploy --prod` en el proyecto vinculado a Voz. GitHub Pages sigue
   su propio proceso de publicación desde `main`.
4. En el teléfono, abrir la app **con internet** una vez y luego cerrarla y volver a abrirla.

---

## Decisiones de diseño

No cambiarlas sin conversarlo: cada una responde a una limitación concreta.

- **Barrido con un solo botón** en lugar de "N toques = opción N": contar y recordar exige
  memoria de trabajo, y los errores son ambiguos.
- **Dos niveles** (categorías → opciones) para que el recorrido sea corto. Sin atajos:
  se probaron y se quitaron.
- **"Volver" como un paso más** al final de cada categoría, y no como gesto: mantener
  presionado ya es Ayuda, y dos tiempos de presión (o deslizar, o dos dedos) serían
  ambiguos con poco control motor.
- **Voz + color fuerte + ícono + tono por categoría**: no depende de leer; el tono permite
  reconocer la categoría sin esperar la palabra.
- **Contenido alineado a la izquierda**: no ve el lado derecho.
- **Toques accidentales:**
  - el toque cuenta al **soltar**, pero elige lo que se veía **al apoyar** el dedo
    (si tarda en levantar la mano, no se pasa a la opción siguiente);
  - ignora un segundo dedo o la palma;
  - antirrebote de 350 ms;
  - después de elegir, la pantalla queda bloqueada 4 s para que un toque extra no cambie
    el mensaje.
- **Ayuda con pulsación larga**, disponible en cualquier nivel y nunca bloqueada.
- **Pantalla encendida** mediante Screen Wake Lock cuando el sistema lo permite.
  Si se libera el bloqueo con la app visible, se vuelve a pedir a los 3 segundos.
  También se comprueba al tocar y al volver a primer plano.
- **Voz:** `speechSynthesis`, prefiere es-VE → es-US → es-419 → es-MX → es-CO, a 0.85.
  En Android, Chrome normalmente ofrece una sola voz por idioma: la elegida en los
  ajustes de texto a voz del sistema.
- La accesibilidad está por encima de la estética.

---

## Archivos

| Archivo                | Qué es |
|------------------------|--------|
| `index.html`           | Tablero y modos de comunicación |
| `voice-config.js`      | Validación y aplicación de configuraciones en reposo |
| `voice-sync.js`        | Vínculo, sincronización y solicitudes pendientes |
| `sw.js`                | Service worker (copia sin internet). Subir `VERSION` en cada publicación |
| `manifest.webmanifest` | Instalación como app: pantalla completa, vertical, y accesos directos a cada modo |
| `icon-*.png`           | Íconos de la app (pantalla de inicio) |
| `fonts/`               | Fuente Atkinson Hyperlegible Next (pesos 700 y 800), guardada para usar sin internet |

## Diseño visual

- **Fuente:** Atkinson Hyperlegible Next, del Braille Institute, diseñada para baja visión:
  letras parecidas (I/l/1, O/0) bien diferenciadas.
- **Íconos:** silueta de trazo grueso en un solo color (blanco o negro, igual que el texto),
  para máximo contraste y el mismo estilo en todos los teléfonos.
- **Tamaños:** se calculan sobre el lado corto de la pantalla, así que se ve bien en
  teléfonos chicos, grandes y en horizontal. El ícono ocupa hasta el 70 % del lado corto;
  si no cabe todo, se achica primero la palabra y después el ícono.

## Créditos y licencias

- **Atkinson Hyperlegible Next**: © Braille Institute of America. Licencia
  [SIL Open Font License 1.1](https://openfontlicense.org). Archivos obtenidos de Fontsource.
- **Tabler Icons**: © Paweł Kuna. Licencia [MIT](https://github.com/tabler/tabler-icons/blob/main/LICENSE).

## Pendiente

- Prueba real y ajustes según lo observado: orden, velocidades, frases y tiempo de Ayuda.

### Pruebas móviles de desarrollo

La preparación normal de https://tatacare-voz-dev.vercel.app usa
https://tatacare-familia-dev.vercel.app con cuentas ficticias. El piloto autorizado
usa el mismo dominio de Voz Dev con la opción explícita `--pilot` y envía Ayuda
real a https://tatacare.app. La página de vinculación identifica ese modo.
Cada modo usa una clave local distinta. Revoca los dispositivos del piloto desde
TataCare antes de retirar el piloto. Para preparar
una copia estática ya vinculada al proyecto Vercel `tatacare-voz-dev`, ejecuta
`node scripts/prepare-mobile-dev.mjs /ruta/a/la/copia` desde este repositorio.
El primer inicio desde el icono ofrece la vinculación si no hay dispositivo guardado.
El acceso directo alternativo es `/vincular/`. Instala y vincula en el mismo perfil.
