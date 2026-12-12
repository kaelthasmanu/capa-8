// Temario completo de Capa 8. Los módulos con `ready: false` aparecen como «Próximamente».

export type LevelId = 'basico' | 'intermedio' | 'avanzado';
export type BlockId = 'fundamentos' | 'ip' | 'servicios' | 'seguridad';
/** Capa del modelo OSI que domina el módulo (decide su color de rotulador). 8 = la persona. */
export type Layer = 1 | 2 | 3 | 4 | 7 | 8;

export interface Level {
  id: LevelId;
  n: number;
  name: string;
  range: string;
  blurb: string;
}
export interface Block {
  id: BlockId;
  name: string;
  short: string;
}
export interface ModuleMeta {
  id: string;
  n: number;
  title: string;
  level: LevelId;
  block: BlockId;
  layer: Layer;
  /** minutos aproximados */
  min: number;
  summary: string;
  goals: string[];
  prereqs: string[];
  ready: boolean;
  /** palabras extra para el buscador */
  tags?: string[];
}

export const LEVELS: Level[] = [
  { id: 'basico', n: 1, name: 'Básico', range: '0 a 35', blurb: 'Qué es una red, cómo viajan los datos por el cable y cómo se encuentran los equipos.' },
  { id: 'intermedio', n: 2, name: 'Intermedio', range: '36 a 70', blurb: 'Separar redes, unirlas con routers, protegerlas y entender los servicios que usas cada día.' },
  { id: 'avanzado', n: 3, name: 'Avanzado', range: '71 a 100', blurb: 'Routing dinámico, IPv6, VPN, virtualización y el diseño de una red de campus completa.' },
];

export const BLOCKS: Block[] = [
  { id: 'fundamentos', name: 'Fundamentos y switching', short: 'Fundamentos' },
  { id: 'ip', name: 'IP y routing', short: 'IP' },
  { id: 'servicios', name: 'Servicios y transporte', short: 'Servicios' },
  { id: 'seguridad', name: 'Seguridad e infraestructura', short: 'Seguridad' },
];

export const LAYER_NAMES: Record<Layer, string> = {
  1: 'Capa 1 · Física',
  2: 'Capa 2 · Enlace',
  3: 'Capa 3 · Red',
  4: 'Capa 4 · Transporte',
  7: 'Capa 7 · Aplicación',
  8: 'Capa 8 · Personas y seguridad',
};

const M = (m: Omit<ModuleMeta, 'ready'> & { ready?: boolean }): ModuleMeta => ({ ready: false, ...m });

