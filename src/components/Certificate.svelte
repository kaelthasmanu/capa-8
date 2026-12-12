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
