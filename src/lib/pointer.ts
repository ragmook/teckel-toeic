/**
 * Position du curseur (ou du doigt) partagée par tous les teckels de la page,
 * sans re-rendu React : les boucles d'animation la lisent à chaque frame.
 */
export const pointer = { x: 0, y: 0, at: 0 };

let attached = false;

export function trackPointer() {
  if (attached || typeof window === "undefined") return;
  attached = true;
  const update = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.at = performance.now();
  };
  window.addEventListener("pointermove", update, { passive: true });
  window.addEventListener("pointerdown", update, { passive: true });
}
