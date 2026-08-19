'use strict';

const { BrowserWindow, screen, ipcMain } = require('electron');
const path = require('path');
const store = require('./store');

const windows = new Map(); // display.id -> BrowserWindow
let appearance = { intensity: 25, texture: 'classicMatte' };
let visible = true;

function createWindowForDisplay(display) {
  const { x, y, width, height } = display.bounds;
  const win = new BrowserWindow({
    x,
    y,
    width,
    height,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    focusable: false,
    skipTaskbar: true,
    show: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'overlayPreload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  win.setIgnoreMouseEvents(true, { forward: true });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: store.get('display').showDuringFullscreen });
  win.loadFile(path.join(__dirname, '..', 'overlay', 'overlay.html'));

  win.once('ready-to-show', () => {
    if (visible) win.showInactive();
  });

  return win;
}

function syncDisplays() {
  const displays = screen.getAllDisplays();
  const liveIds = new Set(displays.map((d) => d.id));

  for (const [id, win] of windows) {
    if (!liveIds.has(id)) {
      win.destroy();
      windows.delete(id);
    }
  }

  for (const display of displays) {
    const existing = windows.get(display.id);
    if (existing) {
      existing.setBounds(display.bounds);
    } else {
      windows.set(display.id, createWindowForDisplay(display));
    }
  }
}

function pushStateToAll() {
  const state = { intensity: appearance.intensity, texture: appearance.texture };
  for (const win of windows.values()) {
    if (!win.isDestroyed()) win.webContents.send('overlay:update', state);
  }
}

function applyVisibility() {
  for (const win of windows.values()) {
    if (win.isDestroyed()) continue;
    if (visible) {
      if (!win.isVisible()) win.showInactive();
    } else if (win.isVisible()) {
      win.hide();
    }
  }
}

function init() {
  ipcMain.handle('overlay:get-state', () => ({
    intensity: appearance.intensity,
    texture: appearance.texture,
  }));
  syncDisplays();
  screen.on('display-added', syncDisplays);
  screen.on('display-removed', syncDisplays);
  screen.on('display-metrics-changed', syncDisplays);
}

function updateAppearance({ intensity, texture }) {
  appearance = { intensity, texture };
  pushStateToAll();
}

function setVisible(next) {
  if (visible === next) return;
  visible = next;
  applyVisibility();
}

function applyDisplaySettings() {
  const showDuringFullscreen = store.get('display').showDuringFullscreen;
  for (const win of windows.values()) {
    if (!win.isDestroyed()) win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: showDuringFullscreen });
  }
}

module.exports = { init, updateAppearance, setVisible, applyDisplaySettings };
