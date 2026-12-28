<script lang="ts">
  import { blocks } from '../blocks/blocks';
  import { editor } from '../editor/editor.svelte';
  import { importHtml } from '../model/importHtml';
  import Icon from './Icon.svelte';

  let html = $state('');

  function paste() {
    editor.insert(importHtml(html));
    html = '';
  }
</script>

<h2 class="panel-title">Agregar</h2>
<div class="grid grid-cols-3 gap-1.5">
  {#each blocks as block (block.label)}
    <button
      class="flex flex-col items-center gap-1.5 rounded-lg border border-white/15 px-1 py-3 text-xs font-semibold text-white/80 hover:border-white hover:text-white"
      onclick={() => editor.insert([block.create()])}
    >
      <Icon name={block.icon} />
      {block.label}
    </button>
  {/each}
</div>
<p class="mt-3 text-xs leading-relaxed text-white/60">
  Entra en la sección o caja seleccionada. Si seleccionaste otra cosa, queda justo después.
</p>

<details class="mt-4 text-sm">
  <summary class="text-white/80 hover:text-white">Pegar HTML de una plantilla</summary>
  <textarea
    class="mt-2 w-full rounded-lg border border-white/20 bg-black px-3 py-2 font-mono text-xs text-white outline-none focus:border-brand"
    rows="5"
    aria-label="HTML de la plantilla"
    bind:value={html}
  ></textarea>
  <button
    class="mt-1 w-full rounded-lg bg-white py-2 font-semibold text-black disabled:bg-white/20 disabled:text-white/50"
    disabled={!html.trim()}
    onclick={paste}>Insertar</button
  >
</details>
