<script lang="ts">
  import BlockPalette from './lib/components/BlockPalette.svelte';
  import Canvas from './lib/components/Canvas.svelte';
  import ContentInspector from './lib/components/ContentInspector.svelte';
  import ContentList from './lib/components/ContentList.svelte';
  import NodeInspector from './lib/components/NodeInspector.svelte';
  import PageInspector from './lib/components/PageInspector.svelte';
  import Tree from './lib/components/Tree.svelte';
  import { editor } from './lib/editor/editor.svelte';

  const WIDTHS = { Escritorio: '100%', Tablet: '768px', Móvil: '390px' };
  let width = $state(WIDTHS.Escritorio);

  void editor.load();
</script>

<svelte:window onbeforeunload={(e) => { if (editor.dirty) e.preventDefault(); }} />

<div class="flex h-screen flex-col bg-stone-200 text-stone-900">
  <header class="flex items-center gap-2 border-b border-stone-300 bg-white px-4 py-2">
    <button class="mr-auto cursor-pointer truncate font-semibold" title="Datos de la página" onclick={() => (editor.selectedId = null)}>
      {editor.page?.title || 'Sin título'}
    </button>
    {#if editor.error}<span role="alert" class="text-sm text-red-700">{editor.error}</span>{/if}
    {#each Object.entries(WIDTHS) as [label, value] (label)}
      <button class={['btn', width === value && 'bg-stone-200']} aria-pressed={width === value} onclick={() => (width = value)}>{label}</button>
    {/each}
    <button class="btn ml-4" disabled={!editor.canUndo} onclick={() => editor.undo()}>Deshacer</button>
    <button class="btn" disabled={!editor.canRedo} onclick={() => editor.redo()}>Rehacer</button>
    <button class="btn btn-primary" disabled={!editor.dirty} onclick={() => editor.save()}>{editor.dirty ? 'Guardar' : 'Guardado'}</button>
  </header>

  <div class="grid min-h-0 flex-1 grid-cols-[16rem_1fr_20rem]">
    <aside class="overflow-y-auto border-r border-stone-300 bg-white p-4">
      {#if editor.clientMode}
        <ContentList />
      {:else}
        <BlockPalette />
        <h2 class="panel-title mt-6">Estructura</h2>
        <Tree nodes={editor.nodes} />
      {/if}
    </aside>
    <main class="min-w-0 p-4"><Canvas {width} /></main>
    <aside class="overflow-y-auto border-l border-stone-300 bg-white p-4">
      {#if editor.selected}
        {#key editor.selected.id}
          {#if editor.clientMode}<ContentInspector node={editor.selected} />{:else}<NodeInspector node={editor.selected} />{/if}
        {/key}
      {:else if editor.page}
        <PageInspector page={editor.page} />
      {/if}
    </aside>
  </div>
</div>
