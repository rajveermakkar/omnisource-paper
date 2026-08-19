'use strict';

const { contextBridge, ipcRenderer } = require('electron');
const { buildApi } = require('./api');

contextBridge.exposeInMainWorld('vellum', buildApi(ipcRenderer));
