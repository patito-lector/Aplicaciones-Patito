# Videos de Patito Lector

Videos verticales (1080 × 1920, 30 cuadros por segundo) hechos con la app y el sitio reales dentro de un celular dibujado.

## Estilo de sonido
- Sin música. Solo efectos, calzados con lo que pasa en pantalla.
- Click de mouse al tocar un botón, teclas al escribir, tics de rueda al deslizar.
- Pop suave cuando aparece un título, un corazón o un producto.
- Brillo corto cuando algo se completa y en el cierre.
- Woosh: máximo dos por video y suaves (entrada y cierre). Nunca en cada cambio de escena.

## Estilo visual
- Rosa `#d28faf`, celeste `#a7d7e5`, crema `#fff8ea`, tinta `#43203a`, celeste oscuro `#1f5668`.
- Títulos en Croissant One, textos en Josefin Sans.
- Siempre el Patito del logo (con sus lentes celestes), salvo que se pida un sticker (`guia/v-sticker.html` es la prueba con «¿KHE?!»).
- Patito animado abre y cierra. El cierre muestra la dirección web.
- Datos de ejemplo marcados como ejemplo. No usar mensajes de clientes sin permiso.

## Archivos
- `efectos.py`: crea los efectos y reemplaza el audio del video.
- `app/` y `sitio/`: `v.html` es la escena y `g.js` graba los cuadros con Playwright.
- `guia/`: el video de la guía de preguntas (los novios que no sabían pedir), con su propio `sonido.py`.
- `sitio/enc.sh`: une las escenas con ffmpeg.

Las rutas de los scripts apuntan a la carpeta de trabajo donde se grabaron; hay que ajustarlas antes de volver a usarlos.
