<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { UI, toast, type LabDef } from './ui.svelte';
  import { store, labLoad, labSave } from '../../progress/store.svelte';
  import { thumb } from '../../kit/thumbs';
  import type { Lesson, Challenge, Preset } from '../../modules/types';
  import HudXp from '../../components/HudXp.svelte';

  interface Props {
    mod: { id: string; title: string; n: number; level: string };
    mode: 'aprender' | 'retos' | 'libre';
    lessons: Lesson[];
    challenges: Challenge[];
    presets: Preset[];
    lab: LabDef;
  }
  let { mod, mode, lessons, challenges, presets, lab }: Props = $props();

  // ---------- datos guardados del laboratorio (no reactivos) ----------
  type Saved = {
    learn: { i: number; st: Record<string, unknown>; quiz: Record<string, Record<number, number>> };
    reto: { i: number; st: Record<string, unknown>; hints: Record<string, number> };
    free: { S: unknown; preset: string };
    speed: number;
  };
  const D: Saved = {
    learn: { i: 0, st: {}, quiz: {} },
    reto: { i: 0, st: {}, hints: {} },
    free: { S: null, preset: '' },
    speed: 1,
  };

  let li = $state(0);
  let ri = $state(0);
  let quiz = $state<Record<string, Record<number, number>>>({});
  let hints = $state<Record<string, number>>({});
  let preset = $state('');
  let res = $state<boolean[] | null>(null);
  let ready = $state(false);
  let confirmBox = $state<{ title: string; text: string; ok: () => void } | null>(null);

  const L = $derived(lessons[li]);
  const C = $derived(challenges[ri]);
  const P = $derived(presets.find((p) => p.id === preset) || presets[0]);
  const items = $derived(mode === 'aprender' ? lessons : mode === 'retos' ? challenges : presets);

  function persist() {
    D.learn.i = li;
    D.reto.i = ri;
    D.learn.quiz = $state.snapshot(quiz);
    D.reto.hints = $state.snapshot(hints);
    D.free.preset = preset;
    D.speed = UI.speed;
    labSave(mod.id, D);
  }

  function curS(): unknown {
    if (mode === 'aprender') {
      const id = lessons[li].id;
      if (!lab.valid(D.learn.st[id])) D.learn.st[id] = lessons[li].setup();
      return D.learn.st[id];
    }
    if (mode === 'retos') {
      const id = challenges[ri].id;
      if (!lab.valid(D.reto.st[id])) D.reto.st[id] = challenges[ri].setup();
      return D.reto.st[id];
    }
    if (!lab.valid(D.free.S)) D.free.S = (presets.find((p) => p.id === preset) || presets[0]).make();
    return D.free.S;
  }
  const narrow = () => matchMedia('(max-width: 60rem)').matches;
  const smooth = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  /** en móvil, lleva la vista a la guía (o a un punto de ella) */
  function toGuide(sel = '.sp') {
    UI.side = mode === 'libre' ? UI.side : 'guia';
    requestAnimationFrame(() => document.querySelector(sel)?.scrollIntoView({ behavior: smooth(), block: sel === '.sp' ? 'start' : 'center' }));
  }
  function enter() {
    lab.cancel();
    res = null;
    lab.load(structuredClone(curS()));
    const it = mode === 'aprender' ? lessons[li] : mode === 'retos' ? challenges[ri] : presets.find((p) => p.id === preset) || presets[0];
    UI.view = it?.view && lab.views.some((v) => v.id === it.view) ? it.view : lab.views[0].id;
    persist();
    document.querySelector('.side-body')?.scrollTo(0, 0);
    if (ready && narrow()) toGuide();
  }

  onMount(() => {
    store.init();
    UI.mode = mode;
    const s = labLoad<Saved>(mod.id);
    if (s && s.learn && s.reto && s.free) {
      Object.assign(D, s);
      li = Math.min(Math.max(0, s.learn.i | 0), lessons.length - 1);
      ri = Math.min(Math.max(0, s.reto.i | 0), challenges.length - 1);
      quiz = s.learn.quiz || {};
      hints = s.reto.hints || {};
      preset = s.free.preset || presets[0]?.id || '';
      UI.speed = s.speed || 1;
    } else preset = presets[0]?.id || '';
    const q = new URLSearchParams(location.search);
    const n = Number(q.get('n'));
    if (n >= 1) {
      if (mode === 'aprender' && n <= lessons.length) li = n - 1;
      if (mode === 'retos' && n <= challenges.length) ri = n - 1;
    }
    store.visit(mod.id, mode);
    enter();
    ready = true;
    const mo = new MutationObserver(() => requestAnimationFrame(coach));
    mo.observe(document.body, { childList: true, subtree: true });
    // en pantallas estrechas el escenario queda encima de la consola: al enviar, se muestra para ver la animación
    const onSend = (e: Event) => {
      if (!narrow() || !(e.target instanceof Element) || !e.target.closest('.con .send')) return;
      const st = document.querySelector('.stage');
      const top = st?.getBoundingClientRect().top ?? 0;
      if (st && (top < -8 || top > innerHeight * 0.2)) st.scrollIntoView({ behavior: smooth(), block: 'start' });
    };
    document.addEventListener('click', onSend);
    return () => {
      mo.disconnect();
      document.removeEventListener('click', onSend);
    };
  });

  // guarda el estado del escenario cada vez que cambia
  $effect(() => {
    if (!ready) return;
    const s = lab.snap();
    untrack(() => {
      if (mode === 'aprender') D.learn.st[lessons[li].id] = s;
      else if (mode === 'retos') D.reto.st[challenges[ri].id] = s;
      else D.free.S = s;
      persist();
    });
  });

  function go(i: number) {
    if (mode === 'aprender') li = i;
    else if (mode === 'retos') ri = i;
    else {
      const p = presets[i];
      confirmBox = {
        title: 'Cargar escenario',
        text: `Se cambia el laboratorio por «${p.title}». Lo que tengas ahora en el modo libre se pierde.`,
        ok: () => {
          preset = p.id;
          D.free.S = p.make();
          enter();
        },
      };
      return;
    }
    enter();
  }
  function reset() {
    confirmBox = {
      title: 'Reiniciar',
      text: 'El escenario vuelve a como estaba al principio.',
      ok: () => {
        if (mode === 'aprender') {
          D.learn.st[L.id] = L.setup();
          quiz[L.id] = {};
        } else if (mode === 'retos') D.reto.st[C.id] = C.setup();
        else D.free.S = P.make();
        enter();
      },
    };
  }

  // ---------- lección ----------
  const steps = $derived.by(() => {
    if (mode !== 'aprender' || !ready) return [] as boolean[];
    let prev = true;
    return L.steps.map((s) => {
      let ok = false;
      try {
        ok = !!s.ok();
      } catch {}
      prev = prev && ok;
      return prev;
    });
  });
  const cur = $derived(steps.findIndex((x) => !x));
  let guideSeen = $state(false);
  // en el teléfono los diagramas se ven ampliados (legibles, se desplazan) o enteros (vista general)
  let zoom = $state(true);
  let hasPan = $state(false);
  $effect(() => {
    if (!ready) return;
    void li;
    void ri;
    void UI.side;
    const el = document.querySelector('.sp');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (guideSeen = e.isIntersecting), { rootMargin: '0px 0px -35% 0px' });
    io.observe(el);
    return () => io.disconnect();
  });
  const qa = $derived(quiz[L?.id] || {});
  const quizOk = $derived(mode === 'aprender' && L.quiz.every((x, k) => qa[k] === x.a));
  const lessonDone = $derived(mode === 'aprender' && ready && cur < 0 && quizOk);
  const doneMap = $derived(store.p.modules[mod.id]);

  $effect(() => {
    if (!lessonDone) return;
    const id = L.id;
    untrack(() => {
      if (!store.peek(mod.id)?.lessons[id]) {
        store.doneLesson(mod.id, id);
        toast(`Lección «${L.title}» completada. +20 XP`, 'g');
      }
    });
  });
  function answer(k: number, j: number) {
    quiz[L.id] = { ...(quiz[L.id] || {}), [k]: j };
    persist();
  }

  // ---------- retos ----------
  function check() {
    res = C.checks.map(([, f]) => {
      try {
        return !!f();
      } catch {
        return false;
      }
    });
    lab.note('checked');
    if (res.every(Boolean)) {
      const stars = Math.max(1, 3 - (hints[C.id] || 0));
      const before = store.peek(mod.id)?.challenges[C.id]?.stars ?? 0;
      store.doneChallenge(mod.id, C.id, stars);
      toast(before ? `Reto superado otra vez (${'★'.repeat(stars)}).` : `¡Reto superado! ${'★'.repeat(stars)}`, 'g');
    } else toast(`Faltan ${res.filter((x) => !x).length} de ${res.length} comprobaciones.`, 'e');
  }
  function hint() {
    hints[C.id] = Math.min(C.hints.length, (hints[C.id] || 0) + 1);
    persist();
  }

  // ---------- resaltado del paso actual ----------
  function coach() {
    hasPan = !!document.querySelector('.view .pan');
    document.querySelectorAll('.coach').forEach((e) => e.classList.remove('coach'));
    if (mode !== 'aprender' || cur < 0 || !L) return;
    const s = L.steps[cur];
    const modal = document.querySelector('.lab-modal');
    const sel = modal ? s.mfocus : s.focus;
    if (!sel) return;
    if (!modal && s.where && s.where !== UI.view && !sel.startsWith('[data-stage')) return;
    document.querySelectorAll(sel).forEach((e) => e.classList.add('coach'));
  }
  $effect(() => {
    void cur;
    void UI.view;
    void UI.side;
    requestAnimationFrame(coach);
  });

  const viewLabel = (id?: string) => lab.views.find((v) => v.id === id)?.label.toLowerCase() || id;
  const sideLabel = $derived(mode === 'aprender' ? 'Guía' : mode === 'retos' ? 'Reto' : 'Escenarios');
  const modes = [
    { id: 'conceptos', name: 'Conceptos' },
    { id: 'aprender', name: 'Aprender' },
    { id: 'retos', name: 'Retos' },
    { id: 'libre', name: 'Libre' },
    { id: 'test', name: 'Test' },
  ];
  function setView(id: string) {
    UI.view = id;
    lab.note('stage-' + id);
  }
