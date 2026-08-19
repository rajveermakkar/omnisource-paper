'use strict';

const SunCalc = require('suncalc');
const store = require('./store');

/**
 * Circadian schedule defines the window during which the overlay is allowed
 * to be active — either a fixed daily clock range, or sunrise-to-sunset for
 * a given latitude/longitude (computed with `suncalc`, no CoreLocation/
 * network dependency — the user enters coordinates once in Settings).
 */
function isWithinClockRange(now, start, end) {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  if (startMin === endMin) return true;
  if (startMin < endMin) return nowMin >= startMin && nowMin < endMin;
  return nowMin >= startMin || nowMin < endMin; // overnight range, e.g. 22:00-06:00
}

function computeWithinSchedule(config, now = new Date()) {
  if (config.mode === 'sun' && config.latitude != null && config.longitude != null) {
    const times = SunCalc.getTimes(now, config.latitude, config.longitude);
    return now >= times.sunrise && now <= times.sunset;
  }
  return isWithinClockRange(now, config.start, config.end);
}

let timer = null;

function check(onChange) {
  onChange(computeWithinSchedule(store.get('circadian')));
}

/** Starts a ~1 minute ticker that re-evaluates the schedule. Call check-now via recheck(). */
function start(onChange, intervalMs = 60 * 1000) {
  check(onChange);
  timer = setInterval(() => check(onChange), intervalMs);
  return { stop, recheck: () => check(onChange) };
}

function stop() {
  if (timer) clearInterval(timer);
  timer = null;
}

module.exports = { start, stop, computeWithinSchedule };
