<script lang="ts">
  import { onMount } from 'svelte';
  import { store, stateOf, pctOf, missingPrereqs } from '../progress/store.svelte';
  import { MODES } from '../data/curriculum';

  interface T { concepts: number; lessons: number; challenges: number }
  let { id, totals, lessons, challenges }: { id: string; totals: T; lessons: { id: string; title: string }[]; challenges: { id: string; title: string; lvl: string }[] } = $props();
  onMount(() => store.init());
  const x = $derived(store.p.modules[id]);
  const st = $derived(stateOf(store.p, id));
  const pct = $derived(pctOf(store.p, id, totals));
  const miss = $derived(missingPrereqs(store.p, id));
  const nC = $derived(x ? Object.keys(x.concepts).length : 0);
  const nL = $derived(x ? lessons.filter((l) => x.lessons[l.id]).length : 0);
  const nR = $derived(x ? challenges.filter((c) => x.challenges[c.id]).length : 0);
  const stars = $derived(x ? Object.values(x.challenges).reduce((n, c) => n + c.stars, 0) : 0);
  const LBL: Record<string, string> = { disponible: 'Sin empezar', 'en-curso': 'En curso', completado: 'Completado', convalidado: 'Convalidado', bloqueado: 'Bloqueado', pronto: 'Próximamente' };
  const sub = (m: string) =>
    m === 'conceptos' ? `${nC}/${totals.concepts} fichas leídas`
    : m === 'aprender' ? `${nL}/${totals.lessons} lecciones`
    : m === 'retos' ? `${nR}/${totals.challenges} retos · ${stars}★`
    : m === 'test' ? (x?.quiz ? `Mejor nota ${Math.round(x.quiz.best * 100)} %${x.quiz.passed ? ' ✓' : ''}` : 'Sin hacer')
    : 'Escenarios y laboratorio vacío';
  const done = (m: string) =>
    m === 'conceptos' ? nC >= totals.concepts : m === 'aprender' ? nL >= totals.lessons : m === 'retos' ? nR >= totals.challenges : m === 'test' ? !!x?.quiz?.passed : false;
  const nextMode = $derived(MODES.find((m) => m.id !== 'libre' && !done(m.id))?.id ?? 'libre');
  const ICON: Record<string, string> = {
    conceptos: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h6M8 11h6"/>',
    aprender: '<path d="M5 4l14 8-14 8z"/>',
    retos: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    libre: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    test: '<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
  };
</script>

<div class="st">
  <div class="top">
    <span class="badge s-{st}" data-state={st}>{LBL[st]}</span>
    <span class="pc">{Math.round(pct * 100)} %</span>
  </div>
  <div class="bar"><i style="width:{pct * 100}%"></i></div>
  {#if st === 'bloqueado'}
    <div class="lock">
      <p>Te falta: {#each miss as m, i}{i ? ', ' : ''}<a href={`/m/${m.id}/`}>{m.title}</a>{/each}. Apruébalo para desbloquear este módulo.</p>
      <button class="btn sm" data-override onclick={() => store.setOverride(id)}>Entrar igualmente</button>
    </div>
  {:else}
    <a class="btn pri go" href={`/m/${id}/${nextMode}/`} data-continue>{st === 'disponible' ? 'Empezar' : 'Continuar'} con {MODES.find((m) => m.id === nextMode)?.name.toLowerCase()}</a>
  {/if}
</div>

<div class="modes">
  {#each MODES as m, i}
    <a class="md" class:ok={done(m.id)} href={`/m/${id}/${m.id}/`} data-mode={m.id}>
      <span class="n">{i + 1}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">{@html ICON[m.id]}</svg>
      <b>{m.name}</b>
      <span class="bl">{m.blurb}</span>
      <small>{sub(m.id)}</small>
    </a>
  {/each}
</div>

<style>
  .st { background: var(--sheet); border: 1.5px solid var(--ink); border-radius: 12px; padding: 16px 16px; box-shadow: 0 3px 0 var(--ink); }
  .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
  .badge { font-family: var(--fb); font-size: 12px; padding: 4px 8px; border-radius: 999px; background: var(--paper-2); }
  .s-en-curso { background: var(--acc-t); color: var(--acc-d); }
  .s-completado, .s-convalidado { background: var(--ok-t); color: var(--ok-ink); }
  .s-bloqueado { background: var(--bad-t); color: var(--bad-ink); }
  .pc { font-family: var(--fd); font-weight: 800; font-size: 22px; }
  .lock p { font-size: 15px; margin: 12px 0 8px; }
  .go { margin-top: 16px; width: 100%; justify-content: center; }
  .modes { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; margin-top: 24px; }
  .md { position: relative; display: flex; flex-direction: column; gap: 4px; padding: 16px 16px 16px; border-radius: 12px; background: var(--sheet); border: 1.5px solid var(--line); text-decoration: none; color: var(--ink); transition: transform 0.15s, border-color 0.15s; }
  .md:hover { transform: translateY(-2px); border-color: var(--ink); }
  .md .n { position: absolute; top: 10px; right: 12px; font-family: var(--fh); font-size: 26px; color: var(--mute); line-height: 1; }
  .md svg { width: 30px; height: 30px; fill: none; stroke: var(--lv); stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }
  .md b { font-family: var(--fd); font-size: 19px; }
  .md .bl { font-size: 14px; color: var(--ink-2); line-height: 1.35; flex: 1; }
  .md small { font-family: var(--fm); font-size: 11.5px; color: var(--mute); margin-top: 8px; }
  .md.ok { border-color: var(--ok); background: linear-gradient(var(--ok-t), var(--sheet) 60%); }
  .md.ok small { color: var(--ok-ink); }
  @media (max-width: 980px) { .modes { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 520px) { .modes { grid-template-columns: 1fr; } }
</style>
