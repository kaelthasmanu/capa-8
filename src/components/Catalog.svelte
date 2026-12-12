<script lang="ts">
  import { onMount } from 'svelte';
  import { MODULES, LEVELS, BLOCKS, LAYER_NAMES, type LevelId, type BlockId } from '../data/curriculum';
  import { store, stateOf, pctOf, isDone, type ModState } from '../progress/store.svelte';

  let { totals }: { totals: Record<string, { concepts: number; lessons: number; challenges: number }> } = $props();
  onMount(() => {
    store.init();
    const h = location.hash.slice(1);
    if (LEVELS.some((l) => l.id === h)) document.getElementById(h)?.scrollIntoView();
  });
  let q = $state('');
  let lv = $state<LevelId | ''>('');
  let bl = $state<BlockId | ''>('');
  let only = $state<'' | 'listos' | 'pendientes'>('');

  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const st = (id: string): ModState => stateOf(store.p, id);
  const shown = $derived(
    MODULES.filter((m) => {
      if (lv && m.level !== lv) return false;
      if (bl && m.block !== bl) return false;
      if (only === 'listos' && !m.ready) return false;
      if (only === 'pendientes' && (!m.ready || isDone(store.p, m.id))) return false;
      if (q.trim()) {
        const hay = norm([m.title, m.summary, ...(m.tags || []), ...m.goals, 'modulo ' + m.n].join(' '));
        return norm(q.trim()).split(/\s+/).every((w) => hay.includes(w));
      }
      return true;
    }),
  );
  const LBL: Record<ModState, string> = { disponible: 'Disponible', 'en-curso': 'En curso', completado: 'Completado', convalidado: 'Convalidado', bloqueado: 'Bloqueado', pronto: 'Próximamente' };
  const lvDone = (l: LevelId) => MODULES.filter((m) => m.level === l && isDone(store.p, m.id)).length;
  // siguiente recomendado: el primero listo y no completado cuyos prerrequisitos estén hechos
  const rec = $derived(MODULES.find((m) => m.ready && !isDone(store.p, m.id) && st(m.id) !== 'bloqueado')?.id);
</script>

<div class="filters sheet">
  <input type="search" placeholder="Busca un tema: VLAN, DNS, máscara, cable…" bind:value={q} aria-label="Buscar un módulo" data-search />
  <div class="row">
    <select bind:value={lv} aria-label="Nivel"><option value="">Todos los niveles</option>{#each LEVELS as l}<option value={l.id}>{l.name}</option>{/each}</select>
    <select bind:value={bl} aria-label="Bloque"><option value="">Todos los bloques</option>{#each BLOCKS as b}<option value={b.id}>{b.name}</option>{/each}</select>
    <div class="seg" role="group" aria-label="Estado">
      <button class:on={only === ''} onclick={() => (only = '')}>Todos</button>
      <button class:on={only === 'listos'} onclick={() => (only = 'listos')} data-only="listos">Con laboratorio</button>
      <button class:on={only === 'pendientes'} onclick={() => (only = 'pendientes')}>Por hacer</button>
    </div>
  </div>
</div>

{#each LEVELS as l}
  {@const ms = shown.filter((m) => m.level === l.id)}
  {#if ms.length}
    <section class="lvl lv-{l.id}" id={l.id}>
      <header>
        <div class="ln">{l.n}</div>
        <div>
          <h2>{l.name}</h2>
          <p>{l.blurb} <span class="rg">Del {l.range} del curso.</span></p>
        </div>
        <div class="lp">
          <span>{lvDone(l.id)}/{MODULES.filter((m) => m.level === l.id).length} completados</span>
          <a class="btn sm" href={`/examen/${l.id}/`}>Examen del nivel</a>
        </div>
      </header>
      <div class="path">
        {#each ms as m (m.id)}
          {@const s = st(m.id)}
          {@const p = m.ready ? pctOf(store.p, m.id, totals[m.id]) : 0}
          <a class="card s-{s} layer-{m.layer}" class:rec={rec === m.id} href={`/m/${m.id}/`} data-mod={m.id} data-state={s}>
            <span class="nn">{String(m.n).padStart(2, '0')}</span>
            <span class="lay" title={LAYER_NAMES[m.layer]}>L{m.layer}</span>
            <b>{m.title}</b>
            <span class="sm">{m.summary}</span>
            <span class="ft">
              <span class="tag">{#if s === 'bloqueado'}<svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>{/if}{LBL[s]}</span>
              {#if m.ready}<span class="bar"><i style="width:{p * 100}%"></i></span>{:else}<span class="min">≈ {m.min} min</span>{/if}
            </span>
            {#if rec === m.id}<span class="hand nx">¡sigue por aquí!</span>{/if}
          </a>
        {/each}
      </div>
    </section>
  {/if}
{/each}
{#if !shown.length}<p class="none">No hay módulos con esos filtros. <button class="btn sm" onclick={() => { q = ''; lv = ''; bl = ''; only = ''; }}>Quitar filtros</button></p>{/if}
