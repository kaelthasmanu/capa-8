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
