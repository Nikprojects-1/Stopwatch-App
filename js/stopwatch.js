/**
 * Stopwatch — High-precision timer using performance.now()
 */

const CIRCUMFERENCE = 2 * Math.PI * 54; // matches SVG circle r=54

export class Stopwatch {
  constructor() {
    this._elapsed = 0;
    this._startTime = null;
    this._running = false;
    this._rafId = null;
    this._listeners = new Set();
    this._countdownTriggered = false;
  }

  get elapsed() {
    if (this._running && this._startTime !== null) {
      return this._elapsed + (performance.now() - this._startTime);
    }
    return this._elapsed;
  }

  get running() {
    return this._running;
  }

  get paused() {
    return !this._running && this._elapsed > 0;
  }

  start() {
    if (this._running) return;
    this._startTime = performance.now();
    this._running = true;
    this._countdownTriggered = false;
    this._tick();
    this._notify('start');
  }

  pause() {
    if (!this._running) return;
    this._elapsed += performance.now() - this._startTime;
    this._startTime = null;
    this._running = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this._notify('pause');
  }

  toggle() {
    if (this._running) this.pause();
    else this.start();
  }

  reset() {
    this._running = false;
    this._elapsed = 0;
    this._startTime = null;
    this._countdownTriggered = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this._notify('reset');
  }

  setElapsed(ms) {
    if (this._running) this.pause();
    this._elapsed = Math.max(0, ms);
    this._notify('tick', this._elapsed);
  }

  _tick() {
    this._notify('tick', this.elapsed);
    this._rafId = requestAnimationFrame(() => this._tick());
  }

  on(callback) {
    this._listeners.add(callback);
    return () => this._listeners.delete(callback);
  }

  _notify(event, data) {
    this._listeners.forEach((cb) => cb(event, data));
  }

  static format(ms, includeMs = true) {
    const total = Math.floor(ms);
    const hours = Math.floor(total / 3600000);
    const minutes = Math.floor((total % 3600000) / 60000);
    const seconds = Math.floor((total % 60000) / 1000);
    const millis = Math.floor((total % 1000) / 10);

    const pad = (n, len = 2) => String(n).padStart(len, '0');

    if (includeMs) {
      return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(millis)}`;
    }
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  static parseDisplay(str) {
    const parts = str.split(':').map(Number);
    if (parts.length !== 4) return 0;
    const [h, m, s, cs] = parts;
    return h * 3600000 + m * 60000 + s * 1000 + cs * 10;
  }

  static progressOffset(elapsedMs, cycleMs = 60000) {
    const progress = (elapsedMs % cycleMs) / cycleMs;
    return CIRCUMFERENCE * (1 - progress);
  }
}

export { CIRCUMFERENCE };
