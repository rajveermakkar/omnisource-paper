'use strict';

const { ipcMain, app, screen } = require('electron');
const store = require('./store');
const effectState = require('./effectState');
const trayWindow = require('./trayWindow');
const settingsWindow = require('./settingsWindow');

function broadcast(channel, payload) {
  for (const win of [trayWindow.getWindow(), settingsWindow.getWindow()]) {
    if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
  }
}

function init() {
  ipcMain.handle('app:getVersion', () => app.getVersion());

  ipcMain.handle('settings:get', () => store.store);

  // Set a top-level scalar key (enabled, intensity, texture, launchAtLogin...).
  ipcMain.handle('settings:set', (_event, key, value) => {
    store.set(key, value);
    return store.store;
  });

  // Shallow-merge a nested object key (exceptions, circadian, hotkey, battery).
  ipcMain.handle('settings:patch', (_event, key, partial) => {
    const current = store.get(key) || {};
    store.set(key, { ...current, ...partial });
    return store.store;
  });

  ipcMain.handle('state:get', () => effectState.getSnapshot());

  ipcMain.handle('displays:list', () =>
    screen.getAllDisplays().map((d) => ({
      id: d.id,
      label: d.label || (d.internal ? 'Built-in Display' : 'External Display'),
      bounds: d.bounds,
      scaleFactor: d.scaleFactor,
      internal: !!d.internal,
    }))
  );

  ipcMain.handle('action:toggleEnabled', () => {
    store.set('enabled', !store.get('enabled'));
    return store.get('enabled');
  });

  ipcMain.handle('action:snooze', (_event, minutes) => {
    effectState.snoozeFor(minutes);
  });

  ipcMain.handle('action:clearSnooze', () => {
    effectState.clearSnooze();
  });

  // Quick-exclude the current frontmost app (only meaningful in "exclude" mode).
  ipcMain.handle('action:excludeCurrentApp', () => {
    const current = effectState.frontmostApp;
    if (!current) return store.get('exceptions');
    const key = current.bundleId || current.name;
    const exceptions = store.get('exceptions');
    if (!exceptions.apps.includes(key)) {
      store.set('exceptions', { ...exceptions, mode: 'exclude', apps: [...exceptions.apps, key] });
    }
    return store.get('exceptions');
  });

  ipcMain.handle('action:openSettings', (_event, section) => {
    settingsWindow.open(section);
  });

  ipcMain.handle('popover:resize', (_event, height) => {
    trayWindow.resizePopover(Math.round(height));
  });

  ipcMain.handle('action:quit', () => {
    app.quit();
  });

  store.onDidAnyChange((newValue) => broadcast('settings:update', newValue));
  effectState.on('change', (snapshot) => broadcast('state:update', snapshot));
}

module.exports = { init, broadcast };
