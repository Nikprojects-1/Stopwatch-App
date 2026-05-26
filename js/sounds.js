/**
 * Sound management — Web Audio API synthesized alerts
 */

const STORAGE_SOUND = 'stopwatch_pro_sound';

export class SoundManager {
  constructor() {
    this._ctx = null;
    this._enabled = true;
    this._volume = 0.7;
    this._loadSettings();
  }

  _getContext() {
    if (!this._ctx) {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this._ctx.state === 'suspended') {
      this._ctx.resume();
    }
    return this._ctx;
  }

  _loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_SOUND);
      if (raw) {
        const { enabled, volume } = JSON.parse(raw);
        this._enabled = enabled ?? true;
        this._volume = volume ?? 0.7;
      }
    } catch {
      /* ignore */
    }
  }

  _saveSettings() {
    localStorage.setItem(
      STORAGE_SOUND,
      JSON.stringify({ enabled: this._enabled, volume: this._volume })
    );
  }

  set enabled(value) {
    this._enabled = value;
    this._saveSettings();
  }

  get enabled() {
    return this._enabled;
  }

  set volume(value) {
    this._volume = Math.max(0, Math.min(1, value));
    this._saveSettings();
  }

  get volume() {
    return this._volume;
  }

  _playTone(frequency, duration, type = 'sine', fadeOut = true) {
    if (!this._enabled) return;

    try {
      const ctx = this._getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(this._volume * 0.3, ctx.currentTime);

      if (fadeOut) {
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch {
      /* audio unavailable */
    }
  }

  playStart() {
    this._playTone(523.25, 0.12);
    setTimeout(() => this._playTone(659.25, 0.15), 80);
  }

  playPause() {
    this._playTone(392, 0.2, 'triangle');
  }

  playLap() {
    this._playTone(880, 0.08);
    setTimeout(() => this._playTone(1108.73, 0.1), 60);
  }

  playReset() {
    this._playTone(330, 0.15, 'square');
  }

  playCountdown() {
    [600, 700, 800].forEach((freq, i) => {
      setTimeout(() => this._playTone(freq, 0.1), i * 120);
    });
  }

  playComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      setTimeout(() => this._playTone(freq, 0.2), i * 150);
    });
  }

  playSave() {
    this._playTone(698.46, 0.1);
    setTimeout(() => this._playTone(932.33, 0.15), 100);
  }
}
