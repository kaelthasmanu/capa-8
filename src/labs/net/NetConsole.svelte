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
