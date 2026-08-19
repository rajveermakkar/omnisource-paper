'use strict';

const { EventEmitter } = require('events');
const store = require('./store');

/**
 * Combines every source that can turn the overlay on/off (master toggle,
 * per-app exceptions, circadian schedule, snooze, battery pause) into a
 * single effective boolean. Nothing here touches BrowserWindows directly —
 * it just emits 'change' with a snapshot; index.js wires that to
 * overlayManager.setVisible() and to renderer pushes.
 */
class EffectState extends EventEmitter {
  constructor() {
    super();
    this.frontmostApp = null; // { name, bundleId } | null
    this.circadianWithinSchedule = true;
    this.onBattery = false;
    this._snoozeTimer = null;
    this._armSnoozeTimer();
  }

  setFrontmostApp(app) {
    this.frontmostApp = app;
    this._emitChange();
  }

  setCircadianWithinSchedule(within) {
    if (this.circadianWithinSchedule === within) return;
    this.circadianWithinSchedule = within;
    this._emitChange();
  }

  setOnBattery(onBattery) {
    if (this.onBattery === onBattery) return;
    this.onBattery = onBattery;
    this._emitChange();
  }

  /** Called whenever any relevant store key changes. */
  notifyStoreChanged() {
    this._armSnoozeTimer();
    this._emitChange();
  }

  snoozeFor(minutes) {
    store.set('snoozeUntil', Date.now() + minutes * 60 * 1000);
    this.notifyStoreChanged();
  }

  clearSnooze() {
    store.set('snoozeUntil', null);
    this.notifyStoreChanged();
  }

  isSnoozed() {
    const until = store.get('snoozeUntil');
    return typeof until === 'number' && until > Date.now();
  }

  isExceptionMatch() {
    const { mode, apps } = store.get('exceptions');
    if (!apps || apps.length === 0) return false;
    const app = this.frontmostApp;
    const needle = ((app && (app.bundleId || app.name)) || '').toLowerCase();
    const inList =
      !!needle &&
      apps.some((entry) => {
        const e = entry.toLowerCase();
        return needle === e || needle.includes(e) || e.includes(needle);
      });
    return mode === 'exclude' ? inList : !inList;
  }

  shouldShow() {
    if (!store.get('enabled')) return false;
    if (this.isSnoozed()) return false;
    const circadian = store.get('circadian');
    if (circadian.enabled && !this.circadianWithinSchedule) return false;
    const battery = store.get('battery');
    if (battery.pauseOnBattery && this.onBattery) return false;
    if (this.isExceptionMatch()) return false;
    return true;
  }

  getSnapshot() {
    return {
      enabled: store.get('enabled'),
      intensity: store.get('intensity'),
      texture: store.get('texture'),
      effectiveVisible: this.shouldShow(),
      frontmostApp: this.frontmostApp,
      snoozedUntil: store.get('snoozeUntil'),
    };
  }

  _armSnoozeTimer() {
    if (this._snoozeTimer) clearTimeout(this._snoozeTimer);
    const until = store.get('snoozeUntil');
    if (typeof until === 'number' && until > Date.now()) {
      this._snoozeTimer = setTimeout(() => this._emitChange(), until - Date.now() + 250);
    }
  }

  _emitChange() {
    this.emit('change', this.getSnapshot());
  }
}

module.exports = new EffectState();
