# Patito Lector · Mis lecturas 🐥✦

App móvil (PWA) para llevar tu vida lectora con el estilo de **Patito Lector**:

- **Leídos**: registra cada libro con puntuación de 0,5 a 5 estrellas, fechas y tu reseña.
- **Librero**: tus leídos del año como lomos en un gran librero de madera (el grosor depende de
  las páginas, los favoritos llevan banda amarilla y los de 5★ una estrellita). Toca un lomo para abrir
  su reseña. Puedes cambiar a vista de lista cuando quieras.
- **TBR**: tu pila de libros pendientes, con prioridades ⭐ y etiquetas para filtrar.
- **Leyendo**: los libros en curso aparecen arriba en *Leídos*.
- **Mi año**: reto anual con barra de progreso y ritmo, libros por mes, páginas leídas,
  puntuación media, distribución de estrellas, tus favoritos y autor más leído.
- **Copia de seguridad**: exporta e importa tus datos en un archivo JSON.
- Funciona **sin conexión** y tus datos se guardan **solo en tu teléfono**.

## Cómo instalarla en el móvil

1. Publica la carpeta en un hosting estático con HTTPS (por ejemplo, GitHub Pages:
   *Settings → Pages → Deploy from branch*).
2. Abre la dirección en el móvil:
   - **iPhone (Safari)**: Compartir → *Añadir a pantalla de inicio*.
   - **Android (Chrome)**: menú ⋮ → *Instalar aplicación*.

## Probarla en el computador

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

## Archivos

- `index.html`: toda la app (HTML, estilos y lógica).
- `manifest.json`: nombre, colores e iconos para instalarla.
- `sw.js`: caché para usarla sin conexión.
- `icons/`: logo de Patito Lector.
- `fonts/`: tipografías Croissant One, Josefin Sans y DynaPuff (título) (SIL Open Font License).

## La tiendita de Patito (juego)

En `tiendita/` hay un juego cozy en 3D: guardas cada libro en el estante de su género según sus pistas, atiendes a clientes según sus
gustos y envuelves cada libro como una cita a ciegas, con pistas y regalos literarios. Se abre en
`/tiendita/` y la partida se guarda en el navegador.

- `datos.js`: citas, pistas, clientes, regalos, papeles y precios. Es el archivo para sumar contenido.
  Las citas y los accesorios salen de patitolector.cl (catálogo revisado el 30-12-2026). El título real
  de cada libro es secreto y no aparece.
- `lugares.js`: la tiendita con vitrina y sus sucursales (se construyen de a una). El opening está en `mundo.js` y los precios en `SUCURSALES`, en `datos.js`. `sucursales/`: sus fotos.
- `eventos.js`: el clima, los adornos y los gorritos de los días con evento. Sus reglas y fechas están en `EVENTOS`, en `datos.js`. `eventos/`: sus fotos.
- `tarjeta.js`: dibuja la imagen para compartir en Instagram, en formato historia y publicación.
- `historias.js`: las historias de los clientes, por capítulos. El club de lectura, la cita del día, la decoración y la guía del primer día están en `juego.js` (`MODOS` y `guia`).
- `textos.js`: todas las voces: pistas alternativas de cada cita, saludos, frases y pedidos de la cafetería.
- `carino.js`: textos y reglas de abrir la cita, el cariño de los clientes (recuerdos, secretos, cumpleaños), las sorpresas de la mañana y las tres preguntas de tu propia cita a ciegas.
- `tienda.js`: lee el stock de patitolector.cl en vivo. Oculta las citas agotadas y suma las nuevas, con género y pistas según su nombre y categorías. Una cita agregada a mano en `textos.js` siempre manda sobre la automática. No entran las categorías para adultos ni los packs.
- Los e-books (categoría E-reader de la tienda) tienen su propia vitrina, que llega gratis el día 3 y en las partidas ya empezadas al dormir. `e` en `datos.js` dice a qué género se parecen por dentro. La primera pista siempre habla de leer en pantalla. Fundas y láminas no entran.
- La revelación de una cita ocurre una vez por día del juego y nunca muestra el título ni la portada.
- Los enlaces a las citas van al inicio de la tienda con `#cita=NÚMERO`: el plugin abre ahí la ficha del libro, con las recomendaciones de Patito y el carrito.
- `cafe.js`: la barra de la cafetería (minijuegos, servir, arte en la espuma, recetario secreto) y la ventana de música y calma.
- `musica.js`: compone y toca la música de cada lugar, sin archivos de audio. Los pedidos especiales (`ENCARGOS`) y el álbum (`STICKERS`) están en `datos.js`.
- `portadas/`: las portadas de la tienda y el Patito de cada género. `img/`: fotos de los accesorios. `logo.js`: el logo, incrustado para el delantal y los paquetes.
- `juego.js`: reglas y pantallas. `mundo.js`: la escena 3D. `dibujos.js`: iconos. `estilo.css`: estilos.
- `three.min.js`: Three.js 0.149 (licencia MIT), incluido para que funcione sin conexión.

### Subirla a patitolector.cl

`wordpress/tiendita-patito.zip` es un plugin de WordPress que muestra el juego en `/tiendita/` y una invitación en el inicio, bajo la franja de la app.
Se sube en *Plugins → Añadir nuevo → Subir plugin* y se activa. Para una versión nueva: cambia `Version` y
`TIENDITA_VERSION` en `wordpress/tiendita-patito.php`, ejecuta `wordpress/armar.sh` y sube el zip otra vez
(*Reemplazar el actual*). Desde el celular se puede instalar (`instalar.js`, `iconos/` y `wordpress/sin-conexion.js`) y abre sin internet.
Las partidas viven en el navegador de cada persona, así que no se pierden.

## La tiendita en Play Store

- `android/`: la app. Lleva dentro el juego de `tiendita/` y solo pide a internet el stock. `src/main/web/app.js` conecta guardar, compartir y el botón atrás. `window.APP` le avisa al juego que está en la app, y ahí se quitan los enlaces de compra de e-books.
- `play/ficha.md`: textos, respuestas de los formularios y cómo sacar una versión nueva. `play/`: ícono, portada y capturas.
- `wordpress/privacidad.html`: la política de privacidad, en patitolector.cl/tiendita/?app=privacidad.
