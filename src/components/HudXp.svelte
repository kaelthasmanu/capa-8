<script lang="ts">
  import { onMount } from 'svelte';
  import { store, xpOf, rankOf, streakOf, BADGES } from '../progress/store.svelte';
  import BadgeIcon from './BadgeIcon.svelte';
  let { compact = false }: { compact?: boolean } = $props();

  onMount(() => store.init());
  const xp = $derived(xpOf(store.p));
  const rank = $derived(rankOf(xp));
  const streak = $derived(streakOf(store.p));

  let toasts = $state<{ id: number; b: string }[]>([]);
  let seq = 0;
  $effect(() => {
    if (!store.fresh.length) return;
    const list = store.fresh;
    store.fresh = [];
    for (const b of list) {
      const id = ++seq;
      toasts = [...toasts, { id, b }];
      setTimeout(() => (toasts = toasts.filter((t) => t.id !== id)), 5200);
    }
  });
</script>

<a class="hud" class:compact href="/perfil/" title="Mi progreso: rango, XP y racha" data-hud>
  <span class="rk" style={`--p:${Math.round(rank.pct * 100)}%`}>
    <b>{rank.name.replace('Capa ', '')}</b>
  </span>
  <span class="tx">
    <small>{rank.name}, {rank.sub.toLowerCase()}</small>
    <span><b data-xp>{store.loaded ? xp : '…'}</b> XP{#if streak > 1}<span class="fl" title="Días seguidos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 0-5 0-8z"/></svg>{streak}</span>{/if}</span>
  </span>
</a>

<div class="toasts" aria-live="polite">
  {#each toasts as t (t.id)}
    <div class="toast">
      <span class="ic"><BadgeIcon id={t.b} size={30} /></span>
      <div><small>Nueva insignia</small><b>{BADGES[t.b]?.name}</b><span>{BADGES[t.b]?.desc}</span></div>
    </div>
  {/each}
</div>
