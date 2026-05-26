/**
 * Stopwatch Pro — Main Application
 */

import { Stopwatch, CIRCUMFERENCE } from './stopwatch.js';
import { LapManager } from './laps.js';
import { SessionManager } from './sessions.js';
import { SoundManager } from './sounds.js';
import { ThemeManager } from './themes.js';
import { KeyboardManager } from './keyboard.js';

// ─── DOM References ───────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);

const els = {
  timerDisplay: $('#timerDisplay'),
  timerStatus: $('#timerStatus'),
  progressRing: $('#progressRing'),
  btnStartPause: $('#btnStartPause'),
  startPauseIcon: $('#startPauseIcon'),
  startPauseLabel: $('#startPauseLabel'),
  btnLap: $('#btnLap'),
  btnReset: $('#btnReset'),
  btnSaveSession: $('#btnSaveSession'),
  btnClearLaps: $('#btnClearLaps'),
  lapList: $('#lapList'),
  lapEmpty: $('#lapEmpty'),
  sessionList: $('#sessionList'),
  sessionEmpty: $('#sessionEmpty'),
  statLaps: $('#statLaps'),
  statFastest: $('#statFastest'),
  statSlowest: $('#statSlowest'),
  statAverage: $('#statAverage'),
  btnFullscreen: $('#btnFullscreen'),
  btnShortcuts: $('#btnShortcuts'),
  btnSettings: $('#btnSettings'),
  btnCloseSettings: $('#btnCloseSettings'),
  settingsPanel: $('#settingsPanel'),
  overlay: $('#overlay'),
  shortcutsModal: $('#shortcutsModal'),
  btnCloseShortcuts: $('#btnCloseShortcuts'),
  exportModal: $('#exportModal'),
  btnCloseExport: $('#btnCloseExport'),
  btnExportSessions: $('#btnExportSessions'),
  exportArea: $('#exportArea'),
  btnCopyExport: $('#btnCopyExport'),
  btnDownloadExport: $('#btnDownloadExport'),
  themeGrid: $('#themeGrid'),
  soundEnabled: $('#soundEnabled'),
  volumeSlider: $('#volumeSlider'),
  volumeValue: $('#volumeValue'),
  countdownEnabled: $('#countdownEnabled'),
  countdownMinutes: $('#countdownMinutes'),
  particles: $('#particles'),
};

// ─── Core Instances ───────────────────────────────────────────
const stopwatch = new Stopwatch();
const laps = new LapManager();
const sessions = new SessionManager();
const sounds = new SoundManager();
const themes = new ThemeManager();

let countdownAlerted = false;
let lastDisplay = '';

// ─── UI Updates ───────────────────────────────────────────────
function updateDisplay(ms) {
  const formatted = Stopwatch.format(ms);
  if (formatted !== lastDisplay) {
    els.timerDisplay.textContent = formatted;
    lastDisplay = formatted;
  }

  const offset = Stopwatch.progressOffset(ms);
  els.progressRing.style.strokeDasharray = `${CIRCUMFERENCE}`;
  els.progressRing.style.strokeDashoffset = `${offset}`;

  checkCountdown(ms);
}

function updateStatus() {
  const { running, paused, elapsed } = stopwatch;

  els.timerDisplay.classList.toggle('running', running);
  els.timerStatus.classList.remove('running', 'paused');

  if (running) {
    els.timerStatus.textContent = 'Running';
    els.timerStatus.classList.add('running');
  } else if (paused) {
    els.timerStatus.textContent = 'Paused';
    els.timerStatus.classList.add('paused');
  } else {
    els.timerStatus.textContent = 'Ready';
  }

  els.btnLap.disabled = !running && elapsed === 0;
  els.btnClearLaps.disabled = laps.count === 0;

  els.startPauseLabel.textContent = running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start';
  els.startPauseIcon.innerHTML = running
    ? '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
}

function updateStats() {
  const { fastest, slowest, average } = laps.getStats();
  const fmt = LapManager.formatTime;

  els.statLaps.textContent = laps.count;
  els.statFastest.textContent = fastest !== null ? fmt(fastest) : '—';
  els.statSlowest.textContent = slowest !== null ? fmt(slowest) : '—';
  els.statAverage.textContent = average !== null ? fmt(average) : '—';
}

