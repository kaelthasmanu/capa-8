// Módulo 1 · ¿Qué es una red? — lecciones, retos y escenarios del laboratorio.
import type { Lesson, Challenge, Preset } from '../types';
import { NL, scene, linked, everDelivered, lastSend } from '../../labs/net/store.svelte';

const sent = (a: string, b: string, f: (h: NonNullable<ReturnType<typeof lastSend>>) => boolean) =>
  NL.hist.some((h) => h.src === a && h.to === b && f(h));

const two = () => scene([['pc', 'PC-A', 260, 280], ['pc', 'PC-B', 740, 280]]);
const three = () =>
  scene([['pc', 'PC-A', 200, 140], ['pc', 'PC-B', 500, 100], ['pc', 'PC-C', 800, 140], ['switch', 'Switch-1', 500, 390]], [['PC-A', 'PC-B']]);
const office = (broken: string[][] = []) =>
  scene(
    [['pc', 'PC-A', 170, 150], ['pc', 'PC-B', 500, 95], ['pc', 'PC-C', 830, 150], ['pc', 'PC-D', 170, 455], ['server', 'Servidor', 830, 455], ['switch', 'Switch-1', 500, 320]],
    [['PC-A', 'Switch-1'], ['PC-B', 'Switch-1'], ['PC-C', 'Switch-1'], ['PC-D', 'Switch-1'], ['Servidor', 'Switch-1']],
    broken,
  );
const buildings = (uplink = false) =>
  scene(
    [['switch', 'Switch-A', 300, 300], ['pc', 'PC-1', 140, 130], ['pc', 'PC-2', 140, 470], ['switch', 'Switch-B', 700, 300], ['pc', 'PC-3', 860, 130], ['pc', 'PC-4', 860, 470]],
    [['PC-1', 'Switch-A'], ['PC-2', 'Switch-A'], ['PC-3', 'Switch-B'], ['PC-4', 'Switch-B'], ...(uplink ? ([['Switch-A', 'Switch-B']] as [string, string][]) : [])],
  );

export const LESSONS: Lesson[] = [
  {
    id: 'r1', title: 'Dos equipos y un cable', th: 'cable', setup: two,
    intro: `<p>Una <b>red</b> son dos o más equipos unidos para intercambiar datos. Lo mínimo: dos ordenadores y algo que los una.</p><p>Cada ordenador tiene una <b>tarjeta de red</b> con un puerto. Si unes los puertos de dos equipos con un cable, ya tienes una red.</p>`,
    points: [['cable', 'La herramienta <b>Cable</b> une dos equipos: pulsa uno y después el otro.'], ['pc', 'Cada PC tiene <b>una sola tarjeta de red</b>, con un puerto.'], ['check', 'Si el mensaje llega al otro lado, la red funciona.']],
    steps: [
      { t: 'Elige la herramienta <b>Cable</b> en la barra de arriba del laboratorio.', ok: () => NL.tool === 'cable' || linked('PC-A', 'PC-B'), focus: '[data-tool="cable"]' },
      { t: 'Pulsa <b>PC-A</b> y después <b>PC-B</b> para unirlos.', ok: () => linked('PC-A', 'PC-B'), focus: '[data-dev="PC-A"],[data-dev="PC-B"]' },
      { t: 'En <b>Pruébalo tú</b>, con «Desde: PC-A» y «Para: PC-B», pulsa el botón azul <b>▶ Enviar</b>.', ok: () => everDelivered('PC-A', 'PC-B'), focus: '#ssend' },
      { t: 'Ahora al revés: de <b>PC-B</b> a <b>PC-A</b>. Por un cable de red los datos van en los dos sentidos.', ok: () => everDelivered('PC-B', 'PC-A'), focus: '#ssrc' },
    ],
    quiz: [
      { q: '¿Qué es lo mínimo para tener una red?', opts: ['Dos equipos y un medio que los una', 'Un router con acceso a Internet', 'Un servidor y varios usuarios'], a: 0, why: 'Con dos equipos que intercambian datos por un medio (un cable o la radio del Wi-Fi) ya hay una red.' },
    ],
    outro: 'Ya tienes una red de dos equipos. ¿Qué pasa cuando llega un tercero?',
  },
];

export const CHALLENGES: Challenge[] = [
];

export const PRESETS: Preset[] = [
];
