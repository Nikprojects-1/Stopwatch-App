/**
 * Lap tracking — record, highlight, delete laps
 */

import { Stopwatch } from './stopwatch.js';

export class LapManager {
  constructor() {
    this._laps = [];
    this._listeners = new Set();
  }

  get laps() {
    return [...this._laps];
  }

  get count() {
    return this._laps.length;
  }

  record(elapsedMs, previousElapsedMs = 0) {
    const split = elapsedMs - previousElapsedMs;
    const lap = {
      id: crypto.randomUUID(),
      number: this._laps.length + 1,
      split,
      total: elapsedMs,
      timestamp: Date.now(),
    };
    this._laps.unshift(lap);
    this._renumber();
    this._notify('record', lap);
    return lap;
  }

  delete(id) {
    const index = this._laps.findIndex((l) => l.id === id);
    if (index === -1) return false;
    this._laps.splice(index, 1);
    this._renumber();
    this._notify('delete');
    return true;
  }

  clear() {
    this._laps = [];
    this._notify('clear');
  }

  load(laps) {
    this._laps = laps.map((l) => ({ ...l }));
    this._renumber();
    this._notify('load');
  }

  _renumber() {
    const reversed = [...this._laps].reverse();
    reversed.forEach((lap, i) => {
      lap.number = i + 1;
    });
  }

  getStats() {
    if (this._laps.length === 0) {
      return { fastest: null, slowest: null, average: null };
    }

    const splits = this._laps.map((l) => l.split);
    const fastest = Math.min(...splits);
    const slowest = Math.max(...splits);
    const average = splits.reduce((a, b) => a + b, 0) / splits.length;

    return { fastest, slowest, average };
  }

  getFastestId() {
    if (this._laps.length < 2) return null;
    const { fastest } = this.getStats();
    const lap = this._laps.find((l) => l.split === fastest);
    return lap?.id ?? null;
  }

  getSlowestId() {
    if (this._laps.length < 2) return null;
    const { slowest } = this.getStats();
    const lap = this._laps.find((l) => l.split === slowest);
    return lap?.id ?? null;
  }

  getLastTotal() {
    if (this._laps.length === 0) return 0;
    return this._laps[0].total;
  }

  on(callback) {
    this._listeners.add(callback);
    return () => this._listeners.delete(callback);
  }

  _notify(event, data) {
    this._listeners.forEach((cb) => cb(event, data));
  }

  static formatTime = Stopwatch.format;
}
