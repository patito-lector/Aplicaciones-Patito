<!-- Un texto del modo cliente. Conserva aparte los espacios de los extremos:
     separan esta parte de la palabra destacada que tiene al lado. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { editor } from '../editor/editor.svelte';
  import type { Node } from '../model/page';

  let { node }: { node: Node } = $props();

  const original = untrack(() => node.value ?? '');
  const before = original.match(/^\s*/)![0];
  const after = original.match(/\s*$/)![0];
  const visible = $derived((node.value ?? '').slice(before.length, (node.value ?? '').length - after.length));
</script>

<label class="block">
  <span class="label">Texto</span>
  <textarea
    class="field"
    rows={visible.length > 60 ? 6 : 2}
    value={visible}
    oninput={(e) => { const value = before + e.currentTarget.value + after; editor.updateNode(node.id, (n) => { n.value = value; }, `text:${node.id}`); }}
  ></textarea>
</label>
