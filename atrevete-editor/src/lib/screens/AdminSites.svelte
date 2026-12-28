<!-- El equipo ve todos los sitios: una lista para buscar y entrar rápido. -->
<script lang="ts">
  import { formatDay } from '../app/dates';
  import { editorHref } from '../app/router.svelte';
  import type { Site } from '../app/types';
  import StatusLabel from '../components/StatusLabel.svelte';
  import type { PageStatus } from '../model/page';

  let { sites }: { sites: Site[] } = $props();

  let query = $state('');
  let status = $state<PageStatus | 'all'>('all');

  // "floreria" debe encontrar "Florería".
  const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

  const visible = $derived(
    sites
      .filter((site) => plain([site.name, site.client.name, site.address, ...site.pages.map((p) => p.title)].join(' ')).includes(plain(query.trim())))
      .map((site) => ({ ...site, pages: site.pages.filter((page) => status === 'all' || page.status === status) }))
      .filter((site) => site.pages.length > 0),
  );

  const FILTERS = [['all', 'Todas'], ['published', 'Publicadas'], ['private', 'Privadas'], ['draft', 'Borradores']] as const;
</script>

<main class="flex-1 bg-white px-4 py-8 text-black lg:px-10 lg:py-12">
  <div class="mx-auto max-w-6xl">
    <h1 class="font-display text-3xl font-bold tracking-tight lg:text-4xl">Sitios</h1>

    <div class="mt-6 flex flex-col gap-3 lg:mt-8 lg:flex-row lg:items-center">
      <input class="field h-11 lg:max-w-sm" type="search" placeholder="Buscar por sitio o cliente" aria-label="Buscar por sitio o cliente" bind:value={query} />
      <div class="flex gap-1 overflow-x-auto" role="group" aria-label="Filtrar por estado">
        {#each FILTERS as [value, label] (value)}
          <button class="rounded-lg px-3 py-2.5 text-sm font-semibold text-black/70 hover:bg-black/5 aria-pressed:bg-black aria-pressed:text-white" aria-pressed={status === value} onclick={() => (status = value)}>{label}</button>
        {/each}
      </div>
    </div>

    <ul class="mt-8 border-t border-black">
      {#each visible as site (site.id)}
        <li class="grid gap-x-10 gap-y-2 border-b border-black/15 py-5 lg:grid-cols-[1fr_2.4fr]">
          <div class="min-w-0 lg:pt-3">
            <h2 class="truncate font-display font-semibold">{site.name}</h2>
            <p class="mt-1 truncate text-sm text-black/70">{site.client.name}</p>
          </div>
          <ul>
            {#each site.pages as page (page.id)}
              <li class="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-1.5 lg:grid-cols-[1fr_6.5rem_8rem_auto]">
                <p class="col-span-2 truncate font-semibold lg:col-span-1">{page.title}</p>
                <StatusLabel status={page.status} />
                <p class="hidden text-sm text-black/70 lg:block">{formatDay(page.updatedAt)}</p>
                <div class="flex gap-1.5">
                  <a class="btn" href={editorHref(page.id, true)} aria-label="Ver {page.title} como cliente">Como cliente</a>
                  <a class="btn border-black bg-black text-white hover:bg-brand hover:text-black" href={editorHref(page.id)} aria-label="Editar {page.title}">Editar</a>
                </div>
              </li>
            {/each}
          </ul>
        </li>
      {:else}
        <li class="py-12">
          <p class="font-semibold">Ningún sitio coincide con lo que buscas.</p>
          <button class="btn mt-4" onclick={() => { query = ''; status = 'all'; }}>Ver todos</button>
        </li>
      {/each}
    </ul>
  </div>
</main>
