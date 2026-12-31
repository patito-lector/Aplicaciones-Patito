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
- `fonts/`: tipografías Croissant One y Josefin Sans (SIL Open Font License).

# Patito Lector · Juegos para calmar la mente 🌙

App aparte, en la carpeta `juegos/` (se abre en `/juegos/` y se instala igual que la anterior). Sopas de
letras y palabras cruzadas literarias, sin cronómetro, puntajes ni rachas.

- **11 temas** (con un tema sorpresa) y **3 tamaños**. Cada partida genera un tablero nuevo.
- **Mis libros**: tableros armados con los leídos de la app Lecturas (autores, títulos, frases guardadas,
  reseñas y personajes de libros conocidos, en `juegos/libros.js`). Si ambas apps están en el mismo dominio,
  los encuentra sola; si no, se trae la copia que exporta Lecturas. Solo lee, y nada sale del teléfono.
- **La página de hoy**: dos juegos diarios, iguales para todos los lectores.
- **Mi cuaderno**: cada palabra resuelta queda anotada con su significado.
- **Ambiente**: lluvia o chimenea de fondo, y una pausa guiada para respirar un minuto.
- La partida se guarda sola y todo funciona sin conexión.

Para añadir palabras, edita `juegos/palabras.js` (una por línea: `Palabra|Pista`) y luego ejecuta
`node juegos/pruebas.js`, que avisa si hay repetidas o pistas que delatan la respuesta. Al publicar cambios,
sube el número de `CACHE` en `juegos/sw.js`.
