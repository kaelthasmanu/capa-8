// Miniaturas de las tarjetas del carrusel (lecciones, retos, escenarios).
const INK = '#262c38',
  A = '#2b59c3',
  R = '#d64545',
  O = '#f2a541',
  P = '#8f96a3';
const sw = (y: number, c = INK) =>
  `<rect x="8" y="${y}" width="48" height="16" rx="3" fill="${c}"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${13 + i * 7}" y="${y + 5}" width="4.5" height="6" rx="1" fill="${i < 2 ? A : P}"/>`).join('')}`;
const pc = (x: number, y: number, c = INK) => `<rect x="${x - 8}" y="${y - 6}" width="16" height="11" rx="2" fill="none" stroke="${c}" stroke-width="2"/><path d="M${x - 4} ${y + 9}h8M${x} ${y + 5}v4" stroke="${c}" stroke-width="2"/>`;

const B: Record<string, string> = {
  switch: `${sw(20)}<path d="M20 14a14 14 0 0 1 24 0" fill="none" stroke="${A}" stroke-width="2.5" stroke-linecap="round"/>`,
  cable: `${pc(14, 24)}${pc(50, 24)}<path d="M14 33c0 10 36 10 36 0" fill="none" stroke="${O}" stroke-width="2.5"/>`,
  star: `${sw(30)}${pc(12, 12)}${pc(32, 10)}${pc(52, 12)}<path d="M12 21l6 9M32 19v11M52 21l-6 9" stroke="${O}" stroke-width="2"/>`,
  broken: `${pc(12, 24)}${pc(52, 24)}<path d="M20 26h9M35 26h9" stroke="${O}" stroke-width="2.5"/><path d="M29 20l6 12M35 20l-6 12" stroke="${R}" stroke-width="2.2"/>`,
  two: `<rect x="2" y="20" width="24" height="12" rx="3" fill="${INK}"/><rect x="38" y="20" width="24" height="12" rx="3" fill="${INK}"/><path d="M26 26h12" stroke="${A}" stroke-width="3"/>`,
  build: `${sw(6)}${sw(32)}<path d="M32 22v10" stroke="${O}" stroke-width="3"/>`,
};

export const thumb = (k?: string) => `<svg viewBox="0 0 64 52" width="54" height="44" aria-hidden="true">${B[k || 'switch'] || B.switch}</svg>`;
