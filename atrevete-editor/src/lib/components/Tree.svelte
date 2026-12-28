<!-- Estructura de la página. Solo muestra elementos; el texto va como resumen. -->
<script lang="ts">
  import { editor } from '../editor/editor.svelte';
  import type { Node } from '../model/page';
  import Self from './Tree.svelte';

  let { nodes }: { nodes: Node[] } = $props();

  const elements = $derived(nodes.filter((n) => n.kind === 'element'));
  const summary = (node: Node) =>
    (node.children ?? []).filter((n) => n.kind === 'text').map((n) => n.value).join(' ');
</script>

<ul class="text-sm">
  {#each elements as node (node.id)}
    <li>
      <button
        class={['w-full cursor-pointer truncate rounded px-2 py-1 text-left hover:bg-stone-100', editor.selectedId === node.id && 'bg-blue-100']}
        onclick={() => (editor.selectedId = node.id)}
      >
        <span class="font-mono text-xs text-stone-500">{node.tag}</span>
        {summary(node)}
      </button>
      {#if node.children?.length}
        <div class="ml-3 border-l border-stone-200 pl-1"><Self nodes={node.children} /></div>
      {/if}
    </li>
  {/each}
</ul>
