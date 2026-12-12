// Estado de interfaz compartido entre el armazón del laboratorio y cada laboratorio concreto.
import type { Component } from 'svelte';

export const UI = $state({
  mode: 'aprender' as 'aprender' | 'retos' | 'libre',
  view: 'lab',
  side: 'guia' as 'guia' | 'ficha',
  speed: 1,
  step: false,
  big: false,
  toasts: [] as { id: number; t: string; k?: string }[],
});

let seq = 0;
export function toast(t: string, k?: 'e' | 'g') {
  const id = ++seq;
  UI.toasts = [...UI.toasts, { id, t, k }];
  setTimeout(() => (UI.toasts = UI.toasts.filter((x) => x.id !== id)), k === 'e' ? 5200 : 3600);
}

export const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, RM ? 0 : ms / UI.speed));

/** Mueve un elemento SVG por una polilínea con easing. Devuelve una promesa. */
export function move(el: SVGElement, pts: { x: number; y: number }[], ms: number, alive: () => boolean) {
  return new Promise<void>((res) => {
    const sg: number[] = [];
    let L = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      sg.push(d);
      L += d;
    }
    const dur = RM ? 1 : ms / UI.speed,
      t0 = performance.now();
    const f = (now: number) => {
      if (!alive()) return res();
      const k = Math.min(1, (now - t0) / dur),
        e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      let d = e * L,
        i = 0;
      while (i < sg.length - 1 && d > sg[i]) {
        d -= sg[i];
        i++;
      }
      const a = pts[i],
        b = pts[i + 1] || a,
        r = sg[i] ? Math.min(1, d / sg[i]) : 1;
      el.setAttribute('transform', `translate(${a.x + (b.x - a.x) * r},${a.y + (b.y - a.y) * r})`);
      k < 1 ? requestAnimationFrame(f) : res();
    };
    el.setAttribute('transform', `translate(${pts[0].x},${pts[0].y})`);
    requestAnimationFrame(f);
  });
}

export interface LabView {
  id: string;
  label: string;
  icon: string;
  comp: Component<any>;
}
export interface LabDef {
  views: LabView[];
  Ficha: Component<any>;
  fichaLabel: string;
  Console: Component<any>;
  valid(s: unknown): boolean;
  load(s: unknown): void;
  snap(): unknown;
  note(e: string): void;
  cancel(): void;
  /** texto de ayuda en el pie del escenario cuando no hay animación */
  idle?: () => string;
}
