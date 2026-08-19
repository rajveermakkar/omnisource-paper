// Procedural paper-grain texture generators shared by the fullscreen overlay
// windows and the texture-picker thumbnails in Settings/popover. Everything
// here runs once per texture/size change and is cached — never on a timer.

export const TEXTURES = [
  { id: 'classicMatte', label: 'Classic Matte', description: 'Fine, even grain — the default matte finish.' },
  { id: 'whisperWeave', label: 'Whisper Weave', description: 'A soft diagonal weave under light grain.' },
  { id: 'saddleLinen', label: 'Saddle Linen', description: 'Warm woven linen threads.' },
  { id: 'paintersPress', label: "Painter's Press", description: 'Coarse, blotchy pressed-paper texture.' },
  { id: 'mulberryVeil', label: 'Mulberry Veil', description: 'Long fibrous streaks, like mulberry paper.', isNew: true },
  { id: 'vellumMist', label: 'Vellum Mist', description: 'Very soft, low-contrast haze.', isNew: true },
  { id: 'sunbakedParchment', label: 'Sunbaked Parchment', description: 'Mottled, high-grain warm parchment.' },
];

const TILE_SIZE = 256;
const tileCache = new Map();

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFor(id) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return h >>> 0;
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function grainCanvas(w, h, rand, { alphaScale = 1, tint = [20, 15, 5] } = {}) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let i = 0; i < w * h; i++) {
    const v = rand();
    const a = Math.round(Math.abs(v - 0.5) * 2 * 255 * alphaScale);
    d[i * 4] = tint[0];
    d[i * 4 + 1] = tint[1];
    d[i * 4 + 2] = tint[2];
    d[i * 4 + 3] = Math.min(255, a);
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function blur(canvas, px) {
  if (px <= 0) return canvas;
  const out = makeCanvas(canvas.width, canvas.height);
  const ctx = out.getContext('2d');
  ctx.filter = `blur(${px}px)`;
  ctx.drawImage(canvas, 0, 0);
  return out;
}

function weaveLines(w, h, { angle = 45, spacing = 6, alpha = 14, tint = [30, 24, 10], jitter = 0, rand = Math.random } = {}) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.strokeStyle = `rgba(${tint[0]},${tint[1]},${tint[2]},${alpha / 255})`;
  ctx.lineWidth = 1;
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.translate(-w, -h);
  for (let x = -w; x < w * 3; x += spacing) {
    const j = jitter ? (rand() - 0.5) * jitter : 0;
    ctx.beginPath();
    ctx.moveTo(x + j, -h);
    ctx.lineTo(x + j, h * 3);
    ctx.stroke();
  }
  ctx.restore();
  return c;
}

function buildTile(id, size, rand) {
  switch (id) {
    case 'classicMatte': {
      const g = grainCanvas(size, size, rand, { alphaScale: 0.9, tint: [15, 12, 4] });
      return blur(g, 0.4);
    }
    case 'whisperWeave': {
      const base = grainCanvas(size, size, rand, { alphaScale: 0.5, tint: [20, 16, 6] });
      const l1 = weaveLines(size, size, { angle: 45, spacing: 5, alpha: 10, tint: [25, 20, 8], rand });
      const l2 = weaveLines(size, size, { angle: -45, spacing: 5, alpha: 10, tint: [25, 20, 8], rand });
      const c = makeCanvas(size, size);
      const ctx = c.getContext('2d');
      ctx.drawImage(base, 0, 0);
      ctx.drawImage(l1, 0, 0);
      ctx.drawImage(l2, 0, 0);
      return c;
    }
    case 'saddleLinen': {
      const base = grainCanvas(size, size, rand, { alphaScale: 0.6, tint: [58, 36, 14] });
      const l1 = weaveLines(size, size, { angle: 0, spacing: 3, alpha: 16, tint: [70, 45, 18], rand });
      const l2 = weaveLines(size, size, { angle: 90, spacing: 3, alpha: 16, tint: [70, 45, 18], rand });
      const c = makeCanvas(size, size);
      const ctx = c.getContext('2d');
      ctx.drawImage(blur(base, 0.3), 0, 0);
      ctx.drawImage(l1, 0, 0);
      ctx.drawImage(l2, 0, 0);
      return c;
    }
    case 'paintersPress': {
      const small = grainCanvas(Math.round(size / 4), Math.round(size / 4), rand, { alphaScale: 1.4, tint: [25, 18, 6] });
      const c = makeCanvas(size, size);
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(small, 0, 0, size, size);
      return blur(c, 1.2);
    }
    case 'mulberryVeil': {
      const c = makeCanvas(size, size);
      const ctx = c.getContext('2d');
      ctx.strokeStyle = 'rgba(40,30,10,0.05)';
      for (let i = 0; i < 140; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const len = 10 + rand() * 30;
        const ang = rand() * Math.PI;
        ctx.lineWidth = 0.6 + rand() * 0.8;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        ctx.stroke();
      }
      const g = grainCanvas(size, size, rand, { alphaScale: 0.3, tint: [35, 28, 10] });
      ctx.drawImage(g, 0, 0);
      return c;
    }
    case 'vellumMist': {
      const g = grainCanvas(size, size, rand, { alphaScale: 0.5, tint: [30, 30, 26] });
      return blur(g, 3);
    }
    case 'sunbakedParchment': {
      const g = blur(grainCanvas(size, size, rand, { alphaScale: 1.6, tint: [80, 50, 16] }), 0.5);
      const c = makeCanvas(size, size);
      const ctx = c.getContext('2d');
      ctx.drawImage(g, 0, 0);
      for (let i = 0; i < 24; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const r = 8 + rand() * 22;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, 'rgba(90,55,15,0.10)');
        grad.addColorStop(1, 'rgba(90,55,15,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      return c;
    }
    default:
      return grainCanvas(size, size, rand, { alphaScale: 0.9, tint: [15, 12, 4] });
  }
}

export function generateTextureTile(id, size = TILE_SIZE) {
  const key = `${id}:${size}`;
  if (tileCache.has(key)) return tileCache.get(key);
  const rand = mulberry32(seedFor(id));
  const tile = buildTile(id, size, rand);
  tileCache.set(key, tile);
  return tile;
}

/** Paints the given texture at the given intensity (0-100) into a canvas, tiled to fill it. */
export function paintOverlay(canvas, { textureId, intensity }) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const tile = generateTextureTile(textureId);
  const pattern = ctx.createPattern(tile, 'repeat');
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, intensity / 100));
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
