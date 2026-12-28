<!-- Raíz de lo que se monta dentro del iframe. -->
<script lang="ts">
  import type { Node } from '../model/page';
  import NodeView from './NodeView.svelte';

  let { nodes }: { nodes: Node[] } = $props();
</script>

{#each nodes as node (node.id)}<NodeView {node} />{/each}
