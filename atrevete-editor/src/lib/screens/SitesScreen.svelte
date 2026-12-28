<script lang="ts">
  import logo from '../../assets/atrevete-isotipo.png';
  import { listSites } from '../app/api';
  import type { Session, Site } from '../app/types';
  import ClientSites from './ClientSites.svelte';
  import AdminSites from './AdminSites.svelte';

  let { session, onlogout }: { session: Session; onlogout: () => void } = $props();

  let sites = $state<Site[]>();
  let failed = $state(false);

  async function load() {
    failed = false;
    try {
      sites = await listSites();
    } catch {
      failed = true;
    }
  }
  void load();
</script>

<svelte:head><title>Sitios | Atrévete</title></svelte:head>

<div class="flex min-h-dvh flex-col text-white">
  <header class="flex h-16 shrink-0 items-center gap-4 px-4 lg:h-20 lg:px-10">
    <img src={logo} alt="Atrévete" class="h-8 w-auto lg:h-9" />
    <p class="ml-auto truncate text-sm text-white/70">{session.name}</p>
    <button class="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white/10" onclick={onlogout}>Salir</button>
  </header>

  {#if failed}
    <div role="alert" class="px-4 py-10 lg:px-10">
      <p>No pudimos cargar los sitios. Revisa tu conexión.</p>
      <button class="mt-4 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black" onclick={load}>Intentar de nuevo</button>
    </div>
  {:else if sites && session.role === 'admin'}
    <AdminSites {sites} />
  {:else if sites}
    <ClientSites {sites} />
  {/if}
</div>
