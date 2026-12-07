import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Defined here rather than imported from ../dom.js so this chunk shares no code with the main bundle.
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const palette = {
  blue: 0x2b17ff,
  ink: 0x0b0b0c,
  char: 0x141416,
  white: 0xf2f0eb,
  chrome: 0xf0f0f4,
};

// Frame-rate independent easing of `from` toward `to`.
export const damp = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));

// Soft studio reflections for the glossy materials.
export function roomEnvironment(renderer) {
  const pmrem = new PMREMGenerator(renderer);
  const texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return texture;
}

// Pointer position over a canvas in normalised device coordinates (-1…1), plus hover and press state.
export function trackPointer(canvas) {
  const state = { x: 0, y: 0, inside: false, down: false, moved: 0 };
  const locate = (event) => {
    const box = canvas.getBoundingClientRect();
    state.x = ((event.clientX - box.left) / box.width) * 2 - 1;
    state.y = -((event.clientY - box.top) / box.height) * 2 + 1;
  };
  canvas.addEventListener('pointermove', (event) => {
    locate(event);
    state.inside = true;
    state.moved = performance.now();
  });
  canvas.addEventListener('pointerdown', (event) => {
    locate(event);
    state.down = true;
    state.inside = true;
  });
  addEventListener('pointerup', () => {
    state.down = false;
  });
  canvas.addEventListener('pointerleave', () => {
    state.inside = false;
  });
  return state;
}
