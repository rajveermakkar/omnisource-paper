'use strict';

const { app } = require('electron');

function setLaunchAtLogin(enabled) {
  app.setLoginItemSettings({ openAtLogin: enabled, openAsHidden: true });
}

function getLaunchAtLogin() {
  return app.getLoginItemSettings().openAtLogin;
}

module.exports = { setLaunchAtLogin, getLaunchAtLogin };
