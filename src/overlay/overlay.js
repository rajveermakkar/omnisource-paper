import { paintOverlay } from '../renderer/shared/textures.js';

const canvas = document.getElementById('overlay-canvas');

let current = { intensity: 25, texture: 'classicMatte' };

function render() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  paintOverlay(canvas, { textureId: current.texture, intensity: current.intensity });
}

window.addEventListener('resize', render);

window.vellumOverlay.getInitialState().then((state) => {
  current = state;
  render();
});

window.vellumOverlay.onUpdate((state) => {
  current = state;
  render();
});
