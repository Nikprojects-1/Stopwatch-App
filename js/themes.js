/**
 * Theme system — switch and persist themes
 */

const STORAGE_THEME = 'stopwatch_pro_theme';
const THEMES = ['dark', 'light', 'neon', 'cyberpunk', 'sports'];

export class ThemeManager {
  constructor() {
    this._theme = 'dark';
    this._listeners = new Set();
    this._init();
  }

  _init() {
    const saved = localStorage.getItem(STORAGE_THEME);
    if (saved && THEMES.includes(saved)) {
      this._theme = saved;
    } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
      this._theme = 'dark';
    }
    this.apply(this._theme, false);
  }

  get theme() {
    return this._theme;
  }

  get themes() {
    return [...THEMES];
  }

  apply(theme, animate = true) {
    if (!THEMES.includes(theme)) return;

    if (animate) {
      document.documentElement.classList.add('theme-transitioning');
      setTimeout(() => {
        document.documentElement.classList.remove('theme-transitioning');
      }, 500);
    }

    this._theme = theme;
    if (theme === 'dark') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    localStorage.setItem(STORAGE_THEME, theme);
    this._notify('change', theme);
  }

  on(callback) {
    this._listeners.add(callback);
    return () => this._listeners.delete(callback);
  }

  _notify(event, data) {
    this._listeners.forEach((cb) => cb(event, data));
  }
}
