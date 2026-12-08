// ===== ROADMAP SITE - APP MODULE =====
// Progress tracker, checklist interativa, timer de estudos, notas, export/import

// ===== STATE MANAGEMENT =====
const STORAGE_KEY = 'roadmap_progress_v1';

const State = {
  phases: JSON.parse(localStorage.getItem(STORAGE_KEY + '_phases') || '{}'),
  checklist: JSON.parse(localStorage.getItem(STORAGE_KEY + '_checklist') || '{}'),
  notes: JSON.parse(localStorage.getItem(STORAGE_KEY + '_notes') || '{}'),
  timerSessions: JSON.parse(localStorage.getItem(STORAGE_KEY + '_timer_sessions') || '0'),
  timerTotalSeconds: parseInt(localStorage.getItem(STORAGE_KEY + '_timer_total') || '0'),
  streak: parseInt(localStorage.getItem(STORAGE_KEY + '_streak') || '0'),
  lastStudyDate: localStorage.getItem(STORAGE_KEY + '_last_study') || null,
  timer: {
    running: false,
    seconds: 0,
    interval: null,
    sessionSeconds: 0
  }
};

function saveState() {
  localStorage.setItem(STORAGE_KEY + '_phases', JSON.stringify(State.phases));
  localStorage.setItem(STORAGE_KEY + '_checklist', JSON.stringify(State.checklist));
  localStorage.setItem(STORAGE_KEY + '_notes', JSON.stringify(State.notes));
  localStorage.setItem(STORAGE_KEY + '_timer_sessions', State.timerSessions.toString());
  localStorage.setItem(STORAGE_KEY + '_timer_total', State.timerTotalSeconds.toString());
  localStorage.setItem(STORAGE_KEY + '_streak', State.streak.toString());
  if (State.lastStudyDate) {
    localStorage.setItem(STORAGE_KEY + '_last_study', State.lastStudyDate);
  }
}

// ===== PROGRESS TRACKER =====
function initProgressTracker() {
  document.querySelectorAll('.phase-card').forEach((card, idx) => {
    const phaseId = `phase-${idx}`;
    const progress = State.phases[phaseId] || 0;

    const progressBar = document.createElement('div');
    progressBar.className = 'phase-progress';
    progressBar.innerHTML = `
      <div class="progress-header">
        <span>Progresso: <strong class="progress-value">${progress}%</strong></span>
        <div class="progress-actions">
          <button class="btn-progress" data-action="decrease" data-phase="${phaseId}">−</button>
          <button class="btn-progress" data-action="increase" data-phase="${phaseId}">+</button>
          <button class="btn-progress btn-complete" data-action="complete" data-phase="${phaseId}">✓ Concluir</button>
        </div>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${progress}%"></div>
      </div>
    `;
    card.appendChild(progressBar);
  });

  document.addEventListener('click', (e) => {
    if (e.target.matches('.btn-progress')) {
      const action = e.target.dataset.action;
      const phase = e.target.dataset.phase;
      updatePhaseProgress(phase, action);
    }
  });

  updateGlobalProgress();
}

function updatePhaseProgress(phaseId, action) {
  const current = State.phases[phaseId] || 0;
  let newValue = current;

  if (action === 'increase') newValue = Math.min(100, current + 10);
  else if (action === 'decrease') newValue = Math.max(0, current - 10);
  else if (action === 'complete') newValue = 100;

  State.phases[phaseId] = newValue;
  saveState();

  const card = document.querySelector(`[data-phase="${phaseId}"]`)?.closest('.phase-card');
  if (card) {
    const fill = card.querySelector('.progress-fill');
    const value = card.querySelector('.progress-value');
    if (fill) fill.style.width = `${newValue}%`;
    if (value) value.textContent = `${newValue}%`;
  }

  updateGlobalProgress();
  showToast(newValue === 100 ? '🎉 Fase concluída!' : `Progresso: ${newValue}%`);
}

function updateGlobalProgress() {
  const phases = Object.values(State.phases);
  const total = phases.reduce((a, b) => a + b, 0);
  const avg = phases.length > 0 ? Math.round(total / phases.length) : 0;

  let globalEl = document.getElementById('global-progress');
  if (!globalEl) {
    globalEl = document.createElement('div');
    globalEl.id = 'global-progress';
    globalEl.className = 'global-progress-bar';
    const hero = document.querySelector('.hero-content');
    if (hero) hero.appendChild(globalEl);
  }

  const completedCount = phases.filter(v => v === 100).length;
  globalEl.innerHTML = `
    <div class="global-progress-label">
      <span>📊 Progresso geral: <strong>${avg}%</strong></span>
      <span>${completedCount}/${phases.length} fases concluídas</span>
    </div>
    <div class="global-progress-track">
      <div class="global-progress-fill" style="width: ${avg}%"></div>
    </div>
  `;
}

