import { row, toggleRow } from './widgets.js';

const KEY_MAP = {
  ' ': 'Space',
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
  Escape: 'Escape',
  Tab: 'Tab',
};

function eventToAccelerator(e) {
  if (['Meta', 'Control', 'Alt', 'Shift'].includes(e.key)) return null;
  const parts = [];
  if (e.metaKey) parts.push('Command');
  if (e.ctrlKey) parts.push('Control');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');
  let key = e.key;
  if (KEY_MAP[key]) key = KEY_MAP[key];
  else if (key.length === 1) key = key.toUpperCase();
  else return null;
  parts.push(key);
  return parts.join('+');
}

export function render(container, ctx) {
  const { settings, api } = ctx;
  const hotkey = settings.hotkey;

  container.appendChild(
    toggleRow({
      title: 'Enable Global Shortcut',
      desc: 'Toggle the overlay on/off from anywhere.',
      checked: hotkey.enabled,
      onChange: (v) => api.patchSetting('hotkey', { enabled: v }),
    })
  );

  const captureRow = row({ title: 'Shortcut', desc: 'Click, then press a key combination.' });
  const wrap = document.createElement('div');
  wrap.className = 'hotkey-capture';
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'hotkey-chip';
  chip.textContent = hotkey.accelerator.replace(/CommandOrControl/g, 'Cmd').replace(/\+/g, ' + ');

  let recording = false;
  let keydownHandler = null;

  chip.addEventListener('click', () => {
    if (recording) return;
    recording = true;
    chip.classList.add('is-recording');
    chip.textContent = 'Press keys…';
    keydownHandler = (e) => {
      e.preventDefault();
      const accel = eventToAccelerator(e);
      if (!accel) return;
      recording = false;
      chip.classList.remove('is-recording');
      window.removeEventListener('keydown', keydownHandler, true);
      api.patchSetting('hotkey', { accelerator: accel });
    };
    window.addEventListener('keydown', keydownHandler, true);
  });

  wrap.appendChild(chip);
  captureRow.appendChild(wrap);
  container.appendChild(captureRow);
}
