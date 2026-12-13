# Capa 8 · curso de redes de 0 a 100

Sitio estático (Astro 7 + islas Svelte 5) con conceptos, lecciones guiadas, retos, modo libre y test para cada módulo. El progreso vive en `localStorage` (`capa8:v1`, y `capa8:lab:<módulo>` para el estado de cada laboratorio).

```sh
pnpm install
pnpm dev          # desarrollo
pnpm test         # motores (Vitest)
pnpm check        # tipos (astro check)
pnpm build        # genera dist/ (estático, sirve con cualquier nginx)
pnpm preview
```

## Dónde está cada cosa

- `src/data/curriculum.ts`: los 29 módulos (nivel, bloque, capa, prerrequisitos). `ready: true` = tiene laboratorio. Por ahora solo el módulo 1.
- `src/engine/net.ts`: motor L1/L2 (cables, hub, switch, tabla MAC, broadcast, bucles).
- `src/labs/shell/`: `LabShell` genérico (guía, retos, escenarios, consola, carrusel).
- `src/labs/net/`: escenario, ficha y consola del laboratorio de red.
- `src/modules/<id>/`: `concepts.ts`, `lab.ts` (lecciones, retos y escenarios), `quiz.ts`, `Lab.svelte`.
- `src/progress/store.svelte.ts`: XP, rangos, insignias, prerrequisitos, ubicación y exámenes.
