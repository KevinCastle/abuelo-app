# Mi voz · Ayuda, correcciones y expresión personal

- [x] Revisar barrido, pulsaciones, cuadrícula y la cola local.
- [x] Priorizar Ayuda entre los avisos pendientes y protegerla al llegar al límite.
- [x] Incorporar «Quiero decir» sin renumerar las cinco entradas actuales.
- [x] Permitir corregir una elección sin interferir con la pulsación larga.
- [x] Verificar los tres modos y la cola con Telegram simulado.
- [x] Sincronizar la documentación y la versión de la caché.

Validado en Chromium a 390 × 844 y 844 × 390. Selección en los tres modos,
las siete frases en cuadrícula, Volver en pulsaciones, corrección en barrido,
prioridad con cola llena, repetición de Ayuda y confirmación silenciosa.
Voz y Telegram simulados. Falta probar sonido, vibración y entrega en el teléfono real.

## Instalación y pantalla encendida

- [x] Mostrar un aviso de instalación solo en navegador, con alternativa manual.
- [x] Recuperar el bloqueo de pantalla al volver a primer plano o si el sistema lo libera.
- [x] Probar instalación, gestos y modos de visualización en Chromium.
- [x] Actualizar instrucciones y caché a v11.

Chromium a 390 × 844 y 844 × 390 en los tres modos. Verificados cierre, primer toque,
pulsación larga sobre el banner, ayuda manual Android/iOS y ocultación al instalar.
Se simularon los eventos de instalación, el modo instalado y Screen Wake Lock.
Pendiente comprobar la instalación y el tiempo de apagado en el teléfono físico.

## TataCare Voz · fase 1 del piloto familiar

- [x] Recuperar el [plan de integración de TataCare](../../TataCare/docs/superpowers/plans/2026-12-18-tatacare-voz.md) con ambos repositorios en carpetas hermanas.
- [x] Renovar marca, iconos, manifiesto, enlaces de modos y caché v14 sin cambiar los gestos.
- [x] Crear proyecto Vercel independiente. Chromium en tatacare-voz.vercel.app a 390 × 844 verificó los tres PNG del logo original con techo y corazón dentro de la burbuja, mostró el banner, no detectó errores de instalación y abrió desde caché el inicio y los tres modos.
- [x] Asociar voz.tatacare.app al proyecto separado en Vercel.
- [x] DNS y HTTPS verificados en voz.tatacare.app. Chromium validó instalación, iconos y arranque sin red en los tres modos con caché v14.
- [ ] Validar instalación, voz, vibración y alarma en teléfono con la familia antes de sustituir el acceso anterior.
- [ ] Probar Ayuda con una ficha aislada en la fase de vinculación.

## Quiero decir · v12

- [x] Reducir la categoría a cinco frases. Verificado en Chromium que barrido, pulsaciones y cuadrícula conservan el orden y terminan en Volver.

## Fase 2 · Vinculación y Ayuda

- [x] Revisar permisos, notificaciones, esquema y ramas con cambios de Prisma.
- [x] Implementar acceso de cuidador por código o QR, separado del menú de comunicación.
- [x] Conectar Ayuda a TataCare con cola local independiente de Telegram.
- [x] Verificar código, revocación, reintentos y pantalla de alarma local sin red en Chromium. Dos pruebas automatizadas de cola y desconexión pasaron.
- [x] Datos ficticios en PostgreSQL temporal. Solo recibieron Ayuda los elegidos individualmente. Las frases ordinarias no se publicaron en TataCare.
- [ ] Validar en teléfonos reales instalación, cámara, audio, vibración y push antes de usar con la familia. Producción sin cambios.

## Prueba móvil en desarrollo
- [x] Separar el destino de Voz por dominio y probar el aislamiento.
- [x] Publicar https://tatacare-voz-dev.vercel.app y verificar primer inicio, service worker y Ayuda local sin red en Chromium 390 × 844. Tres pruebas de sincronización correctas.
- [ ] Publicar Familia Dev y validar vinculación, Ayuda y revocación por HTTPS.

## Piloto de Voz Dev con la ficha autorizada
- [x] Preparar una copia explícita con --pilot, almacenamiento separado y aviso de alertas reales.
- [x] Verificar destino y almacenamiento independientes con transporte simulado. Publicar en Voz Dev y cotejar los cinco archivos y CORS en las tres rutas.
- [ ] Completar el vínculo en el teléfono real y validar push con destinatarios seleccionados por el propietario.

## Publicar Voz y el enlace de vinculación
- [x] Añadir acceso en el tablero sin vincular y actualizar instrucciones y caché.
- [x] Publicar en voz.tatacare.app y comprobar /vincular/, formulario manual y separación de gestos.

Publicado en voz.tatacare.app y tatacare.app. 90 pruebas del servidor, tipos y 3 pruebas del cliente correctas. CORS verificado en las tres rutas con ambos dominios y rechazo de origen externo. Chromium móvil verificó /vincular/ y el regreso al tablero con respuesta simulada. Pendiente prueba física con código real y push. Despliegue manual, sin commit.

## Avisos de categorías por persona
- [x] Consultar categorías habilitadas sin enviar frases y transmitir solo la opción final permitida.
- [x] Verificar prioridad de Ayuda, versiones compatibles, pruebas y despliegue en voz.tatacare.app.

Publicado en tatacare.app y voz.tatacare.app. Esquema verificado en desarrollo y producción, cero categorías seleccionadas inicialmente. Pruebas de TataCare (92), Voz (6), tipos y compilación correctos. Catálogo de 26 frases verificado. Chromium con cuentas ficticias a 320, 390 y 1440 px, audiencia separada en Turno y Resumen, Ayuda compartida y baja de categoría verificadas. Origen y credencial verificados en HTTPS. No se enviaron push reales a la familia. Despliegue manual sin commit.
- [ ] Confirmar recepción push real al activar categorías en los dispositivos.

