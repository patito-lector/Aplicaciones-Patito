<script lang="ts">
  import logo from '../../assets/atrevete-isotipo.png';
  import BlockPalette from '../components/BlockPalette.svelte';
  import Canvas from '../components/Canvas.svelte';
  import ContentInspector from '../components/ContentInspector.svelte';
  import ContentList from '../components/ContentList.svelte';
  import Icon, { type IconName } from '../components/Icon.svelte';
  import NodeInspector from '../components/NodeInspector.svelte';
  import PageInspector from '../components/PageInspector.svelte';
  import Tree from '../components/Tree.svelte';
  import { editor } from '../editor/editor.svelte';
  import { nameOf } from '../model/names';

  let { id, clientMode }: { id: string; clientMode: boolean } = $props();

  const SIZES: { label: string; icon: IconName; width: string }[] = [
    { label: 'Escritorio', icon: 'desktop', width: '100%' },
    { label: 'Tablet', icon: 'tablet', width: '768px' },
    { label: 'Móvil', icon: 'phone', width: '390px' },
  ];
  let width = $state('100%');

  // En pantallas chicas los paneles se abren de a uno, sobre la página.
  // En las grandes están siempre a la vista y esto no influye.
  let open = $state<'list' | 'page' | null>(null);
  const showInspector = $derived(open !== 'list' && (open === 'page' || !!editor.selected));

  // Al elegir algo se cierra la lista y queda el panel para editarlo.
  $effect(() => {
    if (editor.selectedId) open = null;
  });

  function showPage() {
    editor.select(null);
    open = 'page';
  }

  function toggleList() {
    editor.select(null);
    open = open === 'list' ? null : 'list';
  }

  function close() {
    editor.select(null);
    open = null;
  }

  // App.svelte vuelve a crear esta pantalla al cambiar de página.
  // svelte-ignore state_referenced_locally
  void editor.open(id, clientMode);
</script>

<svelte:window onbeforeunload={(e) => { if (editor.dirty) e.preventDefault(); }} />

{#snippet history()}
  <button class="icon-btn" title="Deshacer" aria-label="Deshacer" disabled={!editor.canUndo} onclick={() => editor.undo()}><Icon name="undo" /></button>
  <button class="icon-btn" title="Rehacer" aria-label="Rehacer" disabled={!editor.canRedo} onclick={() => editor.redo()}><Icon name="redo" /></button>
{/snippet}

<div class="flex h-dvh flex-col">
  <header class="flex h-16 shrink-0 items-center gap-3 px-4 text-white lg:grid lg:grid-cols-[1fr_auto_1fr]">
    <div class="flex min-w-0 flex-1 items-center gap-4">
      <a href="#/" class="flex shrink-0 items-center gap-2 rounded-lg text-sm font-semibold text-white/70 hover:text-white" title="Volver a los sitios">
        <img src={logo} alt="" class="h-8 w-auto" />
        <span class="sr-only lg:not-sr-only">Sitios</span>
      </a>
      <button class="truncate font-display text-sm font-medium hover:text-white/70" title="Datos de la página" onclick={showPage}>
        {editor.page ? editor.page.title || 'Sin título' : ''}
      </button>
    </div>
    <div class="hidden gap-1 lg:flex" role="group" aria-label="Tamaño de la vista previa">
      {#each SIZES as size (size.label)}
        <button class="icon-btn" title={size.label} aria-label={size.label} aria-pressed={width === size.width} onclick={() => (width = size.width)}>
          <Icon name={size.icon} />
        </button>
      {/each}
    </div>
    <div class="flex items-center gap-1 lg:justify-self-end">
      <div class="hidden lg:flex">{@render history()}</div>
      <button
        class="ml-2 flex h-10 items-center gap-1.5 rounded-full bg-brand px-5 text-sm font-bold text-black hover:bg-white disabled:bg-white/10 disabled:text-white/70"
        disabled={!editor.dirty}
        onclick={() => editor.save()}
      >
        {#if editor.dirty}Guardar{:else}<Icon name="check" />Guardado{/if}
      </button>
    </div>
  </header>

  {#if editor.error}
    <p role="alert" class="bg-white px-4 py-3 text-sm font-semibold text-black">{editor.error}</p>
  {/if}

  <div class="relative min-h-0 flex-1 lg:grid lg:grid-cols-[17rem_1fr_20rem]">
    <aside
      class={['absolute inset-0 z-10 overflow-y-auto bg-black px-4 pt-2 pb-6 text-white [scrollbar-color:#ffffff40_transparent] lg:static lg:block', open !== 'list' && 'hidden']}
    >
      {#if editor.clientMode}
        <ContentList />
      {:else}
        <BlockPalette />
        <h2 class="panel-title mt-8">Estructura</h2>
        <Tree nodes={editor.nodes} />
      {/if}
    </aside>

    <main class="h-full min-w-0 bg-white/15 lg:p-4"><Canvas {width} /></main>

    <aside
      class={['absolute inset-x-0 bottom-0 z-10 h-[55%] overflow-y-auto bg-white px-5 pb-6 lg:static lg:block lg:h-auto', !showInspector && 'hidden']}
    >
      <div class="sticky top-0 z-10 flex h-16 items-center justify-between bg-white">
        <h2 class="font-display text-base font-semibold">
          {editor.selected ? nameOf(editor.selected) : editor.clientMode ? 'Buscadores' : 'Página'}
        </h2>
        <button class={['btn', !editor.selected && 'lg:hidden']} onclick={close}>Listo</button>
      </div>
      {#if editor.selected}
        {#key editor.selected.id}
          {#if editor.clientMode}<ContentInspector node={editor.selected} />{:else}<NodeInspector node={editor.selected} />{/if}
        {/key}
      {:else if editor.page}
        <PageInspector page={editor.page} />
      {/if}
    </aside>
  </div>

  <nav class="flex h-14 shrink-0 items-center justify-between px-3 text-white lg:hidden" aria-label="Paneles">
    <button class="flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold aria-pressed:bg-white aria-pressed:text-black" aria-pressed={open === 'list'} onclick={toggleList}>
      <Icon name="list" />{editor.clientMode ? 'Contenido' : 'Agregar'}
    </button>
    <div class="flex">{@render history()}</div>
  </nav>
</div>
