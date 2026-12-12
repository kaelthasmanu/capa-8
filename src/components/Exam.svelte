<script lang="ts">
  import { onMount } from 'svelte';
  import Quiz from './Quiz.svelte';
  import type { QuizQ } from '../modules/types';
  import { store, levelComplete, isDone } from '../progress/store.svelte';
  import { modulesOfLevel, levelOf, type LevelId } from '../data/curriculum';

  let { level, pool }: { level: LevelId; pool: (QuizQ & { tag?: string })[] } = $props();
  onMount(() => store.init());
  const lv = levelOf(level);
  const ms = modulesOfLevel(level);
  const open = $derived(levelComplete(store.p, level));
  const ex = $derived(store.p.exams[level]);
  let name = $state('');
  $effect(() => {
    if (ex?.name && !name) name = ex.name;
  });
  // 15 preguntas al azar del banco de los tests del nivel
  const pick = $derived.by(() => {
    const a = pool.slice();
    for (let k = a.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [a[k], a[j]] = [a[j], a[k]];
    }
    return a.slice(0, 15);
  });
  function finish(score: number) {
    store.examResult(level, score);
  }
  function saveName() {
    if (name.trim()) store.setExamName(level, name.trim());
  }
</script>

{#if !store.loaded}
  <p class="mut">Cargando…</p>
{:else if !open}
  <div class="lock" data-exam-locked>
    <h3>El examen se abre al completar todos los módulos del nivel {lv.name}</h3>
    <ul class="ms">
      {#each ms as m}
        {@const d = isDone(store.p, m.id)}
        <li class:ok={d} class:soon={!m.ready}><span>{d ? '✓' : m.ready ? '○' : '…'}</span><a href={`/m/${m.id}/`}>{m.n}. {m.title}</a>{#if !m.ready}<small>próximamente</small>{/if}</li>
      {/each}
    </ul>
    <p class="mut">Un módulo cuenta como completado cuando apruebas su test (o queda convalidado por la prueba de ubicación).</p>
  </div>
{:else}
  {#if ex?.passed}
    <div class="ok">
      <p>Aprobaste con un <b>{Math.round(ex.score * 100)} %</b>. Escribe tu nombre tal como quieres que salga en el certificado:</p>
      <div class="nm"><input bind:value={name} placeholder="Nombre y apellidos" maxlength="60" /><button class="btn" onclick={saveName}>Guardar</button><a class="btn pri" href={`/certificado/${level}/`} onclick={saveName}>Ver el certificado</a></div>
    </div>
  {/if}
  <Quiz questions={pick} onfinish={finish} title="Examen" pass={0.75} />
{/if}
