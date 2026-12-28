// Documento del iframe que muestra una página. Lo comparten el editor y la
// miniatura de "Mis sitios".
//
// Dentro corre @tailwindcss/browser, que genera el CSS de cualquier clase en el
// momento en que aparece. Es solo para la app, no para el sitio público.
import tailwindUrl from '@tailwindcss/browser?url';
import type { Page } from '../model/page';

export const previewHtml = (css = '', htmlAttributes = '') => `<!doctype html><html ${htmlAttributes}><head><meta charset="utf-8">
  <style type="text/tailwindcss" id="theme-css">@import "tailwindcss";</style>
  <style id="page-css"></style>
  <style>iframe, video { pointer-events: none; } ${css}</style>
  <script src="${tailwindUrl}"><\/script></head><body></body></html>`;

/** Aplica el tema, el idioma y el CSS propio de la página. */
export function applyStyles(doc: Document, page: Page, themeCss: string) {
  const { lang, theme_slug, local_styles, specs } = page;
  doc.documentElement.lang = lang;
  doc.documentElement.dataset.theme = theme_slug ?? '';
  const css = `@import "tailwindcss";\n${themeCss}`; // los @import van antes que cualquier otra regla
  const theme = doc.getElementById('theme-css')!;
  if (theme.textContent !== css) theme.textContent = css;
  doc.getElementById('page-css')!.textContent = [specs.styles.custom, local_styles].filter(Boolean).join('\n');
}

/** Agrega las fuentes del sitio y devuelve cómo quitarlas. */
export function addFonts(doc: Document, sources: string[] = []) {
  const links = sources.map((href) => {
    const link = doc.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    doc.head.append(link);
    return link;
  });
  return () => links.forEach((link) => link.remove());
}
