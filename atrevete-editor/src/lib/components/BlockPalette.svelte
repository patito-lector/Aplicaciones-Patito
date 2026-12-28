<script lang="ts">
  import { blocks } from '../blocks/blocks';
  import { editor } from '../editor/editor.svelte';
  import { importHtml } from '../model/importHtml';

  let html = $state('');

  function paste() {
    editor.insert(importHtml(html));
    html = '';
  }
</script>

<h2 class="panel-title">Bloques</h2>
<div class="grid grid-cols-2 gap-2">
  {#each blocks as block (block.label)}
    <button class="btn py-3" onclick={() => editor.insert([block.create()])}>{block.label}</button>
  {/each}
</div>
<p class="mt-2 text-xs text-stone-500">
  Se insertan dentro de la sección seleccionada, o después del elemento seleccionado.
</p>

<details class="mt-4">
  <summary class="cursor-pointer text-sm">Pegar HTML de una plantilla</summary>
  <textarea class="field mt-2 font-mono" rows="5" aria-label="HTML de la plantilla" bind:value={html}></textarea>
  <button class="btn mt-1 w-full" disabled={!html.trim()} onclick={paste}>Insertar</button>
</details>
