'use strict';

const Store = require('electron-store');

/**
 * Single source of truth for every user-facing setting. Renderers never touch
 * this directly — they go through the IPC handlers in ipc.js so main can react
 * to changes (push updates to overlay windows, re-register hotkeys, etc.).
 */
const store = new Store({
  name: 'vellum-settings',
  defaults: {
    enabled: true,
    intensity: 25, // 0-100, mapped to overlay canvas alpha
    texture: 'classicMatte',
    exceptions: {
      mode: 'exclude', // 'exclude' | 'only'
      apps: [], // bundle identifiers (or lowercase name fallback)
    },
    circadian: {
      enabled: false,
      mode: 'fixed', // 'fixed' | 'sun'
      start: '08:00',
      end: '22:00',
      latitude: null,
      longitude: null,
    },
    hotkey: {
      enabled: true,
      accelerator: 'CommandOrControl+Shift+P',
    },
    battery: {
      pauseOnBattery: false,
    },
    display: {
      showDuringFullscreen: true,
    },
    snoozeUntil: null, // epoch ms, or null
    launchAtLogin: false,
  },
});

// Several independent listeners subscribe to individual keys (intensity,
// texture, exceptions, circadian, hotkey, ...) — comfortably more than
// EventEmitter's default cap of 10, so raise it to avoid a spurious warning.
store.events.setMaxListeners(30);

module.exports = store;
