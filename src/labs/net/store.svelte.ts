// Estado activo del laboratorio de red (módulos 1 y 4) y consultas para lecciones y retos.
import { SvelteSet } from 'svelte/reactivity';
import { newState, byName, linkBetween, isEnd, BCAST, type NetState, type Trace, type Kind, addDev, connect } from '../../engine/net';

export interface SendRec {
  src: string;
  dst: string;
  /** nombre del destino, o '*' si es broadcast */
  to: string;
  got: string[];
  heard: string[];
  flooded: boolean;
  loop: boolean;
  broken: boolean;
  nolink: boolean;
}

export const NL = $state<{
  S: NetState;
  hist: SendRec[];
  sel: { k: 'dev' | 'link'; id: string } | null;
  tool: 'sel' | 'cable' | 'del';
  pick: string | null;
  showMac: boolean;
  busy: boolean;
  trace: Trace | null;
  canEdit: boolean;
}>({ S: newState(), hist: [], sel: null, tool: 'sel', pick: null, showMac: false, busy: false, trace: null, canEdit: true });
export const nev = new SvelteSet<string>();

// ---------- ayudas para escribir escenarios ----------
export function scene(devs: [Kind, string, number, number][], links: [string, string][] = [], broken: string[][] = []) {
  const s = newState();
  for (const [k, n, x, y] of devs) addDev(s, k, n, x, y);
  for (const [a, b] of links) {
    const r = connect(s, byName(s, a)!.id, byName(s, b)!.id);
    if (!r.ok) throw new Error(r.why);
  }
  for (const [a, b] of broken) linkBetween(s, byName(s, a)!.id, byName(s, b)!.id)!.broken = true;
  return s;
}

// ---------- consultas sobre el estado activo (por nombre) ----------
export const D = (name: string) => byName(NL.S, name);
export const linked = (a: string, b: string) => {
  const x = D(a),
    y = D(b);
  return !!x && !!y && !!linkBetween(NL.S, x.id, y.id);
};
export const nLinks = () => NL.S.links.length;
export const ends = () => NL.S.devs.filter((d) => isEnd(d.kind));
export const nameOf = (id: string) => NL.S.devs.find((d) => d.id === id)?.name ?? id;

/** Último envío de `a` (opcionalmente hacia `b`; '*' = broadcast). */
export function lastSend(a: string, b?: string) {
  for (let i = NL.hist.length - 1; i >= 0; i--) {
    const h = NL.hist[i];
    if (h.src === a && (b === undefined || h.to === b)) return h;
  }
  return null;
}
/** El último envío de `a` a `b` llegó. */
export const delivered = (a: string, b: string) => !!lastSend(a, b)?.got.includes(b);
/** Algún envío de `a` llegó a `b`. */
export const everDelivered = (a: string, b: string) => NL.hist.some((h) => h.src === a && h.to === b && h.got.includes(b));
export const sentAny = () => NL.hist.length > 0;
/** El switch `sw` conoce la MAC del equipo `pc`. */
export function knows(sw: string, pc: string) {
  const s = D(sw),
    p = D(pc);
  return !!s && !!p && !!NL.S.tables[s.id]?.[p.mac];
}
export const tableSize = (sw: string) => {
  const s = D(sw);
  return s ? Object.keys(NL.S.tables[s.id] || {}).length : 0;
};
export const recOf = (t: Trace, toName: string): SendRec => ({
  src: nameOf(t.src),
  dst: t.dst,
  to: t.dst === BCAST ? '*' : toName,
  got: t.got.map(nameOf),
  heard: t.heard.map(nameOf),
  flooded: t.flooded,
  loop: t.loop,
  broken: t.evs.some((e) => e.k === 'broken'),
  nolink: t.evs.some((e) => e.k === 'nolink'),
});
