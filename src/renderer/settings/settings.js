import { icons } from '../shared/icons.js';
import { render as renderProtection } from './sections/protection.js';
import { render as renderTextures } from './sections/textures.js';
import { render as renderCircadian } from './sections/circadian.js';
import { render as renderExceptions } from './sections/exceptions.js';
import { render as renderDisplay } from './sections/display.js';
import { render as renderHotkeys } from './sections/hotkeys.js';
import { render as renderAbout } from './sections/about.js';

const SECTIONS = [
  { id: 'protection', label: 'Protection', icon: 'shield', render: renderProtection },
  { id: 'textures', label: 'Textures', icon: 'palette', render: renderTextures },
  { id: 'circadian', label: 'Circadian Rhythm', icon: 'clock', render: renderCircadian },
  { id: 'exceptions', label: 'Exceptions', icon: 'noEntry', render: renderExceptions },
  { id: 'display', label: 'Display', icon: 'monitor', render: renderDisplay },
  { id: 'hotkeys', label: 'Hot Keys', icon: 'keyboard', render: renderHotkeys },
  { id: 'about', label: 'About', icon: 'info', render: renderAbout },
];

const navList = document.getElementById('nav-list');
const content = document.getElementById('content');
const sidebarVersion = document.getElementById('sidebar-version');

let activeId = 'protection';
let settings = null;
let state = null;
let displays = [];
let appVersion = '';

const api = {
  setSetting: (key, value) => window.vellum.setSetting(key, value),
  patchSetting: (key, partial) => window.vellum.patchSetting(key, partial),
  snooze: (minutes) => window.vellum.snooze(minutes),
  clearSnooze: () => window.vellum.clearSnooze(),
};

function currentContext() {
  return { settings, state, displays, appVersion, api };
}

function renderNav() {
  navList.innerHTML = '';
  for (const section of SECTIONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-item' + (section.id === activeId ? ' is-active' : '');
    const icon = document.createElement('span');
    icon.className = 'icon';
    icon.innerHTML = icons[section.icon];
    btn.appendChild(icon);
    const label = document.createElement('span');
    label.textContent = section.label;
    btn.appendChild(label);
    btn.addEventListener('click', () => {
      activeId = section.id;
      renderNav();
      renderContent();
    });
    navList.appendChild(btn);
  }
}

function renderContent() {
  if (!settings) return;
  const section = SECTIONS.find((s) => s.id === activeId) || SECTIONS[0];
  content.innerHTML = '';

  const header = document.createElement('div');
  header.className = 'section-header';
  const badge = document.createElement('div');
  badge.className = 'icon-badge';
  badge.innerHTML = icons[section.icon];
  header.appendChild(badge);
  const h1 = document.createElement('h1');
  h1.textContent = section.label;
  header.appendChild(h1);
  content.appendChild(header);

  const body = document.createElement('div');
  body.className = 'section-body';
  content.appendChild(body);

  section.render(body, currentContext());
}

// While a <input type="range"> is actively being dragged, its own 'input'
// handler already reflects the live value locally — skip the full section
// rebuild that a settings:update broadcast would otherwise trigger, since
// replacing the DOM mid-drag would cut the native drag gesture short.
let suppressRerender = false;
document.addEventListener('pointerdown', (e) => {
  if (e.target instanceof HTMLInputElement && e.target.type === 'range') suppressRerender = true;
});
document.addEventListener('pointerup', () => {
  if (suppressRerender) {
    suppressRerender = false;
    renderContent();
  }
});

window.vellum.onSettingsUpdate((next) => {
  settings = next;
  if (!suppressRerender) renderContent();
});

window.vellum.onStateUpdate((next) => {
  state = next;
  if (activeId === 'protection' && !suppressRerender) renderContent();
});

window.vellum.onNavigate((section) => {
  if (SECTIONS.some((s) => s.id === section)) {
    activeId = section;
    renderNav();
    renderContent();
  }
});

async function init() {
  const [s, st, d, v] = await Promise.all([
    window.vellum.getSettings(),
    window.vellum.getState(),
    window.vellum.listDisplays(),
    window.vellum.getVersion(),
  ]);
  settings = s;
  state = st;
  displays = d;
  appVersion = v;
  sidebarVersion.textContent = `v${v}`;
  renderNav();
  renderContent();
}

init();
