import { TEXTURES, generateTextureTile } from '../../shared/textures.js';

export function render(container, ctx) {
  const { settings, api } = ctx;
  const grid = document.createElement('div');
  grid.className = 'texture-grid';

  for (const tex of TEXTURES) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'texture-tile' + (settings.texture === tex.id ? ' is-active' : '');

    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 200;
    const c = canvas.getContext('2d');
    c.fillStyle = '#2b3320';
    c.fillRect(0, 0, 200, 200);
    c.drawImage(generateTextureTile(tex.id, 200), 0, 0);
    tile.appendChild(canvas);

    if (tex.isNew) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = 'NEW';
      tile.appendChild(badge);
    }

    const meta = document.createElement('div');
    meta.className = 'texture-meta';
    const name = document.createElement('div');
    name.className = 'texture-name';
    name.textContent = tex.label;
    meta.appendChild(name);
    const desc = document.createElement('div');
    desc.className = 'row-desc';
    desc.textContent = tex.description;
    meta.appendChild(desc);
    tile.appendChild(meta);

    tile.addEventListener('click', () => api.setSetting('texture', tex.id));
    grid.appendChild(tile);
  }

  container.appendChild(grid);
}
