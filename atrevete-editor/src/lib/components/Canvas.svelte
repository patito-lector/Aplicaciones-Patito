<!-- Vista previa. Usa un iframe por dos razones: los estilos del editor no se
     mezclan con los de la página, y los prefijos md:, lg:... responden al ancho
     del iframe, así que la vista móvil es real. -->
<script lang="ts">
  import { mount, unmount } from 'svelte';
  import { editor } from '../editor/editor.svelte';
  import { addFonts, applyStyles, previewHtml } from '../editor/preview';
  import PageView from './PageView.svelte';
  import SelectionBox from './SelectionBox.svelte';

  let { width }: { width: string } = $props();
  let frame = $state.raw<HTMLIFrameElement>()!;
  let doc = $state.raw<Document | null>(null);

  const srcdoc = previewHtml(
    `[data-editable] { cursor: pointer; }
    /* Marca un solo elemento: el que quedaría seleccionado al hacer clic. */
    html:not([data-client]) [data-editable]:hover:not(:has([data-editable]:hover)),
    html[data-client] [data-editable]:hover:not([data-editable] [data-editable]) { outline: 1px dashed #ff5800; }
    /* Solo cajas vacías sin estilos: las decorativas de una plantilla no se tocan. */
    div:empty:is([class=""], :not([class])):not([style]) { min-height: 4rem; background: repeating-linear-gradient(45deg, #0000 0 8px, #0001 8px 16px); }`,
    editor.clientMode ? 'data-client' : '',
  );

  // El click selecciona en vez de seguir enlaces o enviar formularios.
  function select(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    const target = (event.target as Element).closest?.('[data-node-id]');
    editor.select(target?.getAttribute('data-node-id') ?? null);
  }

  $effect(() => {
    if (!doc) return;
    const view = mount(PageView, { target: doc.body, props: { get nodes() { return editor.nodes; } } });
    doc.addEventListener('click', select, true);
    return () => {
      void unmount(view);
    };
  });

  // Al elegir algo en un panel, la vista previa se desplaza hasta mostrarlo.
  $effect(() => {
    if (!doc || !editor.selectedId) return;
    const element = doc.querySelector(`[data-node-id="${CSS.escape(editor.selectedId)}"]`);
    const view = doc.defaultView;
    if (!element || !view) return;
    // En el teléfono, el panel para editar tapa la mitad inferior de la página.
    const covered = matchMedia('(width < 64rem)').matches;
    const visible = view.innerHeight * (covered ? 0.45 : 1);
    if (covered) doc.body.style.paddingBottom = `${view.innerHeight - visible}px`;
    const { top, bottom } = element.getBoundingClientRect();
    if (bottom < 0 || top > visible - 40) view.scrollBy({ top: top - visible / 3, behavior: 'instant' });
    return () => {
      doc!.body.style.paddingBottom = '';
    };
  });

  $effect(() => {
    if (doc && editor.page) applyStyles(doc, editor.page, editor.themeCss);
  });
  $effect(() => {
    if (doc) return addFonts(doc, editor.page?.site?.fontSources);
  });
</script>

<div class="relative h-full overflow-hidden">
  <iframe
    bind:this={frame}
    {srcdoc}
    title="Vista previa"
    class="mx-auto h-full max-w-full bg-white"
    style:width
    onload={() => (doc = frame.contentDocument)}
  ></iframe>
  {#if doc}<SelectionBox {doc} {frame} />{/if}
</div>
