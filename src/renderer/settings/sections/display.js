import { toggleRow } from './widgets.js';
import { icons } from '../../shared/icons.js';

export function render(container, ctx) {
  const { settings, displays, api } = ctx;

  container.appendChild(
    toggleRow({
      title: 'Show During Full Screen',
      desc: 'Keep the texture visible over full-screen apps and games.',
      checked: settings.display.showDuringFullscreen,
      onChange: (v) => api.patchSetting('display', { showDuringFullscreen: v }),
    })
  );

  const list = document.createElement('div');
  list.className = 'display-list';
  for (const d of displays) {
    const displayRow = document.createElement('div');
    displayRow.className = 'display-row';
    const icon = document.createElement('span');
    icon.className = 'icon';
    icon.innerHTML = icons.monitor;
    displayRow.appendChild(icon);
    const meta = document.createElement('div');
    meta.className = 'display-meta';
    const name = document.createElement('div');
    name.className = 'display-name';
    name.textContent = d.label;
    meta.appendChild(name);
    const sub = document.createElement('div');
    sub.className = 'display-sub';
    sub.textContent = `${d.bounds.width} × ${d.bounds.height} @ ${d.scaleFactor}x`;
    meta.appendChild(sub);
    displayRow.appendChild(meta);
    list.appendChild(displayRow);
  }
  container.appendChild(list);

  const note = document.createElement('div');
  note.className = 'empty-note';
  note.textContent = 'The texture applies to every connected display automatically.';
  container.appendChild(note);
}
