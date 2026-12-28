<!-- Miniatura viva de una página: el sitio real, reducido. Decorativa. -->
<script lang="ts">
  import { mount, unmount } from 'svelte';
  import { loadPage, loadTheme } from '../app/api';
  import { addFonts, applyStyles, previewHtml } from '../editor/preview';
  import PageView from './PageView.svelte';

  let { id }: { id: string } = $props();

  const WIDTH = 1280;
  const HEIGHT = 800;
  let width = $state(0);
  let frame = $state.raw<HTMLIFrameElement>();
  let ready = $state(false);
  let destroy = () => {};

  async function render() {
    const doc = frame!.contentDocument!;
    try {
      const page = await loadPage(id);
      applyStyles(doc, page, page.theme_slug ? await loadTheme(page.theme_slug) : '');
      addFonts(doc, page.site?.fontSources);
      const view = mount(PageView, { target: doc.body, props: { nodes: page.specs.structure } });
      destroy = () => void unmount(view);
      ready = true;
    } catch {
      // Sin miniatura queda el recuadro vacío; el sitio se puede abrir igual.
    }
  }

  $effect(() => () => destroy());
</script>

<div class="pointer-events-none relative aspect-[16/10] overflow-hidden bg-white/10" bind:clientWidth={width} aria-hidden="true" inert>
  <iframe
    bind:this={frame}
    title=""
    srcdoc={previewHtml('body { overflow: hidden; }')}
    onload={render}
    class={['origin-top-left bg-white transition-opacity duration-300 motion-reduce:transition-none', !ready && 'opacity-0']}
    style:width="{WIDTH}px"
    style:height="{HEIGHT}px"
    style:transform="scale({width / WIDTH})"
  ></iframe>
</div>
