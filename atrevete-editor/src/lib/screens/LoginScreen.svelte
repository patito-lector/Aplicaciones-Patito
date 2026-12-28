<script lang="ts">
  import logo from '../../assets/atrevete-isotipo.png';
  import { demoLogin, isDemo, requestLoginLink } from '../app/api';
  import type { Role, Session } from '../app/types';

  let { onlogin }: { onlogin: (session: Session) => void } = $props();

  let email = $state('');
  let status = $state<'idle' | 'sending' | 'sent'>('idle');
  let error = $state('');

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    status = 'sending';
    error = '';
    try {
      await requestLoginLink(email);
      status = 'sent';
    } catch {
      status = 'idle';
      error = 'No pudimos enviar el enlace. Revisa tu conexión e intenta de nuevo.';
    }
  }

  const enter = async (role: Role) => onlogin(await demoLogin(role));
</script>

<svelte:head><title>Ingresar | Atrévete</title></svelte:head>

<!-- La página se parte con la diagonal de la A del logo (23 grados). -->
<div class="grid min-h-dvh content-start bg-white split:content-stretch split:grid-cols-[1.25fr_1fr]">
  <div class="relative isolate px-6 pt-6 pb-24 text-white split:px-12 split:pt-10">
    <div class="cut cut-brand absolute inset-0 -z-20 bg-brand"></div>
    <div class="cut absolute inset-0 -z-10 bg-black"></div>
    <img src={logo} alt="Atrévete" class="h-9 w-auto split:h-12" />
    <p class="mt-8 font-display text-[2.125rem] leading-[1.05] font-bold tracking-[-0.035em] split:mt-[12vh] split:text-[min(4.4vw,9vh)]">
      Atrévete<br />a cambiarlo<br />tú.
    </p>
    <p class="mt-4 max-w-[34ch] leading-relaxed text-white/70 split:mt-6 split:max-w-[28ch] split:text-[clamp(1rem,1.25vw,1.25rem)]">
      Edita los textos, las fotos y los enlaces de tu sitio cuando quieras, desde el computador o el teléfono.
    </p>
  </div>

  <main class="flex flex-col justify-center px-6 pt-4 pb-12 split:py-12 split:pr-16 split:pl-4">
    <div class="w-full max-w-sm">
      {#if status === 'sent'}
        <h1 class="font-display text-2xl font-semibold tracking-tight">Revisa tu correo</h1>
        <p class="mt-3 leading-relaxed text-black/70">
          Si <strong class="break-words text-black">{email}</strong> tiene una cuenta, le llegará un enlace para entrar.
        </p>
        <button class="btn mt-6" onclick={() => (status = 'idle')}>Usar otro correo</button>
        {#if isDemo}
          <div class="mt-10 border-t border-black/15 pt-6">
            <p class="text-sm leading-relaxed text-black/70">Esta es una versión de prueba y no envía correos. Entra directo:</p>
            <div class="mt-3 grid grid-cols-2 gap-2">
              <button class="btn" onclick={() => enter('client')}>Como cliente</button>
              <button class="btn" onclick={() => enter('admin')}>Como Atrévete</button>
            </div>
          </div>
        {/if}
      {:else}
        <h1 class="font-display text-2xl font-semibold tracking-tight">Ingresa a tus sitios</h1>
        <p class="mt-3 leading-relaxed text-black/70">Te enviamos un enlace para entrar. No necesitas contraseña.</p>
        <form class="mt-6" onsubmit={submit}>
          <label class="block">
            <span class="label">Tu correo</span>
            <input class="field h-12 lg:text-base" type="email" name="email" autocomplete="email" required bind:value={email} />
          </label>
          {#if error}<p role="alert" class="mt-2 text-sm font-semibold">{error}</p>{/if}
          <button class="mt-4 h-12 w-full rounded-full bg-brand font-bold hover:bg-black hover:text-white disabled:opacity-60" disabled={status === 'sending'}>
            {status === 'sending' ? 'Enviando…' : 'Enviar enlace'}
          </button>
        </form>
      {/if}
    </div>
  </main>
</div>

<style>
  /* En el teléfono el corte va abajo; en pantallas grandes, al costado. */
  .cut { clip-path: polygon(0 0, 100% 0, 100% calc(100% - 4.5rem), 0 calc(100% - 1rem)); }
  .cut-brand { clip-path: polygon(0 0, 100% 0, 100% calc(100% - 3.5rem), 0 100%); }
  @media (width >= 64rem) and (aspect-ratio >= 5/4) {
    .cut { --edge: calc(100dvh * 0.4245); clip-path: polygon(0 0, calc(100% - 3rem) 0, calc(100% - 3rem - var(--edge)) 100%, 0 100%); }
    .cut-brand { clip-path: polygon(0 0, 100% 0, calc(100% - var(--edge)) 100%, 0 100%); }
  }
</style>