## Fase 3 · Solicitudes y respuestas
- [x] Sincronizar selecciones autorizadas con IDs estables y reintentos. Corregir solo la elección anterior del mismo vínculo y preservar Ayuda.
- [x] Consultar respuestas recientes del mismo teléfono en primer plano sin interrumpir la comunicación local.
- [x] Verificar pruebas, dos reconexiones, tres modos, rotación y pérdida del vínculo con datos ficticios.

10 pruebas de Voz. Verificados los tres modos, la rotación y el anuncio simulado en Chromium. En producción se compararon tablero, vinculación, sincronización y worker con la versión local. En desarrollo, con cuentas ficticias, Agua sin red llegó una vez tras dos reconexiones. Turno y Resumen vieron al mismo ganador de «Voy yo». Se verificaron la atención, la corrección, el silencio por dispositivo y la exclusión de una cuenta sin destinatario. Publicado para la ficha piloto.
- [ ] Confirmar audio y entrega de push en teléfonos físicos.

## Fase 4 · Configuración del tablero
- [x] Validar el tablero por vínculo y versión. Conservar la última configuración válida sin red y proteger los accesos por modo.
- [x] Diferir la aplicación durante un gesto, barrido, mensaje o alarma. Confirmar la versión aplicada y enviar la versión de cada selección.
- [x] Probar reconexión, JSON inválido, restauración, tres modos y despliegue.

17 pruebas de Voz correctas. Chromium verificó reposo, barrido, alarma, reinicio sin red y modo explícito. Verificados por HTTPS tablero, scripts, worker y accesos directos. Una frase encolada en la versión 1 llegó con su texto original tras restaurar la versión 2. Publicado en ambos dominios sin editar tableros reales.
- [ ] Comprobar audio y recepción push en dispositivos físicos.

## Fase 5A · Destinatarios en TataCare
- [x] Verificar que la PWA siga enviando todas las opciones y correcciones a Telegram cuando está configurado. La selección de destinatarios solo se aplica en TataCare.

17 pruebas correctas. Chromium sin conexión encoló cinco frases, cinco correcciones y Ayuda en Telegram. Los recursos de Voz siguen idénticos a la fase 4 publicada. No se enviaron mensajes reales.

## Nombre de instalación e iconos de Mi Voz
- [x] Actualizar nombre completo, etiqueta corta y caché sin cambiar el dominio, la ruta de inicio ni el almacenamiento.
- [x] Verificar la identidad de la PWA, el banner y la variante de desarrollo.
- [x] Comparar opciones de color con TataCare conservando la burbuja, el techo y el corazón. Esperar la elección antes de cambiar los iconos instalables.

17 pruebas correctas. Chromium verificó el manifiesto, el banner a 320 px y las cuatro variantes en fondos claro y oscuro. La copia de desarrollo conserva Voz Dev. Se eligió la opción D.

## Publicación del icono coral
- [x] Aplicar el diseño D en el manifiesto, accesos, instalación y caché.
- [x] Verificar el banner, el modo sin red y las rutas públicas, publicar en Vercel y sincronizar GitHub.

17 pruebas correctas. Chromium a 320 y 390 px, con y sin conexión. Vercel dpl_CDBPJZESxv7fh5NP1pbonoQ6p5kS activo en voz.tatacare.app, 15 recursos idénticos a los locales. Pendiente observar la actualización del icono en teléfonos ya instalados.

## Referencias tras el cambio de nombre del repositorio
- [x] Actualizar el enlace de GitHub Pages y el ejemplo de Telegram sin mover la carpeta local.
- [x] Verificar ambas URL (HTTP 200), la ausencia del nombre anterior en los archivos versionados y las 17 pruebas.

## Pictogramas de Mi Voz
- [x] Compartir los dibujos entre modos y distinguir las categorías, sensaciones y acciones sin cambiar Personas, colores, configuración ni la curita.
- [x] Revisar «Me siento» y comprobar pantallas, navegación y pruebas locales. Actualizar documentación y caché.

17 pruebas correctas. Chromium local a 320 × 568, 390 × 844 y 844 × 390. Se revisaron los SVG en barrido, la entrada a Me siento en cuadrícula y la lista de pulsaciones. Se eligió la cara neutra para distinguirla de Estoy triste. Pendiente validar reconocimiento en el teléfono con el usuario.

## Pictogramas blancos
- [x] Separar el color de los dibujos del texto y redibujar Calambres, Subir las piernas y Quiero compañía.
- [x] Verificar los tres modos, los fondos claros y las pruebas de regresión.

Chromium verificó el blanco de los pictogramas en los tres modos a 320 × 568, 390 × 844 y 844 × 390. Personas y Enfermera usan sus SVG de barrido en las vistas compactas. Se conservan las iniciales. 17 pruebas correctas.

## Revisión de Quiero y Baño
- [x] Ajustar los dos SVG y revisar la colección completa en Chromium y en vistas compactas.

Chromium verificó los tres modos a 320, 390 y 844 px de ancho. Lámina con 36 elementos, incluidas las iniciales y el indicador de sonido. 17 pruebas correctas.

## Gracias y Comida
- [x] Sustituir la plegaria por una mano con corazón y añadir un plato entre los cubiertos. Revisar ambos SVG en Chromium y ejecutar las pruebas.

Chromium a 320, 390 y 844 px de ancho. Revisados los dibujos y el espacio entre los dientes del tenedor. 17 pruebas correctas.
