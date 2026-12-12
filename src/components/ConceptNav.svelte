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

<style>
  .cxs { padding: 16px 16px 8px; border-bottom: 1px solid var(--line); display: grid; gap: 8px; }
  .cnt { font-family: var(--fm); font-size: 12px; color: var(--mute); }
  .cnt b { color: var(--ink); font-size: 15px; }
  .bar { height: 6px; }
  input { font: inherit; font-size: 15px; padding: 8px 12px; border-radius: 999px; border: 1.5px solid var(--field); background: var(--sheet); }
  .cxl { overflow: auto; padding: 4px 8px 16px; }
  h4 { font-family: var(--fb); font-size: 11px; font-weight: 600; color: var(--mute); margin: 16px 8px 8px; }
  a { display: flex; gap: 8px; align-items: center; padding: 8px 8px; border-radius: 8px; text-decoration: none; color: var(--ink-2); font-size: 15px; line-height: 1.25; }
  a:hover { background: var(--paper-2); color: var(--ink); }
  a i { flex: none; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-family: var(--fd); font-weight: 800; font-size: 12px; background: var(--paper-2); color: var(--ink-2); }
  a.rd i { background: var(--ok-t); color: var(--ok); }
  a.on { background: var(--ink); color: var(--paper); }
  a.on i { background: var(--l2); color: var(--ink); }
  .mut { color: var(--mute); padding: 8px; font-size: 14px; }
</style>
