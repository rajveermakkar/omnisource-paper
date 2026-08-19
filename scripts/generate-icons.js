'use strict';

// Generates the tray template icon and the app .icns from scratch (no image
// dependencies) — a rounded moss-green square with a simple folded-paper
// glyph. Placeholder branding: swap assets/icons/icon-1024.png for your own
// design and re-run `npm run icons` any time.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { createPixels, setPixel, encodePNG } = require('./lib/png');

function hasBinary(name) {
  try {
    execFileSync('/usr/bin/which', [name], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

const ICONS_DIR = path.join(__dirname, '..', 'assets', 'icons');

const COLORS = {
  bg: [61, 71, 40],
  bgLight: [80, 92, 52],
  paper: [244, 238, 218],
  paperShadow: [210, 202, 174],
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function mix(a, b, t) {
  return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
}

// Signed distance to a rounded box, centered at origin (Inigo Quilez's formula).
function roundedRectSDF(px, py, halfW, halfH, r) {
  const qx = Math.abs(px) - halfW + r;
  const qy = Math.abs(py) - halfH + r;
  const outsideX = Math.max(qx, 0);
  const outsideY = Math.max(qy, 0);
  const outsideDist = Math.sqrt(outsideX * outsideX + outsideY * outsideY);
  const insideDist = Math.min(Math.max(qx, qy), 0);
  return outsideDist + insideDist - r;
}

function drawAppIcon(size) {
  const pixels = createPixels(size, size);
  const cx = size / 2;
  const cy = size / 2;
  const bgHalf = size / 2 - size * 0.02;
  const bgRadius = size * 0.22;

  const paperHalfW = size * 0.26;
  const paperHalfH = size * 0.32;
  const paperCx = size * 0.48;
  const paperCy = size * 0.52;
  const paperRadius = size * 0.04;
  const foldSize = size * 0.12;
  const cornerX = paperCx + paperHalfW;
  const cornerY = paperCy - paperHalfH;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5 - cx;
      const py = y + 0.5 - cy;
      const bgDist = roundedRectSDF(px, py, bgHalf, bgHalf, bgRadius);
      const bgAlpha = clamp01(0.5 - bgDist);
      if (bgAlpha <= 0) continue;

      const t = clamp01(y / size);
      let color = mix(COLORS.bgLight, COLORS.bg, t);
      let alpha = bgAlpha;

      const ppx = x + 0.5 - paperCx;
      const ppy = y + 0.5 - paperCy;
      const paperDist = roundedRectSDF(ppx, ppy, paperHalfW, paperHalfH, paperRadius);
      const paperAlpha = clamp01(0.5 - paperDist);
      if (paperAlpha > 0) {
        const relX = x + 0.5 - cornerX;
        const relY = y + 0.5 - cornerY;
        const isFold = relX >= -foldSize && relX <= 0 && relY >= 0 && relY <= foldSize && relY - relX <= foldSize;
        color = mix(color, isFold ? COLORS.paperShadow : COLORS.paper, paperAlpha);
        alpha = clamp01(alpha + paperAlpha * (1 - alpha));
      }

      setPixel(pixels, size, x, y, color[0], color[1], color[2], Math.round(255 * alpha));
    }
  }
  return pixels;
}

function drawTrayIcon(size) {
  const pixels = createPixels(size, size);
  const cx = size / 2;
  const cy = size / 2;
  const paperHalfW = size * 0.28;
  const paperHalfH = size * 0.36;
  const paperRadius = size * 0.06;
  const foldSize = size * 0.16;
  const cornerX = cx + paperHalfW;
  const cornerY = cy - paperHalfH;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const ppx = x + 0.5 - cx;
      const ppy = y + 0.5 - cy;
      const dist = roundedRectSDF(ppx, ppy, paperHalfW, paperHalfH, paperRadius);
      let alpha = clamp01(0.5 - dist);
      if (alpha <= 0) continue;

      const relX = x + 0.5 - cornerX;
      const relY = y + 0.5 - cornerY;
      const isFold = relX <= 0 && relY >= 0 && relX + relY >= -foldSize;
      if (isFold) alpha *= 0.35;

      setPixel(pixels, size, x, y, 0, 0, 0, Math.round(255 * alpha));
    }
  }
  return pixels;
}

function writePNG(pixels, size, filePath) {
  fs.writeFileSync(filePath, encodePNG(size, size, pixels));
}

function main() {
  fs.mkdirSync(ICONS_DIR, { recursive: true });

  writePNG(drawTrayIcon(22), 22, path.join(ICONS_DIR, 'trayTemplate.png'));
  writePNG(drawTrayIcon(44), 44, path.join(ICONS_DIR, 'trayTemplate@2x.png'));
  console.log('Wrote tray icons');

  const masterSize = 1024;
  const masterPath = path.join(ICONS_DIR, 'icon-1024.png');
  writePNG(drawAppIcon(masterSize), masterSize, masterPath);
  console.log('Wrote app icon master:', masterPath);

  if (!hasBinary('sips') || !hasBinary('iconutil')) {
    console.log('sips/iconutil not available — skipping .icns build (app icon master PNG is still ready).');
    return;
  }

  const iconsetDir = path.join(ICONS_DIR, 'icon.iconset');
  fs.mkdirSync(iconsetDir, { recursive: true });
  for (const s of [16, 32, 128, 256, 512]) {
    execFileSync('sips', ['-z', String(s), String(s), masterPath, '--out', path.join(iconsetDir, `icon_${s}x${s}.png`)], {
      stdio: 'ignore',
    });
    const s2 = s * 2;
    execFileSync(
      'sips',
      ['-z', String(s2), String(s2), masterPath, '--out', path.join(iconsetDir, `icon_${s}x${s}@2x.png`)],
      { stdio: 'ignore' }
    );
  }
  execFileSync('iconutil', ['-c', 'icns', iconsetDir, '-o', path.join(ICONS_DIR, 'icon.icns')]);
  fs.rmSync(iconsetDir, { recursive: true, force: true });
  console.log('Wrote', path.join(ICONS_DIR, 'icon.icns'));
}

main();
