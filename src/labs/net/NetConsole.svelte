<script lang="ts">
  import { NL } from './store.svelte';
  import { run } from './run.svelte';
  import { UI } from '../shell/ui.svelte';
  import { isEnd, BCAST, dev as getDev } from '../../engine/net';

  let src = $state('');
  let dst = $state('');
  const ends = $derived(NL.S.devs.filter((d) => isEnd(d.kind)));
  $effect(() => {
    if (!ends.some((d) => d.id === src)) src = ends[0]?.id ?? '';
    const others = ends.filter((d) => d.id !== src);
    if (dst !== BCAST && !others.some((d) => d.id === dst)) dst = others[0]?.id ?? BCAST;
  });
  const nm = (id: string) => getDev(NL.S, id)?.name ?? id;

  function go() {
    if (!src) return;
    const to = dst === BCAST ? null : getDev(NL.S, dst);
    run(src, to ? to.mac : BCAST, to ? to.name : '*');
  }
  const t = $derived(NL.trace);
  const steps = $derived.by(() => {
    if (!t) return [];
    const o: { k: string; s: string }[] = [];
    for (const e of t.evs) {
      if (e.k === 'learn') o.push({ k: 'l', s: `${nm(e.sw)} aprende: la MAC …${t.srcMac.slice(-5)} (${nm(t.src)}) está en su puerto ${e.port}${e.moved ? ' (antes estaba en otro)' : ''}.` });
      if (e.k === 'flood') o.push({ k: 'f', s: e.why === 'hub' ? `${nm(e.dev)} (hub) repite la señal por los puertos ${e.ports.join(', ') || '—'}.` : e.why === 'bcast' ? `${nm(e.dev)}: es un broadcast, sale por los puertos ${e.ports.join(', ') || '—'}.` : `${nm(e.dev)} no conoce el destino: inunda por los puertos ${e.ports.join(', ') || '—'}.` });
      if (e.k === 'forward') o.push({ k: 'o', s: `${nm(e.dev)} conoce el destino: sale solo por el puerto ${e.port}.` });
      if (e.k === 'filter') o.push({ k: 'x', s: `${nm(e.dev)}: el destino está en el puerto por el que entró. La descarta.` });
      if (e.k === 'broken') o.push({ k: 'x', s: `Cable roto entre ${nm(e.from)} y el siguiente equipo: la señal se pierde.` });
      if (e.k === 'nolink') o.push({ k: 'x', s: `${nm(e.dev)} no tiene cable: la trama no sale.` });
      if (e.k === 'loop') o.push({ k: 'x', s: 'Bucle: la trama vuelve a entrar una y otra vez en los switches.' });
    }
    return o;
  });
  const sy: Record<string, string> = { l: '✎', f: '⇶', o: '→', x: '✕' };
</script>

