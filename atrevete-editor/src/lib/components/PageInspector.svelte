<!-- Panel que se ve cuando no hay nada seleccionado: datos de la página. -->
<script lang="ts">
  import { editor } from '../editor/editor.svelte';
  import type { Page, PageStatus } from '../model/page';

  let { page }: { page: Page } = $props();

  const FIELDS = [
    ['title', 'Título'],
    ['subtitle', 'Subtítulo'],
    ['slug', 'Dirección (slug)'],
    ['description', 'Descripción para buscadores'],
    ['keywords', 'Palabras clave'],
  ] as const;
  // El cliente solo cambia lo que ven los buscadores, no la dirección ni el estado.
  const fields = FIELDS.filter(([key]) => !editor.clientMode || key === 'title' || key === 'description');
  const STATUSES: Record<PageStatus, string> = { draft: 'Borrador', private: 'Privada', published: 'Publicada' };
</script>

{#if editor.clientMode}
  <p class="mb-4 text-sm leading-relaxed text-black/70">Así aparece tu sitio en Google y en la pestaña del navegador.</p>
{/if}
<div class="space-y-3">
  {#each fields as [key, label] (key)}
    <label class="block">
      <span class="label">{label}</span>
      <input class="field" value={page[key] ?? ''} oninput={(e) => { const value = e.currentTarget.value; editor.change((p) => (p[key] = value), `page:${key}`); }} />
    </label>
  {/each}
  {#if !editor.clientMode}
  <label class="block">
    <span class="label">Estado</span>
    <select class="field" value={page.status} onchange={(e) => { const value = e.currentTarget.value as PageStatus; editor.change((p) => (p.status = value)); }}>
      {#each Object.entries(STATUSES) as [value, label] (value)}<option {value}>{label}</option>{/each}
    </select>
  </label>
  <details>
    <summary class="cursor-pointer text-sm">Ver JSON</summary>
    <pre class="mt-2 overflow-auto rounded bg-black/5 p-2 text-xs">{JSON.stringify(page, null, 2)}</pre>
  </details>
  {/if}
</div>
