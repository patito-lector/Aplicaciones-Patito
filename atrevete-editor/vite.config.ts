import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  // Rutas relativas: el resultado de `npm run build` se puede servir desde
  // cualquier carpeta del servidor Go.
  base: './',
  plugins: [tailwindcss(), svelte()],
});
