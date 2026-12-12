import { describe, it, expect } from 'vitest';
import { newState, addDev, connect, send, BCAST, reaches, allConnected, hasLoop, tick, swapKind, disconnect } from '../src/engine/net';

function office(kind: 'hub' | 'switch' = 'switch') {
  const s = newState();
  const sw = addDev(s, kind, kind === 'hub' ? 'Hub' : 'Switch', 300, 200, 'sw');
  const a = addDev(s, 'pc', 'PC-A', 100, 100, 'a');
  const b = addDev(s, 'pc', 'PC-B', 300, 60, 'b');
  const c = addDev(s, 'pc', 'PC-C', 500, 100, 'c');
  for (const d of [a, b, c]) expect(connect(s, d.id, sw.id).ok).toBe(true);
  return { s, a, b, c, sw };
}

describe('cables', () => {
  it('un PC solo tiene una tarjeta', () => {
    const s = newState();
    addDev(s, 'pc', 'A', 0, 0, 'a'); addDev(s, 'pc', 'B', 0, 0, 'b'); addDev(s, 'pc', 'C', 0, 0, 'c');
    expect(connect(s, 'a', 'b').ok).toBe(true);
    const r = connect(s, 'a', 'c');
    expect(r.ok).toBe(false);
  });
  it('dos PCs con un cable se hablan', () => {
    const s = newState();
    addDev(s, 'pc', 'A', 0, 0, 'a'); addDev(s, 'pc', 'B', 0, 0, 'b');
    connect(s, 'a', 'b');
    expect(reaches(s, 'a', 'b')).toBe(true);
  });
  it('un cable roto corta la comunicación', () => {
    const { s, a, c } = office();
    s.links.find((l) => l.a.dev === 'c' || l.b.dev === 'c')!.broken = true;
    expect(reaches(s, a.id, c.id)).toBe(false);
    expect(allConnected(s)).toBe(false);
  });
});

describe('switch', () => {
  it('inunda la primera trama, aprende y luego reenvía solo al destino', () => {
    const { s, a, b, c, sw } = office();
    const t1 = send(s, a.id, b.mac);
    expect(t1.flooded).toBe(true);
    expect(t1.got).toEqual(['b']);
    expect(t1.heard).toEqual(['c']);
    expect(s.tables[sw.id][a.mac].port).toBe(1);
    const t2 = send(s, b.id, a.mac);
    expect(t2.flooded).toBe(false);
    expect(t2.heard).toEqual([]);
    const t3 = send(s, a.id, b.mac);
    expect(t3.flooded).toBe(false);
    expect(t3.got).toEqual(['b']);
    expect(t3.heard).toEqual([]);
    void c;
  });
  it('el broadcast llega a todos', () => {
    const { s, a } = office();
    const t = send(s, a.id, BCAST);
    expect(t.got.sort()).toEqual(['b', 'c']);
  });
  it('el aging vacía la tabla', () => {
    const { s, a, b, sw } = office();
    send(s, a.id, b.mac);
    tick(s, 299);
    expect(Object.keys(s.tables[sw.id]).length).toBe(1);
    tick(s, 1);
    expect(Object.keys(s.tables[sw.id]).length).toBe(0);
  });
  it('desconectar un cable borra lo aprendido en ese puerto', () => {
    const { s, a, b, sw } = office();
    send(s, a.id, b.mac);
    disconnect(s, s.links[0].id);
    expect(s.tables[sw.id][a.mac]).toBeUndefined();
  });
});

describe('hub', () => {
  it('repite a todos y no aprende', () => {
    const { s, a, b } = office('hub');
    const t = send(s, a.id, b.mac);
    expect(t.got).toEqual(['b']);
    expect(t.heard).toEqual(['c']);
    send(s, b.id, a.mac);
    expect(send(s, a.id, b.mac).heard).toEqual(['c']);
  });
  it('cambiar el hub por un switch deja de repetir', () => {
    const { s, a, b, sw } = office('hub');
    swapKind(s, sw.id, 'switch');
    send(s, a.id, b.mac); send(s, b.id, a.mac);
    expect(send(s, a.id, b.mac).heard).toEqual([]);
  });
});

describe('bucles', () => {
  it('detecta el bucle físico y la tormenta', () => {
    const s = newState();
    addDev(s, 'switch', 'S1', 0, 0, 's1'); addDev(s, 'switch', 'S2', 0, 0, 's2');
    addDev(s, 'pc', 'A', 0, 0, 'a');
    connect(s, 'a', 's1'); connect(s, 's1', 's2');
    expect(hasLoop(s)).toBe(false);
    s.links.push({ id: 'x', a: { dev: 's1', port: 7 }, b: { dev: 's2', port: 7 } });
    expect(hasLoop(s)).toBe(true);
    expect(send(s, 'a', 'FF:FF:FF:FF:FF:FF').loop).toBe(true);
  });
});
