<script lang="ts">
  import { onMount } from 'svelte';
  import { store } from '../progress/store.svelte';
  import { levelOf, modulesOfLevel, type LevelId } from '../data/curriculum';
  let { level }: { level: LevelId } = $props();
  onMount(() => store.init());
  const ex = $derived(store.p.exams[level]);
  const lv = levelOf(level);
  const date = $derived(ex ? new Date(ex.at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
  let name = $state('');
  $effect(() => {
    if (ex?.name && !name) name = ex.name;
  });
</script>

{#if !store.loaded}
  <p>Cargando…</p>
{:else if !ex?.passed}
  <div class="no">
    <h2>Aún no hay certificado del nivel {lv.name}</h2>
    <p>Aparece aquí cuando apruebas el examen del nivel con un 75 % o más.</p>
    <a class="btn pri" href={`/examen/${level}/`}>Ir al examen</a>
  </div>
{:else}
  <div class="tools no-print">
    <input bind:value={name} placeholder="Tu nombre" aria-label="Nombre en el certificado" />
    <button class="btn" onclick={() => store.setExamName(level, name.trim())}>Guardar nombre</button>
    <button class="btn pri" onclick={() => window.print()}>Imprimir o guardar en PDF</button>
  </div>
  <article class="cert lv-{level}">
    <div class="in">
      <div class="logo"><span class="stack">{#each [1, 2, 3, 4, 5, 6, 7] as i}<i style="width:{40 + i * 6}px"></i>{/each}</span><b>Capa<em>8</em></b></div>
      <h1 class="ct">Certificado del nivel {lv.name}</h1>
      <p class="who">{name || 'Tu nombre aquí'}</p>
      <p class="txt">ha superado el examen del nivel <b>{lv.name}</b> ({lv.range}) del curso de redes Capa 8, con una nota de <b>{Math.round(ex.score * 100)} %</b>.</p>
      <p class="mods">{modulesOfLevel(level).map((m) => m.title).join(', ')}</p>
      <div class="ft"><span>{date}</span><span class="hand">Capa 8, cuaderno de laboratorio</span></div>
    </div>
  </article>
{/if}

<style>
  .no { padding: 32px 0; }
  .tools { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
  .tools input { flex: 1; min-width: 220px; font: inherit; font-size: 16px; padding: 8px 12px; border-radius: 8px; border: 1.5px solid var(--field); }
  .cert { aspect-ratio: 1.414; background: var(--sheet); border: 2px solid var(--ink); padding: 16px; box-shadow: var(--shadow-lg); }
  .in { height: 100%; border: 1.5px dashed var(--lv); padding: clamp(20px, 5%, 56px); display: flex; flex-direction: column; align-items: center; text-align: center; justify-content: center; gap: 8px; background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px); background-size: 22px 22px; }
  .logo { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
  .stack { display: flex; flex-direction: column; gap: 4px; align-items: center; }
  .stack i { height: 4px; background: var(--ink); border-radius: 2px; }
  .logo b { font-family: var(--fd); font-size: 32px; }
  .logo em { font-family: var(--fh); color: var(--l8); font-style: normal; font-size: 1.3em; }
  .ct { font-size: clamp(20px, 2.4vw, 28px); margin: 0; }
  .who { font-family: var(--fh); font-size: clamp(40px, 7vw, 72px); color: var(--acc-d); margin: 8px 0; border-bottom: 1.5px solid var(--ink); padding: 0 32px 4px; }
  .txt { font-size: clamp(16px, 2vw, 21px); max-width: 32em; }
  .mods { font-size: 12.5px; color: var(--mute); max-width: 60em; margin-top: 8px; }
  .ft { display: flex; justify-content: space-between; width: 100%; margin-top: 24px; font-family: var(--fm); font-size: 13px; align-items: end; }
  .ft .hand { font-size: 24px; }
  @media print {
    .cert { box-shadow: none; }
  }
</style>
