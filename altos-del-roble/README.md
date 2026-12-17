# Viña Altos del Roble · sitio web

Sitio de una viña boutique **ficticia** del Valle de Colchagua (vinos, experiencias, galería y
formulario de reserva). Es una versión estática del proyecto Lovable «Altos del Roble».

- `dist/`: el sitio ya compilado. Se puede publicar tal cual en cualquier hosting estático
  (con GitHub Pages queda en `…/altos-del-roble/dist/`).
- `src/`: el código (React + Vite + Tailwind + TanStack Router, animaciones con GSAP y Lenis).
  - `src/data/`: todo el contenido (vinos, experiencias, precios, contacto, galería).
  - `src/assets/`: las fotografías.

## Reservas y newsletter

Al no tener servidor, las solicitudes se guardan solo en el navegador de quien las envía
(localStorage). Para recibirlas de verdad, cambia las dos funciones de
`src/lib/reservation.functions.ts` por una llamada a un servicio de formularios.

## Comandos

```bash
npm install
npm run dev        # servidor local
npm run build      # genera dist/
npm run typecheck
```
