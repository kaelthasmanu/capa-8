// Prueba de ubicación: 15 preguntas que suben de nivel (5 por nivel).
import type { QuizQ } from '../modules/types';
import type { LevelId } from './curriculum';

export interface PQ extends QuizQ { level: LevelId; tag: string }

export const PLACEMENT: PQ[] = [
  // ---------- básico ----------
  { level: 'basico', tag: 'Básico', q: '¿Qué aparato reenvía cada trama solo por el puerto donde está el destino, después de aprender las direcciones MAC?', opts: ['Un hub', 'Un switch', 'Un módem', 'Un repetidor'], a: 1, why: 'El switch aprende qué MAC hay detrás de cada puerto y reenvía solo por ese. El hub repite todo por todos los puertos.' },
  { level: 'basico', tag: 'Básico', q: '¿Cuál de estas es una dirección MAC?', opts: ['192.168.1.10', 'a4:5e:60:12:9c:01', 'www.umcc.cu', 'fe80::1/64'], a: 1, why: 'Una MAC son 6 bytes en hexadecimal. 192.168.1.10 es IPv4 y fe80::1 es IPv6.' },
  { level: 'basico', tag: 'Básico', q: 'Una PC tiene la IP 192.168.10.25/24. ¿Cuál de estas IP está en su misma red?', opts: ['192.168.11.25', '192.168.10.200', '10.168.10.25', '192.169.10.25'], a: 1, why: 'Con /24 los tres primeros números son la red: 192.168.10.x.' },
  { level: 'basico', tag: 'Básico', q: '¿Qué servicio traduce un nombre como «eva.umcc.cu» a una dirección IP?', opts: ['DHCP', 'ARP', 'DNS', 'NTP'], a: 2, why: 'DNS resuelve nombres. DHCP reparte IP, ARP busca la MAC de una IP y NTP sincroniza la hora.' },
  { level: 'basico', tag: 'Básico', q: '¿Para qué sirve la puerta de enlace (gateway) que se configura en una PC?', opts: ['Para hablar con equipos de su misma red', 'Para salir hacia otras redes', 'Para recibir una IP automática', 'Para cifrar el tráfico'], a: 1, why: 'Lo que va a otra red se manda al gateway (el router); lo de la misma red se entrega directamente.' },
];

/** Recomienda nivel según los aciertos por nivel (4 de 5 para darlo por sabido). */
export function recommend(right: boolean[]): { level: LevelId | 'fin'; per: Record<LevelId, number> } {
  const per: Record<LevelId, number> = { basico: 0, intermedio: 0, avanzado: 0 };
  PLACEMENT.forEach((q, i) => right[i] && per[q.level]++);
  const ok = (l: LevelId) => per[l] >= 4;
  const level = !ok('basico') ? 'basico' : !ok('intermedio') ? 'intermedio' : !ok('avanzado') ? 'avanzado' : 'fin';
  return { level, per };
}
