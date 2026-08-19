'use strict';

const { BrowserWindow } = require('electron');
const path = require('path');

let win = null;

function open(section) {
  if (win && !win.isDestroyed()) {
    win.show();
    win.focus();
    if (section) win.webContents.send('settings:navigate', section);
    return win;
  }
  win = new BrowserWindow({
    width: 880,
    height: 640,
    minWidth: 760,
    minHeight: 560,
    title: 'Vellum Settings',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 20, y: 20 },
    vibrancy: 'sidebar',
    visualEffectState: 'active',
    backgroundColor: '#00000000',
    transparent: true,
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'settingsPreload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  win.loadFile(path.join(__dirname, '..', 'renderer', 'settings', 'index.html'));
  if (section) {
    win.webContents.once('did-finish-load', () => win.webContents.send('settings:navigate', section));
  }
  win.on('closed', () => {
    win = null;
  });
  return win;
}

function getWindow() {
  return win;
}

module.exports = { open, getWindow };
