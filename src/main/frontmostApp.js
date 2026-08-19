'use strict';

const { execFile } = require('child_process');

// Queried as separate -e lines so we don't have to worry about quoting a
// multi-line AppleScript string for execFile.
const SCRIPT_LINES = [
  'tell application "System Events"',
  'set frontApp to first application process whose frontmost is true',
  'set appName to name of frontApp',
  'try',
  'set bId to bundle identifier of frontApp',
  'on error',
  'set bId to ""',
  'end try',
  'end tell',
  'return appName & "|||" & bId',
];

function queryFrontmostApp() {
  return new Promise((resolve) => {
    const args = SCRIPT_LINES.flatMap((line) => ['-e', line]);
    execFile('osascript', args, { timeout: 2000 }, (error, stdout) => {
      if (error || !stdout) return resolve(null);
      const [name, bundleId] = stdout.trim().split('|||');
      if (!name) return resolve(null);
      resolve({ name, bundleId: bundleId || null });
    });
  });
}

let timer = null;
let lastKey = null;

/** Polls the frontmost app and invokes onChange(app) only when it actually changes. */
function start(onChange, intervalMs = 700) {
  const poll = async () => {
    const app = await queryFrontmostApp();
    const key = app ? `${app.name}|${app.bundleId}` : null;
    if (key !== lastKey) {
      lastKey = key;
      onChange(app);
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

module.exports = { start, stop, queryFrontmostApp };
