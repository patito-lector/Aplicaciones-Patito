<!-- Modo cliente: solo textos, fotos y enlaces del contenido seleccionado. -->
<script lang="ts">
  import { editor } from '../editor/editor.svelte';
  import { fieldsOf } from '../model/content';
  import type { Node } from '../model/page';
  import { locate } from '../model/tree';
  import ContentText from './ContentText.svelte';

  let { node }: { node: Node } = $props();

  // Se calculan al seleccionar: así un campo no desaparece si se borra todo su texto.
  // svelte-ignore state_referenced_locally
  const fields = fieldsOf(node);
  const rows = $derived(fields.map((field) => ({ field, target: locate([node], field.id)?.node })));
</script>

<h2 class="panel-title">Editar contenido</h2>
<div class="space-y-3">
  {#each rows as { field, target } (field.kind === 'text' ? field.id : `${field.id}:${field.name}`)}
    {#if target && field.kind === 'text'}
      <ContentText node={target} />
    {:else if target && field.kind === 'attribute'}
      <label class="block">
        <span class="label">{field.label}</span>
        <input
          class="field"
          value={target.attributes?.find((a) => a.name === field.name)?.value ?? ''}
          oninput={(e) => editor.setAttribute(field.id, field.name, e.currentTarget.value)}
        />
      </label>
    {/if}
  {/each}
</div>
