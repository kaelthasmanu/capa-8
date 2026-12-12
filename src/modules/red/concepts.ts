// Módulo 1 · ¿Qué es una red? — fichas de concepto con diagramas.
import type { ConceptSet } from '../types';
import { G, glyph, INK, MUTE, FONT, OK, ACC, ACC_S, ACC_T, ACC_D, LAYER, SHEET, LINE } from '../../kit/diagram';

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
  nodos: () =>
    G.svg(290, 'Nodos, enlaces y medios',
      G.title(20, 26, 'NODOS', INK, 'start') + G.t(20, 44, 'los equipos', { s: 12, c: MUTE, a: 'start' }) +
      G.dev(110, 95, 'pc', 'PC', 'nodo final') + G.dev(110, 160, 'server', 'Servidor', 'nodo final') + G.dev(110, 225, 'sw', 'Switch', 'nodo intermedio') +
      G.title(300, 26, 'ENLACES Y MEDIOS', INK, 'start') + G.t(300, 44, 'lo que los une', { s: 12, c: MUTE, a: 'start' }) +
      cable([[300, 95], [450, 95]]) + G.t(470, 92, 'cobre', { a: 'start', f: FONT.d, s: 14, w: 700, c: INK }) + G.t(470, 108, 'cable UTP, señal eléctrica', { a: 'start', s: 11.5, c: MUTE }) +
      G.w([[300, 160], [450, 160]], '#d6336c', { sw: 2.5 }) + G.w([[300, 160], [450, 160]], '#ffd6e4', { sw: 1, d: '3 4' }) + G.t(470, 157, 'fibra óptica', { a: 'start', f: FONT.d, s: 14, w: 700, c: INK }) + G.t(470, 173, 'pulsos de luz, largas distancias', { a: 'start', s: 11.5, c: MUTE }) +
      [0, 1, 2].map((i) => `<path d="M${330 + i * 22} 212a${14 + i * 8} ${14 + i * 8} 0 0 1 0 28" fill="none" stroke="${ACC}" stroke-width="2.2" stroke-linecap="round" opacity="${1 - i * 0.25}"/>`).join('') +
      `<circle cx="318" cy="226" r="5" fill="${ACC}"/>` + G.t(470, 223, 'radio (Wi-Fi)', { a: 'start', f: FONT.d, s: 14, w: 700, c: INK }) + G.t(470, 239, 'ondas por el aire', { a: 'start', s: 11.5, c: MUTE })),
  tipos: () => {
    const ring = (cx: number, cy: number, rx: number, ry: number, c: string) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="6 5"/>`;
    return G.svg(300, 'LAN, red de campus, WAN e Internet',
      ring(320, 160, 305, 135, LAYER[7]) + ring(250, 165, 215, 105, LAYER[4]) + ring(190, 170, 120, 72, LAYER[3]) +
      G.mini(150, 165, LAYER[3]) + G.mini(205, 190, LAYER[3]) + `<rect x="170" y="140" width="44" height="12" rx="3" fill="#262c38"/>` +
      G.t(190, 225, 'LAN', { f: FONT.d, s: 15, w: 800, c: LAYER[3] }) + G.t(190, 241, 'un aula, una oficina', { s: 11, c: MUTE }) +
      `<rect x="360" y="150" width="40" height="12" rx="3" fill="#262c38"/>` + G.w([[214, 146], [360, 156]], '#d6336c', { sw: 2 }) +
      G.t(390, 110, 'CAMPUS', { f: FONT.d, s: 15, w: 800, c: LAYER[4] }) + G.t(390, 126, 'edificios unidos por fibra', { s: 11, c: MUTE }) +
      G.t(560, 60, 'WAN / INTERNET', { f: FONT.d, s: 15, w: 800, c: LAYER[7] }) + G.t(560, 76, 'ciudades y países', { s: 11, c: MUTE }) +
      `<g fill="none" stroke="${LAYER[7]}" stroke-width="2.2"><path d="M520 175h70a22 22 0 0 0 0-44 30 30 0 0 0-56-8 22 22 0 0 0-14 52z" fill="#f3ecfc"/></g>` +
      G.w([[400, 156], [520, 160]], LAYER[7], { sw: 2, d: '6 4' }) + G.t(555, 160, 'otras redes', { s: 11.5, c: LAYER[7], w: 700 }));
  },
  topologias: () => {
    const pan = (ox: number, title: string, body: string, note: string) => G.panel(ox, 10, 150, 210) + G.title(ox + 75, 34, title) + body + G.t(ox + 75, 205, note, { s: 11.5, c: MUTE });
    const n = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="10" fill="${SHEET}" stroke="${INK}" stroke-width="2"/>`;
    const l = (a: [number, number], b: [number, number]) => G.w([a, b], ORA, { sw: 2.5 });
    const star = (() => { const c: [number, number] = [235, 115]; const ps: [number, number][] = [[195, 70], [275, 70], [195, 160], [275, 160], [235, 60]]; return ps.map((p) => l(c, p)).join('') + ps.map((p) => n(...p)).join('') + `<rect x="219" y="106" width="32" height="18" rx="4" fill="#262c38"/>`; })();
    const bus = l([25, 115], [145, 115]) + [40, 75, 110, 135].map((x, i) => l([x, 115], [x, i % 2 ? 150 : 80]) + n(x, i % 2 ? 150 : 80)).join('');
    const ring = (() => { const ps: [number, number][] = [[395, 65], [440, 95], [430, 150], [360, 150], [350, 95]]; return ps.map((p, i) => l(p, ps[(i + 1) % ps.length])).join('') + ps.map((p) => n(...p)).join(''); })();
    const mesh = (() => { const ps: [number, number][] = [[520, 70], [590, 70], [600, 140], [510, 150], [555, 105]]; let s = ''; for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) s += l(ps[i], ps[j]); return s + ps.map((p) => n(...p)).join(''); })();
    return G.svg(230, 'Topologías en bus, estrella, anillo y malla',
      pan(5, 'BUS', bus, 'un cable compartido') + pan(165, 'ESTRELLA', star, 'todos al centro') + pan(325, 'ANILLO', ring, 'cada uno al siguiente') + pan(485, 'MALLA', mesh, 'muchos caminos'));
  },
  dispositivos: () => {
    const card = (x: number, k: 'sw' | 'hub' | 'router' | 'fw' | 'cloud', name: string, l: string, lc: string, what: string[]) =>
      `<rect x="${x}" y="14" width="118" height="196" rx="10" fill="${SHEET}" stroke="${LINE}"/><rect x="${x + 43}" y="30" width="32" height="32" rx="7" fill="#efe8d8"/><g fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round">${glyph(k, x + 59, 46)}</g>` +
      G.t(x + 59, 84, name, { f: FONT.d, s: 15, w: 800, c: INK }) + `<rect x="${x + 22}" y="94" width="74" height="18" rx="9" fill="${lc}"/>` + G.t(x + 59, 107, l, { f: FONT.m, s: 10, c: '#fff', w: 600 }) +
      G.t(x + 59, 136, what, { s: 11.5, c: MUTE, lh: 1.35 });
    return G.svg(224, 'Los aparatos de una red', card(4, 'hub', 'Hub', 'capa 1', LAYER[1], ['repite la señal', 'a todos', '(ya no se usa)']) + card(130, 'sw', 'Switch', 'capa 2', LAYER[2], ['une equipos', 'de la misma red', 'usando la MAC']) + card(256, 'router', 'Router', 'capa 3', LAYER[3], ['une redes', 'distintas', 'usando la IP']) + card(382, 'fw', 'Firewall', 'capa 3-7', LAYER[8], ['decide qué', 'tráfico pasa', 'y cuál no']) + card(508, 'cloud', 'Punto de acceso', 'capa 2', LAYER[2], ['une equipos', 'por radio', '(Wi-Fi)']));
  },
  cliente: () =>
    G.svg(250, 'Cliente-servidor y entre iguales',
      G.title(160, 26, 'CLIENTE · SERVIDOR') + G.dev(160, 120, 'server', 'Servidor', 'la web, el correo') +
      [[50, 220], [160, 220], [270, 220]].map(([x, y], i) => G.mini(x, y, ACC, 'cliente ' + (i + 1), true) + G.w([[x, y - 14], [160, 148]], ACC_S, { sw: 2, m: ACC })).join('') +
      G.t(160, 60, 'uno ofrece, muchos piden', { s: 12, c: MUTE }) +
      `<path d="M320 20v210" stroke="${LINE}" stroke-dasharray="4 5"/>` +
      G.title(480, 26, 'ENTRE IGUALES (P2P)') + G.t(480, 60, 'todos piden y ofrecen', { s: 12, c: MUTE }) +
      (() => { const ps: [number, number][] = [[400, 120], [560, 120], [420, 210], [540, 210]]; let s = ''; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) s += G.w([ps[i], ps[j]], ACC_S, { sw: 2 }); return s + ps.map(([x, y], i) => G.mini(x, y, LAYER[3], 'PC ' + (i + 1), y > 150)).join(''); })()),
  protocolo: () =>
    G.svg(240, 'Un protocolo es un acuerdo sobre cómo hablar',
      G.dev(110, 60, 'pc', 'PC-A') + G.dev(530, 60, 'pc', 'PC-B') +
      G.w([[110, 86], [110, 225]], LINE, { sw: 2, d: '4 4' }) + G.w([[530, 86], [530, 225]], LINE, { sw: 2, d: '4 4' }) +
      G.w([[112, 112], [526, 132]], ACC, { sw: 2, m: true }) + G.t(320, 112, '«¿hablamos? uso Ethernet y TCP»', { s: 12.5, c: ACC_D, w: 700 }) +
      G.w([[528, 152], [114, 172]], OK, { sw: 2, m: true }) + G.t(320, 152, '«vale, yo también»', { s: 12.5, c: '#1d6b47', w: 700 }) +
      G.w([[112, 192], [526, 212]], ACC, { sw: 2, m: true }) + G.t(320, 192, 'datos con el formato acordado', { s: 12.5, c: ACC_D, w: 700 })),
  medida: () =>
    G.svg(260, 'Ancho de banda y latencia',
      G.title(20, 28, 'ANCHO DE BANDA', INK, 'start') + G.t(20, 46, 'cuántos datos caben por segundo', { s: 12, c: MUTE, a: 'start' }) +
      `<rect x="20" y="62" width="280" height="22" rx="11" fill="${ACC_T}" stroke="${ACC_S}"/>` + G.t(310, 78, '10 Mbps', { a: 'start', f: FONT.m, s: 12, c: INK }) +
      `<rect x="20" y="96" width="280" height="56" rx="28" fill="${ACC_T}" stroke="${ACC_S}"/>` + G.t(310, 129, '1 Gbps', { a: 'start', f: FONT.m, s: 12, c: INK }) +
      [0, 1, 2].map((i) => G.env(60 + i * 90, 73, INK)).join('') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => G.env(48 + (i % 4) * 70, i < 4 ? 112 : 136, INK)).join('') +
      `<path d="M380 20v220" stroke="${LINE}" stroke-dasharray="4 5"/>` +
      G.title(400, 28, 'LATENCIA', INK, 'start') + G.t(400, 46, 'cuánto tarda en llegar', { s: 12, c: MUTE, a: 'start' }) +
      G.mini(420, 110, LAYER[3]) + G.mini(600, 110, LAYER[3]) + G.w([[440, 104], [580, 104]], ORA, { sw: 3 }) + G.t(510, 140, '1 ms en la misma sala', { s: 12, c: INK }) +
      G.mini(420, 200, LAYER[3]) + G.mini(600, 200, LAYER[3]) + G.w([[440, 194], [580, 194]], ORA, { sw: 3, d: '2 7' }) + G.t(510, 230, '150 ms al otro lado del mundo', { s: 12, c: INK })),
  campus: () => {
    const ed = (x: number, y: number, n: string) => `<rect x="${x - 34}" y="${y - 22}" width="68" height="44" rx="6" fill="${SHEET}" stroke="${LINE}"/><rect x="${x - 16}" y="${y - 4}" width="32" height="9" rx="2" fill="#262c38"/>` + G.t(x, y - 9, n, { f: FONT.m, s: 10, c: INK, w: 600 });
    const fib = (a: [number, number], b: [number, number]) => G.w([a, b], '#d6336c', { sw: 2.5 });
    return G.svg(300, 'La red de un campus universitario',
      fib([320, 150], [110, 70]) + fib([320, 150], [110, 230]) + fib([320, 150], [530, 230]) + fib([320, 150], [320, 262]) + G.w([[320, 150], [530, 70]], INK, { sw: 3 }) +
      ed(110, 70, 'E1') + ed(110, 230, 'E18') + ed(530, 230, 'E25') + ed(320, 262, 'E4') +
      `<rect x="268" y="124" width="104" height="52" rx="8" fill="#262c38"/>` + G.t(320, 146, 'NÚCLEO', { f: FONT.m, s: 11, c: '#e9e4d6', w: 600, ls: '.1em' }) + G.t(320, 164, 'switch principal', { s: 11, c: '#a7adb8' }) +
      G.dev(530, 70, 'fw', 'Firewall', 'OPNsense') + G.w([[596, 70], [628, 70]], LAYER[7], { sw: 2, d: '5 4', m: true }) + G.t(600, 104, 'Internet →', { s: 11.5, c: LAYER[7], w: 700, a: 'start' }) +
      G.chip(20, 292 - 6, '#d6336c', 'fibra entre edificios'));
  },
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
    {
      id: 'nodos', sec: 0, t: 'Nodos, enlaces y medios', s: 'Los equipos son los nodos; lo que los une son los enlaces, y cada enlace usa un medio físico.',
      cap: 'Nodos finales (PC, servidor) e intermedios (switch), unidos por cobre, fibra o radio.',
      b: `<p>En una red se habla de <b>nodos</b> y <b>enlaces</b>. Un nodo es cualquier equipo conectado. Los <b>nodos finales</b> son los que usan las personas o los servicios (un PC, un móvil, un servidor, una impresora). Los <b>nodos intermedios</b> están para mover el tráfico de otros: switches, routers, puntos de acceso.</p>
      <p>Un <b>enlace</b> es la conexión entre dos nodos, y viaja por un <b>medio</b>:</p>
      <ul><li><b>Cobre</b>: el cable de red de toda la vida (UTP, con conector RJ45). Barato, hasta unos 100 m.</li><li><b>Fibra óptica</b>: pulsos de luz por un hilo de vidrio. Kilómetros de distancia y sin interferencias. Se usa entre edificios.</li><li><b>Radio</b>: el Wi-Fi. Cómodo, pero compartido y más sensible a interferencias.</li></ul>`,
      k: ['Nodo = equipo; enlace = conexión entre dos nodos.', 'Nodos finales usan la red; los intermedios la mueven.', 'Medios: cobre, fibra y radio.'],
      net: 'Entre los edificios del campus hay <b>fibra</b>; dentro de cada edificio, <b>cobre</b> hasta las mesas y <b>Wi-Fi</b> en pasillos y aulas.',
      err: 'Pensar que el Wi-Fi es «otra red». Es solo otro medio: el punto de acceso conecta a los equipos inalámbricos con la misma red cableada.',
      rel: ['red', 'dispositivos', 'campus'], les: 0, dg: DG.nodos,
    },
    {
      id: 'tipos', sec: 0, t: 'LAN, campus, WAN e Internet', s: 'Las redes se clasifican por su tamaño: desde una sala hasta el planeta entero.',
      cap: 'Cada red más grande contiene a las más pequeñas.',
      b: `<p>Según lo que abarcan, se habla de:</p>
      <ul><li><b>LAN</b> (red de área local): una sala, una oficina, un piso. Equipos cerca, unidos por switches. Rápida y bajo tu control.</li><li><b>Red de campus</b> (a veces <b>MAN</b> si cubre una ciudad): varias LAN de distintos edificios unidas, normalmente por fibra.</li><li><b>WAN</b> (red de área amplia): une sedes en ciudades o países distintos, casi siempre con enlaces que alquilas a un proveedor.</li><li><b>Internet</b>: la red de redes. Miles de proveedores conectados entre sí con reglas comunes.</li></ul>
      <p>La frontera entre tu red y el resto suele ser un <b>router</b> o un <b>firewall</b>: es la puerta por la que el tráfico sale a otras redes.</p>`,
      k: ['LAN: local, rápida, tuya.', 'WAN: une sitios lejanos.', 'Internet: la red de redes.'],
      net: 'Cada edificio de la universidad tiene su LAN; todas juntas forman la red del campus, que sale a Internet a través del firewall (OPNsense).',
      rel: ['campus', 'dispositivos'], dg: DG.tipos,
    },
    {
      id: 'topologias', sec: 1, t: 'Topologías', s: 'La topología es la forma en que están conectados los equipos.',
      cap: 'Cuatro formas clásicas. Hoy casi todo es estrella, y entre switches a veces malla.',
      b: `<p>La <b>topología física</b> es el dibujo de los cables:</p>
      <ul><li><b>Bus</b>: todos colgados de un mismo cable. Era la de las primeras redes Ethernet. Si el cable se corta, cae todo.</li><li><b>Estrella</b>: cada equipo con su cable hasta un aparato central (el switch). Si un cable falla, solo cae ese equipo. Es la topología de casi todas las redes de hoy.</li><li><b>Anillo</b>: cada equipo unido al siguiente hasta cerrar el círculo.</li><li><b>Malla</b>: muchos caminos entre los nodos. Muy resistente a fallos, pero cara. Se usa entre routers y en el núcleo de redes grandes.</li></ul>
      <p>Una red real mezcla varias: estrellas en cada planta, unidas a un núcleo con enlaces redundantes.</p>`,
      k: ['Estrella: lo normal hoy (un switch en el centro).', 'Más caminos = más resistencia a fallos, pero cuidado con los bucles.', 'Las redes grandes combinan topologías.'],
      err: 'Añadir cables «de reserva» entre switches sin activar STP: se forma un bucle y la red se cae. Lo verás en el nivel intermedio.',
      rel: ['dispositivos', 'campus'], les: 1, dg: DG.topologias,
    },
    {
      id: 'dispositivos', sec: 1, t: 'Los aparatos de una red', s: 'Hub, switch, router, firewall y punto de acceso: cada uno hace un trabajo distinto.',
      cap: 'Cada aparato trabaja en una capa distinta: cuanto más alta, más «entiende» del tráfico.',
      b: `<p>Los nodos intermedios se distinguen por <b>cuánto entienden</b> del tráfico que pasa por ellos:</p>
      <ul><li><b>Hub</b>: repite la señal eléctrica por todos sus puertos. No entiende nada. Hoy está en desuso.</li><li><b>Switch</b>: entiende las <b>direcciones MAC</b> y envía cada trama solo hacia su destino. Une los equipos de una misma red.</li><li><b>Router</b>: entiende las <b>direcciones IP</b> y une redes distintas: tu LAN con otra LAN o con Internet.</li><li><b>Firewall</b>: un router que además decide <b>qué tráfico se permite</b>, según reglas.</li><li><b>Punto de acceso</b> (AP): une los equipos Wi-Fi con la red cableada.</li></ul>
      <p>Las «capas» de la etiqueta se explican en el módulo del modelo por capas. De momento, quédate con la idea: cada aparato trabaja a un nivel.</p>`,
      k: ['Switch: misma red, por MAC.', 'Router: entre redes, por IP.', 'Firewall: router con reglas.'],
      net: 'En la universidad: un switch TP-Link en cada rack, el firewall OPNsense como router entre redes y salida a Internet, y puntos de acceso en los edificios.',
      rel: ['nodos', 'topologias'], les: 1, dg: DG.dispositivos,
    },
    {
      id: 'campus', sec: 1, t: 'La red de un campus', s: 'Edificios con su switch, unidos por fibra a un núcleo, y un firewall que sale a Internet.',
      cap: 'Esquema simplificado: el núcleo en el centro, la fibra hacia cada edificio y el firewall como salida.',
      b: `<p>Las redes grandes se diseñan por niveles:</p>
      <ul><li><b>Acceso</b>: los switches donde se conectan los PC, impresoras y puntos de acceso de cada edificio o planta.</li><li><b>Núcleo</b>: uno o varios switches potentes en el centro de datos, a los que llega la fibra de todos los edificios.</li><li><b>Borde</b>: el firewall o router que conecta el campus con Internet y con otras sedes.</li></ul>
      <p>Así, si un edificio tiene un problema, no afecta a los demás, y el tráfico entre edificios pasa siempre por un punto controlado.</p>`,
      k: ['Acceso → núcleo → borde.', 'Fibra entre edificios, cobre dentro.', 'Todo sale a Internet por el firewall.'],
      net: 'Es justo el modelo de la UMCC: switches en cada edificio (E1, E4, E18, E25…), la fibra hasta el núcleo y OPNsense como frontera. En el proyecto final del curso diseñarás uno completo.',
      rel: ['tipos', 'dispositivos', 'nodos'], les: 3, dg: DG.campus,
    },
    {
      id: 'cliente', sec: 2, t: 'Cliente-servidor y entre iguales', s: 'Casi todo en la red funciona así: alguien ofrece un servicio y otros lo piden.',
      cap: 'Izquierda: un servidor atiende a muchos clientes. Derecha: todos piden y ofrecen a la vez.',
      b: `<p>En el modelo <b>cliente-servidor</b>, un equipo (el <b>servidor</b>) ofrece un servicio y espera peticiones; los <b>clientes</b> se conectan a él cuando lo necesitan. Así funcionan la web, el correo, el EVA, la impresión en red o los ficheros compartidos.</p>
      <p>En el modelo <b>entre iguales</b> (P2P, <i>peer to peer</i>) no hay un centro: cada equipo es cliente y servidor a la vez. Lo usan algunas aplicaciones de compartir archivos o de videollamada.</p>
      <p>Que un equipo sea «servidor» no depende del aparato sino del papel: tu PC es servidor si comparte una carpeta.</p>`,
      k: ['Servidor: ofrece y espera.', 'Cliente: pide cuando lo necesita.', 'P2P: todos hacen las dos cosas.'],
      net: 'pve50 es un servidor Proxmox: dentro tiene máquinas virtuales que dan servicios (web, bases de datos) a los clientes de toda la universidad.',
      rel: ['protocolo', 'red'], dg: DG.cliente,
    },
    {
      id: 'protocolo', sec: 2, t: 'Protocolos: las reglas comunes', s: 'Para entenderse, dos equipos deben seguir las mismas reglas: eso es un protocolo.',
      cap: 'Antes de enviar datos, los equipos se ponen de acuerdo en cómo hacerlo.',
      b: `<p>Un <b>protocolo</b> es un conjunto de reglas que dice <b>cómo se forma un mensaje</b>, <b>en qué orden</b> se envían las cosas y <b>qué hacer si algo falla</b>. Igual que dos personas necesitan un idioma común, dos equipos necesitan protocolos comunes.</p>
      <p>Hay muchos y cada uno hace una parte del trabajo: <b>Ethernet</b> lleva los datos por el cable de un equipo al siguiente, <b>IP</b> los lleva de una red a otra, <b>TCP</b> se asegura de que lleguen completos y en orden, <b>HTTP</b> pide páginas web…</p>
      <p>Funcionan apilados unos sobre otros, como capas. Por eso el siguiente gran tema del curso es el <b>modelo por capas</b>.</p>`,
      k: ['Protocolo = reglas comunes para comunicarse.', 'Cada protocolo hace una parte del trabajo.', 'Se apilan en capas.'],
      rel: ['red', 'cliente'], dg: DG.protocolo,
    },
    {
      id: 'medida', sec: 2, t: 'Ancho de banda y latencia', s: 'Una red se mide por cuántos datos mueve por segundo y por cuánto tardan en llegar.',
      cap: 'El ancho de banda es lo «ancho» del tubo; la latencia, lo largo del viaje.',
      b: `<p>El <b>ancho de banda</b> es la cantidad de datos que caben por segundo, y se mide en bits por segundo: <b>Mbps</b> (millones) o <b>Gbps</b> (miles de millones). Un puerto de switch típico va a 1 Gbps; la fibra entre edificios, a 1 o 10 Gbps.</p>
      <p>La <b>latencia</b> es el tiempo que tarda un dato en llegar, en milisegundos (<b>ms</b>). En una LAN es menos de 1 ms; hasta un servidor en otro continente pueden ser 150 ms o más.</p>
      <p>Son cosas distintas: una descarga grande necesita ancho de banda; una videollamada o un juego, sobre todo baja latencia.</p>`,
      k: ['Ancho de banda: cuánto (Mbps, Gbps).', 'Latencia: cuánto tarda (ms).', 'Bits (b) no son bytes (B): 8 bits = 1 byte.'],
      err: 'Confundir Mbps con MB/s. Una conexión de 100 Mbps descarga como mucho unos 12 MB/s, porque cada byte son 8 bits.',
      rel: ['nodos', 'tipos'], dg: DG.medida,
    },
  ],
};
