'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('vellumOverlay', {
  getInitialState: () => ipcRenderer.invoke('overlay:get-state'),
  onUpdate: (callback) => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on('overlay:update', listener);
    return () => ipcRenderer.removeListener('overlay:update', listener);
  },
});
