<!-- Marco naranja sobre lo seleccionado. Vive fuera del iframe para que los
     estilos de la página no lo alteren ni lo recorten. -->
<script lang="ts">
  import { editor } from '../editor/editor.svelte';
  import { nameOf } from '../model/names';

  let { doc, frame }: { doc: Document; frame: HTMLIFrameElement } = $props();
  let box = $state<{ x: number; y: number; w: number; h: number } | null>(null);

  // Se mide en cada cuadro: el elemento puede moverse por scroll, animaciones,
  // fuentes o imágenes que terminan de cargar.
  $effect(() => {
    const id = editor.selectedId;
    if (!id) {
      box = null;
      return;
    }
    let request = 0;
    const measure = () => {
      const rect = doc.querySelector(`[data-node-id="${CSS.escape(id)}"]`)?.getBoundingClientRect();
      const next = rect && { x: rect.x + frame.offsetLeft, y: rect.y + frame.offsetTop, w: rect.width, h: rect.height };
      if (!next) box = null;
      else if (!box || next.x !== box.x || next.y !== box.y || next.w !== box.w || next.h !== box.h) box = next;
      request = requestAnimationFrame(measure);
    };
    request = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(request);
  });

  const TAB = 24;
</script>

{#if box && editor.selected}
  <div
    class="pointer-events-none absolute top-0 left-0 outline-2 outline-brand"
    style:transform="translate({box.x}px, {box.y}px)"
    style:width="{box.w}px"
    style:height="{box.h}px"
  >
    <!-- El corte diagonal repite el de la A del logo. -->
    <span
      class="absolute left-[-2px] bg-brand pr-5 pl-2.5 text-xs leading-6 font-bold whitespace-nowrap text-black [clip-path:polygon(0_0,100%_0,calc(100%-10px)_100%,0_100%)]"
      style:top="{box.y - frame.offsetTop < TAB ? Math.max(0, frame.offsetTop - box.y) : -TAB}px"
    >
      {nameOf(editor.selected)}
    </span>
  </div>
{/if}
