import { TEXTURES, generateTextureTile } from '../shared/textures.js';
import { icons } from '../shared/icons.js';

const els = {
  version: document.getElementById('version'),
  effectToggle: document.getElementById('effect-toggle'),
  effectStatus: document.getElementById('effect-status'),
  snoozeBtn: document.getElementById('snooze-btn'),
  snoozeIcon: document.getElementById('snooze-icon'),
  snoozeLabel: document.getElementById('snooze-label'),
  intensitySlider: document.getElementById('intensity-slider'),
  intensityValue: document.getElementById('intensity-value'),
  excludeBtn: document.getElementById('exclude-btn'),
  excludeIcon: document.getElementById('exclude-icon'),
  excludeLabel: document.getElementById('exclude-label'),
  textureRow: document.getElementById('texture-row'),
  allTexturesBtn: document.getElementById('all-textures-btn'),
  allTexturesChevron: document.getElementById('all-textures-chevron'),
  sunSm: document.getElementById('sun-sm'),
  sunLg: document.getElementById('sun-lg'),
  openSettings: document.getElementById('open-settings'),
};

els.snoozeIcon.innerHTML = icons.moon;
els.excludeIcon.innerHTML = icons.noEntry;
els.sunSm.innerHTML = icons.sunLow;
els.sunLg.innerHTML = icons.sunLow;
els.allTexturesChevron.innerHTML = icons.chevronRight;

let settings = null;
let state = null;

function fmtCountdown(ms) {
  const totalMin = Math.max(0, Math.ceil(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function renderEffect() {
  const masterOn = settings?.enabled !== false;
  const effectiveOn = !!state?.effectiveVisible;
  els.effectToggle.classList.toggle('is-on', effectiveOn);
  els.effectStatus.textContent = !masterOn ? 'Off' : effectiveOn ? 'On' : 'Paused';
}

function renderSnooze() {
  const until = state?.snoozedUntil;
  if (until && until > Date.now()) {
    els.snoozeLabel.textContent = `Snoozed · ${fmtCountdown(until - Date.now())}`;
  } else {
    els.snoozeLabel.textContent = 'Snooze';
  }
}

function renderExclude() {
  const app = state?.frontmostApp;
  els.excludeLabel.textContent = app ? `Disable for ${app.name}` : 'Disable for App';
}

function renderIntensity() {
  const value = settings?.intensity ?? 25;
  els.intensitySlider.value = value;
  els.intensityValue.textContent = `${value}%`;
}

function renderTextures() {
  els.textureRow.innerHTML = '';
  for (const tex of TEXTURES.slice(0, 4)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'texture-swatch' + (settings?.texture === tex.id ? ' is-active' : '');
    btn.title = tex.label;

    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#2b3320';
    ctx.fillRect(0, 0, 64, 64);
    const tile = generateTextureTile(tex.id, 64);
    ctx.drawImage(tile, 0, 0);
    btn.appendChild(canvas);

    if (tex.isNew) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = 'NEW';
      btn.appendChild(badge);
    }

    btn.addEventListener('click', () => window.vellum.setSetting('texture', tex.id));
    els.textureRow.appendChild(btn);
  }
}

const panel = document.querySelector('.popover-panel');

function syncWindowHeight() {
  requestAnimationFrame(() => {
    window.vellum.resizePopover(panel.getBoundingClientRect().height);
  });
}

function renderAll() {
  renderEffect();
  renderSnooze();
  renderExclude();
  renderIntensity();
  renderTextures();
  syncWindowHeight();
}

els.effectToggle.addEventListener('click', () => window.vellum.toggleEnabled());

els.snoozeBtn.addEventListener('click', () => {
  const until = state?.snoozedUntil;
  if (until && until > Date.now()) {
    window.vellum.clearSnooze();
  } else {
    window.vellum.snooze(20);
  }
});

els.excludeBtn.addEventListener('click', () => window.vellum.excludeCurrentApp());

els.intensitySlider.addEventListener('input', (e) => {
  els.intensityValue.textContent = `${e.target.value}%`;
  window.vellum.setSetting('intensity', Number(e.target.value));
});

els.allTexturesBtn.addEventListener('click', () => window.vellum.openSettings('textures'));
els.openSettings.addEventListener('click', () => window.vellum.openSettings());

window.vellum.onSettingsUpdate((next) => {
  settings = next;
  renderAll();
});
window.vellum.onStateUpdate((next) => {
  state = next;
  renderEffect();
  renderSnooze();
  renderExclude();
});

async function init() {
  const [s, st, version] = await Promise.all([window.vellum.getSettings(), window.vellum.getState(), window.vellum.getVersion()]);
  settings = s;
  state = st;
  els.version.textContent = `v${version}`;
  renderAll();
}

init();

setInterval(() => {
  if (state?.snoozedUntil) renderSnooze();
}, 15000);
