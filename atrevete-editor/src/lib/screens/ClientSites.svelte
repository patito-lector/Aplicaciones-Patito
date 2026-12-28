<!-- Un cliente suele tener un solo sitio: se muestra en grande. -->
<script lang="ts">
  import { formatDay } from '../app/dates';
  import { editorHref } from '../app/router.svelte';
  import type { Site } from '../app/types';
  import SitePreview from '../components/SitePreview.svelte';
  import StatusLabel from '../components/StatusLabel.svelte';

  let { sites }: { sites: Site[] } = $props();
</script>

<main class="flex flex-1 flex-col gap-20 lg:justify-center px-4 pt-4 pb-16 lg:px-10">
  {#each sites as site (site.id)}
    {@render siteView(site)}
  {:else}
    <div class="max-w-md">
      <h1 class="font-display text-2xl font-semibold">Todavía no tienes un sitio aquí</h1>
      <p class="mt-3 leading-relaxed text-white/70">Cuando Atrévete termine de preparar el tuyo, lo verás en esta pantalla, listo para editar.</p>
    </div>
  {/each}
</main>

{#snippet siteView(site: Site)}
  <section class="grid items-center gap-8 lg:grid-cols-[1.7fr_1fr] lg:gap-14" aria-labelledby="site-{site.id}">
    <a href={editorHref(site.pages[0].id)} tabindex="-1" aria-hidden="true" class="block overflow-hidden rounded-xl outline-2 outline-offset-4 outline-transparent hover:outline-brand">
      <SitePreview id={site.pages[0].id} />
    </a>
    <div>
      <h1 id="site-{site.id}" class="font-display text-3xl leading-tight font-bold tracking-tight text-balance lg:text-4xl">{site.name}</h1>
      {#if site.address}
        <a class="mt-2 inline-block text-white/70 underline underline-offset-4 hover:text-white" href="https://{site.address}" target="_blank" rel="noopener">{site.address}</a>
      {/if}
      {#if site.pages.length === 1}
        {@render details(site.pages[0])}
        <a href={editorHref(site.pages[0].id)} class="mt-8 flex h-12 items-center justify-center rounded-full bg-brand px-8 font-bold text-black hover:bg-white sm:inline-flex">Editar mi sitio</a>
      {:else}
        <ul class="mt-8 divide-y divide-white/15 border-y border-white/15">
          {#each site.pages as page (page.id)}
            <li class="flex items-center gap-4 py-4">
              <div class="min-w-0 flex-1">
                <p class="truncate font-semibold">{page.title}</p>
                {@render details(page)}
              </div>
              <a href={editorHref(page.id)} class="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-black hover:bg-white" aria-label="Editar {page.title}">Editar</a>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  </section>
{/snippet}

{#snippet details(page: Site['pages'][number])}
  <p class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/70">
    <StatusLabel status={page.status} />
    <span>Último cambio: {formatDay(page.updatedAt)}</span>
  </p>
{/snippet}
