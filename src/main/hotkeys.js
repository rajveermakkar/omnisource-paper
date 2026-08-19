'use strict';

const { globalShortcut } = require('electron');

let currentAccelerator = null;

function register(accelerator, callback) {
  unregister();
  if (!accelerator) return false;
  const ok = globalShortcut.register(accelerator, callback);
  if (ok) currentAccelerator = accelerator;
  return ok;
}

function unregister() {
  if (currentAccelerator) {
    globalShortcut.unregister(currentAccelerator);
    currentAccelerator = null;
  }
}

function unregisterAll() {
  globalShortcut.unregisterAll();
  currentAccelerator = null;
}

module.exports = { register, unregister, unregisterAll };
