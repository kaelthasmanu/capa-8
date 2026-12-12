// Motor de red de capa 1-2: equipos, cables, hubs y switches con tabla MAC.
// TS puro (sin Svelte) para poder probarlo con Vitest.

export type Kind = 'pc' | 'server' | 'printer' | 'hub' | 'switch';
export interface Dev {
  id: string;
  kind: Kind;
  name: string;
  x: number;
  y: number;
  mac: string;
}
export interface End {
  dev: string;
  port: number;
}
export interface Link {
  id: string;
  a: End;
  b: End;
  broken?: boolean;
  /** el estudiante ya vio que está roto */
  seen?: boolean;
}
export interface MacEntry {
  port: number;
  t: number;
}
export interface NetState {
  devs: Dev[];
  links: Link[];
  /** tabla MAC por switch: mac -> puerto */
  tables: Record<string, Record<string, MacEntry>>;
  clock: number;
  aging: number;
}

export const BCAST = 'FF:FF:FF:FF:FF:FF';
export const PORTS: Record<Kind, number> = { pc: 1, server: 1, printer: 1, hub: 8, switch: 8 };
export const KIND_NAME: Record<Kind, string> = { pc: 'PC', server: 'Servidor', printer: 'Impresora', hub: 'Hub', switch: 'Switch' };
export const isEnd = (k: Kind) => k === 'pc' || k === 'server' || k === 'printer';

export function newState(): NetState {
  return { devs: [], links: [], tables: {}, clock: 0, aging: 300 };
}

let macSeq = 0x10;
export function makeMac(n: number) {
  const h = (x: number) => x.toString(16).toUpperCase().padStart(2, '0');
  return `AA:BB:CC:00:${h((n >> 8) & 255)}:${h(n & 255)}`;
}

export function addDev(s: NetState, kind: Kind, name: string, x: number, y: number, id?: string) {
  const n = s.devs.reduce((m, d) => Math.max(m, parseInt(d.mac.slice(-5).replace(':', ''), 16) || 0), macSeq) + 1;
  const d: Dev = { id: id || uid(s, kind), kind, name, x, y, mac: makeMac(n) };
  s.devs.push(d);
  if (kind === 'switch') s.tables[d.id] = {};
  return d;
}
function uid(s: NetState, kind: Kind) {
  let i = 1;
  while (s.devs.some((d) => d.id === kind + i)) i++;
  return kind + i;
}
export const dev = (s: NetState, id: string) => s.devs.find((d) => d.id === id);
export const byName = (s: NetState, name: string) => s.devs.find((d) => d.name === name);
export const linksOf = (s: NetState, id: string) => s.links.filter((l) => l.a.dev === id || l.b.dev === id);
export const usedPorts = (s: NetState, id: string) => linksOf(s, id).map((l) => (l.a.dev === id ? l.a.port : l.b.port));
export function freePort(s: NetState, id: string) {
  const d = dev(s, id);
  if (!d) return null;
  const used = new Set(usedPorts(s, id));
  for (let p = 1; p <= PORTS[d.kind]; p++) if (!used.has(p)) return p;
  return null;
}
export const linkBetween = (s: NetState, a: string, b: string) =>
  s.links.find((l) => (l.a.dev === a && l.b.dev === b) || (l.a.dev === b && l.b.dev === a));
export const other = (l: Link, id: string): End => (l.a.dev === id ? l.b : l.a);
export const portOn = (l: Link, id: string) => (l.a.dev === id ? l.a.port : l.b.port);