// ===== INTERACTIVE CHECKLIST =====
function initChecklist() {
  document.querySelectorAll('li').forEach((li) => {
    if (li.querySelector('.check-input')) return;

    const text = li.textContent.trim();
    const id = `check-${Date.now()}-${text.slice(0, 20).replace(/\s/g, '_')}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'check-input';
    checkbox.checked = State.checklist[id] || false;

    const label = document.createElement('label');
    label.className = 'check-label';
    label.htmlFor = id;

    const span = document.createElement('span');
    span.className = 'check-text';
    span.textContent = text;

    li.textContent = '';
    li.appendChild(checkbox);
    li.appendChild(label);
    li.appendChild(span);

    checkbox.addEventListener('change', () => {
      State.checklist[id] = checkbox.checked;
      saveState();
      updateChecklistStats();
      if (checkbox.checked) showToast('✅ Item marcado!');
    });
  });

  updateChecklistStats();
}

function updateChecklistStats() {
  const total = Object.keys(State.checklist).length;
  const checked = Object.values(State.checklist).filter(v => v).length;
  const percent = total > 0 ? Math.round((checked / total) * 100) : 0;

  let statsEl = document.getElementById('checklist-stats');
  if (!statsEl) {
    statsEl = document.createElement('div');
    statsEl.id = 'checklist-stats';
    statsEl.className = 'checklist-stats-bar';
    const container = document.querySelector('.container');
    if (container) container.insertBefore(statsEl, container.firstChild);
  }

  statsEl.innerHTML = `
    <div class="checklist-stats-content">
      <span>✅ Checklist: <strong>${checked}/${total} itens concluídos</strong></span>
      <div class="checklist-progress-track">
        <div class="checklist-progress-fill" style="width: ${percent}%"></div>
      </div>
      <span class="percent-badge">${percent}%</span>
    </div>
  `;
}

// ===== STUDY TIMER (POMODORO) =====
function initTimer() {
  const timerWidget = document.createElement('div');
  timerWidget.id = 'study-timer';
  timerWidget.className = 'study-timer-widget';
  timerWidget.innerHTML = `
    <div class="timer-header">
      <span>⏱️ Timer de Estudos</span>
      <button class="timer-toggle" id="timer-toggle">−</button>
    </div>
    <div class="timer-body" id="timer-body">
      <div class="timer-display">
        <span id="timer-time">00:00:00</span>
      </div>
      <div class="timer-controls">
        <button class="btn-timer btn-start" id="timer-start">▶ Iniciar</button>
        <button class="btn-timer btn-pause" id="timer-pause">⏸ Pausar</button>
        <button class="btn-timer btn-reset" id="timer-reset">↺ Reset</button>
      </div>
      <div class="timer-presets">
        <button class="btn-preset" data-mins="25">25min (Pomodoro)</button>
        <button class="btn-preset" data-mins="5">5min (Pausa)</button>
        <button class="btn-preset" data-mins="50">50min (Foco)</button>
      </div>
      <div class="timer-stats">
        <div class="timer-stat">
          <span class="timer-stat-value" id="timer-sessions">${State.timerSessions}</span>
          <span class="timer-stat-label">Sessões</span>
        </div>
        <div class="timer-stat">
          <span class="timer-stat-value" id="timer-total">${formatTime(State.timerTotalSeconds)}</span>
          <span class="timer-stat-label">Total</span>
        </div>
        <div class="timer-stat">
          <span class="timer-stat-value" id="timer-streak">${State.streak}</span>
          <span class="timer-stat-label">🔥 Streak</span>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(timerWidget);

  document.getElementById('timer-start').addEventListener('click', startTimer);
  document.getElementById('timer-pause').addEventListener('click', pauseTimer);
  document.getElementById('timer-reset').addEventListener('click', resetTimer);
  document.getElementById('timer-toggle').addEventListener('click', toggleTimer);

  document.querySelectorAll('.btn-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const mins = parseInt(btn.dataset.mins);
      setTimerPreset(mins);
    });
  });

  updateTimerDisplay();
}

function startTimer() {
  if (State.timer.running) return;
  State.timer.running = true;
  document.getElementById('timer-start').disabled = true;
  document.getElementById('timer-pause').disabled = false;

  State.timer.interval = setInterval(() => {
    State.timer.seconds++;
    State.timer.sessionSeconds++;
    State.timerTotalSeconds++;
    updateTimerDisplay();

    const today = new Date().toDateString();
    if (State.lastStudyDate !== today) {
      State.lastStudyDate = today;
      State.streak++;
      saveState();
      document.getElementById('timer-streak').textContent = State.streak;
      showToast(`🔥 Streak de ${State.streak} dias!`);
    }

    saveState();
  }, 1000);
}

function pauseTimer() {
  if (!State.timer.running) return;
  State.timer.running = false;
  clearInterval(State.timer.interval);
  document.getElementById('timer-start').disabled = false;
  document.getElementById('timer-pause').disabled = true;
  showToast('⏸ Timer pausado');
}

function resetTimer() {
  pauseTimer();
  State.timer.seconds = 0;
  State.timer.sessionSeconds = 0;
  updateTimerDisplay();
  showToast('↺ Timer resetado');
}

