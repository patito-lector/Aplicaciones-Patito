<!-- Vista previa. Usa un iframe por dos razones: los estilos del editor no se
     mezclan con los de la página, y los prefijos md:, lg:... responden al ancho
     del iframe, así que la vista móvil es real.
     Dentro corre @tailwindcss/browser, que genera el CSS de cualquier clase en
     el momento en que aparece. Es solo para editar, no para el sitio público. -->
<script lang="ts">
  import tailwindUrl from '@tailwindcss/browser?url';
  import { mount, unmount } from 'svelte';
  import { editor } from '../editor/editor.svelte';
  import PageView from './PageView.svelte';

  let { width }: { width: string } = $props();
  let frame: HTMLIFrameElement;
  let doc = $state.raw<Document | null>(null);

  const srcdoc = `<!doctype html><html><head><meta charset="utf-8">
    <style type="text/tailwindcss" id="theme-css">@import "tailwindcss";</style>
    <style id="page-css"></style>
    <style>
      [data-editable] { cursor: pointer; }
      [data-editable]:hover { outline: 1px dashed #60a5fa; outline-offset: -1px; }
      [data-node-id][data-selected] { outline: 2px solid #2563eb; outline-offset: -2px; }
      /* Solo cajas vacías sin estilos: las decorativas de una plantilla no se tocan. */
      div:empty:is([class=""], :not([class])):not([style]) { min-height: 4rem; background: repeating-linear-gradient(45deg, #0000 0 8px, #0001 8px 16px); }
      iframe, video { pointer-events: none; }
    </style>
    <script src="${tailwindUrl}"><\/script></head><body></body></html>`;

  // El click selecciona en vez de seguir enlaces o enviar formularios.
  function select(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    const target = (event.target as Element).closest?.('[data-node-id]');
    editor.select(target?.getAttribute('data-node-id') ?? null);
  }

  $effect(() => {
    if (!doc) return;
    const view = mount(PageView, { target: doc.body });
    doc.addEventListener('click', select, true);
    return () => {
      void unmount(view);
    };
  });

  // Al elegir algo en un panel, la vista previa se desplaza hasta mostrarlo.
  $effect(() => {
    if (!doc || !editor.selectedId) return;
    const element = doc.querySelector(`[data-node-id="${CSS.escape(editor.selectedId)}"]`);
    if (!element) return;
    const { top, bottom } = element.getBoundingClientRect();
    if (bottom < 0 || top > doc.documentElement.clientHeight) element.scrollIntoView({ block: 'center' });
  });

  $effect(() => {
    if (!doc) return;
    // Los @import deben ir antes que cualquier otra regla.
    doc.getElementById('theme-css')!.textContent = `@import "tailwindcss";\n${editor.themeCss}`;
  });

  // Fuentes del sitio (SiteIdentity.fontSources): hojas de estilo como las de Google Fonts.
  $effect(() => {
    const target = doc;
    if (!target) return;
    const links = (editor.page?.site?.fontSources ?? []).map((href) => {
      const link = target.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      target.head.append(link);
      return link;
    });
    return () => links.forEach((link) => link.remove());
  });

  // Idioma, tema y CSS propio de la página.
  $effect(() => {
    if (!doc || !editor.page) return;
    const { lang, theme_slug, local_styles, specs } = editor.page;
    doc.documentElement.lang = lang;
    doc.documentElement.dataset.theme = theme_slug ?? '';
    doc.getElementById('page-css')!.textContent = [specs.styles.custom, local_styles].filter(Boolean).join('\n');
  });
</script>

<iframe
  bind:this={frame}
  {srcdoc}
  title="Vista previa"
  class="mx-auto h-full max-w-full bg-white shadow"
  style:width
  onload={() => (doc = frame.contentDocument)}
></iframe>
