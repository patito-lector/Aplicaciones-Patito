<!-- Estado de una página. Se distingue por la forma, no solo por el color. -->
<script lang="ts">
  import { STATUS_LABELS } from '../app/types';
  import type { PageStatus } from '../model/page';

  let { status }: { status: PageStatus } = $props();
</script>

<span class="inline-flex items-center gap-2 text-sm whitespace-nowrap">
  <span class={['size-2.5 rounded-full border-2 border-current', status === 'published' && 'bg-current', status === 'draft' && 'border-dotted']}></span>
  {STATUS_LABELS[status]}
</span>
