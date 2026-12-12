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
