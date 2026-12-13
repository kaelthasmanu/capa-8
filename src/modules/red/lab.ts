// Módulo 1 · ¿Qué es una red? — lecciones, retos y escenarios del laboratorio.
import type { Lesson, Challenge, Preset } from '../types';
import { NL, nev, scene, linked, everDelivered, lastSend, nLinks, sentAny } from '../../labs/net/store.svelte';
import { allConnected, hasLoop } from '../../engine/net';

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
  {
    id: 'r2', title: 'Llega un tercero: el switch', th: 'star', setup: three,
    intro: `<p>PC-C quiere unirse, pero cada PC tiene <b>un solo puerto</b>, y PC-A y PC-B ya lo están usando.</p><p>Para eso existe el <b>switch</b>: un aparato con muchos puertos. Cada equipo lleva su cable al switch, y el switch se encarga de pasar los datos de uno a otro. A esta forma se le llama <b>topología en estrella</b>.</p>`,
    points: [['switch', 'El <b>switch</b> tiene muchos puertos (8 en este laboratorio).'], ['star', 'Cada equipo va al switch: <b>estrella</b>.'], ['warn', 'Si intentas unir un PC que ya tiene cable, el laboratorio te avisa.']],
    steps: [
      { t: 'Con la herramienta <b>Cable</b>, intenta unir <b>PC-C</b> con <b>PC-A</b>. Lee el aviso.', ok: () => nev.has('cable-fail') || linked('PC-A', 'Switch-1'), focus: '[data-tool="cable"]' },
      { t: 'Quita el cable entre PC-A y PC-B: herramienta <b>Quitar</b> y pulsa ese cable.', ok: () => !linked('PC-A', 'PC-B'), focus: '[data-tool="del"]' },
      { t: 'Con <b>Cable</b>, conecta <b>PC-A</b>, <b>PC-B</b> y <b>PC-C</b> al <b>Switch-1</b>.', ok: () => linked('PC-A', 'Switch-1') && linked('PC-B', 'Switch-1') && linked('PC-C', 'Switch-1'), focus: '[data-dev="Switch-1"]' },
      { t: 'Envía de <b>PC-A</b> a <b>PC-C</b>.', ok: () => everDelivered('PC-A', 'PC-C'), focus: '#ssend' },
      { t: 'Envía de <b>PC-C</b> a <b>PC-B</b>. Todos se ven a través del switch.', ok: () => everDelivered('PC-C', 'PC-B'), focus: '#ssrc' },
    ],
    quiz: [
      { q: '¿Por qué no podemos unir tres PC solo con cables entre ellos?', opts: ['Porque cada PC tiene una sola tarjeta de red', 'Porque los cables son demasiado cortos', 'Porque tres equipos no pueden formar una red'], a: 0, why: 'Cada PC tiene un puerto. Para unir más de dos equipos hace falta un aparato con varios puertos: el switch.' },
      { q: '¿Cómo se llama la forma de red en la que todos los cables van a un aparato central?', opts: ['Bus', 'Estrella', 'Anillo'], a: 1, why: 'En estrella cada equipo tiene su cable hasta el centro. Es la topología de casi todas las redes de hoy.' },
    ],
    outro: 'Con un switch puedes conectar todos los equipos que quieras (mientras tenga puertos). ¿Y si un cable se rompe?',
  },
  {
    id: 'r3', title: 'Cuando un cable falla', th: 'broken', setup: () => office([['Switch-1', 'PC-C']]),
    intro: `<p>Los cables se doblan, se pisan, los roe un ratón o se aflojan en el conector. Cuando pasa, <b>el cable no avisa</b>: simplemente los datos dejan de llegar.</p><p>En esta oficina hay un cable estropeado. Vamos a encontrarlo como se hace en la vida real: enviando tráfico y viendo dónde se pierde.</p>`,
    points: [['warn', 'Si solo falla un equipo, mira primero lo que es solo suyo: su cable y su puerto.'], ['check', 'El laboratorio marca en rojo el cable cuando una trama se pierde en él.'], ['cable', 'Arreglo: cambiar el cable por uno nuevo.']],
    steps: [
      { t: 'Envía de <b>PC-A</b> a <b>PC-C</b>. Algo falla…', ok: () => sent('PC-A', 'PC-C', (h) => h.broken) || nev.has('repair'), focus: '#ssend' },
      { t: 'El cable roto aparece en rojo. Con <b>Mover y ver</b>, púlsalo para abrir su ficha.', ok: () => nev.has('repair') || (NL.sel?.k === 'link' && !!NL.S.links.find((l) => l.id === NL.sel!.id)?.broken), focus: '.lnk.bad' },
      { t: 'En la ficha del cable, pulsa <b>Cambiar el cable</b>.', ok: () => NL.S.links.every((l) => !l.broken), focus: '[data-repair]' },
      { t: 'Vuelve a enviar de <b>PC-A</b> a <b>PC-C</b>.', ok: () => everDelivered('PC-A', 'PC-C'), focus: '#ssend' },
    ],
    quiz: [
      { q: 'Un PC no llega a nadie, pero los demás sí se ven. ¿Qué revisas primero?', opts: ['Su cable y la luz de su puerto en el switch', 'El router de Internet', 'La configuración de todos los PC'], a: 0, why: 'Si solo falla un equipo, el problema suele estar en lo que es solo suyo: su cable, su puerto o su tarjeta.' },
    ],
    outro: 'Has diagnosticado tu primera avería de red: de abajo arriba, empezando por el cable.',
  },
  {
    id: 'r4', title: 'Dos switches, una red', th: 'two', setup: () => buildings(false),
    intro: `<p>Un switch tiene un número limitado de puertos, y a veces los equipos están en dos salas o dos edificios. La solución es <b>unir switches entre sí</b>.</p><p>Aquí hay dos switches, cada uno con dos PC, pero sin cable entre ellos: son dos redes separadas.</p>`,
    points: [['two', 'Un cable entre dos switches los convierte en <b>una sola red</b>.'], ['bcast', 'Un <b>broadcast</b> («para todos») llega a todos los equipos de la red.'], ['loop', 'Ojo: dos cables entre los mismos switches forman un <b>bucle</b>.']],
    steps: [
      { t: 'Envía de <b>PC-1</b> a <b>PC-4</b>: no llega, porque no hay camino.', ok: () => sent('PC-1', 'PC-4', (h) => !h.got.includes('PC-4')) || linked('Switch-A', 'Switch-B'), focus: '#ssend' },
      { t: 'Une <b>Switch-A</b> y <b>Switch-B</b> con un cable.', ok: () => linked('Switch-A', 'Switch-B'), focus: '[data-dev="Switch-A"],[data-dev="Switch-B"]' },
      { t: 'Vuelve a enviar de <b>PC-1</b> a <b>PC-4</b>.', ok: () => everDelivered('PC-1', 'PC-4'), focus: '#ssend' },
      { t: 'Envía un <b>broadcast</b> desde <b>PC-2</b> (en «Para», elige «Todos»). Llega a los tres equipos.', ok: () => sent('PC-2', '*', (h) => h.got.length >= 3), focus: '#sdst' },
    ],
    quiz: [
      { q: 'Si pones un segundo cable entre Switch-A y Switch-B, ¿qué pasa?', opts: ['Va el doble de rápido', 'Se forma un bucle y los broadcast dan vueltas sin fin', 'Nada, el switch elige uno'], a: 1, why: 'Sin un protocolo como Spanning Tree (STP), dos caminos entre los mismos switches forman un bucle y los broadcast se multiplican hasta tumbar la red.' },
    ],
    outro: 'Así crecen las redes: switches unidos entre sí, en salas y edificios. Pasa a los retos para practicar sin guía.',
  },
];

