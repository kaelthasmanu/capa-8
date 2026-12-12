import { describe, it, expect } from 'vitest';
import { newState, addDev, connect, reaches, allConnected } from '../src/engine/net';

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
