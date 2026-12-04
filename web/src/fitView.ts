import type * as THREE from 'three';

/**
 * Keeps a 3D view centred and sized in the free space between the top bar and the
 * info panel at the bottom of the stage, so the panel never covers the model.
 * `fill` is roughly how much of the screen height the subject filled on its own.
 * Call once per frame before rendering; the layout is measured a few times a second.
 */
export function makeFitView(canvas: HTMLCanvasElement, fill: number | ((w: number) => number) = 0.7, maxZoomOut = 3.4) {
  let n = 0, k = 1, cy = 0, on = false;
  const measure = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight;
    const stage = canvas.closest('.stage');
    const hud = stage?.querySelector('.hud-bottom') as HTMLElement | null;
    if (!W || !H || !hud || !hud.offsetHeight) { on = false; return; }
    const box = canvas.getBoundingClientRect();
    const top = W <= 560 ? 150 : 186;
    const bottom = Math.min(H, Math.max(top + 120, hud.getBoundingClientRect().top - box.top + hud.offsetHeight * 0.06));
    const free = bottom - top;
    on = bottom < H - 8;
    cy = (top + bottom) / 2;
    const f = typeof fill === 'function' ? fill(W) : fill;
    k = Math.min(maxZoomOut, Math.max(1, (f * H) / free));
  };
  return (cam: THREE.PerspectiveCamera) => {
    if (n++ % 12 === 0) measure();
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (on && W && H) cam.setViewOffset(W, H, W / 2 - (W * k) / 2, H / 2 - cy * k, W * k, H * k);
    else if (cam.view?.enabled) cam.clearViewOffset();
  };
}
