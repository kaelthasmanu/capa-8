// Módulo 1 · ¿Qué es una red? — fichas de concepto con diagramas.
import type { ConceptSet } from '../types';
import { G, INK, MUTE, LAYER } from '../../kit/diagram';

const ORA = '#e08a12';
const cable = (pts: [number, number][], o: { d?: boolean | string; c?: string } = {}) => G.w(pts, o.c || ORA, { sw: 3.5, d: o.d });

const DG: Record<string, () => string> = {
  red: () =>
    G.svg(250, 'Dos ordenadores unidos por un cable intercambian un mensaje',
      cable([[190, 130], [450, 130]]) +
      G.dev(120, 130, 'pc', 'PC-A', 'tu ordenador') + G.dev(520, 130, 'pc', 'PC-B', 'el de tu compañera') +
      G.env(320, 130, INK, 'hola') + G.w([[268, 108], [372, 108]], MUTE, { sw: 1.5, m: true }) +
      G.hand(320, 205, '¡esto ya es una red!', LAYER[8]) +
      G.t(120, 186, 'envía', { s: 12.5, c: MUTE }) + G.t(520, 186, 'recibe', { s: 12.5, c: MUTE })),
};


export const CONCEPTS: ConceptSet = {
  sections: ['Lo esencial', 'Formas y aparatos', 'Cómo se comportan'],
  items: [
    {
      id: 'red', sec: 0, t: '¿Qué es una red?', s: 'Dos o más equipos unidos para intercambiar datos. Así de simple.',
      cap: 'Dos ordenadores y un cable ya forman una red: uno envía, el otro recibe.',
      b: `<p>Una <b>red de ordenadores</b> es un conjunto de equipos conectados entre sí para <b>compartir información y recursos</b>: archivos, una impresora, una conexión a Internet, una base de datos o una videollamada.</p>
      <p>Para que haya red hacen falta tres cosas: <b>equipos</b> que quieran hablar, un <b>medio</b> que los una (un cable, una fibra, la radio del Wi-Fi) y unas <b>reglas comunes</b> para entenderse, los protocolos.</p>
      <p>Internet no es más que eso a escala gigante: millones de redes unidas entre sí. Todo lo que aprenderás en este curso, desde el cable hasta el firewall, sirve para que esos datos lleguen bien, rápido y solo a quien deben llegar.</p>`,
      k: ['Red = equipos + medio + reglas comunes.', 'Sirve para compartir datos y recursos.', 'Internet es una red de redes.'],
      net: 'En la universidad, cada aula, laboratorio y oficina está conectada a la red del campus. Cuando abres el EVA o imprimes en el departamento, estás usando esa red.',
      rel: ['nodos', 'tipos', 'protocolo'], les: 0, dg: DG.red,
    },
  ],
};
