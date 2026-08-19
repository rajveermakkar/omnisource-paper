'use strict';

/** Shared contextBridge surface used by both the popover and settings preloads. */
function buildApi(ipcRenderer) {
  return {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    getState: () => ipcRenderer.invoke('state:get'),
    getSettings: () => ipcRenderer.invoke('settings:get'),
    listDisplays: () => ipcRenderer.invoke('displays:list'),
    setSetting: (key, value) => ipcRenderer.invoke('settings:set', key, value),
    patchSetting: (key, partial) => ipcRenderer.invoke('settings:patch', key, partial),
    toggleEnabled: () => ipcRenderer.invoke('action:toggleEnabled'),
    snooze: (minutes) => ipcRenderer.invoke('action:snooze', minutes),
    clearSnooze: () => ipcRenderer.invoke('action:clearSnooze'),
    excludeCurrentApp: () => ipcRenderer.invoke('action:excludeCurrentApp'),
    openSettings: (section) => ipcRenderer.invoke('action:openSettings', section),
    resizePopover: (height) => ipcRenderer.invoke('popover:resize', height),
    quit: () => ipcRenderer.invoke('action:quit'),
    onStateUpdate: (cb) => {
      const listener = (_e, snapshot) => cb(snapshot);
      ipcRenderer.on('state:update', listener);
      return () => ipcRenderer.removeListener('state:update', listener);
    },
    onSettingsUpdate: (cb) => {
      const listener = (_e, settings) => cb(settings);
      ipcRenderer.on('settings:update', listener);
      return () => ipcRenderer.removeListener('settings:update', listener);
    },
    onNavigate: (cb) => {
      const listener = (_e, section) => cb(section);
      ipcRenderer.on('settings:navigate', listener);
      return () => ipcRenderer.removeListener('settings:navigate', listener);
    },
  };
}

module.exports = { buildApi };
