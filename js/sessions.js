/**
 * Session management — save, load, delete with localStorage
 */

const STORAGE_KEY = 'stopwatch_pro_sessions';
const AUTOSAVE_KEY = 'stopwatch_pro_autosave';

export class SessionManager {
  constructor() {
    this._sessions = this._load();
    this._listeners = new Set();
  }

  get sessions() {
    return [...this._sessions];
  }

  save({ duration, laps, label }) {
    const splits = laps.map((l) => l.split);
    const fastest = splits.length ? Math.min(...splits) : null;
    const slowest = splits.length ? Math.max(...splits) : null;
    const average = splits.length
      ? splits.reduce((a, b) => a + b, 0) / splits.length
      : null;

    const session = {
      id: crypto.randomUUID(),
      label: label || `Session ${new Date().toLocaleString()}`,
      createdAt: Date.now(),
      duration,
      totalLaps: laps.length,
      fastestLap: fastest,
      slowestLap: slowest,
      averageLap: average,
      laps: laps.map((l) => ({
        id: l.id,
        number: l.number,
        split: l.split,
        total: l.total,
      })),
    };

    this._sessions.unshift(session);
    this._persist();
    this._notify('save', session);
    return session;
  }

  delete(id) {
    const index = this._sessions.findIndex((s) => s.id === id);
    if (index === -1) return false;
    this._sessions.splice(index, 1);
    this._persist();
    this._notify('delete');
    return true;
  }

  getById(id) {
    return this._sessions.find((s) => s.id === id) ?? null;
  }

  exportJSON() {
    return JSON.stringify(this._sessions, null, 2);
  }

  autoSave(state) {
    try {
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({
        ...state,
        savedAt: Date.now(),
      }));
    } catch {
      /* quota exceeded */
    }
  }

  loadAutoSave() {
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  clearAutoSave() {
    localStorage.removeItem(AUTOSAVE_KEY);
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  _persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._sessions));
    } catch {
      /* quota exceeded */
    }
  }

  on(callback) {
    this._listeners.add(callback);
    return () => this._listeners.delete(callback);
  }

  _notify(event, data) {
    this._listeners.forEach((cb) => cb(event, data));
  }
}
