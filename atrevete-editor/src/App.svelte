<script lang="ts">
  import { loadSession, logout } from './lib/app/api';
  import { router } from './lib/app/router.svelte';
  import type { Session } from './lib/app/types';
  import EditorScreen from './lib/screens/EditorScreen.svelte';
  import LoginScreen from './lib/screens/LoginScreen.svelte';
  import SitesScreen from './lib/screens/SitesScreen.svelte';

  // undefined mientras se averigua si hay una sesión abierta.
  let session = $state<Session | null>();

  void loadSession().then((s) => (session = s));

  async function leave() {
    await logout();
    session = null;
  }
</script>

{#if session === null}
  <LoginScreen onlogin={(s) => (session = s)} />
{:else if session}
  {#if router.route.screen === 'editor'}
    
    {#key `${router.route.id}/${router.route.asClient}`}
      <EditorScreen id={router.route.id} clientMode={router.route.asClient || session.role !== 'admin'} />
    {/key}
  {:else}
    <SitesScreen {session} onlogout={leave} />
  {/if}
{/if}
