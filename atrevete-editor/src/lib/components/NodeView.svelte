<!-- Dibuja un nodo y sus hijos. Está en pocas líneas a propósito: los saltos
     de línea entre etiquetas se convertirían en espacios visibles. -->
<script lang="ts">
  import { editor } from '../editor/editor.svelte';
  import { isContent } from '../model/content';
  import type { Node } from '../model/page';
  import { isSafeAttribute, isSafeTag } from '../model/safety';
  import { isVoid } from '../model/tree';
  import Self from './NodeView.svelte';

  const SVG = 'http://www.w3.org/2000/svg';
  let { node, svg = false }: { node: Node; svg?: boolean } = $props();

  const editable = $derived(!editor.clientMode || isContent(node) || undefined);
  const inSvg = $derived(svg || node.tag === 'svg');
  const attributes = $derived(
    Object.fromEntries((node.attributes ?? []).filter(isSafeAttribute).map((a) => [a.name, a.value])),
  );
</script>

{#snippet children()}{#each node.children ?? [] as child (child.id)}<Self node={child} svg={inSvg && node.tag !== 'foreignObject'} />{/each}{/snippet}

{#if node.kind === 'text'}{node.value}{:else if isSafeTag(node.tag)}{#if isVoid(node)}<svelte:element this={node.tag} {...attributes} class={node.classes?.join(' ')} data-node-id={node.id} data-selected={editor.selectedId === node.id || undefined} data-editable={editable} />{:else}<svelte:element this={node.tag} xmlns={inSvg ? SVG : undefined} {...attributes} class={node.classes?.join(' ')} data-node-id={node.id} data-selected={editor.selectedId === node.id || undefined} data-editable={editable}>{@render children()}</svelte:element>{/if}{/if}
