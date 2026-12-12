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
  // ---------- intermedio ----------
  { level: 'intermedio', tag: 'Intermedio', q: '¿Cuántas direcciones útiles para equipos tiene una red /26?', opts: ['30', '62', '64', '126'], a: 1, why: '/26 deja 6 bits de host: 2⁶ = 64 direcciones, menos la de red y la de broadcast = 62.' },
  { level: 'intermedio', tag: 'Intermedio', q: 'Un puerto de switch tiene PVID 8 y es Untagged en la VLAN 8. Llega una trama sin etiqueta. ¿En qué VLAN entra?', opts: ['En la VLAN 1', 'En la VLAN 8', 'Se descarta', 'En todas'], a: 1, why: 'Lo que entra sin etiqueta va a la VLAN del PVID del puerto.' },
  { level: 'intermedio', tag: 'Intermedio', q: '¿Qué protocolo evita que un bucle entre switches tumbe la red con tormentas de broadcast?', opts: ['LACP', 'STP', 'OSPF', 'VRRP'], a: 1, why: 'STP (Spanning Tree) bloquea los enlaces redundantes para que no haya bucles.' },
  { level: 'intermedio', tag: 'Intermedio', q: 'Muchas PC con IP privadas salen a Internet con una sola IP pública. ¿Cómo se llama eso?', opts: ['NAT/PAT', 'DHCP relay', 'VLAN trunking', 'Proxy ARP'], a: 0, why: 'PAT (NAT con puertos) traduce muchas IP privadas a una pública distinguiéndolas por el puerto.' },
  { level: 'intermedio', tag: 'Intermedio', q: 'Ordena cómo pasa una trama de la VLAN 10 a la VLAN 20 con un router-on-a-stick.', kind: 'order', opts: ['La PC manda la trama a su gateway', 'Llega al router etiquetada con VID 10', 'El router la enruta a la subred de la VLAN 20', 'Sale del router etiquetada con VID 20 hacia el switch'], why: 'El router recibe por la subinterfaz de la VLAN 10, decide la ruta y la reenvía por la subinterfaz de la VLAN 20.' },
  // ---------- avanzado ----------
  { level: 'avanzado', tag: 'Avanzado', q: 'En OSPF, ¿qué decide qué ruta se prefiere entre dos caminos al mismo destino?', opts: ['El número de saltos', 'El coste, que depende del ancho de banda', 'La dirección IP más baja', 'El orden de configuración'], a: 1, why: 'OSPF usa el coste acumulado de los enlaces, derivado por defecto del ancho de banda.' },
  { level: 'avanzado', tag: 'Avanzado', q: '¿Cuál es el equivalente IPv6 de ARP para descubrir la MAC de un vecino?', opts: ['ICMPv6 Neighbor Discovery', 'DHCPv6', 'ARPv6', 'SLAAC'], a: 0, why: 'IPv6 no usa ARP: usa los mensajes Neighbor Solicitation/Advertisement de ICMPv6 (NDP).' },
  { level: 'avanzado', tag: 'Avanzado', q: 'En Proxmox, el bridge vmbr0 es «VLAN aware». ¿Qué tienes que poner en cada VM para meterla en la VLAN 172?', opts: ['Una IP 172.x', 'VLAN Tag 172 en su tarjeta de red', 'Un bridge nuevo vmbr172 obligatoriamente', 'Nada: el switch lo decide'], a: 1, why: 'Con un bridge VLAN aware basta con el VLAN Tag de la NIC virtual; el puerto del switch debe llevar esa VLAN tagged.' },
  { level: 'avanzado', tag: 'Avanzado', q: 'Los pings pequeños funcionan por la VPN, pero las webs se quedan colgadas al cargar. ¿Qué sospechas primero?', opts: ['El DNS', 'Un problema de MTU/fragmentación', 'La máscara de red', 'El cable'], a: 1, why: 'Paquetes pequeños pasan y los grandes no: síntoma clásico de MTU. Se arregla con MSS clamping o bajando la MTU del túnel.' },
  { level: 'avanzado', tag: 'Avanzado', q: '¿Qué ataque se frena con DHCP snooping en los switches?', opts: ['Un servidor DHCP falso en la red', 'Un bucle de capa 2', 'Fuerza bruta contra SSH', 'Un escaneo de puertos'], a: 0, why: 'DHCP snooping solo deja responder ofertas DHCP por los puertos de confianza, así que un servidor DHCP pirata no puede repartir IP.' },
];

/** Recomienda nivel según los aciertos por nivel (4 de 5 para darlo por sabido). */
export function recommend(right: boolean[]): { level: LevelId | 'fin'; per: Record<LevelId, number> } {
  const per: Record<LevelId, number> = { basico: 0, intermedio: 0, avanzado: 0 };
  PLACEMENT.forEach((q, i) => right[i] && per[q.level]++);
  const ok = (l: LevelId) => per[l] >= 4;
  const level = !ok('basico') ? 'basico' : !ok('intermedio') ? 'intermedio' : !ok('avanzado') ? 'avanzado' : 'fin';
  return { level, per };
}
