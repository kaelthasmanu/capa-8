<script lang="ts">
  import { onMount } from 'svelte';
  import { store, xpOf, rankOf, streakOf, RANKS, BADGES, stateOf, pctOf, XP } from '../progress/store.svelte';
  import { MODULES, LEVELS, levelOf } from '../data/curriculum';
  import BadgeIcon from './BadgeIcon.svelte';

  let { totals }: { totals: Record<string, { concepts: number; lessons: number; challenges: number }> } = $props();
  onMount(() => store.init());
  const xp = $derived(xpOf(store.p));
  const rank = $derived(rankOf(xp));
  const streak = $derived(streakOf(store.p));
  const touched = $derived(MODULES.filter((m) => m.ready || store.p.modules[m.id]?.validated).filter((m) => store.p.modules[m.id]));
  const nB = $derived(Object.keys(store.p.badges).length);
  let msg = $state('');
  let confirmWipe = $state(false);
  let file: HTMLInputElement;

  function exportP() {
    const blob = new Blob([JSON.stringify(store.exportAll(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `capa8-progreso-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    msg = 'Progreso exportado.';
  }
  async function importP(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    try {
      store.importAll(JSON.parse(await f.text()));
      msg = 'Progreso importado.';
    } catch (err) {
      msg = (err as Error).message || 'No se pudo leer el archivo.';
    }
    (e.target as HTMLInputElement).value = '';
  }
  function wipe() {
    store.wipe();
    confirmWipe = false;
    msg = 'Progreso borrado.';
  }
  const days = $derived.by(() => {
    const set = new Set(store.p.days);
    const out: { d: string; on: boolean }[] = [];
    const t = new Date();
    for (let i = 27; i >= 0; i--) {
      const x = new Date(t);
      x.setDate(t.getDate() - i);
      const k = x.toISOString().slice(0, 10);
      out.push({ d: k, on: set.has(k) });
    }
    return out;
  });
</script>

<div class="top">
  <section class="card rk">
    <div class="ring" style="--p:{rank.pct * 100}%"><b>{rank.i + 1}</b></div>
    <div>
      <h2>{rank.name}, {rank.sub.toLowerCase()}</h2>
      <p class="xp" data-xp={xp}><b>{xp}</b> XP{#if rank.next}. Te faltan {rank.next.xp - xp} para {rank.next.name}.{/if}</p>
    </div>
  </section>
  <section class="card st">
    <h2>{streak} {streak === 1 ? 'día' : 'días'} de racha</h2>
    <div class="cal">{#each days as d}<i class:on={d.on} title={d.d}></i>{/each}</div>
  </section>
  <section class="card st">
    {#if store.p.placement}
      <h2>{store.p.placement.level === 'fin' ? 'Todo el temario' : 'Nivel ' + levelOf(store.p.placement.level).name.toLowerCase()}</h2>
      <p class="mut">Según la prueba de ubicación ({Math.round(store.p.placement.score * 100)} % de aciertos).</p>
    {:else}
      <h2>Sin ubicar</h2><a href="/ubicacion/">Hacer la prueba de ubicación</a>
    {/if}
  </section>
</div>

<h3>Escalera de rangos</h3>
<ol class="ladder">
  {#each RANKS as r, i}
    <li class:on={i <= rank.i} class:cur={i === rank.i}><b>{r.name}</b><small>{r.sub}</small><span>{r.xp} XP</span></li>
  {/each}
</ol>
<p class="mut small">Cómo se gana XP: {XP.concept} por concepto leído, {XP.lesson} por lección, {XP.challenge} por reto (+{XP.star} por cada estrella extra), {XP.quiz} por test aprobado y {XP.exam} por examen de nivel.</p>

<h3>Insignias <small>{nB}/{Object.keys(BADGES).length}</small></h3>
<div class="badges">
  {#each Object.entries(BADGES) as [k, b]}
    <div class="bd" class:got={store.p.badges[k]} data-badge={k}>
      <span class="ic"><BadgeIcon id={k} /></span><b>{b.name}</b><small>{b.desc}</small>
    </div>
  {/each}
</div>

<h3>Módulos</h3>
{#if touched.length}
  <div class="mods">
    {#each touched as m}
      {@const s = stateOf(store.p, m.id)}
      {@const x = store.p.modules[m.id]}
      <a class="md lv-{m.level}" href={`/m/${m.id}/`}>
        <span class="n">{m.n}</span>
        <b>{m.title}</b>
        <span class="bar"><i style="width:{m.ready ? pctOf(store.p, m.id, totals[m.id] ?? { concepts: 0, lessons: 0, challenges: 0 }) * 100 : 100}%"></i></span>
        <small>{s}{x?.quiz ? ` · test ${Math.round(x.quiz.best * 100)} %` : ''}</small>
      </a>
    {/each}
  </div>
{:else}
  <p class="mut">Todavía no has empezado ningún módulo. <a href="/m/que-es-una-red/">Empieza por el 1</a>.</p>
{/if}

<h3>Exámenes y certificados</h3>
<div class="ex">
  {#each LEVELS as l}
    {@const e = store.p.exams[l.id]}
    <div class="lv-{l.id}"><b>{l.name}</b>{#if e?.passed}<a href={`/certificado/${l.id}/`}>Certificado con {Math.round(e.score * 100)} %</a>{:else if e}<span>{Math.round(e.score * 100)} %, sin aprobar</span>{:else}<a href={`/examen/${l.id}/`}>Examen</a>{/if}</div>
  {/each}
</div>

<h3>Tus datos</h3>
<p class="mut">Todo se guarda solo en este navegador. Exporta un archivo para pasarlo a otro ordenador o como copia de seguridad.</p>
<div class="data">
  <button class="btn" onclick={exportP} data-export>Exportar progreso</button>
  <button class="btn" onclick={() => file.click()}>Importar progreso</button>
  <input type="file" accept="application/json,.json" bind:this={file} onchange={importP} hidden data-import />
  {#if confirmWipe}
    <span class="warn">¿Seguro? Se borra todo.</span><button class="btn sm" onclick={wipe} data-wipe-yes>Sí, borrar</button><button class="btn sm ghost" onclick={() => (confirmWipe = false)}>Cancelar</button>
  {:else}
    <button class="btn ghost" onclick={() => (confirmWipe = true)} data-wipe>Borrar todo</button>
  {/if}
  {#if msg}<span class="msg" role="status">{msg}</span>{/if}
</div>