export const MODULES: ModuleMeta[] = [
  // ---------------- Básico ----------------
  M({ id: 'que-es-una-red', n: 1, title: '¿Qué es una red?', level: 'basico', block: 'fundamentos', layer: 1, min: 45,
    summary: 'Equipos, cables y un switch: lo mínimo para que dos ordenadores se hablen.',
    goals: ['Distinguir nodo, enlace y medio', 'Conectar equipos con un switch', 'Reconocer topologías y tipos de red (LAN, WAN, Internet)', 'Detectar un cable roto'],
    prereqs: [], tags: ['topologia', 'lan', 'wan', 'internet', 'cable', 'nodo'] }),
  M({ id: 'medios-y-cables', n: 2, title: 'Medios y cables', level: 'basico', block: 'fundamentos', layer: 1, min: 60,
    summary: 'Cobre, fibra y radio: cómo se convierten los bits en señales y cómo elegir el medio de cada enlace.',
    goals: ['Bits como voltaje, luz y radio', 'Cable UTP, categorías y el límite de 100 m', 'Crimpar un RJ45 con T568B y probarlo', 'Fibra monomodo y multimodo, SFP', 'Wi-Fi 2,4 y 5 GHz, PoE', 'Velocidad, dúplex y autonegociación con ethtool'],
    prereqs: ['que-es-una-red'], tags: ['utp', 'fibra', 'sfp', 'rj45', 't568b', 'wifi', 'poe', 'duplex', 'ethtool', 'emi'] }),
  M({ id: 'modelo-por-capas', n: 3, title: 'El modelo por capas', level: 'basico', block: 'fundamentos', layer: 7, min: 60,
    summary: 'OSI y TCP/IP: por qué cada problema de red vive en una capa y cómo encontrarlo con el terminal.',
    goals: ['Las 7 capas de OSI y las 4 de TCP/IP', 'Encapsulación y PDU: datos, segmento, paquete, trama, bits', 'Qué mira cada aparato: switch, router, hub', 'Las MAC cambian en cada salto, las IP no', 'Diagnosticar de abajo arriba con ip, ping, nc, nslookup y curl'],
    prereqs: ['que-es-una-red'], tags: ['osi', 'tcp/ip', 'encapsulacion', 'pdu', 'diagnostico', 'capa 8', 'ip link', 'nslookup', 'curl'] }),
  M({ id: 'ethernet-mac-switch', n: 4, title: 'Ethernet, MAC y switch', level: 'basico', block: 'fundamentos', layer: 2, min: 60,
    summary: 'Tramas, direcciones MAC y cómo aprende un switch dónde está cada equipo.',
    goals: ['Leer una trama Ethernet y una MAC', 'Hub contra switch', 'Tabla MAC: aprendizaje, inundación y envejecimiento', 'Unicast y broadcast'],
    prereqs: ['que-es-una-red', 'modelo-por-capas'], tags: ['mac', 'trama', 'hub', 'tabla mac', 'broadcast', 'unicast'] }),
  M({ id: 'ipv4-mascaras', n: 5, title: 'IPv4 y máscaras', level: 'basico', block: 'ip', layer: 3, min: 75,
    summary: 'Direcciones IP, máscara y por qué dos equipos están o no en la misma red.',
    goals: ['Binario y notación decimal', 'Máscara, prefijo y la operación AND', 'Red, broadcast y cuántos equipos caben', '¿Misma red? La cuenta que hace cada equipo', 'IP privadas y especiales, y configurarla en Linux'],
    prereqs: ['ethernet-mac-switch'], tags: ['ip', 'mascara', 'cidr', 'privada'] }),
  M({ id: 'arp-ping', n: 6, title: 'ARP y ping', level: 'basico', block: 'ip', layer: 3, min: 45,
    summary: 'Cómo se traduce una IP a una MAC y cómo comprobar si un equipo responde.',
    goals: ['ARP request y reply', 'Caché ARP', 'ICMP echo y TTL'],
    prereqs: ['ipv4-mascaras'], tags: ['arp', 'icmp', 'ping'] }),
  M({ id: 'gateway', n: 7, title: 'El gateway', level: 'basico', block: 'ip', layer: 3, min: 45,
    summary: 'La puerta de salida: cuándo un equipo entrega el paquete al router.',
    goals: ['Red local o remota', 'Puerta de enlace por defecto', 'Tabla de rutas de un PC'],
    prereqs: ['arp-ping'], tags: ['router', 'puerta de enlace'] }),
  M({ id: 'dhcp', n: 8, title: 'DHCP', level: 'basico', block: 'servicios', layer: 7, min: 40,
    summary: 'Cómo recibe un equipo su IP, máscara, gateway y DNS sin tocar nada.',
    goals: ['DORA paso a paso', 'Ámbitos y reservas', 'Relay entre VLAN'],
    prereqs: ['gateway'], tags: ['dora', 'relay'] }),
  M({ id: 'dns', n: 9, title: 'DNS', level: 'basico', block: 'servicios', layer: 7, min: 45,
    summary: 'De umcc.cu a una IP: resolución, registros y caché.',
    goals: ['Jerarquía y resolución recursiva', 'Registros A, AAAA, CNAME, MX, PTR', 'Diagnóstico con dig y nslookup'],
    prereqs: ['dhcp'], tags: ['dominio', 'registro'] }),
  M({ id: 'tcp-udp', n: 10, title: 'TCP, UDP y puertos', level: 'basico', block: 'servicios', layer: 4, min: 50,
    summary: 'Conexiones, puertos y por qué un servicio «escucha».',
    goals: ['Puertos y sockets', 'Three-way handshake', 'TCP contra UDP'],
    prereqs: ['dns'], tags: ['handshake', 'puerto', 'socket'] }),

];

export const byId = (id: string) => MODULES.find((m) => m.id === id);
export const levelOf = (id: LevelId) => LEVELS.find((l) => l.id === id)!;
export const blockOf = (id: BlockId) => BLOCKS.find((b) => b.id === id)!;
export const modulesOfLevel = (id: LevelId) => MODULES.filter((m) => m.level === id);

/** Modos de cada módulo, en el orden en que se recomiendan. */