function setTimerPreset(mins) {
  pauseTimer();
  State.timer.seconds = mins * 60;
  State.timer.sessionSeconds = 0;
  updateTimerDisplay();
  showToast(`⏱️ Timer definido para ${mins} minutos`);
}

function updateTimerDisplay() {
  const h = Math.floor(State.timer.seconds / 3600);
  const m = Math.floor((State.timer.seconds % 3600) / 60);
  const s = State.timer.seconds % 60;
  document.getElementById('timer-time').textContent =
    `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  document.getElementById('timer-total').textContent = formatTime(State.timerTotalSeconds);

  if (State.timer.sessionSeconds > 0 && State.timer.seconds === 0 && State.timer.running) {
    State.timerSessions++;
    document.getElementById('timer-sessions').textContent = State.timerSessions;
    saveState();
    playNotification();
    showToast('🎉 Sessão de estudos concluída!');
    pauseTimer();
  }
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function toggleTimer() {
  const body = document.getElementById('timer-body');
  const toggle = document.getElementById('timer-toggle');
  if (body.style.display === 'none') {
    body.style.display = 'block';
    toggle.textContent = '−';
  } else {
    body.style.display = 'none';
    toggle.textContent = '+';
  }
}

function playNotification() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 800;
    gain.gain.value = 0.3;
    osc.start();
    setTimeout(() => osc.stop(), 200);
  } catch (e) {}
}

// ===== NOTES SYSTEM =====
function initNotes() {
  document.querySelectorAll('.phase-card').forEach((card, idx) => {
    const phaseId = `phase-${idx}`;
    const noteBtn = document.createElement('button');
    noteBtn.className = 'btn-note';
    noteBtn.textContent = '📝 Notas';
    noteBtn.dataset.phase = phaseId;

    const header = card.querySelector('.phase-header');
    if (header) header.appendChild(noteBtn);

    noteBtn.addEventListener('click', () => openNotesModal(phaseId, card.querySelector('h3').textContent));
  });
}

function openNotesModal(phaseId, phaseName) {
  const existing = document.getElementById('notes-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'notes-modal';
  modal.className = 'notes-modal';
  modal.innerHTML = `
    <div class="notes-modal-content">
      <div class="notes-modal-header">
        <h3>📝 Notas: ${phaseName}</h3>
        <button class="notes-close" id="notes-close">✕</button>
      </div>
      <textarea id="notes-textarea" class="notes-textarea" placeholder="Escreva suas anotações aqui...">${State.notes[phaseId] || ''}</textarea>
      <div class="notes-actions">
        <button class="btn-save-notes" id="notes-save">💾 Salvar</button>
        <button class="btn-clear-notes" id="notes-clear">🗑️ Limpar</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById('notes-close').addEventListener('click', () => modal.remove());
  document.getElementById('notes-save').addEventListener('click', () => {
    State.notes[phaseId] = document.getElementById('notes-textarea').value;
    saveState();
    showToast('💾 Notas salvas!');
    modal.remove();
  });
  document.getElementById('notes-clear').addEventListener('click', () => {
    if (confirm('Limpar todas as notas?')) {
      State.notes[phaseId] = '';
      document.getElementById('notes-textarea').value = '';
      saveState();
      showToast('🗑️ Notas limpas');
    }
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// ===== EXPORT/IMPORT PROGRESS =====
function initExportImport() {
  const controls = document.createElement('div');
  controls.className = 'export-import-controls';
  controls.innerHTML = `
    <button class="btn-export" id="btn-export">📤 Exportar progresso</button>
    <button class="btn-import" id="btn-import">📥 Importar progresso</button>
    <input type="file" id="import-file" accept=".json" style="display:none">
  `;

  const footer = document.querySelector('.footer-content');
  if (footer) footer.appendChild(controls);

  document.getElementById('btn-export').addEventListener('click', exportProgress);
  document.getElementById('btn-import').addEventListener('click', () => {
    document.getElementById('import-file').click();
  });
  document.getElementById('import-file').addEventListener('change', importProgress);
}

function exportProgress() {
  const data = {
    phases: State.phases,
    checklist: State.checklist,
    notes: State.notes,
    timerSessions: State.timerSessions,
    timerTotalSeconds: State.timerTotalSeconds,
    streak: State.streak,
    exportedAt: new Date().toISOString()
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `roadmap-progress-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('📤 Progresso exportado!');
}

function importProgress(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      State.phases = data.phases || {};
      State.checklist = data.checklist || {};
      State.notes = data.notes || {};
      State.timerSessions = data.timerSessions || 0;
      State.timerTotalSeconds = data.timerTotalSeconds || 0;
      State.streak = data.streak || 0;
      saveState();
      location.reload();
    } catch (err) {
      showToast('❌ Erro ao importar: arquivo inválido');
    }
  };
  reader.readAsText(file);
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  initProgressTracker();
  initChecklist();
  initTimer();
  initNotes();
  initExportImport();

  console.log('%c🗺️ Roadmap Site - App loaded!', 'font-size: 14px; color: #10b981;');
});