<script lang="ts">
  // Test reutilizable: módulo, prueba de ubicación y examen de nivel.
  import { onMount } from 'svelte';
  import type { Snippet } from 'svelte';
  import type { QuizQ } from '../modules/types';

  interface Q extends QuizQ { tag?: string }
  let {
    questions,
    onfinish,
    title = 'Test',
    pass = 0.7,
    shuffle = true,
    auto = false,
    children,
  }: { questions: Q[]; onfinish?: (score: number, right: boolean[]) => void; title?: string; pass?: number; shuffle?: boolean; auto?: boolean; children?: Snippet<[number]> } = $props();

  type St = { order: number[]; ans: (number | number[] | null)[]; done: boolean[] };
  let qs = $state<Q[]>([]);
  let i = $state(0);
  let st = $state<St>({ order: [], ans: [], done: [] });
  let finished = $state(false);
  let started = $state(false);

  function mix<T>(a: T[]) {
    const b = a.slice();
    for (let k = b.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [b[k], b[j]] = [b[j], b[k]];
    }
    return b;
  }
  function start() {
    qs = shuffle ? mix(questions) : questions.slice();
    // para «ordenar» se barajan las opciones; para el resto se dejan como están
    st = { order: [], ans: qs.map((q) => (q.kind === 'order' ? mix(q.opts.map((_, k) => k)) : q.kind === 'many' ? [] : null)), done: qs.map(() => false) };
    i = 0;
    finished = false;
    started = true;
  }
  onMount(() => {
    if (auto) start();
  });

  const q = $derived(qs[i]);
  function isRight(k: number) {
    const x = qs[k],
      a = st.ans[k];
    if (x.kind === 'many') {
      const want = (x.a as number[]).slice().sort().join();
      return Array.isArray(a) && a.slice().sort().join() === want;
    }
    if (x.kind === 'order') return Array.isArray(a) && a.every((v, j) => v === j);
    return a === x.a;
  }
  const right = $derived(qs.map((_, k) => st.done[k] && isRight(k)));
  const score = $derived(qs.length ? right.filter(Boolean).length / qs.length : 0);

  function choose(j: number) {
    if (st.done[i]) return;
    if (q.kind === 'many') {
      const a = (st.ans[i] as number[]) || [];
      st.ans[i] = a.includes(j) ? a.filter((x) => x !== j) : [...a, j];
    } else {
      st.ans[i] = j;
      st.done[i] = true;
    }
  }
  function moveOpt(pos: number, d: number) {
    const a = (st.ans[i] as number[]).slice();
    const t = pos + d;
    if (t < 0 || t >= a.length) return;
    [a[pos], a[t]] = [a[t], a[pos]];
    st.ans[i] = a;
  }
  function confirm() {
    st.done[i] = true;
  }
  function next() {
    if (i < qs.length - 1) i++;
    else {
      finished = true;
      onfinish?.(score, right);
    }
  }
</script>

<div class="quiz">
  {#if !started}
    <div class="intro">
      {#if pass > 0}
        <p>{questions.length} preguntas. Para aprobar necesitas un <b>{Math.round(pass * 100)} %</b>. Puedes repetirlo las veces que quieras: se guarda tu mejor nota.</p>
      {:else}
        <p>{questions.length} preguntas. Ve a tu ritmo: al final verás la explicación de cada una.</p>
      {/if}
      <button class="btn pri" data-start onclick={start}>Empezar el {title.toLowerCase()}</button>
    </div>
  {:else if !finished && q}
    <div class="top">
      <span class="prog" aria-live="polite">Pregunta {i + 1} de {qs.length}{q.tag ? `, ${q.tag}` : ''}</span>
      <div class="dots">{#each qs as _, k}<i class:on={k === i} class:ok={st.done[k] && right[k]} class:ko={st.done[k] && !right[k]}></i>{/each}</div>
    </div>
    <h3 class="qt">{@html q.q}</h3>
    {#if q.fig}<div class="fig">{@html q.fig}</div>{/if}
    {#if q.kind === 'many'}<p class="hint">Marca todas las correctas y pulsa Comprobar.</p>{/if}
    {#if q.kind === 'order'}
      <p class="hint">Usa las flechas para ordenar y pulsa Comprobar.</p>
      <ol class="ord">
        {#each (st.ans[i] as number[]) as o, pos (o)}
          <li class:ok={st.done[i] && o === pos} class:ko={st.done[i] && o !== pos}>
            <span>{q.opts[o]}</span>
            {#if !st.done[i]}
              <button aria-label="Subir" onclick={() => moveOpt(pos, -1)} disabled={pos === 0}>↑</button>
              <button aria-label="Bajar" onclick={() => moveOpt(pos, 1)} disabled={pos === q.opts.length - 1}>↓</button>
            {/if}
          </li>
        {/each}
      </ol>
    {:else}
      <div class="opts">
        {#each q.opts as o, j}
          {@const sel = q.kind === 'many' ? ((st.ans[i] as number[]) || []).includes(j) : st.ans[i] === j}
          {@const good = q.kind === 'many' ? (q.a as number[]).includes(j) : q.a === j}
          <button class="op" class:sel class:right={st.done[i] && good} class:wrong={st.done[i] && sel && !good} disabled={st.done[i]} onclick={() => choose(j)} data-opt={j}>
            <span class="l" class:box={q.kind === 'many'}>{#if q.kind === 'many'}{#if sel}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" /></svg>{/if}{:else}{String.fromCharCode(65 + j)}{/if}</span>{o}
          </button>
        {/each}
      </div>
    {/if}
    {#if st.done[i]}
      <p class="why" class:g={right[i]}><b>{right[i] ? 'Correcto.' : 'No es así.'}</b> {q.why}</p>
      <button class="btn pri" data-next onclick={next}>{i < qs.length - 1 ? 'Siguiente pregunta' : 'Ver resultado'}</button>
    {:else if q.kind === 'many' || q.kind === 'order'}
      <button class="btn pri" data-confirm onclick={confirm}>Comprobar</button>
    {/if}
  {:else}
    <div class="res" class:pass={score >= pass} data-result={pass > 0 ? (score >= pass ? 'pass' : 'fail') : 'done'}>
      <div class="big">{Math.round(score * 100)}<small>%</small></div>
      <div>
        <h3>{pass === 0 ? 'Prueba terminada' : score >= pass ? '¡Aprobado!' : 'Aún no'}</h3>
        <p>{right.filter(Boolean).length} de {qs.length} correctas. {score >= pass || pass === 0 ? '' : `Necesitas un ${Math.round(pass * 100)} %. Repasa los conceptos y vuelve a intentarlo.`}</p>
        {@render children?.(score)}
        <button class="btn" onclick={start}>Repetir</button>
      </div>
    </div>
    <h4 class="rv">Repaso</h4>
    <ol class="review">
      {#each qs as x, k}
        <li class:ok={right[k]}><b>{right[k] ? '✓' : '✕'}</b> {x.q}<small>{x.why}</small></li>
      {/each}
    </ol>
  {/if}
</div>
