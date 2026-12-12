<script lang="ts">
  import { onMount } from 'svelte';
  import { store, xpOf, rankOf, isDone } from '../progress/store.svelte';
  import { MODULES, MODES, byId, levelOf } from '../data/curriculum';
  onMount(() => store.init());
  const last = $derived(store.p.last);
  const lm = $derived(last ? byId(last.module) : null);
  const xp = $derived(xpOf(store.p));
  const rank = $derived(rankOf(xp));
  const done = $derived(MODULES.filter((m) => isDone(store.p, m.id)).length);
  const next = $derived(MODULES.find((m) => m.ready && !isDone(store.p, m.id)));
  const modeName = (id: string) => MODES.find((m) => m.id === id)?.name ?? id;
</script>

{#if store.loaded && lm && last}
  <div class="cont sheet" data-continue-home>
    <div>
      <h3>Sigue con «{lm.title}»</h3>
      <ul class="meta">
        <li>Módulo {lm.n}, modo {modeName(last.mode).toLowerCase()}</li>
        <li>{xp} XP, rango {rank.name}</li>
        <li>{done} {done === 1 ? 'módulo completado' : 'módulos completados'}</li>
      </ul>
    </div>
    <div class="bt">
      <a class="btn pri" href={`/m/${lm.id}/${last.mode}/`}>Continuar</a>
      {#if next && next.id !== lm.id}<a class="btn" href={`/m/${next.id}/`}>Siguiente: {next.title}</a>{/if}
    </div>
  </div>
{/if}

<style>
  .cont { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; justify-content: space-between; padding: 16px 24px; border: 2px solid var(--ink); box-shadow: 0 4px 0 var(--ink); margin-top: 32px; }
  h3 { font-size: 24px; margin: 4px 0 2px; }
  .meta { list-style: none; display: flex; flex-wrap: wrap; gap: 4px 20px; margin: 0; padding: 0; color: var(--ink-2); font-size: 15px; }
  .bt { display: flex; flex-wrap: wrap; gap: 8px; }
</style>
