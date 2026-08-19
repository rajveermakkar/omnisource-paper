'use strict';

const { execFile } = require('child_process');

function queryOnBattery() {
  return new Promise((resolve) => {
    execFile('pmset', ['-g', 'batt'], { timeout: 2000 }, (error, stdout) => {
      if (error || !stdout) return resolve(false);
      resolve(/Battery Power/i.test(stdout));
    });
  });
}

let timer = null;

/** Polls power source and invokes onChange(onBattery: boolean) only when it changes. */
function start(onChange, intervalMs = 60 * 1000) {
  let last = null;
  const poll = async () => {
    const onBattery = await queryOnBattery();
    if (onBattery !== last) {
      last = onBattery;
      onChange(onBattery);
    }
  };
  poll();
  timer = setInterval(poll, intervalMs);
  return stop;
}

function stop() {
  if (timer) clearInterval(timer);
  timer = null;
}

module.exports = { start, stop, queryOnBattery };
