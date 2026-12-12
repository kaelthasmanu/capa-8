<script lang="ts">
  import { onMount } from 'svelte';
  import { store, stateOf } from '../progress/store.svelte';
  interface Item { id: string; t: string; sec: number; text: string }
  let { mod, sections, items, current }: { mod: string; sections: string[]; items: Item[]; current: string } = $props();
  let q = $state('');
  onMount(() => {
    store.init();
    // centra la ficha actual dentro del índice, sin mover la página (en móvil el índice va al final)
    const l = document.querySelector('.cxl');
    const a = l?.querySelector('.on');
    if (l && a && l.scrollHeight > l.clientHeight + 4) l.scrollTop += a.getBoundingClientRect().top - l.getBoundingClientRect().top - l.clientHeight / 2;
  });
  // solo cuenta como leído si el módulo no está bloqueado (o tras «entrar igualmente»)
  $effect(() => {
    if (store.loaded && stateOf(store.p, mod) !== 'bloqueado') store.readConcept(mod, current);
  });
  const read = $derived(store.p.modules[mod]?.concepts ?? {});
  const hit = (c: Item) => !q.trim() || (c.t + ' ' + c.text).toLowerCase().includes(q.trim().toLowerCase());
  const n = $derived(Object.keys(read).filter((k) => items.some((i) => i.id === k)).length);
</script>

<div class="cxs">
  <div class="cnt"><b>{n}</b>/{items.length} leídos</div>
  <div class="bar"><i style="width:{(n / items.length) * 100}%"></i></div>
  <input type="search" placeholder="Buscar un concepto…" bind:value={q} aria-label="Buscar un concepto" />
</div>
<div class="cxl">
  {#each sections as s, si}
    {@const it = items.map((c, i) => [c, i] as const).filter(([c]) => c.sec === si && hit(c))}
    {#if it.length}
      <h4>{s}</h4>
      {#each it as [c, i]}
        <a href={`/m/${mod}/conceptos/${c.id}/`} class:on={c.id === current} class:rd={read[c.id]} data-cid={c.id}>
          <i>{read[c.id] && c.id !== current ? '✓' : i + 1}</i><span>{c.t}</span>
        </a>
      {/each}
    {/if}
  {/each}
  {#if !items.some(hit)}<p class="mut">No hay conceptos con ese texto.</p>{/if}
</div>
