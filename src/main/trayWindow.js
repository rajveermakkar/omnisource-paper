'use strict';

const { Tray, BrowserWindow, nativeImage } = require('electron');
const path = require('path');

let tray = null;
let popover = null;

function getIconPath() {
  return path.join(__dirname, '..', '..', 'assets', 'icons', 'trayTemplate.png');
}

function createPopover() {
  const win = new BrowserWindow({
    width: 360,
    height: 440,
    show: false,
    frame: false,
    resizable: false,
    movable: false,
    fullscreenable: false,
    skipTaskbar: true,
    transparent: true,
    hasShadow: true,
    vibrancy: 'popover',
    visualEffectState: 'active',
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'popoverPreload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  win.loadFile(path.join(__dirname, '..', 'renderer', 'popover', 'index.html'));
  win.on('blur', () => win.hide());
  return win;
}

function positionPopoverNearTray() {
  if (!tray || !popover) return;
  const trayBounds = tray.getBounds();
  const popoverBounds = popover.getBounds();
  const x = Math.round(trayBounds.x + trayBounds.width / 2 - popoverBounds.width / 2);
  const y = Math.round(trayBounds.y + trayBounds.height + 4);
  popover.setPosition(x, y, false);
}

function togglePopover() {
  if (!popover || popover.isDestroyed()) popover = createPopover();
  if (popover.isVisible()) {
    popover.hide();
  } else {
    positionPopoverNearTray();
    popover.show();
    popover.focus();
  }
}

function init() {
  const icon = nativeImage.createFromPath(getIconPath());
  icon.setTemplateImage(true);
  tray = new Tray(icon);
  tray.setToolTip('Vellum');
  popover = createPopover();
  tray.on('click', togglePopover);
  return tray;
}

function getWindow() {
  return popover;
}

/** Keeps the popover's top edge anchored under the tray icon and only grows/shrinks downward. */
function resizePopover(height) {
  if (!popover || popover.isDestroyed()) return;
  const [width] = popover.getSize();
  const clamped = Math.max(200, Math.min(700, height));
  popover.setSize(width, clamped);
}

function hidePopover() {
  if (popover && !popover.isDestroyed() && popover.isVisible()) popover.hide();
}

module.exports = { init, togglePopover, hidePopover, getWindow, resizePopover };
