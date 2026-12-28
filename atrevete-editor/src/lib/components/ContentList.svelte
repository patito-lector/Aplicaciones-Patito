<!-- Modo cliente: todo lo editable de la página, también lo que no se ve en la
     vista previa (por ejemplo, lo que aparece con una animación). -->
<script lang="ts">
  import { editor } from '../editor/editor.svelte';
  import { listContents, summaryOf } from '../model/content';
  import type { Node } from '../model/page';

  const contents = $derived(listContents(editor.nodes));
  const isCurrent = (node: Node) => editor.selectedId === node.id;
</script>

<h2 class="panel-title">Contenido</h2>
<p class="mb-3 text-xs leading-relaxed text-white/60">Toca algo en la página o elígelo en esta lista.</p>
<ul>
  {#each contents as node (node.id)}
    <li>
      <button
        class={['row', /^h[1-6]$/.test(node.tag ?? '') && 'mt-3 font-semibold text-white']}
        aria-current={isCurrent(node)}
        onclick={() => editor.select(node.id)}
        {@attach (row) => { if (isCurrent(node)) row.scrollIntoView({ block: 'nearest' }); }}
      >
        {summaryOf(node)}
      </button>
    </li>
  {/each}
</ul>