export const CHALLENGES: Challenge[] = [
  {
    id: 'rc1', lvl: 'BÁSICO', title: 'Cuatro equipos, mínimo de cables', th: 'star',
    brief: '<p>Tienes cuatro PC y un switch, todo desconectado.</p><ul><li>Haz que <b>los cuatro se vean entre sí</b>.</li><li>Usa <b>el menor número de cables</b> posible.</li><li>Comprueba con al menos un envío.</li></ul>',
    hints: ['Cada PC tiene un solo puerto: no puedes encadenarlos.', 'Lleva un cable de cada PC al switch. ¿Cuántos son?'],
    setup: () => scene([['pc', 'PC-1', 180, 130], ['pc', 'PC-2', 820, 130], ['pc', 'PC-3', 180, 460], ['pc', 'PC-4', 820, 460], ['switch', 'Switch-1', 500, 300]]),
    checks: [['Los cuatro PC se ven entre sí', () => allConnected(NL.S)], ['Usaste exactamente 4 cables', () => nLinks() === 4], ['Has hecho al menos un envío de prueba', () => sentAny()]],
  },
  {
    id: 'rc2', lvl: 'BÁSICO', title: 'El cable roto', th: 'broken',
    brief: '<p>Alguien de la oficina dice que «no tiene red», pero no sabes quién. Hay <b>un cable estropeado</b> en algún sitio.</p><ul><li>Encuéntralo enviando tráfico.</li><li>Cámbialo por uno nuevo.</li><li><b>No añadas cables</b>: la red debe seguir teniendo los mismos.</li></ul>',
    hints: ['Envía un broadcast desde cualquier PC: el cable roto se marcará en rojo.', 'Pulsa el cable rojo (con Mover y ver) y elige «Cambiar el cable».'],
    setup: () =>
      scene(
        [['switch', 'Switch-1', 330, 300], ['switch', 'Switch-2', 680, 300], ['pc', 'PC-A', 150, 130], ['pc', 'PC-B', 150, 470], ['pc', 'PC-C', 520, 110], ['pc', 'PC-D', 860, 130], ['pc', 'PC-E', 860, 470]],
        [['PC-A', 'Switch-1'], ['PC-B', 'Switch-1'], ['PC-C', 'Switch-1'], ['Switch-1', 'Switch-2'], ['PC-D', 'Switch-2'], ['PC-E', 'Switch-2']],
        [['PC-E', 'Switch-2']],
      ),
    checks: [['Todos los equipos se ven entre sí', () => allConnected(NL.S)], ['No queda ningún cable roto', () => NL.S.links.every((l) => !l.broken)], ['Sigue habiendo 6 cables', () => nLinks() === 6]],
  },
  {
    id: 'rc3', lvl: 'INTERMEDIO', title: 'Une dos edificios', th: 'build',
    brief: '<p>Dos edificios tienen su switch con dos PC cada uno. En el centro de datos está <b>SW-Núcleo</b>.</p><ul><li>Une los dos edificios <b>a través de SW-Núcleo</b> (no directamente entre ellos).</li><li>Todos los PC deben verse.</li><li>No debe haber <b>ningún bucle</b>.</li></ul>',
    hints: ['Cada edificio lleva un cable al núcleo.', 'Si unes también los dos edificios directamente, cierras un círculo: eso es un bucle.'],
    setup: () =>
      scene(
        [['switch', 'SW-EdifA', 200, 300], ['pc', 'PC-A1', 110, 120], ['pc', 'PC-A2', 110, 480], ['switch', 'SW-Núcleo', 500, 140], ['switch', 'SW-EdifB', 800, 300], ['pc', 'PC-B1', 890, 120], ['pc', 'PC-B2', 890, 480]],
        [['PC-A1', 'SW-EdifA'], ['PC-A2', 'SW-EdifA'], ['PC-B1', 'SW-EdifB'], ['PC-B2', 'SW-EdifB']],
      ),
    checks: [
      ['SW-EdifA está conectado a SW-Núcleo', () => linked('SW-EdifA', 'SW-Núcleo')],
      ['SW-EdifB está conectado a SW-Núcleo', () => linked('SW-EdifB', 'SW-Núcleo')],
      ['Los edificios no están unidos directamente', () => !linked('SW-EdifA', 'SW-EdifB')],
      ['No hay bucles', () => !hasLoop(NL.S)],
      ['Todos los PC se ven entre sí', () => allConnected(NL.S)],
    ],
  },
];

export const PRESETS: Preset[] = [
  { id: 'oficina', title: 'Oficina pequeña', th: 'star', desc: 'Un switch con cuatro PC y un servidor. Prueba a quitar y poner cables, o a romper la red y arreglarla.', make: () => office() },
  { id: 'blanco', title: 'En blanco', th: 'cable', desc: 'Dos PC sueltos. Añade equipos desde la barra de arriba y monta tu propia red.', make: two },
  { id: 'edificios', title: 'Dos edificios', th: 'two', desc: 'Dos switches unidos, con dos PC en cada uno. Prueba qué pasa si añades un segundo cable entre los switches.', make: () => buildings(true) },
];
