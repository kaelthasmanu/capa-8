// En pantallas estrechas los escenarios SVG conservan un ancho mínimo legible y se desplazan de lado.
// Esta acción sigue a lo que se mueve (paquetes, el sobre de las capas) para que no se salga de la vista,
// y, si no se mueve nada, a lo que resalta la guía; salvo cuando la persona está desplazando la vista con el dedo.
export function pan(node: HTMLElement, sel: string) {
  let until = 0;
  let raf = 0;
  let held = 0;
  let first = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = () => node.scrollWidth > node.clientWidth + 4;

  function frame() {
    raf = 0;
    const now = performance.now();
    if (narrow() && now > held) {
      const box = node.getBoundingClientRect();
      const m = Math.min(64, box.width / 5);
      let l = Infinity;
      let r = -Infinity;
      // selectores por prioridad, separados por «|»: lo que se mueve primero, lo que la guía resalta después
      for (const one of sel.split('|')) {
        const rs = [...node.querySelectorAll(one)].map((e) => e.getBoundingClientRect()).filter((b) => b.width || b.height);
        if (!rs.length) continue;
        l = Math.min(...rs.map((b) => b.left));
        r = Math.max(...rs.map((b) => b.right));
        // si no cabe todo a la vez, se sigue al primero
        if (r - l > box.width - 2 * m) [l, r] = [rs[0].left, rs[0].right];
        break;
      }
      if (l < Infinity) {
        if (l < box.left + m || r > box.right - m) {
          const d = (l + r) / 2 - (box.left + box.width / 2);
          node.scrollLeft += reduce.matches ? d : d * 0.2;
        }
      }
    }
    if (now < until) raf = requestAnimationFrame(frame);
  }
  function kick() {
    until = performance.now() + 1500;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  const hold = () => (held = performance.now() + 2500);
  const mo = new MutationObserver(kick);
  mo.observe(node, { subtree: true, childList: true, attributes: true, attributeFilter: ['transform', 'style', 'class', 'cx', 'cy', 'x', 'y'] });
  node.addEventListener('touchstart', hold, { passive: true });
  node.addEventListener('wheel', hold, { passive: true });
  // al abrir, la vista empieza centrada
  const ro = new ResizeObserver(() => {
    if (first && narrow()) {
      node.scrollLeft = (node.scrollWidth - node.clientWidth) / 2;
      first = false;
    }
  });
  ro.observe(node);

  return {
    update(s: string) {
      sel = s;
    },
    destroy() {
      mo.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      node.removeEventListener('touchstart', hold);
      node.removeEventListener('wheel', hold);
    },
  };
}