function renderLaps() {
  const fastestId = laps.getFastestId();
  const slowestId = laps.getSlowestId();
  const fmt = LapManager.formatTime;

  els.lapList.querySelectorAll('.lap-card').forEach((el) => el.remove());

  if (laps.count === 0) {
    els.lapEmpty.style.display = '';
    return;
  }

  els.lapEmpty.style.display = 'none';

  laps.laps.forEach((lap) => {
    const li = document.createElement('li');
    li.className = 'lap-card';
    li.dataset.id = lap.id;
    if (lap.id === fastestId) li.classList.add('lap-card--fastest');
    if (lap.id === slowestId) li.classList.add('lap-card--slowest');

    let badge = '';
    if (lap.id === fastestId) badge = '<span class="lap-card__badge lap-card__badge--fast">Fast</span>';
    if (lap.id === slowestId) badge = '<span class="lap-card__badge lap-card__badge--slow">Slow</span>';

    li.innerHTML = `
      <span class="lap-card__number">#${lap.number}</span>
      <span class="lap-card__time">${fmt(lap.split)}${badge}</span>
      <span class="lap-card__split">+${fmt(lap.total)}</span>
      <button class="lap-card__delete" aria-label="Delete lap ${lap.number}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    `;

    li.querySelector('.lap-card__delete').addEventListener('click', () => {
      laps.delete(lap.id);
    });

    els.lapList.appendChild(li);
  });
}

function renderSessions() {
  els.sessionList.querySelectorAll('.session-card').forEach((el) => el.remove());

  if (sessions.sessions.length === 0) {
    els.sessionEmpty.style.display = '';
    return;
  }

  els.sessionEmpty.style.display = 'none';
  const fmt = LapManager.formatTime;

  sessions.sessions.forEach((session) => {
    const li = document.createElement('li');
    li.className = 'session-card';
    li.innerHTML = `
      <div class="session-card__header">
        <span class="session-card__date">${new Date(session.createdAt).toLocaleString()}</span>
        <span class="session-card__duration">${fmt(session.duration)}</span>
      </div>
      <div class="session-card__stats">
        <div class="session-card__stat">Laps<strong>${session.totalLaps}</strong></div>
        <div class="session-card__stat">Fastest<strong>${session.fastestLap != null ? fmt(session.fastestLap) : '—'}</strong></div>
        <div class="session-card__stat">Average<strong>${session.averageLap != null ? fmt(session.averageLap) : '—'}</strong></div>
      </div>
      <div class="session-card__actions">
        <button class="session-card__btn" data-action="load">Load</button>
        <button class="session-card__btn session-card__btn--danger" data-action="delete">Delete</button>
      </div>
    `;

    li.querySelector('[data-action="load"]').addEventListener('click', () => loadSession(session));
    li.querySelector('[data-action="delete"]').addEventListener('click', () => {
      sessions.delete(session.id);
      showToast('Session deleted');
    });

    els.sessionList.appendChild(li);
  });
}

function loadSession(session) {
  if (stopwatch.running) stopwatch.pause();
  stopwatch.reset();
  laps.load(session.laps.map((l) => ({ ...l, timestamp: session.createdAt })));
  stopwatch.setElapsed(session.duration);
  lastDisplay = Stopwatch.format(session.duration);
  updateStatus();
  updateStats();
  renderLaps();
  showToast('Session loaded', 'success');
}

// ─── Countdown Alert ────────────────────────────────────────────
function checkCountdown(ms) {
  if (!els.countdownEnabled.checked || !stopwatch.running) return;

  const targetMs = Number(els.countdownMinutes.value) * 60000;
  if (targetMs <= 0) return;

  if (ms >= targetMs && !countdownAlerted) {
    countdownAlerted = true;
    sounds.playCountdown();
    showToast(`Countdown: ${els.countdownMinutes.value} min reached`, 'warning');
  }
}

// ─── Actions ────────────────────────────────────────────────────
function handleStartPause() {
  const wasRunning = stopwatch.running;
  stopwatch.toggle();

  if (stopwatch.running) {
    sounds.playStart();
    countdownAlerted = false;
  } else if (wasRunning) {
    sounds.playPause();
    autoSave();
  }

  updateStatus();
}

function handleReset() {
  stopwatch.reset();
  laps.clear();
  countdownAlerted = false;
  lastDisplay = '';
  updateDisplay(0);
  updateStatus();
  updateStats();
  renderLaps();
  sounds.playReset();
  sessions.clearAutoSave();
}

function handleLap() {
  if (!stopwatch.running && stopwatch.elapsed === 0) return;

  const previous = laps.getLastTotal();
  laps.record(stopwatch.elapsed, previous);
  sounds.playLap();
  autoSave();
}

function handleSaveSession() {
  if (stopwatch.elapsed === 0 && laps.count === 0) {
    showToast('Nothing to save', 'warning');
    return;
  }

  if (stopwatch.running) stopwatch.pause();

  sessions.save({
    duration: stopwatch.elapsed,
    laps: laps.laps,
  });

  sounds.playSave();
  sounds.playComplete();
  showToast('Session saved', 'success');
  updateStatus();
}

function autoSave() {
  sessions.autoSave({
    elapsed: stopwatch.elapsed,
    running: stopwatch.running,
    laps: laps.laps,
  });
}

function restoreAutoSave() {
  const saved = sessions.loadAutoSave();
  if (!saved || !saved.elapsed) return;

  laps.load(saved.laps || []);
  stopwatch.setElapsed(saved.elapsed);
  lastDisplay = Stopwatch.format(saved.elapsed);
  if (saved.running) stopwatch.start();
  updateStatus();
  updateStats();
  renderLaps();
}

