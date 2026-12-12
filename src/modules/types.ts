// Contratos que cumple cada módulo del curso.

export interface Concept {
  id: string;
  /** índice de la sección dentro de `ConceptSet.sections` */
  sec: number;
  t: string;
  /** frase resumen */
  s: string;
  /** pie del diagrama */
  cap: string;
  /** explicación en HTML */
  b: string;
  k?: string[];
  net?: string;
  err?: string;
  rel?: string[];
  /** índice de la lección donde se practica */
  les?: number;
  dg: () => string;
}
export interface ConceptSet {
  sections: string[];
  items: Concept[];
}

export interface QuizQ {
  /** one = una respuesta, many = varias correctas, order = ordenar */
  kind?: 'one' | 'many' | 'order';
  q: string;
  opts: string[];
  /** one: índice correcto; many: índices correctos; order: no se usa (el orden correcto es `opts`) */
  a?: number | number[];
  why: string;
  /** SVG opcional que acompaña a la pregunta */
  fig?: string;
}

export interface Step {
  t: string;
  ok: () => boolean;
  /** vista del escenario donde se hace el paso (p. ej. 'panel' o 'lab') */
  where?: string;
  /** selector CSS que se resalta mientras es el paso actual */
  focus?: string;
  /** selector resaltado dentro de un modal */
  mfocus?: string;
  tab?: string;
}
export interface LessonQ {
  q: string;
  opts: string[];
  a: number;
  why: string;
}
export interface Lesson<S = unknown> {
  id: string;
  title: string;
  th?: string;
  /** vista del laboratorio con la que empieza */
  view?: string;
  setup: () => S;
  intro: string;
  points: [string, string][];
  steps: Step[];
  quiz: LessonQ[];
  outro: string;
}
export interface Challenge<S = unknown> {
  id: string;
  lvl: 'BÁSICO' | 'INTERMEDIO' | 'AVANZADO';
  title: string;
  th?: string;
  view?: string;
  brief: string;
  hints: string[];
  setup: () => S;
  checks: [string, () => boolean][];
}
export interface Preset<S = unknown> {
  id: string;
  title: string;
  th?: string;
  view?: string;
  desc: string;
  make: () => S;
}
