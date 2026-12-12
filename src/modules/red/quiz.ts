import type { QuizQ } from '../types';

export const QUIZ: QuizQ[] = [
  { q: '¿Qué tres cosas hacen falta para que exista una red?', opts: ['Equipos, un medio que los una y reglas comunes', 'Un router, un servidor y acceso a Internet', 'Un switch, cables de fibra y Wi-Fi'], a: 0, why: 'Equipos que quieran comunicarse, un medio (cable, fibra o radio) y protocolos comunes.' },
  { q: '¿Cuál de estos es un nodo intermedio?', opts: ['Un PC', 'Una impresora', 'Un switch', 'Un móvil'], a: 2, why: 'Los nodos intermedios mueven el tráfico de otros: switches, routers, puntos de acceso.' },
  { kind: 'many', q: 'Marca los medios por los que puede viajar un enlace de red.', opts: ['Cable de cobre (UTP)', 'Fibra óptica', 'Ondas de radio (Wi-Fi)', 'Cable de alimentación del monitor'], a: [0, 1, 2], why: 'Cobre, fibra y radio son los tres medios habituales. El cable de corriente no lleva datos de red.' },
  { q: 'Un PC tiene una sola tarjeta de red con un puerto. ¿Cómo conectas cinco PC entre sí?', opts: ['Encadenándolos con cables de uno a otro', 'Llevando un cable de cada PC a un switch', 'Con un solo cable muy largo'], a: 1, why: 'Topología en estrella: cada PC va al switch, que tiene muchos puertos.' },
  { q: 'En una red en estrella se rompe el cable de un PC. ¿Qué pasa?', opts: ['Se cae toda la red', 'Solo ese PC se queda sin red', 'El switch se reinicia'], a: 1, why: 'En estrella cada equipo tiene su propio cable: si se rompe, solo afecta a ese equipo.' },
  { kind: 'order', q: 'Ordena de la red más pequeña a la más grande.', opts: ['LAN de un aula', 'Red del campus', 'WAN entre sedes de distintas ciudades', 'Internet'], why: 'LAN dentro de un sitio, campus que une edificios, WAN entre ciudades e Internet, la red de redes.' },
  { q: '¿Qué aparato une redes distintas usando direcciones IP?', opts: ['El hub', 'El switch', 'El router'], a: 2, why: 'El router trabaja con IP y une redes distintas; el switch une equipos de la misma red con MAC.' },
];
