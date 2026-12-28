<!-- Raíz de lo que se monta dentro del iframe. -->
<script lang="ts">
  import { editor } from '../editor/editor.svelte';
  import NodeView from './NodeView.svelte';
</script>

{#each editor.nodes as node (node.id)}<NodeView {node} />{/each}