</script>

{#snippet pager(what: string, i: number, n: number, tail: string, st = 0)}
  <div class="pager">
    <p class="pos">{what} {i + 1} de {n}{tail}{#if st}<span class="stars" aria-label="{st} estrellas">{'★'.repeat(st)}</span>{/if}</p>
    <button class="pg" onclick={() => go(i - 1)} disabled={i === 0} aria-label="{what} anterior" data-prev>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
    </button>
    <button class="pg" onclick={() => go(i + 1)} disabled={i === n - 1} aria-label="{what} siguiente" data-next-item>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
    </button>
  </div>
{/snippet}

<div class="lab-app" class:big={UI.big}>
  <header class="lt">
    <a class="back" href={`/m/${mod.id}/`} title="Volver a la ficha del módulo">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
    </a>
    <div class="mt">
      <small class={`lv-${mod.level}`}>Módulo {mod.n}</small>
      <b>{mod.title}</b>
    </div>
    <nav class="modes" aria-label="Modos del módulo">
      {#each modes as m}
        <a href={`/m/${mod.id}/${m.id}/`} class:on={m.id === mode} data-mode={m.id}>{m.name}</a>
      {/each}
    </nav>
    <HudXp compact />
  </header>

  <section class="stage">
    {#if lab.views.length > 1}
      <div class="vtabs" role="tablist">
        {#each lab.views as v}
          <button role="tab" aria-selected={UI.view === v.id} class:on={UI.view === v.id} data-stage={v.id} onclick={() => setView(v.id)}>
            {@html v.icon}{v.label}
          </button>
        {/each}
      </div>
    {/if}
    {#if hasPan}
      <div class="zbar">
        <span id="zlab">Diagrama</span>
        <div class="zseg" role="group" aria-labelledby="zlab">
          <button aria-pressed={zoom} class:on={zoom} onclick={() => (zoom = true)} data-zoom="in">Ampliado</button>
          <button aria-pressed={!zoom} class:on={!zoom} onclick={() => (zoom = false)} data-zoom="fit">Entero</button>
        </div>
      </div>
    {/if}
    <div class="view" class:fit={!zoom}>
      {#if ready}
        {#each lab.views as v (v.id)}
          {#if UI.view === v.id}<v.comp />{/if}
        {/each}
      {/if}
    </div>
  </section>

  <aside class="side">
    <div class="sp">
      <div class="stabs" role="tablist">
        <button role="tab" aria-selected={UI.side === 'guia'} class:on={UI.side === 'guia'} data-side="guia" onclick={() => { UI.side = 'guia'; lab.note('side-guia'); }}>{sideLabel}</button>
        <button role="tab" aria-selected={UI.side === 'ficha'} class:on={UI.side === 'ficha'} data-side="ficha" onclick={() => { UI.side = 'ficha'; lab.note('side-ficha'); }}>{lab.fichaLabel}</button>
        <button class="ib" onclick={reset} title="Reiniciar el escenario" aria-label="Reiniciar el escenario">
          <svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
        </button>
      </div>
      <div class="side-body">
        {#if !ready}
          <p class="mut">Cargando el laboratorio…</p>
        {:else if UI.side === 'ficha'}
          <lab.Ficha />
        {:else if mode === 'aprender'}
          {@const done = !!doneMap?.lessons[L.id]}
          <h2 class="ttl">{L.title}</h2>
          {@render pager('Lección', li, lessons.length, done ? ', completada' : '')}
          {#if done && !lessonDone}
            <div class="again" data-again>
              <span>Ya completaste esta lección. Puedes repetirla para practicar{li < lessons.length - 1 ? ' o seguir con la siguiente' : ''}.</span>
              {#if li < lessons.length - 1}<button class="btn sm" onclick={() => go(li + 1)}>Siguiente lección</button>{/if}
            </div>
          {/if}
          <div class="intro prose">{@html L.intro}</div>
          <ul class="pts">
            {#each L.points as [, t]}<li>{@html t}</li>{/each}
          </ul>
          <h3 class="sh">Paso a paso <span>{steps.filter(Boolean).length}/{L.steps.length}</span></h3>
          <ol class="stps">
            {#each L.steps as s, k}
              <li class="stp" class:done={steps[k]} class:cur={k === cur} class:lock={cur >= 0 && k > cur}>
                <span class="ck">{steps[k] ? '✓' : k + 1}</span>
                <div>
                  <p>{@html s.t}</p>
                  {#if k === cur && s.where && s.where !== UI.view}
                    <button class="gob" onclick={() => setView(s.where!)}>Abrir {viewLabel(s.where)}</button>
                  {/if}
                </div>
              </li>
            {/each}
          </ol>
          <h3 class="sh">Comprueba que lo entendiste <span>{L.quiz.filter((x, k) => qa[k] === x.a).length}/{L.quiz.length}</span></h3>
          {#if cur >= 0}
            <p class="lockq">Se desbloquea al terminar los pasos.</p>
          {:else}
            {#each L.quiz as x, k}
              <div class="qq">
                <p class="qt">{@html x.q}</p>
                <div class="qo">
                  {#each x.opts as o, j}
                    <button class:right={qa[k] === j && j === x.a} class:wrong={qa[k] === j && j !== x.a} disabled={qa[k] === x.a} onclick={() => answer(k, j)}>{o}</button>
                  {/each}
                </div>
                {#if qa[k] != null}
                  <p class="why" class:g={qa[k] === x.a}>{qa[k] === x.a ? 'Correcto. ' : 'No exactamente. '}{x.why}</p>
                {/if}
              </div>
            {/each}
          {/if}
          {#if lessonDone}
            <div class="win">
              <h4>¡Lección completada!</h4>
              <p>{L.outro}</p>
              {#if li < lessons.length - 1}
                <button class="btn pri sm" onclick={() => go(li + 1)}>Siguiente lección</button>
              {:else}
                <a class="btn pri sm" href={`/m/${mod.id}/retos/`}>Pasar a los retos</a>
              {/if}
            </div>
          {/if}
        {:else if mode === 'retos'}
          {@const st = doneMap?.challenges[C.id]?.stars ?? 0}
          <h2 class="ttl">{C.title}</h2>
          {@render pager('Reto', ri, challenges.length, `, nivel ${C.lvl.toLowerCase()}`, st)}
          <div class="intro prose">{@html C.brief}</div>
          <h3 class="sh">Pistas <span>{hints[C.id] || 0}/{C.hints.length}</span></h3>
          <p class="mut small">Cada pista que abras quita una estrella (mínimo una).</p>
          <ol class="hints">
            {#each C.hints.slice(0, hints[C.id] || 0) as h}<li>{h}</li>{/each}
          </ol>
          {#if (hints[C.id] || 0) < C.hints.length}
            <button class="btn sm" onclick={hint}>Ver una pista</button>
          {/if}
          <h3 class="sh">Comprobación</h3>
          {#if res}
            <ul class="chk">
              {#each C.checks as [t], k}<li class:ok={res[k]}><span>{res[k] ? '✓' : '✕'}</span>{t}</li>{/each}
            </ul>
          {/if}
          <button class="btn acc" data-check onclick={check}>Comprobar mi solución</button>
          {#if res && res.every(Boolean)}
            <div class="win">
              <h4>¡Reto superado!</h4>
              {#if ri < challenges.length - 1}
                <button class="btn pri sm" onclick={() => go(ri + 1)}>Siguiente reto</button>
              {:else}
                <a class="btn pri sm" href={`/m/${mod.id}/test/`}>Hacer el test del módulo</a>
              {/if}
            </div>
          {/if}
        {:else}
          <h2 class="ttl">{P.title}</h2>
          <div class="intro prose"><p>{P.desc}</p></div>
          <p class="mut small">Aquí no hay pasos ni comprobaciones: cambia lo que quieras y prueba. Puedes cargar otro escenario abajo.</p>
        {/if}
      </div>
    </div>
    <div class="con">
      <div class="con-h">
        <b>Pruébalo tú</b>
        <button class="ib" id="bigBtn" onclick={() => (UI.big = !UI.big)} title={UI.big ? 'Reducir' : 'Ampliar la consola'} aria-label="Ampliar la consola">
          <svg viewBox="0 0 24 24">{#if UI.big}<path d="M9 4v5H4M15 20v-5h5" />{:else}<path d="M4 9V4h5M20 15v5h-5" />{/if}</svg>
        </button>
      </div>
      {#if ready}<lab.Console />{/if}
    </div>
  </aside>

  <footer class="car" aria-label={mode === 'aprender' ? 'Lecciones' : mode === 'retos' ? 'Retos' : 'Escenarios'}>
    <span class="car-l">{mode === 'aprender' ? 'Lecciones' : mode === 'retos' ? 'Retos' : 'Escenarios'}</span>
    <div class="cards">
      {#each items as it, i}
        {@const on = mode === 'aprender' ? i === li : mode === 'retos' ? i === ri : it.id === preset}
        {@const ok = mode === 'aprender' ? !!doneMap?.lessons[it.id] : mode === 'retos' ? (doneMap?.challenges[it.id]?.stars ?? 0) : 0}
        <button class="cd" class:on onclick={() => go(i)} data-item={i}>
          {@html thumb(it.th)}
          <span>
            <small>{mode === 'libre' ? 'Escenario' : (mode === 'aprender' ? 'Lección ' : 'Reto ') + (i + 1)}{#if ok}<em>{mode === 'retos' ? ' ' + '★'.repeat(Number(ok)) : ' ✓'}</em>{/if}</small>
            <b>{it.title}</b>
          </span>
        </button>
      {/each}
    </div>
  </footer>

  {#if ready && mode !== 'libre'}
    {@const s = mode === 'aprender' && cur >= 0 ? L.steps[cur] : null}
    <div class="now" class:away={guideSeen && !lessonDone} data-now aria-live="polite">
      {#if mode === 'aprender'}
        {#if lessonDone}
          <p class="nt"><b>Lección completada.</b></p>
          {#if li < lessons.length - 1}
            <button class="btn pri sm" onclick={() => go(li + 1)} data-now-next>Siguiente lección</button>
          {:else}
            <a class="btn pri sm" href={`/m/${mod.id}/retos/`}>Pasar a los retos</a>
          {/if}
        {:else if s}
          <div class="nt">
            <small>Paso {cur + 1} de {L.steps.length}</small>
            <p>{@html s.t}</p>
          </div>
          {#if s.where && s.where !== UI.view}
            <button class="btn sm" onclick={() => setView(s.where!)}>Abrir {viewLabel(s.where)}</button>
          {/if}
        {:else}
          <p class="nt">Pasos hechos. Falta comprobar que lo entendiste.</p>
          <button class="btn pri sm" onclick={() => toGuide('.qq')}>Responder</button>
        {/if}
      {:else}
        <div class="nt">
          <small>Reto {ri + 1} de {challenges.length}</small>
          <p>{C.title}</p>
        </div>
        {#if res && res.every(Boolean)}
          {#if ri < challenges.length - 1}
            <button class="btn pri sm" onclick={() => go(ri + 1)}>Siguiente reto</button>
          {:else}
            <a class="btn pri sm" href={`/m/${mod.id}/test/`}>Hacer el test</a>
          {/if}
        {:else}
          <button class="btn acc sm" onclick={check}>Comprobar</button>
        {/if}
      {/if}
      <button class="pg" onclick={() => toGuide(mode === 'aprender' && cur >= 0 ? '.stp.cur' : '.sp')} aria-label="Ver la guía">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" /></svg>
      </button>
    </div>
  {/if}

  {#if confirmBox}
    <div class="ov" role="presentation" onclick={(e) => e.target === e.currentTarget && (confirmBox = null)}>
      <div class="dlg sheet" role="dialog" aria-modal="true" aria-label={confirmBox.title}>
        <h3>{confirmBox.title}</h3>
        <p>{confirmBox.text}</p>
        <div class="row">
          <button class="btn sm" onclick={() => (confirmBox = null)}>Cancelar</button>
          <button class="btn pri sm" onclick={() => { const f = confirmBox!.ok; confirmBox = null; f(); }}>Seguir</button>
        </div>
      </div>
    </div>
  {/if}

  <div class="toasts" aria-live="polite">
    {#each UI.toasts as t (t.id)}<div class="tst {t.k || ''}">{t.t}</div>{/each}
  </div>
</div>
