import { DEFAULT_ACCOUNTS, isOwner } from './authService.js';
import { CATEGORY_OPTIONS, FREQUENCY_LABEL, TECHNICIAN_OPTIONS, getWeekInfo } from './seedData.js';

export const ICONS = {
  check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  x: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  clipboard: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>`,
  history: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>`,
  layers: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>`,
  plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  filter: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>`,
  download: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  edit: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>`,
  up: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`,
  down: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
  alert: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  logo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 12 2.4 2.4 4.6-4.8"/></svg>`,
  eye: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-10-7-10-7a21.8 21.8 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 10 7 10 7a21.6 21.6 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
  logout: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  users: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
};

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function formatDateTimeEs(isoString) {
  if (!isoString) return 'Sin fecha';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-MX', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDateEs(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function todayInputValue() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildPerformedIso(dateStr) {
  if (!dateStr) return new Date().toISOString();
  const now = new Date();
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return now.toISOString();
  const dt = new Date(y, m - 1, d, now.getHours(), now.getMinutes(), now.getSeconds());
  return dt.toISOString();
}

export function renderLoginView(state) {
  const { username, password, showPassword, error, loading } = state.login;
  return `
    <div class="login-shell">
      <div class="login-card">
        <div class="login-brand">
          <img src="./logo-space-marketing-sm.jpg" alt="Space Marketing" class="login-logo-img" />
          <h1 class="login-title">Bitácora Mantenimiento Semanal</h1>
          <p class="login-sub">Space Marketing · Inicia sesión para continuar</p>
        </div>

        <form id="login-form" novalidate>
          <div style="margin-bottom:12px">
            <label class="field-label" for="login-username">Usuario</label>
            <input
              id="login-username"
              class="input"
              type="text"
              autocomplete="username"
              placeholder="Ej. alonso o manuel"
              value="${escapeHtml(username)}"
              autofocus
            />
          </div>

          <div style="margin-bottom:16px">
            <label class="field-label" for="login-password">Contraseña</label>
            <div class="password-wrap">
              <input
                id="login-password"
                class="input"
                type="${showPassword ? 'text' : 'password'}"
                autocomplete="current-password"
                placeholder="Tu contraseña"
                value="${escapeHtml(password)}"
              />
              <button
                type="button"
                class="password-toggle"
                data-action="toggle-login-password"
                aria-label="${showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}"
              >
                ${showPassword ? ICONS.eyeOff : ICONS.eye}
              </button>
            </div>
          </div>

          ${error ? `<div class="form-error" style="margin-bottom:14px" role="alert">${escapeHtml(error)}</div>` : ''}

          <button type="submit" class="btn btn-primary btn-block" ${loading ? 'disabled' : ''}>
            ${loading ? 'Verificando...' : 'Iniciar sesión'}
          </button>
        </form>

        <div class="login-hints">
          <div class="login-hints-title">Accesos iniciales (toca para rellenar)</div>
          <div class="login-quick-grid">
            ${DEFAULT_ACCOUNTS.map(
              (acc) => `
              <button type="button" class="login-quick-btn" data-action="fill-demo-login" data-user="${escapeHtml(acc.username)}">
                <span class="login-quick-name">${escapeHtml(acc.displayName)} · ${escapeHtml(acc.roleLabel)}</span>
                <span class="login-quick-meta mono">${escapeHtml(acc.username)} / ${escapeHtml(acc.defaultPassword)}</span>
              </button>
            `
            ).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderHeader(state) {
  const owner = isOwner(state.session);
  const isConnected = state.connStatus.mode === 'firestore';
  const isConnecting = state.connStatus.mode === 'connecting';
  const statusLabel = isConnected ? 'Firestore' : isConnecting ? 'Conectando...' : 'Local';
  const dotClass = isConnected ? 'is-connected' : isConnecting ? 'is-connecting' : '';

  return `
    <header class="app-header">
      <div class="header-inner">
        <div class="brand">
          <div class="brand-mark is-logo" aria-hidden="true">
            <img src="./logo-emblem.png" alt="Space Marketing" class="brand-logo-img" />
          </div>
          <div class="brand-text">
            <h1 class="brand-title">Bitácora Mantenimiento Semanal</h1>
            <p class="brand-subtitle">Space Marketing · ${escapeHtml(getWeekInfo(new Date()).label)}</p>
          </div>
        </div>

        ${
          owner
            ? `
          <nav class="desktop-nav" aria-label="Navegación principal">
            <button type="button" class="desktop-nav-btn ${state.tab === 'owner' ? 'is-active' : ''}" data-action="set-tab" data-tab="owner">
              ${ICONS.history}<span>Propietario</span>
            </button>
            <button type="button" class="desktop-nav-btn ${state.tab === 'checklist' ? 'is-active' : ''}" data-action="set-tab" data-tab="checklist">
              ${ICONS.clipboard}<span>Checklist</span>
            </button>
            <button type="button" class="desktop-nav-btn ${state.tab === 'equipment' ? 'is-active' : ''}" data-action="set-tab" data-tab="equipment">
              ${ICONS.layers}<span>Equipos</span>
            </button>
          </nav>`
            : ''
        }

        <div class="header-actions">
          ${
            owner
              ? `
            <button type="button" id="open-firebase-btn" class="conn-btn" data-action="open-firebase" title="Configurar Firebase Cloud Firestore">
              <span class="status-dot ${dotClass}"></span>
              <span>${escapeHtml(statusLabel)}</span>
            </button>
            <button type="button" class="header-icon-btn" data-action="open-users" title="Gestionar usuarios y contraseñas" aria-label="Usuarios">
              ${ICONS.users}
            </button>`
              : ''
          }
          <div class="user-chip ${owner ? '' : 'is-collab'}" title="${escapeHtml(state.session?.displayName || '')} (${escapeHtml(state.session?.roleLabel || '')})">
            <span class="user-chip-text">${escapeHtml(state.session?.displayName || '')}</span>
            <span class="user-chip-role">· ${escapeHtml(state.session?.roleLabel || '')}</span>
          </div>
          <button type="button" id="logout-btn" class="header-icon-btn" data-action="logout" title="Cerrar sesión" aria-label="Cerrar sesión">
            ${ICONS.logout}
          </button>
        </div>
      </div>
    </header>
  `;
}

export function renderMobileNav(state) {
  if (!isOwner(state.session)) return '';
  return `
    <nav class="mobile-nav" aria-label="Navegación móvil">
      <button type="button" class="mobile-nav-btn ${state.tab === 'owner' ? 'is-active' : ''}" data-action="set-tab" data-tab="owner">
        ${ICONS.history}<span>Propietario</span>
      </button>
      <button type="button" class="mobile-nav-btn ${state.tab === 'checklist' ? 'is-active' : ''}" data-action="set-tab" data-tab="checklist">
        ${ICONS.clipboard}<span>Checklist</span>
      </button>
      <button type="button" class="mobile-nav-btn ${state.tab === 'equipment' ? 'is-active' : ''}" data-action="set-tab" data-tab="equipment">
        ${ICONS.layers}<span>Equipos</span>
      </button>
    </nav>
  `;
}

export function getWeeklyMap(logs, weekKey) {
  const map = new Map();
  for (const log of logs) {
    if (log.weekKey !== weekKey) continue;
    const prev = map.get(log.equipmentId);
    if (!prev || new Date(log.performedAt) > new Date(prev.performedAt)) {
      map.set(log.equipmentId, log);
    }
  }
  return map;
}

export function renderChecklistView(state) {
  const owner = isOwner(state.session);
  const activeEquipment = state.equipment.filter((e) => e.active !== false);
  const selectedEq = activeEquipment.find((e) => e.id === state.form.equipmentId) || activeEquipment[0] || null;
  const weekInfo = getWeekInfo(buildPerformedIso(state.form.date));
  const weeklyMap = owner ? getWeeklyMap(state.logs, weekInfo.weekKey) : new Map();

  const tasks = selectedEq ? selectedEq.tasks || [] : [];
  const checkedCount = tasks.filter((t) => state.form.checkedTaskIds.has(t.id)).length;
  const totalCount = tasks.length;
  const pct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  const isLocal = state.connStatus.mode !== 'firestore';

  return `
    <div class="view-narrow">
      <div class="section-head">
        <div>
          <h2 class="page-title">Nuevo registro semanal</h2>
          <p class="page-desc">Sesión: ${escapeHtml(state.session?.displayName || '')} (${escapeHtml(state.session?.roleLabel || '')}) · ${escapeHtml(FREQUENCY_LABEL)}</p>
        </div>
        <span class="meta-pill is-accent tabular">${escapeHtml(weekInfo.label)}</span>
      </div>

      ${
        owner && isLocal
          ? `
        <div class="notice-bar">
          <span>Guardando en <strong>Modo Local</strong>. Conecta tu proyecto para sincronizar en Firestore.</span>
          <button type="button" class="notice-link" data-action="open-firebase">Conectar</button>
        </div>`
          : ''
      }

      ${
        !owner
          ? `
        <div class="owner-banner">
          <span>Modo <strong>Colaborador</strong>: llena el checklist del equipo y presiona Guardar Bitácora.</span>
        </div>`
          : ''
      }

      <form id="maintenance-form" novalidate>
        <!-- Step 1: Equipo -->
        <section class="card">
          <div class="card-step-head">
            <span class="step-label"><span class="step-index">1</span> Equipo a mantener</span>
            <span class="meta-pill tabular">${activeEquipment.length} activos</span>
          </div>

          ${
            activeEquipment.length === 0
              ? `<div class="empty-state"><h3>Sin equipos registrados</h3><p>${owner ? 'Agrega tu primer equipo desde la pestaña Equipos.' : 'Pide al Propietario (Alonso) que registre los equipos.'}</p></div>`
              : `<div class="equipment-grid">
                  ${activeEquipment
                    .map((eq) => {
                      const isSelected = selectedEq && eq.id === selectedEq.id;
                      const doneLog = owner ? weeklyMap.get(eq.id) : null;
                      const statusHtml = owner
                        ? doneLog
                          ? doneLog.hasAnomaly
                            ? `<span class="meta-pill is-warn">Anomalía</span>`
                            : `<span class="meta-pill is-ok">Listo</span>`
                          : `<span class="meta-pill">Pendiente</span>`
                        : isSelected
                          ? `<span class="meta-pill is-accent">Elegido</span>`
                          : '';
                      return `
                        <button type="button" class="eq-option ${isSelected ? 'is-selected' : ''}" data-action="select-equipment" data-id="${escapeHtml(eq.id)}">
                          <div style="min-width:0">
                            <div class="eq-option-title">${escapeHtml(eq.name)}</div>
                            <div class="eq-option-sub">${escapeHtml(eq.category || 'Equipo')} · ${(eq.tasks || []).length} tareas</div>
                          </div>
                          ${statusHtml ? `<div class="eq-option-right">${statusHtml}</div>` : ''}
                        </button>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </section>

        <!-- Step 2: Responsable y fecha -->
        <section class="card">
          <div class="card-step-head">
            <span class="step-label"><span class="step-index">2</span> ¿Quién llena la bitácora?</span>
          </div>

          <div class="segmented" role="group" aria-label="Responsable del mantenimiento">
            ${TECHNICIAN_OPTIONS.map((name) => {
              const selected = state.form.technicianRole === name;
              return `
                <button type="button" class="seg-btn ${selected ? 'is-selected' : ''}" data-action="select-tech" data-tech="${escapeHtml(name)}">
                  ${escapeHtml(name)}
                </button>
              `;
            }).join('')}
          </div>

          ${
            state.form.technicianRole === 'Otro'
              ? `
            <div class="reveal-box">
              <label class="field-label" for="other-tech-input">Nombre del colaborador</label>
              <input id="other-tech-input" class="input" type="text" placeholder="Ej. Carlos Mendoza" value="${escapeHtml(state.form.otherTechnicianName)}" autocomplete="name" />
            </div>`
              : ''
          }

          <div class="field-row field-row-2" style="margin-top:14px">
            <div>
              <label class="field-label" for="log-date-input">Fecha de realización</label>
              <input id="log-date-input" class="input tabular" type="date" value="${escapeHtml(state.form.date)}" />
            </div>
            <div>
              <label class="field-label" for="log-freq-input">Frecuencia</label>
              <input id="log-freq-input" class="input" type="text" value="${escapeHtml(selectedEq?.frequency || FREQUENCY_LABEL)}" readonly />
            </div>
          </div>
        </section>

        <!-- Step 3: Checklist -->
        <section class="card">
          <div class="card-step-head">
            <span class="step-label"><span class="step-index">3</span> Checklist de mantenimiento</span>
            <div class="checklist-actions">
              <button type="button" class="text-action" data-action="check-all-tasks">Marcar todas</button>
              <button type="button" class="text-action is-muted" data-action="clear-all-tasks">Limpiar</button>
            </div>
          </div>

          <div class="progress-wrap">
            <div class="progress-meta">
              <span class="tabular">${checkedCount} de ${totalCount} tareas completadas</span>
              <span class="tabular" style="font-weight:600;color:${pct === 100 && totalCount > 0 ? 'var(--ok-text)' : 'var(--accent-text)'}">${pct}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${pct === 100 && totalCount > 0 ? 'is-complete' : ''}" style="width:${pct}%"></div>
            </div>
          </div>

          <div class="task-list">
            ${tasks
              .map((task, index) => {
                const checked = state.form.checkedTaskIds.has(task.id);
                return `
                  <button type="button" class="task-row ${checked ? 'is-checked' : ''}" data-action="toggle-task" data-task-id="${escapeHtml(task.id)}" role="checkbox" aria-checked="${checked ? 'true' : 'false'}">
                    <span class="task-check" aria-hidden="true">${ICONS.check}</span>
                    <span class="task-num">${index + 1}.</span>
                    <span class="task-text">${escapeHtml(task.label)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </section>

        <!-- Step 4: Anomalías -->
        <section class="card">
          <div class="card-step-head">
            <span class="step-label"><span class="step-index">4</span> ¿El equipo presenta alguna anomalía?</span>
          </div>

          <div class="segmented segmented-2" role="group" aria-label="Reporte de anomalía">
            <button type="button" class="seg-btn ${state.form.hasAnomaly === false ? 'is-selected-ok' : ''}" data-action="set-anomaly" data-value="no">
              No
            </button>
            <button type="button" class="seg-btn ${state.form.hasAnomaly === true ? 'is-selected-warn' : ''}" data-action="set-anomaly" data-value="yes">
              Sí
            </button>
          </div>

          ${
            state.form.hasAnomaly === true
              ? `
            <div class="reveal-box">
              <label class="field-label" for="anomaly-text-input">Describe la anomalía, falla u observación</label>
              <textarea id="anomaly-text-input" class="textarea" placeholder="Ej. Se detectó mancha en borde derecho, ruido en riel o desgaste en pinch roller...">${escapeHtml(state.form.anomalyDescription)}</textarea>
            </div>`
              : ''
          }
        </section>

        ${state.form.error ? `<div class="form-error" role="alert">${escapeHtml(state.form.error)}</div>` : ''}

        <div class="submit-bar">
          <button type="submit" class="btn btn-primary btn-block" ${state.form.submitting || !selectedEq ? 'disabled' : ''}>
            ${state.form.submitting ? 'Guardando registro...' : 'Guardar Bitácora'}
          </button>
        </div>
      </form>
    </div>
  `;
}

export function renderOwnerView(state) {
  const currentWeek = getWeekInfo(new Date());
  const activeEquipment = state.equipment.filter((e) => e.active !== false);
  const weeklyMap = getWeeklyMap(state.logs, currentWeek.weekKey);
  const completedThisWeek = activeEquipment.filter((eq) => weeklyMap.has(eq.id)).length;
  const anomalyTotal = state.logs.filter((l) => l.hasAnomaly).length;
  const hasDemoLogs = state.connStatus.mode === 'local' && state.logs.some((l) => l.isDemo);

  const q = state.filters.search.trim().toLowerCase();
  const filteredLogs = state.logs.filter((log) => {
    if (state.filters.equipmentId !== 'all' && log.equipmentId !== state.filters.equipmentId) return false;
    if (state.filters.technician !== 'all') {
      if (state.filters.technician === 'Otro') {
        if (log.technicianRole !== 'Otro' && (log.technicianName === 'Manuel' || log.technicianName === 'Alonso')) return false;
      } else if (log.technicianName !== state.filters.technician && log.technicianRole !== state.filters.technician) {
        return false;
      }
    }
    if (state.filters.onlyAnomalies && !log.hasAnomaly) return false;
    if (q) {
      const hay = [
        log.equipmentName,
        log.technicianName,
        log.anomalyDescription,
        formatDateTimeEs(log.performedAt),
        log.weekKey,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return `
    <div>
      <div class="section-head">
        <div>
          <h2 class="page-title">Historial de mantenimiento</h2>
          <p class="page-desc">Panel de Propietario (Alonso) · Fechas, tareas realizadas y anomalías</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${
            hasDemoLogs
              ? `<button type="button" class="btn btn-ghost btn-sm" data-action="clear-demo-logs">Limpiar ejemplos</button>`
              : ''
          }
          <button type="button" class="btn btn-secondary btn-sm" data-action="export-csv" ${filteredLogs.length === 0 ? 'disabled' : ''}>
            ${ICONS.download}<span>Exportar CSV</span>
          </button>
        </div>
      </div>

      <div class="stats-strip">
        <div class="stat-card">
          <div class="stat-label">Esta semana</div>
          <div class="stat-value ${completedThisWeek === activeEquipment.length && activeEquipment.length > 0 ? 'is-ok' : ''}">${completedThisWeek}/${activeEquipment.length}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Registros</div>
          <div class="stat-value">${state.logs.length}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Anomalías</div>
          <div class="stat-value ${anomalyTotal > 0 ? 'is-warn' : ''}">${anomalyTotal}</div>
        </div>
      </div>

      <section class="weekly-status-card">
        <div class="weekly-status-head">
          <span>Estado ${escapeHtml(currentWeek.label)}</span>
          <span class="meta-pill ${completedThisWeek === activeEquipment.length && activeEquipment.length > 0 ? 'is-ok' : 'is-accent'} tabular">
            ${activeEquipment.length > 0 ? Math.round((completedThisWeek / activeEquipment.length) * 100) : 0}%
          </span>
        </div>
        <div class="weekly-grid">
          ${activeEquipment
            .map((eq) => {
              const log = weeklyMap.get(eq.id);
              const dotClass = log ? (log.hasAnomaly ? 'is-anomaly' : 'is-done') : '';
              const rightText = log
                ? `${formatShortDateEs(log.performedAt)} · ${log.technicianName}`
                : 'Pendiente';
              return `
                <button type="button" class="weekly-item" data-action="${log ? 'open-log-detail' : 'quick-fill-equipment'}" data-id="${escapeHtml(log ? log.id : eq.id)}">
                  <span class="weekly-item-left">
                    <span class="weekly-dot ${dotClass}"></span>
                    <span class="weekly-name">${escapeHtml(eq.name)}</span>
                  </span>
                  <span class="weekly-meta tabular">${escapeHtml(rightText)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </section>

      <section class="filters-bar">
        <div class="filters-top">
          <input id="owner-search-input" class="input" type="search" placeholder="Buscar por equipo, responsable, fecha o anomalía..." value="${escapeHtml(state.filters.search)}" />
          <button type="button" class="btn btn-secondary btn-sm mobile-filter-btn" data-action="toggle-filters" aria-expanded="${state.filters.mobileOpen ? 'true' : 'false'}">
            ${ICONS.filter}<span>Filtros</span>
          </button>
        </div>

        <div class="filters-drawer ${state.filters.mobileOpen ? 'is-open' : ''}">
          <select id="filter-equipment" class="select" aria-label="Filtrar por equipo">
            <option value="all" ${state.filters.equipmentId === 'all' ? 'selected' : ''}>Todos los equipos</option>
            ${state.equipment
              .map(
                (eq) =>
                  `<option value="${escapeHtml(eq.id)}" ${state.filters.equipmentId === eq.id ? 'selected' : ''}>${escapeHtml(eq.name)}</option>`
              )
              .join('')}
          </select>

          <select id="filter-tech" class="select" aria-label="Filtrar por responsable">
            <option value="all" ${state.filters.technician === 'all' ? 'selected' : ''}>Todos los responsables</option>
            ${TECHNICIAN_OPTIONS.map(
              (name) =>
                `<option value="${escapeHtml(name)}" ${state.filters.technician === name ? 'selected' : ''}>${escapeHtml(name)}</option>`
            ).join('')}
          </select>

          <button type="button" class="toggle-chip ${state.filters.onlyAnomalies ? 'is-active' : ''}" data-action="toggle-anomaly-filter">
            ${ICONS.alert}<span>Solo anomalías</span>
          </button>
        </div>
      </section>

      ${
        filteredLogs.length === 0
          ? `<div class="empty-state">
              <h3>No hay registros para mostrar</h3>
              <p>${state.logs.length === 0 ? 'Cuando Manuel guarde el primer checklist aparecerá aquí.' : 'Prueba cambiando o limpiando los filtros de búsqueda.'}</p>
              ${
                state.logs.length === 0
                  ? `<button type="button" class="btn btn-primary btn-sm" data-action="set-tab" data-tab="checklist">Llenar checklist</button>`
                  : `<button type="button" class="btn btn-secondary btn-sm" data-action="reset-filters">Limpiar filtros</button>`
              }
            </div>`
          : `<div class="log-list">
              ${filteredLogs
                .map((log) => {
                  const done = typeof log.completedCount === 'number' ? log.completedCount : (log.tasks || []).filter((t) => t.completed).length;
                  const total = typeof log.totalCount === 'number' ? log.totalCount : (log.tasks || []).length;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                  return `
                    <button type="button" class="log-card ${log.hasAnomaly ? 'has-anomaly' : ''}" data-action="open-log-detail" data-id="${escapeHtml(log.id)}">
                      <div class="log-card-top">
                        <div style="min-width:0">
                          <h3 class="log-title">${escapeHtml(log.equipmentName)}</h3>
                          <div class="log-meta tabular">
                            <span>${escapeHtml(formatDateTimeEs(log.performedAt))}</span>
                            <span>·</span>
                            <span>${escapeHtml(log.technicianName)}</span>
                            <span>·</span>
                            <span>${escapeHtml(log.frequency || FREQUENCY_LABEL)}</span>
                          </div>
                        </div>
                        <div class="log-badges">
                          ${log.isDemo ? `<span class="meta-pill">Ejemplo</span>` : ''}
                          ${log.hasAnomaly ? `<span class="meta-pill is-warn">${ICONS.alert}<span>Anomalía</span></span>` : `<span class="meta-pill is-ok">OK</span>`}
                        </div>
                      </div>

                      <div class="log-progress-line">
                        <div class="progress-track">
                          <div class="progress-fill ${pct === 100 ? 'is-complete' : ''}" style="width:${pct}%"></div>
                        </div>
                        <span class="log-progress-text">${done}/${total} tareas (${pct}%)</span>
                      </div>

                      ${log.hasAnomaly && log.anomalyDescription ? `<div class="log-anomaly-preview">${escapeHtml(log.anomalyDescription)}</div>` : ''}
                    </button>
                  `;
                })
                .join('')}
            </div>`
      }
    </div>
  `;
}

export function renderEquipmentView(state) {
  return `
    <div>
      <div class="section-head">
        <div>
          <h2 class="page-title">Equipos registrados</h2>
          <p class="page-desc">Añade máquinas nuevas o actualiza sus listas de tareas</p>
        </div>
        <button type="button" id="add-equipment-btn" class="btn btn-primary btn-sm" data-action="open-equipment-modal">
          ${ICONS.plus}<span>Nuevo equipo</span>
        </button>
      </div>

      ${
        state.equipment.length === 0
          ? `<div class="empty-state"><h3>Sin equipos</h3><p>Agrega el primer equipo de tu imprenta.</p></div>`
          : `<div class="catalog-grid">
              ${state.equipment
                .map((eq) => {
                  const taskCount = (eq.tasks || []).length;
                  return `
                    <article class="catalog-card">
                      <div class="catalog-head">
                        <div style="min-width:0">
                          <h3 class="catalog-title">${escapeHtml(eq.name)}</h3>
                          <p class="catalog-sub">${escapeHtml(eq.category || 'Otro')} · ${escapeHtml(eq.frequency || FREQUENCY_LABEL)}</p>
                        </div>
                        <span class="meta-pill tabular">${taskCount} ${taskCount === 1 ? 'tarea' : 'tareas'}</span>
                      </div>

                      <ol class="catalog-tasks">
                        ${(eq.tasks || [])
                          .map((t, idx) => `<li><span class="t-idx">${idx + 1}.</span><span>${escapeHtml(t.label)}</span></li>`)
                          .join('')}
                      </ol>

                      <div class="catalog-footer">
                        <button type="button" class="text-action" data-action="quick-fill-equipment" data-id="${escapeHtml(eq.id)}">Registrar mantenimiento</button>
                        <div style="display:flex;gap:4px">
                          <button type="button" class="icon-btn" data-action="open-equipment-modal" data-id="${escapeHtml(eq.id)}" aria-label="Editar ${escapeHtml(eq.name)}" title="Editar equipo">${ICONS.edit}</button>
                          <button type="button" class="icon-btn is-danger" data-action="delete-equipment" data-id="${escapeHtml(eq.id)}" aria-label="Eliminar ${escapeHtml(eq.name)}" title="Eliminar equipo">${ICONS.trash}</button>
                        </div>
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>`
      }
    </div>
  `;
}

export function renderLogDetailModal(log) {
  if (!log) return '';
  const tasks = log.tasks || [];
  const done = tasks.filter((t) => t.completed).length;
  const total = tasks.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="detail-modal-title">
        <div class="modal-head">
          <div>
            <h3 id="detail-modal-title" class="modal-title">${escapeHtml(log.equipmentName)}</h3>
            <p class="modal-sub">${escapeHtml(formatDateTimeEs(log.performedAt))}</p>
          </div>
          <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar">${ICONS.x}</button>
        </div>

        <div class="modal-body">
          <div class="detail-kv-grid">
            <div class="detail-kv">
              <span>Responsable</span>
              <strong>${escapeHtml(log.technicianName)}</strong>
            </div>
            <div class="detail-kv">
              <span>Frecuencia</span>
              <strong>${escapeHtml(log.frequency || FREQUENCY_LABEL)}</strong>
            </div>
            <div class="detail-kv">
              <span>Cumplimiento</span>
              <strong class="tabular">${done}/${total} tareas (${pct}%)</strong>
            </div>
            <div class="detail-kv">
              <span>Anomalía</span>
              <strong style="color:${log.hasAnomaly ? 'var(--warn-text)' : 'var(--ok-text)'}">${log.hasAnomaly ? 'Sí reportada' : 'Ninguna'}</strong>
            </div>
          </div>

          ${
            log.hasAnomaly
              ? `<div style="margin-bottom:14px;padding:12px 13px;border-radius:12px;background:var(--warn-soft);border:1px solid rgba(249,115,22,0.35);color:var(--warn-text);font-size:13.5px;">
                  <div style="font-weight:650;margin-bottom:4px;display:flex;align-items:center;gap:6px">${ICONS.alert}<span>Observación reportada</span></div>
                  <div style="white-space:pre-wrap;line-height:1.45">${escapeHtml(log.anomalyDescription || 'Sin descripción adicional.')}</div>
                </div>`
              : ''
          }

          <div class="field-label" style="margin-bottom:8px">Detalle del checklist</div>
          <div class="detail-task-list">
            ${tasks
              .map(
                (t, idx) => `
              <div class="detail-task-item">
                <span class="detail-task-icon ${t.completed ? 'is-done' : 'is-miss'}">${t.completed ? ICONS.check : ICONS.x}</span>
                <span style="color:${t.completed ? 'var(--text)' : 'var(--text-muted)'};text-decoration:${t.completed ? 'none' : 'line-through'}">
                  <span style="color:var(--text-subtle);margin-right:4px" class="tabular">${idx + 1}.</span>${escapeHtml(t.label)}
                </span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="modal-footer" style="justify-content:space-between">
          <button type="button" class="btn btn-danger btn-sm" data-action="delete-log" data-id="${escapeHtml(log.id)}">
            ${ICONS.trash}<span>Eliminar</span>
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-action="close-modal">Cerrar</button>
        </div>
      </div>
    </div>
  `;
}

export function renderEquipmentModal(editor, allEquipment) {
  if (!editor) return '';
  const isEditing = Boolean(editor.id);
  const templates = allEquipment.filter((e) => e.id !== editor.id && (e.tasks || []).length > 0);

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="eq-modal-title">
        <div class="modal-head">
          <div>
            <h3 id="eq-modal-title" class="modal-title">${isEditing ? 'Editar equipo' : 'Nuevo equipo'}</h3>
            <p class="modal-sub">Define el nombre y las tareas semanales del checklist.</p>
          </div>
          <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar">${ICONS.x}</button>
        </div>

        <div class="modal-body">
          <div class="field-row" style="margin-bottom:12px">
            <div>
              <label class="field-label" for="eq-name-input">Nombre del equipo</label>
              <input id="eq-name-input" class="input" type="text" placeholder="Ej. Plotter UV 01" value="${escapeHtml(editor.name)}" />
            </div>
          </div>

          <div class="field-row field-row-2" style="margin-bottom:14px">
            <div>
              <label class="field-label" for="eq-category-select">Categoría</label>
              <select id="eq-category-select" class="select">
                ${CATEGORY_OPTIONS.map(
                  (c) => `<option value="${escapeHtml(c)}" ${editor.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`
                ).join('')}
              </select>
            </div>
            <div>
              <label class="field-label" for="eq-freq-input">Frecuencia</label>
              <input id="eq-freq-input" class="input" type="text" value="${escapeHtml(editor.frequency || FREQUENCY_LABEL)}" />
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <label class="field-label" style="margin:0">Tareas del checklist (${editor.tasks.length})</label>
            ${
              templates.length > 0
                ? `<select id="copy-tasks-select" class="select" style="width:auto;min-height:34px;padding:4px 10px;font-size:12.5px">
                    <option value="">Copiar tareas de...</option>
                    ${templates.map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)}</option>`).join('')}
                  </select>`
                : ''
            }
          </div>

          <div class="task-editor-list">
            ${editor.tasks
              .map(
                (t, idx) => `
              <div class="task-editor-row">
                <span class="task-num">${idx + 1}.</span>
                <input class="input" type="text" data-editor-task-idx="${idx}" placeholder="Describe la tarea de mantenimiento" value="${escapeHtml(t.label)}" />
                <button type="button" class="icon-btn" data-action="move-editor-task" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} title="Subir">${ICONS.up}</button>
                <button type="button" class="icon-btn" data-action="move-editor-task" data-idx="${idx}" data-dir="1" ${idx === editor.tasks.length - 1 ? 'disabled' : ''} title="Bajar">${ICONS.down}</button>
                <button type="button" class="icon-btn is-danger" data-action="remove-editor-task" data-idx="${idx}" title="Quitar tarea">${ICONS.trash}</button>
              </div>
            `
              )
              .join('')}
          </div>

          <button type="button" class="btn btn-secondary btn-sm" style="margin-top:10px;width:100%" data-action="add-editor-task">
            ${ICONS.plus}<span>Añadir tarea</span>
          </button>

          ${editor.error ? `<div class="form-error" role="alert">${escapeHtml(editor.error)}</div>` : ''}
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary btn-sm" data-action="close-modal">Cancelar</button>
          <button type="button" class="btn btn-primary btn-sm" data-action="save-equipment" ${editor.saving ? 'disabled' : ''}>
            ${editor.saving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear equipo'}
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderUsersModal(state) {
  const users = state.usersModal.list || DEFAULT_ACCOUNTS;
  const isFirebase = state.connStatus.mode === 'firestore';
  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="users-modal-title">
        <div class="modal-head">
          <div>
            <h3 id="users-modal-title" class="modal-title">Usuarios y contraseñas</h3>
            <p class="modal-sub">Permisos separados para Propietario y Colaborador.</p>
          </div>
          <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar">${ICONS.x}</button>
        </div>

        <div class="modal-body" style="display:flex;flex-direction:column;gap:12px">
          ${users
            .map(
              (u) => `
            <div class="user-row-card">
              <div class="user-row-head">
                <div>
                  <div class="user-row-name">${escapeHtml(u.displayName)}</div>
                  <div class="user-row-meta mono">usuario: ${escapeHtml(u.username)} · ${escapeHtml(u.email || `${u.username}@imprenta.local`)}</div>
                </div>
                <span class="meta-pill ${u.role === 'owner' ? 'is-accent' : ''}">${escapeHtml(u.roleLabel)}</span>
              </div>
              <div class="user-row-form">
                <input
                  type="password"
                  class="input"
                  data-pwd-user="${escapeHtml(u.username)}"
                  placeholder="Nueva contraseña (mín. 4 caracteres)"
                />
                <button type="button" class="btn btn-primary btn-sm" data-action="update-user-password" data-user="${escapeHtml(u.username)}">
                  Guardar
                </button>
              </div>
            </div>
          `
            )
            .join('')}

          <div class="notice-bar" style="margin:0;flex-direction:column;align-items:flex-start;gap:4px">
            <strong>¿Cómo funciona en ${isFirebase ? 'Firebase Authentication' : 'Modo Local'}?</strong>
            <span>
              ${
                isFirebase
                  ? 'Para cambiar contraseñas de cuentas reales de Firebase Auth, edítalas desde Firebase Console → Authentication → Users.'
                  : 'Las contraseñas locales se almacenan con hash SHA-256 en este navegador. Al conectar Firebase Auth, usa los correos alonso@imprenta.local y manuel@imprenta.local.'
              }
            </span>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary btn-sm" data-action="close-modal">Cerrar</button>
        </div>
      </div>
    </div>
  `;
}

export function renderFirebaseModal(state) {
  const isConnected = state.connStatus.mode === 'firestore';
  const currentConfigText = state.firebaseModal.configText;
  const rulesSnippet = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() { return request.auth != null; }
    function isOwner() {
      return isSignedIn() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'owner';
    }
    match /users/{uid} {
      allow read: if isSignedIn() && (request.auth.uid == uid || isOwner());
      allow write: if isOwner();
    }
    match /equipment/{equipmentId} {
      allow read: if isSignedIn();
      allow write: if isOwner();
    }
    match /maintenance_logs/{logId} {
      allow read, update, delete: if isOwner();
      allow create: if isSignedIn();
    }
  }
}`;

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="fb-modal-title">
        <div class="modal-head">
          <div>
            <h3 id="fb-modal-title" class="modal-title">Firebase Cloud Firestore</h3>
            <p class="modal-sub">
              Estado actual: <strong style="color:${isConnected ? 'var(--ok-text)' : 'var(--accent-text)'}">${isConnected ? `Conectado a ${escapeHtml(state.connStatus.projectId)}` : 'Modo Local'}</strong>
            </p>
          </div>
          <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar">${ICONS.x}</button>
        </div>

        <div class="modal-body">
          <p style="margin:0 0 12px;font-size:13px;color:var(--text-muted);line-height:1.5">
            Pega el objeto <code class="mono">firebaseConfig</code> de tu proyecto en Firebase Console. Activa <strong>Authentication (Email/Password)</strong> y crea las colecciones <code class="mono">users</code>, <code class="mono">equipment</code> y <code class="mono">maintenance_logs</code>.
          </p>

          <label class="field-label" for="firebase-config-textarea">Configuración firebaseConfig (JSON o JS)</label>
          <textarea
            id="firebase-config-textarea"
            class="textarea mono"
            style="min-height:140px;font-size:12.5px"
            placeholder='{
  "apiKey": "AIzaSy...",
  "authDomain": "tu-proyecto.firebaseapp.com",
  "projectId": "tu-proyecto",
  "storageBucket": "tu-proyecto.appspot.com",
  "messagingSenderId": "1234567890",
  "appId": "1:1234567890:web:..."
}'
          >${escapeHtml(currentConfigText)}</textarea>

          ${state.firebaseModal.error ? `<div class="form-error" role="alert">${escapeHtml(state.firebaseModal.error)}</div>` : ''}
          ${state.connStatus.error ? `<div class="form-error" role="alert">${escapeHtml(state.connStatus.error)}</div>` : ''}

          <div class="divider"></div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <span class="field-label" style="margin:0">Reglas por rol (firestore.rules)</span>
            <button type="button" class="text-action" data-action="copy-rules">Copiar reglas</button>
          </div>
          <pre class="code-block">${escapeHtml(rulesSnippet)}</pre>
        </div>

        <div class="modal-footer" style="justify-content:space-between">
          <div>
            ${
              isConnected && state.connStatus.source !== 'env'
                ? `<button type="button" class="btn btn-danger btn-sm" data-action="disconnect-firebase">Desconectar</button>`
                : isConnected
                  ? `<button type="button" class="btn btn-secondary btn-sm" data-action="seed-firestore">Cargar equipos base</button>`
                  : ''
            }
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-secondary btn-sm" data-action="close-modal">Cerrar</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="save-firebase" ${state.firebaseModal.testing ? 'disabled' : ''}>
              ${state.firebaseModal.testing ? 'Probando...' : 'Probar y conectar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderToasts(toasts) {
  if (!toasts.length) return '';
  return `
    <div class="toast-container" aria-live="polite">
      ${toasts
        .map(
          (t) => `<div class="toast is-${escapeHtml(t.type || 'ok')}">${escapeHtml(t.message)}</div>`
        )
        .join('')}
    </div>
  `;
}

export function renderFooter() {
  return `
    <footer class="app-footer">
      <img src="./logo-emblem.png" alt="Space Marketing" class="footer-logo-img" />
      <span>Space Marketing · Control interno de mantenimiento</span>
    </footer>
  `;
}
