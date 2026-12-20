# Patito Lector 🐥✦

Una sola app móvil (PWA) con todo Patito Lector. Al abrirla aparece **Patito animado** saludando y tres
opciones:

- **Lecturas** (`lecturas/`): tus reseñas, TBR y reto lector del año.
- **Tienda** (`tienda/`): catálogo de citas a ciegas con un libro, ebooks, cajitas y accesorios.
- **Pomodoro** (`pomodoro/`): por ahora una página de "muy pronto"; aquí va la app de pomodoro.

En cada sección, el botón **‹** de arriba a la izquierda vuelve al inicio.

## Lecturas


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

- `index.html`: portada con Patito y los tres botones.
- `inicio/patito.mp4`: animación de Patito. Trae arriba el color y abajo la transparencia; la portada
  las junta para que Patito quede recortado sobre el fondo. `inicio/patito.webp` es la imagen fija que se ve
  mientras carga (y si el teléfono tiene activado *reducir movimiento*).
- `lecturas/index.html`: app de lecturas.
- `tienda/index.html`, `tienda/fotos/`, `tienda/img/`: tienda con las fotos de los productos.
- `pomodoro/index.html`: sección Pomodoro.
- `manifest.json`: nombre, colores e iconos para instalarla.
- `sw.js`: caché para usarla sin conexión (cubre todas las secciones).
- `icons/`: logo de Patito Lector.
- `fonts/`: tipografías Croissant One y Josefin Sans (SIL Open Font License).
