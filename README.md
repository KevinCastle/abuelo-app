# Mi voz

App web (PWA) de comunicación aumentativa con **un solo botón**: toda la pantalla.
Está hecha para una persona que tuvo un ACV, que entiende todo pero no puede hablar,
usa solo la mano izquierda, ve muy borroso y no ve el lado derecho del campo visual.

Sirve para que pueda **iniciar** la conversación y decir qué necesita cuando nadie le
está preguntando. El sí / no lo responde con la cabeza, por eso no está en la app.

**App publicada:** https://kevincastle.github.io/abuelo-app/

---

## Cómo se usa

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

### Opciones

| Categoría  | Opciones                                         |
|------------|--------------------------------------------------|
| Necesito   | Agua, Comida, Baño, Crema en las piernas         |
| Me siento  | Dolor, Frío, Calor, Incómodo, Cansado            |
| Personas   | Enfermera, Gretty (G), María (MT), Maritza (M)   |
| Quiero     | Acostarme, Sentarme, Subir las piernas, Televisión, Música, Salir |
| Otra cosa  | Dice "Quiero decir otra cosa. Pregúntenme." para que le pregunten con sí / no |

---

## Instalar en el teléfono (Android)

1. Abrir https://kevincastle.github.io/abuelo-app/ en **Chrome**, con internet.
2. Menú ⋮ → **Agregar a la pantalla principal** (o "Instalar app").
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

- La pantalla no se apaga mientras la app está abierta: conviene tener el teléfono
  **cargando** cerca de él.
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

Todo está en [`index.html`](index.html), al inicio del `<script>`:

| Objeto        | Qué contiene |
|---------------|--------------|
| `CONFIG`      | Velocidades, vueltas, antirrebote, tiempo para Ayuda, velocidad de voz, repeticiones |
| `ATAJOS`      | Opciones de un toque al inicio del primer nivel (vacío a propósito) |
| `CATEGORIAS`  | Cada categoría con `palabra`, `icono`, `color`, `tono` (Hz) y sus `opciones` |
| `OTRA_COSA`   | Última opción del primer nivel |
| `AYUDA`       | Lo que pasa al mantener presionado |

Cada opción tiene esta forma:

```js
{ palabra: 'Agua', icono: 'droplet', color: '#0050ff', frase: 'Quiero agua' }
```

- `palabra`: lo que se ve y se dice durante el recorrido (corto). El tamaño de la letra se
  ajusta solo para que la palabra entre completa, sin cortarla.
- `frase`: lo que dice al elegirla, 2 veces.
- `icono`: nombre de un ícono del objeto `ICONOS` (ver abajo).
- `inicial`: en lugar de `icono`, muestra una o dos letras grandes. Se usa para las
  personas (`inicial: 'G'`), porque un mismo ícono de persona no las distingue.
- `color`: fondo. El texto queda blanco o negro, el que contraste más (WCAG). El fondo se
  dibuja con un degradado que se carga hacia el lado que ayuda al texto (con texto blanco,
  de casi igual arriba a bastante más oscuro abajo; con texto negro, al revés), para que
  el contraste no baje. Al elegir un color nuevo, conviene que sea al menos 4.5:1.

### Agregar un ícono

Los íconos son de [Tabler Icons](https://tabler.io/icons) (estilo *outline*) y están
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
| `velocidadVoz`         | 0.85  | 1 = normal |
| `repeticionesAlElegir` | 2     | Veces que dice la frase elegida |

### Probar velocidades sin tocar código

Agregar parámetros a la dirección (no se guardan, sirven para probar):

```
https://kevincastle.github.io/abuelo-app/?cat=3000&op=3500
```

---

## Publicar un cambio

1. Editar `index.html` (o lo que corresponda).
2. **Subir `VERSION` en [`sw.js`](sw.js)** (por ejemplo, `mivoz-v3` → `mivoz-v4`). Si no, el teléfono
   puede seguir mostrando la versión anterior.
3. Hacer commit y push a `main`. GitHub Pages publica en uno o dos minutos.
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
- **Pantalla siempre encendida** (Wake Lock API).
- **Voz:** `speechSynthesis`, prefiere es-VE → es-US → es-419 → es-MX → es-CO, a 0.85.
  En Android, Chrome normalmente ofrece una sola voz por idioma: la elegida en los
  ajustes de texto a voz del sistema.
- La accesibilidad está por encima de la estética.

---

## Archivos

| Archivo                | Qué es |
|------------------------|--------|
| `index.html`           | Toda la app: HTML, CSS y JS |
| `sw.js`                | Service worker (copia sin internet). Subir `VERSION` en cada publicación |
| `manifest.webmanifest` | Instalación como app: pantalla completa, vertical |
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
- Ideas sin decidir: que la familia edite las opciones sin tocar código; registro de qué
  opciones se usan más.
