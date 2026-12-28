<!-- Panel del elemento seleccionado: contenido, atributos y estilos. -->
<script lang="ts">
  import { applyOption, currentOption, styleControls } from '../blocks/styleControls';
  import { editor } from '../editor/editor.svelte';
  import { newId, type Node } from '../model/page';
  import { isContainer, isVoid } from '../model/tree';

  let { node }: { node: Node } = $props();

  const HEADINGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
  /** Atributos que se ofrecen siempre, según la etiqueta. */
  const SUGGESTED: Record<string, string[]> = { img: ['src', 'alt'], a: ['href'], iframe: ['src', 'title'] };

  const texts = $derived((node.children ?? []).filter((n) => n.kind === 'text'));
  const suggested = $derived(SUGGESTED[node.tag ?? ''] ?? []);
  const others = $derived((node.attributes ?? []).filter((a) => !suggested.includes(a.name)));
  let newAttribute = $state('');

  const getAttribute = (name: string) => node.attributes?.find((a) => a.name === name)?.value ?? '';

  function setAttribute(name: string, value: string) {
    editor.updateNode(node.id, (n) => {
      const existing = n.attributes?.find((a) => a.name === name);
      if (existing) existing.value = value;
      else n.attributes = [...(n.attributes ?? []), { name, value }];
    }, `attr:${node.id}:${name}`);
  }

  function addAttribute(event: SubmitEvent) {
    event.preventDefault();
    const name = newAttribute.trim();
    if (name && !node.attributes?.some((a) => a.name === name)) setAttribute(name, '');
    newAttribute = '';
  }

  const removeAttribute = (name: string) =>
    editor.updateNode(node.id, (n) => { n.attributes = n.attributes?.filter((a) => a.name !== name); });

  const setClasses = (classes: string[]) => editor.updateNode(node.id, (n) => { n.classes = classes; });
</script>

<div class="mb-4 flex flex-wrap items-center gap-1">
  <span class="mr-auto font-mono text-sm">&lt;{node.tag}&gt;</span>
  <button class="btn" title="Subir" aria-label="Subir" onclick={() => editor.move(node.id, -1)}>↑</button>
  <button class="btn" title="Bajar" aria-label="Bajar" onclick={() => editor.move(node.id, 1)}>↓</button>
  <button class="btn" onclick={() => editor.duplicate(node.id)}>Duplicar</button>
  <button class="btn text-red-700" onclick={() => editor.remove(node.id)}>Eliminar</button>
</div>

<section class="mb-6 space-y-3">
  <h2 class="panel-title">Contenido</h2>
  {#if HEADINGS.includes(node.tag ?? '')}
    <label class="block">
      <span class="label">Nivel del título</span>
      <select class="field" value={node.tag} onchange={(e) => { const tag = e.currentTarget.value; editor.updateNode(node.id, (n) => (n.tag = tag)); }}>
        {#each HEADINGS as tag (tag)}<option>{tag}</option>{/each}
      </select>
    </label>
  {/if}
  {#each texts as text (text.id)}
    <label class="block">
      <span class="label">Texto</span>
      <textarea
        class="field"
        rows="3"
        value={text.value ?? ''}
        oninput={(e) => { const value = e.currentTarget.value; editor.updateNode(text.id, (n) => (n.value = value), `text:${text.id}`); }}
      ></textarea>
    </label>
  {:else}
    {#if !isVoid(node) && !isContainer(node)}
      <button class="btn" onclick={() => editor.updateNode(node.id, (n) => { n.children = [...(n.children ?? []), { id: newId(), kind: 'text', value: 'Texto' }]; })}>
        Añadir texto
      </button>
    {/if}
  {/each}
  {#each suggested as name (name)}
    <label class="block">
      <span class="label">{name}</span>
      <input class="field" value={getAttribute(name)} oninput={(e) => setAttribute(name, e.currentTarget.value)} />
    </label>
  {/each}
</section>

<section class="mb-6 space-y-3">
  <h2 class="panel-title">Estilos</h2>
  <div class="grid grid-cols-2 gap-2">
    {#each styleControls as control (control.label)}
      <label class="block">
        <span class="label">{control.label}</span>
        <select class="field" value={currentOption(control, node.classes)} onchange={(e) => setClasses(applyOption(control, node.classes, e.currentTarget.value))}>
          <option value="">—</option>
          {#each control.options as option (option.value)}<option value={option.value}>{option.label}</option>{/each}
        </select>
      </label>
    {/each}
  </div>
  <label class="block">
    <span class="label">Clases (Tailwind v4)</span>
    <textarea
      class="field font-mono"
      rows="3"
      spellcheck="false"
      value={node.classes?.join(' ') ?? ''}
      onchange={(e) => setClasses(e.currentTarget.value.split(/\s+/).filter(Boolean))}
    ></textarea>
  </label>
</section>

<section class="space-y-2">
  <h2 class="panel-title">Otros atributos</h2>
  {#each others as attribute (attribute.name)}
    <div class="flex items-end gap-1">
      <label class="block flex-1">
        <span class="label">{attribute.name}</span>
        <input class="field" value={attribute.value} oninput={(e) => setAttribute(attribute.name, e.currentTarget.value)} />
      </label>
      <button class="btn" aria-label={`Quitar ${attribute.name}`} onclick={() => removeAttribute(attribute.name)}>×</button>
    </div>
  {/each}
  <form class="flex gap-1" onsubmit={addAttribute}>
    <input class="field" placeholder="id, title, aria-label…" aria-label="Nuevo atributo" bind:value={newAttribute} />
    <button class="btn">Añadir</button>
  </form>
</section>
