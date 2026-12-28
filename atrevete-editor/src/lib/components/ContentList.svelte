<!-- Modo cliente: todo lo editable de la página, también lo que no se ve en la
     vista previa (por ejemplo, lo que aparece con una animación). -->
<script lang="ts">
  import { editor } from '../editor/editor.svelte';
  import { listContents, summaryOf } from '../model/content';

  const contents = $derived(listContents(editor.nodes));
</script>

<h2 class="panel-title">Contenido de la página</h2>
<p class="mb-2 text-xs text-stone-500">Toca algo en la página o elígelo aquí.</p>
<ul class="text-sm">
  {#each contents as node (node.id)}
    <li>
      <button
        class={['w-full cursor-pointer truncate rounded px-2 py-1 text-left hover:bg-stone-100', /^h[1-6]$/.test(node.tag ?? '') && 'font-semibold', editor.selectedId === node.id && 'bg-blue-100']}
        onclick={() => editor.select(node.id)}
      >
        {summaryOf(node)}
      </button>
    </li>
  {/each}
</ul>
