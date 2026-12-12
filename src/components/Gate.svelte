<script lang="ts">
  import { onMount } from 'svelte';
  import { store, stateOf, missingPrereqs } from '../progress/store.svelte';
  import { byId } from '../data/curriculum';

  let { id }: { id: string } = $props();
  onMount(() => store.init());
  const st = $derived(store.loaded ? stateOf(store.p, id) : 'disponible');
  const miss = $derived(store.loaded ? missingPrereqs(store.p, id) : []);
  const m = byId(id)!;
</script>

{#if st === 'bloqueado'}
  <div class="gate" role="dialog" aria-modal="true" aria-label="Módulo bloqueado">
    <div class="card sheet tape">
      <div class="lock" aria-hidden="true">
        <svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
      </div>
      <h2>Antes de «{m.title}»</h2>
      <p>Este módulo da por sabido lo que se ve en:</p>
      <ul>
        {#each miss as x}
          <li><a href={`/m/${x.id}/`}><b>Módulo {x.n}:</b> {x.title}</a></li>
        {/each}
      </ul>
      <p class="mut">Se desbloquea al aprobar su test. Si ya lo sabes, puedes hacer la <a href="/ubicacion/">prueba de ubicación</a> o entrar igualmente.</p>
      <div class="row">
        <a class="btn pri" href={`/m/${miss[0]?.id}/`}>Ir al módulo {miss[0]?.n}</a>
        <button class="btn" data-override onclick={() => store.setOverride(id)}>Entrar igualmente</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .gate { position: fixed; inset: 0; z-index: 90; background: var(--paper-glass); backdrop-filter: blur(4px); display: grid; place-items: center; padding: 20px; }
  .card { max-width: 520px; padding: 32px 32px 24px; }
  .lock { width: 54px; height: 54px; border-radius: 50%; background: var(--ink); display: grid; place-items: center; margin-bottom: 12px; }
  .lock svg { width: 26px; fill: none; stroke: var(--paper); stroke-width: 2; }
  h2 { font-size: 28px; }
  ul { padding-left: 1.2em; }
  li { margin: 4px 0; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
  .mut { color: var(--mute); font-size: 15px; }
</style>