// ─── Settings & Modals ──────────────────────────────────────────
function openSettings() {
  els.settingsPanel.classList.add('open');
  els.settingsPanel.setAttribute('aria-hidden', 'false');
  els.overlay.classList.add('visible');
}

function closeSettings() {
  els.settingsPanel.classList.remove('open');
  els.settingsPanel.setAttribute('aria-hidden', 'true');
  els.overlay.classList.remove('visible');
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
    document.body.classList.add('fullscreen');
  } else {
    document.exitFullscreen?.();
    document.body.classList.remove('fullscreen');
  }
}

function showToast(message, type = '') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast ${type ? `toast--${type}` : ''}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

function syncThemeUI(theme) {
  els.themeGrid.querySelectorAll('.theme-option').forEach((btn) => {
    const active = btn.dataset.theme === theme;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function initSoundUI() {
  els.soundEnabled.checked = sounds.enabled;
  els.volumeSlider.value = Math.round(sounds.volume * 100);
  els.volumeValue.textContent = `${Math.round(sounds.volume * 100)}%`;
}

// ─── Particles ──────────────────────────────────────────────────
function initParticles() {
  const count = window.innerWidth < 768 ? 20 : 40;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = `${Math.random() * 100}%`;
    p.style.animationDuration = `${8 + Math.random() * 12}s`;
    p.style.animationDelay = `${Math.random() * 10}s`;
    p.style.width = p.style.height = `${2 + Math.random() * 4}px`;
    els.particles.appendChild(p);
  }
}

// ─── Ripple Effect ──────────────────────────────────────────────
function initRipple() {
  document.querySelectorAll('.ripple').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'ripple-effect';
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
}

// ─── Event Bindings ─────────────────────────────────────────────
function bindEvents() {
  els.btnStartPause.addEventListener('click', handleStartPause);
  els.btnLap.addEventListener('click', handleLap);
  els.btnReset.addEventListener('click', handleReset);
  els.btnSaveSession.addEventListener('click', handleSaveSession);
  els.btnClearLaps.addEventListener('click', () => {
    laps.clear();
    showToast('Laps cleared');
  });

  els.btnFullscreen.addEventListener('click', toggleFullscreen);
  els.btnShortcuts.addEventListener('click', () => els.shortcutsModal.showModal());
  els.btnCloseShortcuts.addEventListener('click', () => els.shortcutsModal.close());

  els.btnSettings.addEventListener('click', openSettings);
  els.btnCloseSettings.addEventListener('click', closeSettings);
  els.overlay.addEventListener('click', closeSettings);

  els.btnExportSessions.addEventListener('click', () => {
    els.exportArea.value = sessions.exportJSON();
    els.exportModal.showModal();
  });
  els.btnCloseExport.addEventListener('click', () => els.exportModal.close());
  els.btnCopyExport.addEventListener('click', async () => {
    await navigator.clipboard.writeText(els.exportArea.value);
    showToast('Copied to clipboard', 'success');
  });
  els.btnDownloadExport.addEventListener('click', () => {
    const blob = new Blob([els.exportArea.value], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stopwatch-sessions-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Download started', 'success');
  });

  els.themeGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.theme-option');
    if (!btn) return;
    themes.apply(btn.dataset.theme);
    syncThemeUI(btn.dataset.theme);
  });

  els.soundEnabled.addEventListener('change', (e) => {
    sounds.enabled = e.target.checked;
  });

  els.volumeSlider.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    sounds.volume = val / 100;
    els.volumeValue.textContent = `${val}%`;
  });

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
      document.body.classList.remove('fullscreen');
    }
  });

  stopwatch.on((event, data) => {
    if (event === 'tick') updateDisplay(data);
    if (event === 'reset') updateDisplay(0);
  });

  laps.on(() => {
    renderLaps();
    updateStats();
  });

  sessions.on(() => renderSessions());

  themes.on((_, theme) => syncThemeUI(theme));
}

// ─── Keyboard ───────────────────────────────────────────────────
const keyboard = new KeyboardManager({
  onStartPause: handleStartPause,
  onReset: handleReset,
  onLap: handleLap,
  onSave: handleSaveSession,
  onFullscreen: toggleFullscreen,
  onShortcuts: () => els.shortcutsModal.showModal(),
  onEscape: () => {
    closeSettings();
    els.shortcutsModal.close();
    els.exportModal.close();
  },
});

// ─── Init ───────────────────────────────────────────────────────
function init() {
  initParticles();
  initRipple();
  bindEvents();
  keyboard.enable();
  initSoundUI();
  syncThemeUI(themes.theme);
  renderSessions();
  restoreAutoSave();
  updateStatus();
  updateStats();
  updateDisplay(stopwatch.elapsed);

  setInterval(autoSave, 5000);
}

init();
