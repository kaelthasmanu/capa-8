// Animación de una trama recorriendo la red del laboratorio.
import { NL, nev, recOf, nameOf } from './store.svelte';
import { send, BCAST, dev, type Ev } from '../../engine/net';
import { UI, move, wait } from '../shell/ui.svelte';

export const CAP = $state({ n: 'i', t: '' });
export const MARK = $state<{ dev: Record<string, 'ok' | 'ign' | 'bad'>; flash: string }>({ dev: {}, flash: '' });

let runTok = 0;
const NS = 'http://www.w3.org/2000/svg';
const layer = () => document.getElementById('pk-net') as SVGGElement | null;

export function cancel() {
  runTok++;
  NL.busy = false;
  const l = layer();
  if (l) l.innerHTML = '';
  MARK.dev = {};
  MARK.flash = '';
}

function env(col: string, label: string) {
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'pkt');
  g.innerHTML = `<rect x="-14" y="-10" width="28" height="20" rx="3.5" fill="${col}"/><path d="M-12 -8 L0 2 L12 -8" fill="none" stroke="#fff" stroke-width="1.7"/><g class="lb"><rect x="${-label.length * 3.3 - 8}" y="13" width="${label.length * 6.6 + 16}" height="17" rx="8.5" fill="#1d2330"/><text y="25" text-anchor="middle" font-family="JetBrains Mono" font-size="10.5" fill="#fff">${label}</text></g>`;
  layer()?.appendChild(g);
  return g;
}
function burst(x: number, y: number, k: string) {
  const c = document.createElementNS(NS, 'circle');
  c.setAttribute('cx', String(x));
  c.setAttribute('cy', String(y));
  c.setAttribute('r', '10');
  c.setAttribute('class', 'burst ' + k);
  layer()?.appendChild(c);
  setTimeout(() => c.remove(), 900);
}
function xmark(x: number, y: number) {
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', `M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}`);
  p.setAttribute('class', 'xm');
  layer()?.appendChild(p);
}

const nm = (id: string) => nameOf(id);
function sayDepth(evs: Ev[]) {
  const parts: string[] = [];
  for (const e of evs) {
    if (e.k === 'learn') parts.push(`<b>${nm(e.sw)}</b> apunta en su tabla que la MAC de origen está en su <b>puerto ${e.port}</b>.`);
    if (e.k === 'flood')
      parts.push(
        e.why === 'hub'
          ? `<b>${nm(e.dev)}</b> es un hub: no mira direcciones y <b>repite la señal por todos</b> sus puertos.`
          : e.why === 'bcast'
            ? `Es un <b>broadcast</b>: ${nm(e.dev)} lo envía por todos sus puertos menos por el que entró.`
            : `${nm(e.dev)} <b>no conoce</b> la MAC de destino: la <b>inunda</b> por todos sus puertos menos por el que entró.`,
      );
    if (e.k === 'forward') parts.push(`${nm(e.dev)} <b>conoce</b> el destino: la envía <b>solo por el puerto ${e.port}</b>.`);
    if (e.k === 'filter') parts.push(`${nm(e.dev)} ve que el destino está en el mismo puerto por el que entró: <b>la descarta</b>.`);
    if (e.k === 'broken') parts.push(`<b>El cable está roto</b>: la señal no llega al otro lado.`);
  }
  return parts.slice(0, 2).join(' ');
}