<div class="con-body">
  <div class="ctl">
    <label>Desde
      <select id="ssrc" bind:value={src} disabled={NL.busy}>
        {#each ends as d}<option value={d.id}>{d.name}</option>{:else}<option value="">Sin equipos</option>{/each}
      </select>
    </label>
    <label>Para
      <select id="sdst" bind:value={dst} disabled={NL.busy}>
        {#each ends.filter((d) => d.id !== src) as d}<option value={d.id}>{d.name}{NL.showMac ? ` (…${d.mac.slice(-5)})` : ''}</option>{/each}
        <option value={BCAST}>Todos (broadcast)</option>
      </select>
    </label>
    <button class="send" id="ssend" onclick={go} disabled={NL.busy || !src}>▶ Enviar</button>
    <label class="spd">Velocidad
      <select bind:value={UI.speed}>
        <option value={0.5}>lenta</option><option value={1}>normal</option><option value={2}>rápida</option>
      </select>
    </label>
  </div>
  <div class="log" aria-live="polite">
    {#if !t}
      <div class="empty">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 8l9 6 9-6" /></svg>
        <p>Elige quién envía y a quién, y pulsa <b>Enviar</b>. Aquí verás qué hace cada equipo con la trama.</p>
      </div>
    {:else}
      <div class="lh">
        <b>{nm(t.src)}</b> → <b>{t.dst === BCAST ? 'todos' : (NL.S.devs.find((d) => d.mac === t.dst)?.name ?? t.dst)}</b>
        {#if NL.showMac}<div class="frame"><span><small>MAC destino</small>{t.dst}</span><span><small>MAC origen</small>{t.srcMac}</span><span class="d"><small>Datos</small>«hola»</span></div>{/if}
      </div>
      {#if steps.length}
        <h5>Por el camino</h5>
        <ol class="tl">
          {#each steps as s}<li class={s.k}><span>{sy[s.k]}</span><p>{s.s}</p></li>{/each}
        </ol>
      {/if}
      <h5>Qué le pasa a cada equipo</h5>
      <ul class="outs">
        {#each NL.S.devs.filter((d) => isEnd(d.kind) && d.id !== t.src) as d}
          {@const k = t.got.includes(d.id) ? 'ok' : t.heard.includes(d.id) ? 'mix' : 'bad'}
          <li class={k}><b>{d.name}</b><span>{k === 'ok' ? 'La recibe' : k === 'mix' ? 'La oye y la ignora' : 'No le llega'}</span></li>
        {/each}
      </ul>
    {/if}
  </div>
</div>

<style>
  .ctl { display: flex; flex-wrap: wrap; gap: 8px 8px; align-items: flex-end; padding: 8px 12px; border-bottom: 1px solid var(--line); }
  label { display: grid; gap: 2px; font-size: 12px; font-family: var(--fb); color: var(--mute); }
  select { font: inherit; font-family: var(--fb); text-transform: none; letter-spacing: 0; font-size: 15px; color: var(--ink); padding: 8px 8px; border-radius: 8px; border: 1.5px solid var(--field); background: var(--sheet); min-width: 110px; }
  .send { border: none; background: var(--acc); color: var(--on-color); font-family: var(--fd); font-weight: 800; font-size: 16px; padding: 8px 16px; border-radius: 999px; cursor: pointer; box-shadow: 0 2px 0 var(--acc-d); }
  .send:disabled { opacity: 0.55; cursor: not-allowed; background: var(--mute); box-shadow: none; }
  .spd select { min-width: 0; }
  .log { flex: 1; overflow: auto; padding: 12px 16px 16px; font-size: 15px; }
  .empty { display: flex; gap: 12px; align-items: center; color: var(--mute); }
  .empty svg { width: 40px; flex: none; fill: none; stroke: var(--line-2); stroke-width: 1.5; }
  .empty p { margin: 0; }
  .lh { font-size: 16px; margin-bottom: 8px; }
  .frame { display: flex; gap: 4px; margin-top: 8px; font-family: var(--fm); font-size: 11.5px; }
  .frame span { display: grid; padding: 4px 8px; border-radius: 6px; background: var(--acc-t); border: 1px solid var(--acc-line); }
  .frame span.d { background: var(--sheet-2); border-color: var(--line); }
  .frame small { font-size: 9.5px; color: var(--mute); }
  h5 { font-family: var(--fb); font-size: 11px; color: var(--mute); margin: 16px 0 8px; }
  .tl { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .tl li { display: flex; gap: 8px; align-items: flex-start; }
  .tl li span { flex: none; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; background: var(--paper-2); }
  .tl li.l span { background: var(--acc-t); color: var(--acc-d); }
  .tl li.o span { background: var(--ok-t); color: var(--ok); }
  .tl li.f span { background: var(--warn-t); color: var(--warn-ink); }
  .tl li.x span { background: var(--bad-t); color: var(--bad); }
  .tl p { margin: 0; font-size: 14.5px; color: var(--ink-2); }
  .outs { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .outs li { display: flex; justify-content: space-between; padding: 8px 8px; border-radius: 6px; border-left: 4px solid; font-size: 14.5px; }
  .outs li.ok { background: var(--ok-t); border-color: var(--ok); }
  .outs li.mix { background: var(--warn-t); border-color: var(--warn); }
  .outs li.bad { background: var(--paper); border-color: var(--cable-2); color: var(--mute); }
  .outs span { font-family: var(--fm); font-size: 12px; }
</style>
