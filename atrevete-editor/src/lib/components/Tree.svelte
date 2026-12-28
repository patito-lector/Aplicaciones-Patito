<!-- Estructura de la página. Muestra el primer nivel y la rama de lo
     seleccionado; el texto va como resumen. -->
<script lang="ts">
  import { editor } from '../editor/editor.svelte';
  import { contains } from '../model/content';
  import { nameOf } from '../model/names';
  import type { Node } from '../model/page';
  import Icon from './Icon.svelte';
  import Self from './Tree.svelte';

  let { nodes, depth = 0 }: { nodes: Node[]; depth?: number } = $props();

  const elements = $derived(nodes.filter((n) => n.kind === 'element'));
  const summary = (node: Node) =>
    (node.children ?? []).filter((n) => n.kind === 'text').map((n) => n.value).join(' ').trim();
  const isCurrent = (node: Node) => editor.selectedId === node.id;
  // El interior de un ícono no se edita desde aquí.
  const hasChildren = (node: Node) => node.tag !== 'svg' && !!node.children?.some((n) => n.kind === 'element');
  const isExpanded = (node: Node) =>
    hasChildren(node) && (depth === 0 || (!!editor.selectedId && contains(node, editor.selectedId)));
</script>

<ul>
  {#each elements as node (node.id)}
    <li>
      <button
        class="row flex items-center gap-1.5"
        aria-current={isCurrent(node)}
        aria-expanded={hasChildren(node) ? isExpanded(node) : undefined}
        title="<{node.tag}>"
        onclick={() => editor.select(node.id)}
        {@attach (row) => { if (isCurrent(node)) row.scrollIntoView({ block: 'center' }); }}
      >
        {nameOf(node)}
        <span class="min-w-0 truncate font-normal text-white/50">{summary(node)}</span>
        {#if hasChildren(node)}
          <span class={['ml-auto [&>svg]:size-3.5', isExpanded(node) && 'rotate-90']}><Icon name="expand" /></span>
        {/if}
      </button>
      {#if isExpanded(node)}
        <div class="ml-3 border-l border-white/10"><Self nodes={node.children ?? []} depth={depth + 1} /></div>
      {/if}
    </li>
  {/each}
</ul>
