/**
 * Keyboard shortcuts handler
 */

export class KeyboardManager {
  constructor(handlers) {
    this._handlers = handlers;
    this._bound = this._onKeyDown.bind(this);
  }

  enable() {
    document.addEventListener('keydown', this._bound);
  }

  disable() {
    document.removeEventListener('keydown', this._bound);
  }

  _onKeyDown(e) {
    const target = e.target;
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable
    ) {
      return;
    }

    const key = e.key.toLowerCase();

    if (key === ' ' || key === 'spacebar') {
      e.preventDefault();
      this._handlers.onStartPause?.();
      return;
    }

    const map = {
      r: 'onReset',
      l: 'onLap',
      s: 'onSave',
      f: 'onFullscreen',
      '?': 'onShortcuts',
      escape: 'onEscape',
    };

    const handler = map[key];
    if (handler && this._handlers[handler]) {
      if (key !== 'escape') e.preventDefault();
      this._handlers[handler]();
    }
  }
}
