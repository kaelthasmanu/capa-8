import type { LabDef } from '../shell/ui.svelte';
import { NL, nev } from './store.svelte';
import { cancel, CAP } from './run.svelte';
import NetStage from './NetStage.svelte';
import NetFicha from './NetFicha.svelte';
import NetConsole from './NetConsole.svelte';

const ICON = '<svg viewBox="0 0 24 24"><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 14V9M12 14V5M17 14V9"/><circle cx="7" cy="7" r="2"/><circle cx="12" cy="4" r="1.5"/><circle cx="17" cy="7" r="2"/></svg>';

export function netLab(opts: { showMac: boolean }): LabDef {
  NL.showMac = opts.showMac;
  return {
    views: [{ id: 'lab', label: 'Laboratorio', icon: ICON, comp: NetStage }],
    Ficha: NetFicha,
    fichaLabel: 'Ficha',
    Console: NetConsole,
    valid: (s: any) => !!s && Array.isArray(s.devs) && Array.isArray(s.links) && !!s.tables && typeof s.clock === 'number',
    load(s: any) {
      cancel();
      NL.S = s;
      NL.hist = [];
      nev.clear();
      NL.sel = null;
      NL.pick = null;
      NL.trace = null;
      NL.tool = 'sel';
      CAP.n = 'i';
      CAP.t = '';
    },
    snap: () => JSON.parse(JSON.stringify(NL.S)),
    note: (e: string) => nev.add(e),
    cancel,
  };
}
