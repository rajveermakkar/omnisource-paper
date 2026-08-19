'use strict';

const { app } = require('electron');

const store = require('./store');
const effectState = require('./effectState');
const overlayManager = require('./overlayManager');
const trayWindow = require('./trayWindow');
const settingsWindow = require('./settingsWindow');
const ipc = require('./ipc');
const frontmostAppWatcher = require('./frontmostApp');
const circadian = require('./circadian');
const battery = require('./battery');
const hotkeys = require('./hotkeys');
const loginItem = require('./loginItem');

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => trayWindow.togglePopover());

  let circadianTicker = null;

  function pushAppearance() {
    overlayManager.updateAppearance({
      intensity: store.get('intensity'),
      texture: store.get('texture'),
    });
  }

  function registerHotkey() {
    const hotkey = store.get('hotkey');
    hotkeys.unregister();
    if (hotkey.enabled && hotkey.accelerator) {
      hotkeys.register(hotkey.accelerator, () => {
        store.set('enabled', !store.get('enabled'));
      });
    }
  }

  app.whenReady().then(() => {
    if (process.platform === 'darwin' && app.dock) app.dock.hide();

    overlayManager.init();
    trayWindow.init();
    ipc.init();

    pushAppearance();
    overlayManager.setVisible(effectState.shouldShow());

    frontmostAppWatcher.start((frontApp) => effectState.setFrontmostApp(frontApp));
    circadianTicker = circadian.start((within) => effectState.setCircadianWithinSchedule(within));
    battery.start((onBattery) => effectState.setOnBattery(onBattery));

    registerHotkey();

    effectState.on('change', (snapshot) => {
      overlayManager.setVisible(snapshot.effectiveVisible);
    });

    store.onDidChange('intensity', pushAppearance);
    store.onDidChange('texture', pushAppearance);
    store.onDidChange('enabled', () => effectState.notifyStoreChanged());
    store.onDidChange('exceptions', () => effectState.notifyStoreChanged());
    store.onDidChange('battery', () => effectState.notifyStoreChanged());
    store.onDidChange('snoozeUntil', () => effectState.notifyStoreChanged());
    store.onDidChange('circadian', () => {
      effectState.notifyStoreChanged();
      if (circadianTicker) circadianTicker.recheck();
    });
    store.onDidChange('hotkey', registerHotkey);
    store.onDidChange('display', () => overlayManager.applyDisplaySettings());
    store.onDidChange('launchAtLogin', (enabled) => loginItem.setLaunchAtLogin(enabled));
  });

  app.on('will-quit', () => {
    hotkeys.unregisterAll();
  });

  // Menu-bar utility: closing the popover/settings window should never quit the app.
  app.on('window-all-closed', (event) => {
    event.preventDefault();
  });
}