export async function run(srcId: string, dstMac: string, toName: string) {
  if (NL.busy) return;
  cancel();
  NL.busy = true;
  const tok = runTok,
    live = () => tok === runTok;
  const S = NL.S;
  const t = send(S, srcId, dstMac, false);
  NL.trace = t;
  const rec = recOf(t, toName);
  const src = dev(S, srcId)!;
  const bc = dstMac === BCAST;
  const col = bc ? '#e08a12' : '#262c38';
  const label = bc ? 'a todos' : '→ ' + toName;
  const learnAll = () => {
    for (const e of t.evs) if (e.k === 'learn') (S.tables[e.sw] ||= {})[e.mac] = { port: e.port, t: S.clock };
  };
  try {
    CAP.n = '1';
    CAP.t = `<b>${src.name}</b> envía una trama ${bc ? '<b>broadcast</b> (para todos)' : `para <b>${toName}</b>`}.`;
    if (t.evs.some((e) => e.k === 'nolink')) {
      burst(src.x, src.y, 'bad');
      MARK.dev = { [src.id]: 'bad' };
      CAP.n = '✕';
      CAP.t = `<b>${src.name}</b> no tiene ningún cable conectado: la trama no sale.`;
      return;
    }
    await wait(500);
    const maxD = Math.max(0, ...t.hops.map((h) => h.depth), ...t.evs.map((e) => e.depth));
    for (let d = 0; d <= maxD && live(); d++) {
      const hops = t.hops.filter((h) => h.depth === d);
      const brk = t.evs.filter((e): e is Extract<Ev, { k: 'broken' }> => e.k === 'broken' && e.depth === d);
      const moves = hops.map(async (h) => {
        const a = dev(S, h.from)!,
          b = dev(S, h.to)!;
        const g = env(col, label);
        await move(g, [{ x: a.x, y: a.y }, { x: b.x, y: b.y }], 900, live);
        g.remove();
      });
      const breaks = brk.map(async (e) => {
        const l = S.links.find((x) => x.id === e.link)!;
        const a = dev(S, e.from)!,
          b = dev(S, l.a.dev === e.from ? l.b.dev : l.a.dev)!;
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const g = env(col, label);
        await move(g, [{ x: a.x, y: a.y }, mid], 500, live);
        if (!live()) return;
        g.remove();
        burst(mid.x, mid.y, 'bad');
        xmark(mid.x, mid.y);
        l.seen = true;
      });
      await Promise.all([...moves, ...breaks]);
      if (!live()) return;
      const evs = t.evs.filter((e) => e.depth === d + 1 || (e.k === 'broken' && e.depth === d));
      for (const e of evs) {
        if (e.k === 'learn') {
          (S.tables[e.sw] ||= {})[e.mac] = { port: e.port, t: S.clock };
          MARK.flash = e.sw + '|' + e.mac;
        }
        if (e.k === 'accept') {
          const x = dev(S, e.dev)!;
          burst(x.x, x.y, 'ok');
          MARK.dev = { ...MARK.dev, [e.dev]: 'ok' };
        }
        if (e.k === 'ignore') MARK.dev = { ...MARK.dev, [e.dev]: 'ign' };
        if (e.k === 'flood' || e.k === 'forward') {
          const x = dev(S, e.dev)!;
          burst(x.x, x.y, 'in');
        }
      }
      const said = sayDepth(evs);
      if (said) {
        CAP.n = String(d + 2);
        CAP.t = said;
        await wait(1100);
      }
      if (t.loop && d > 6) break;
    }
    if (!live()) return;
    const ok = rec.got,
      ign = rec.heard;
    CAP.n = t.loop ? '!' : ok.length ? '✓' : '✕';
    CAP.t = t.loop
      ? '<b>¡Bucle!</b> La trama vuelve a entrar en los switches una y otra vez. En una red real se multiplica hasta saturarla (tormenta de broadcast).'
      : `<b>Resultado:</b> ${ok.length ? `le llega a ${ok.join(', ')}.` : 'no le llega a nadie.'}${ign.length ? ` <span style="color:#8a6a1c">${ign.join(', ')} la ${ign.length > 1 ? 'oyen' : 'oye'} pero la ignora${ign.length > 1 ? 'n' : ''}: no era para ${ign.length > 1 ? 'ellos' : 'él'}.</span>` : ''}`;
  } finally {
    if (live()) {
      learnAll();
      NL.hist.push(rec);
      nev.add('sent');
      NL.busy = false;
    }
  }
  void UI;
}
