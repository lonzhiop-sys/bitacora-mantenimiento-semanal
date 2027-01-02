import './styles.css';
import {
  BitacoraAuthService,
  DEFAULT_ACCOUNTS,
  isOwner,
} from './authService.js';
import {
  BitacoraDataService,
  clearFirebaseConfig,
  getSavedFirebaseConfig,
  parseFirebaseConfigInput,
  saveFirebaseConfig,
} from './firebaseService.js';
import { FREQUENCY_LABEL, getWeekInfo } from './seedData.js';
import {
  buildPerformedIso,
  formatDateTimeEs,
  renderChecklistView,
  renderEquipmentModal,
  renderEquipmentView,
  renderFirebaseModal,
  renderFooter,
  renderHeader,
  renderLogDetailModal,
  renderLoginView,
  renderMobileNav,
  renderOwnerView,
  renderToasts,
  renderUsersModal,
  todayInputValue,
} from './ui.js';

const service = new BitacoraDataService();
const authService = new BitacoraAuthService();

const state = {
  session: null,
  login: {
    username: '',
    password: '',
    showPassword: false,
    error: '',
    loading: false,
  },
  tab: 'checklist', // 'owner' | 'checklist' | 'equipment'
  equipment: [],
  logs: [],
  connStatus: { mode: 'local', message: 'Iniciando...' },
  form: {
    equipmentId: '',
    technicianRole: 'Manuel',
    otherTechnicianName: '',
    date: todayInputValue(),
    checkedTaskIds: new Set(),
    hasAnomaly: false,
    anomalyDescription: '',
    error: '',
    submitting: false,
  },
  filters: {
    search: '',
    equipmentId: 'all',
    technician: 'all',
    onlyAnomalies: false,
    mobileOpen: false,
  },
  modal: null, // null | { type: 'log-detail', logId } | { type: 'equipment' } | { type: 'firebase' } | { type: 'users' }
  equipmentEditor: null,
  usersModal: {
    list: [],
  },
  firebaseModal: {
    configText: '',
    testing: false,
    error: '',
  },
  toasts: [],
};

const appEl = document.getElementById('app');

function pushToast(message, type = 'ok') {
  const id = Date.now() + Math.random();
  state.toasts = [...state.toasts, { id, message, type }];
  render();
  setTimeout(() => {
    state.toasts = state.toasts.filter((t) => t.id !== id);
    render();
  }, 3400);
}

function applySessionDefaults(session) {
  state.session = session;
  state.modal = null;
  state.equipmentEditor = null;
  if (!session) return;

  if (isOwner(session)) {
    state.tab = 'owner';
    state.form.technicianRole = 'Alonso';
  } else {
    state.tab = 'checklist';
    state.form.technicianRole = 'Manuel';
  }
}

function enforcePermissions() {
  if (!state.session) return;
  if (!isOwner(state.session)) {
    state.tab = 'checklist';
    if (state.modal && state.modal.type !== null) {
      state.modal = null;
      state.equipmentEditor = null;
    }
  }
}

function ensureSelectedEquipment() {
  const active = state.equipment.filter((e) => e.active !== false);
  if (active.length === 0) {
    state.form.equipmentId = '';
    return;
  }
  const exists = active.some((e) => e.id === state.form.equipmentId);
  if (!exists) {
    state.form.equipmentId = active[0].id;
    state.form.checkedTaskIds = new Set();
  }
}

function getSelectedEquipment() {
  return state.equipment.find((e) => e.id === state.form.equipmentId && e.active !== false) || null;
}

function render() {
  const activeId = document.activeElement?.id || null;
  const selStart = document.activeElement?.selectionStart ?? null;
  const selEnd = document.activeElement?.selectionEnd ?? null;

  if (!state.session) {
    appEl.innerHTML = `${renderLoginView(state)}${renderToasts(state.toasts)}`;
    if (activeId) {
      const el = document.getElementById(activeId);
      if (el) {
        el.focus();
        if (typeof selStart === 'number' && typeof selEnd === 'number' && typeof el.setSelectionRange === 'function') {
          try {
            el.setSelectionRange(selStart, selEnd);
          } catch {
            // Ignore
          }
        }
      }
    }
    return;
  }

  enforcePermissions();
  ensureSelectedEquipment();

  const owner = isOwner(state.session);
  let mainHtml = '';
  if (owner && state.tab === 'owner') mainHtml = renderOwnerView(state);
  else if (owner && state.tab === 'equipment') mainHtml = renderEquipmentView(state);
  else mainHtml = renderChecklistView(state);

  let modalHtml = '';
  if (owner) {
    if (state.modal?.type === 'log-detail') {
      const log = state.logs.find((l) => l.id === state.modal.logId);
      modalHtml = renderLogDetailModal(log);
    } else if (state.modal?.type === 'equipment') {
      modalHtml = renderEquipmentModal(state.equipmentEditor, state.equipment);
    } else if (state.modal?.type === 'firebase') {
      modalHtml = renderFirebaseModal(state);
    } else if (state.modal?.type === 'users') {
      modalHtml = renderUsersModal(state);
    }
  }

  appEl.innerHTML = `
    <div class="app-shell">
      ${renderHeader(state)}
      <main class="app-main ${owner ? '' : 'is-collab'}">${mainHtml}${renderFooter()}</main>
      ${renderMobileNav(state)}
      ${modalHtml}
      ${renderToasts(state.toasts)}
    </div>
  `;

  if (activeId) {
    const el = document.getElementById(activeId);
    if (el) {
      el.focus();
      if (typeof selStart === 'number' && typeof selEnd === 'number' && typeof el.setSelectionRange === 'function') {
        try {
          el.setSelectionRange(selStart, selEnd);
        } catch {
          // Ignore non-text inputs
        }
      }
    }
  }
}

function openEquipmentEditor(equipmentId = null) {
  if (!isOwner(state.session)) return;
  if (equipmentId) {
    const eq = state.equipment.find((e) => e.id === equipmentId);
    if (!eq) return;
    state.equipmentEditor = {
      id: eq.id,
      name: eq.name || '',
      category: eq.category || 'Otro',
      frequency: eq.frequency || FREQUENCY_LABEL,
      tasks: (eq.tasks || []).map((t) => ({ id: t.id, label: t.label })),
      error: '',
      saving: false,
    };
  } else {
    state.equipmentEditor = {
      id: null,
      name: '',
      category: 'Plotter Ecosolvente',
      frequency: FREQUENCY_LABEL,
      tasks: [{ id: `t1-${Date.now().toString(36).slice(-3)}`, label: '' }],
      error: '',
      saving: false,
    };
  }
  state.modal = { type: 'equipment' };
  render();
}

function exportCsv() {
  if (!isOwner(state.session)) return;
  const q = state.filters.search.trim().toLowerCase();
  const rows = state.logs.filter((log) => {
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
      const hay = [log.equipmentName, log.technicianName, log.anomalyDescription, formatDateTimeEs(log.performedAt), log.weekKey]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const headers = [
    'Fecha',
    'Semana',
    'Equipo',
    'Responsable',
    'Frecuencia',
    'Completadas',
    'Total',
    'Presenta Anomalía',
    'Descripción Anomalía',
    'Tareas Realizadas',
    'Tareas Pendientes',
  ];

  const lines = [
    headers.map(csvCell).join(','),
    ...rows.map((log) => {
      const doneList = (log.tasks || []).filter((t) => t.completed).map((t) => t.label).join(' | ');
      const missList = (log.tasks || []).filter((t) => !t.completed).map((t) => t.label).join(' | ');
      return [
        formatDateTimeEs(log.performedAt),
        log.weekKey,
        log.equipmentName,
        log.technicianName,
        log.frequency || FREQUENCY_LABEL,
        log.completedCount ?? (log.tasks || []).filter((t) => t.completed).length,
        log.totalCount ?? (log.tasks || []).length,
        log.hasAnomaly ? 'Sí' : 'No',
        log.anomalyDescription || '',
        doneList,
        missList,
      ]
        .map(csvCell)
        .join(',');
    }),
  ];

  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bitacora-mantenimiento-${todayInputValue()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  pushToast(`CSV exportado (${rows.length} registros)`);
}

async function handleLoginSubmit() {
  state.login.error = '';
  state.login.loading = true;
  render();

  try {
    const session = await authService.login(state.login.username, state.login.password);
    state.login = { username: '', password: '', showPassword: false, error: '', loading: false };
    applySessionDefaults(session);
    pushToast(`Bienvenido, ${session.displayName} (${session.roleLabel})`);
    if (service.mode === 'firestore') {
      await service.startFirestoreSync();
    }
    render();
  } catch (err) {
    state.login.loading = false;
    state.login.error = err.message || 'No se pudo iniciar sesión.';
    render();
  }
}

async function handleMaintenanceSubmit() {
  const eq = getSelectedEquipment();
  if (!eq) {
    state.form.error = 'Selecciona un equipo válido.';
    render();
    return;
  }

  const techName =
    state.form.technicianRole === 'Otro'
      ? state.form.otherTechnicianName.trim()
      : state.form.technicianRole;

  if (!techName) {
    state.form.error = 'Escribe el nombre del colaborador en el campo "Otro".';
    render();
    document.getElementById('other-tech-input')?.focus();
    return;
  }

  const tasks = (eq.tasks || []).map((t) => ({
    id: t.id,
    label: t.label,
    completed: state.form.checkedTaskIds.has(t.id),
  }));

  if (!tasks.some((t) => t.completed)) {
    state.form.error = 'Marca al menos una tarea realizada antes de guardar la bitácora.';
    render();
    return;
  }

  if (state.form.hasAnomaly && !state.form.anomalyDescription.trim()) {
    state.form.error = 'Describe la anomalía detectada antes de guardar.';
    render();
    document.getElementById('anomaly-text-input')?.focus();
    return;
  }

  const performedAt = buildPerformedIso(state.form.date);
  const weekInfo = getWeekInfo(performedAt);

  state.form.error = '';
  state.form.submitting = true;
  render();

  try {
    await service.saveLog({
      equipmentId: eq.id,
      equipmentName: eq.name,
      equipmentCategory: eq.category || '',
      technicianRole: state.form.technicianRole,
      technicianName: techName,
      frequency: eq.frequency || FREQUENCY_LABEL,
      weekKey: weekInfo.weekKey,
      performedAt,
      tasks,
      hasAnomaly: state.form.hasAnomaly,
      anomalyDescription: state.form.anomalyDescription.trim(),
    });

    state.form.checkedTaskIds = new Set();
    state.form.hasAnomaly = false;
    state.form.anomalyDescription = '';
    state.form.submitting = false;
    state.form.error = '';

    pushToast(`Bitácora guardada: ${eq.name}`, 'ok');
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    console.error(err);
    state.form.submitting = false;
    state.form.error = `No se pudo guardar: ${err.message || 'error desconocido'}`;
    render();
  }
}

async function handleSaveEquipment() {
  if (!isOwner(state.session)) return;
  const editor = state.equipmentEditor;
  if (!editor) return;

  const cleanName = editor.name.trim();
  const cleanTasks = editor.tasks.map((t) => ({ ...t, label: t.label.trim() })).filter((t) => t.label);

  if (!cleanName) {
    editor.error = 'Escribe el nombre del equipo.';
    render();
    return;
  }
  if (cleanTasks.length === 0) {
    editor.error = 'Añade al menos una tarea de mantenimiento.';
    render();
    return;
  }

  editor.error = '';
  editor.saving = true;
  render();

  try {
    if (editor.id) {
      await service.updateEquipment(editor.id, {
        name: cleanName,
        category: editor.category,
        frequency: editor.frequency || FREQUENCY_LABEL,
        tasks: cleanTasks,
        active: true,
      });
      pushToast(`Equipo actualizado: ${cleanName}`);
    } else {
      const created = await service.createEquipment({
        name: cleanName,
        category: editor.category,
        frequency: editor.frequency || FREQUENCY_LABEL,
        order: state.equipment.length + 1,
        tasks: cleanTasks,
      });
      state.form.equipmentId = created.id;
      state.form.checkedTaskIds = new Set();
      pushToast(`Equipo añadido: ${cleanName}`);
    }
    state.modal = null;
    state.equipmentEditor = null;
    render();
  } catch (err) {
    editor.saving = false;
    editor.error = `No se pudo guardar el equipo: ${err.message}`;
    render();
  }
}

async function handleSaveFirebaseConfig() {
  if (!isOwner(state.session)) return;
  state.firebaseModal.error = '';
  let parsed;
  try {
    parsed = parseFirebaseConfigInput(state.firebaseModal.configText);
  } catch (err) {
    state.firebaseModal.error = err.message;
    render();
    return;
  }

  state.firebaseModal.testing = true;
  render();

  try {
    await service.testConnection(parsed);
    saveFirebaseConfig(parsed);
    state.firebaseModal.testing = false;
    state.modal = null;
    await bootService();
    pushToast(`Conectado a Firestore (${parsed.projectId})`, 'ok');
  } catch (err) {
    state.firebaseModal.testing = false;
    state.firebaseModal.error = `Error conectando con Firestore: ${err.message}. Verifica las credenciales y las reglas.`;
    render();
  }
}

// Event Delegation
appEl.addEventListener('click', async (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;

  const action = target.dataset.action;

  if (action === 'close-modal-backdrop' && event.target !== target) return;

  // Login actions
  if (action === 'toggle-login-password') {
    state.login.showPassword = !state.login.showPassword;
    render();
    return;
  }

  if (action === 'fill-demo-login') {
    const acc = DEFAULT_ACCOUNTS.find((a) => a.username === target.dataset.user);
    if (acc) {
      state.login.username = acc.username;
      state.login.password = acc.defaultPassword;
      state.login.error = '';
      render();
    }
    return;
  }

  if (action === 'logout') {
    if (service.mode === 'firestore') {
      service.stopFirestoreSync();
    }
    await authService.logout();
    applySessionDefaults(null);
    state.login = { username: '', password: '', showPassword: false, error: '', loading: false };
    pushToast('Sesión cerrada', 'warn');
    return;
  }

  const ownerOnlyActions = new Set([
    'toggle-filters',
    'toggle-anomaly-filter',
    'reset-filters',
    'export-csv',
    'clear-demo-logs',
    'open-log-detail',
    'delete-log',
    'open-equipment-modal',
    'delete-equipment',
    'add-editor-task',
    'remove-editor-task',
    'move-editor-task',
    'save-equipment',
    'open-firebase',
    'save-firebase',
    'disconnect-firebase',
    'seed-firestore',
    'copy-rules',
    'open-users',
    'update-user-password',
  ]);

  if (ownerOnlyActions.has(action) && !isOwner(state.session)) {
    pushToast('Solo el Propietario (Alonso) tiene permiso para esta acción.', 'warn');
    return;
  }

  switch (action) {
    case 'set-tab':
      if (!isOwner(state.session) && target.dataset.tab !== 'checklist') return;
      state.tab = target.dataset.tab;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;

    case 'select-equipment':
      if (state.form.equipmentId !== target.dataset.id) {
        state.form.equipmentId = target.dataset.id;
        state.form.checkedTaskIds = new Set();
        state.form.error = '';
        render();
      }
      break;

    case 'quick-fill-equipment':
      state.form.equipmentId = target.dataset.id;
      state.form.checkedTaskIds = new Set();
      state.form.error = '';
      state.tab = 'checklist';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;

    case 'select-tech':
      state.form.technicianRole = target.dataset.tech;
      state.form.error = '';
      render();
      if (target.dataset.tech === 'Otro') {
        document.getElementById('other-tech-input')?.focus();
      }
      break;

    case 'toggle-task': {
      const taskId = target.dataset.taskId;
      if (state.form.checkedTaskIds.has(taskId)) {
        state.form.checkedTaskIds.delete(taskId);
      } else {
        state.form.checkedTaskIds.add(taskId);
      }
      state.form.error = '';
      render();
      break;
    }

    case 'check-all-tasks': {
      const eq = getSelectedEquipment();
      if (eq) {
        state.form.checkedTaskIds = new Set((eq.tasks || []).map((t) => t.id));
        state.form.error = '';
        render();
      }
      break;
    }

    case 'clear-all-tasks':
      state.form.checkedTaskIds = new Set();
      render();
      break;

    case 'set-anomaly':
      state.form.hasAnomaly = target.dataset.value === 'yes';
      if (!state.form.hasAnomaly) state.form.anomalyDescription = '';
      state.form.error = '';
      render();
      if (state.form.hasAnomaly) {
        document.getElementById('anomaly-text-input')?.focus();
      }
      break;

    case 'toggle-filters':
      state.filters.mobileOpen = !state.filters.mobileOpen;
      render();
      break;

    case 'toggle-anomaly-filter':
      state.filters.onlyAnomalies = !state.filters.onlyAnomalies;
      render();
      break;

    case 'reset-filters':
      state.filters = { search: '', equipmentId: 'all', technician: 'all', onlyAnomalies: false, mobileOpen: state.filters.mobileOpen };
      render();
      break;

    case 'export-csv':
      exportCsv();
      break;

    case 'clear-demo-logs':
      await service.clearDemoLogs();
      pushToast('Registros de ejemplo eliminados');
      break;

    case 'open-log-detail':
      state.modal = { type: 'log-detail', logId: target.dataset.id };
      render();
      break;

    case 'delete-log': {
      const logId = target.dataset.id;
      if (!window.confirm('¿Eliminar este registro de mantenimiento? Esta acción no se puede deshacer.')) return;
      try {
        await service.deleteLog(logId);
        state.modal = null;
        pushToast('Registro eliminado');
        render();
      } catch (err) {
        pushToast(`Error al eliminar: ${err.message}`, 'error');
      }
      break;
    }

    case 'open-equipment-modal':
      openEquipmentEditor(target.dataset.id || null);
      break;

    case 'delete-equipment': {
      const eq = state.equipment.find((e) => e.id === target.dataset.id);
      if (!eq) return;
      if (!window.confirm(`¿Eliminar el equipo "${eq.name}"? Los registros históricos existentes se conservarán.`)) return;
      try {
        await service.deleteEquipment(eq.id);
        pushToast(`Equipo eliminado: ${eq.name}`);
      } catch (err) {
        pushToast(`Error al eliminar: ${err.message}`, 'error');
      }
      break;
    }

    case 'add-editor-task':
      if (!state.equipmentEditor) return;
      state.equipmentEditor.tasks.push({
        id: `t${Date.now().toString(36)}-${state.equipmentEditor.tasks.length + 1}`,
        label: '',
      });
      render();
      break;

    case 'remove-editor-task': {
      if (!state.equipmentEditor) return;
      const idx = Number(target.dataset.idx);
      state.equipmentEditor.tasks.splice(idx, 1);
      render();
      break;
    }

    case 'move-editor-task': {
      if (!state.equipmentEditor) return;
      const idx = Number(target.dataset.idx);
      const dir = Number(target.dataset.dir);
      const next = idx + dir;
      if (next < 0 || next >= state.equipmentEditor.tasks.length) return;
      const arr = state.equipmentEditor.tasks;
      [arr[idx], arr[next]] = [arr[next], arr[idx]];
      render();
      break;
    }

    case 'save-equipment':
      await handleSaveEquipment();
      break;

    case 'open-users':
      state.usersModal.list = await authService.listLocalUsers();
      state.modal = { type: 'users' };
      render();
      break;

    case 'update-user-password': {
      const username = target.dataset.user;
      const input = appEl.querySelector(`input[data-pwd-user="${username}"]`);
      const nextPwd = input ? input.value : '';
      try {
        await authService.changeLocalPassword(username, nextPwd);
        if (input) input.value = '';
        pushToast(`Contraseña actualizada para ${username}`);
      } catch (err) {
        pushToast(err.message, 'error');
      }
      break;
    }

    case 'open-firebase': {
      const saved = getSavedFirebaseConfig();
      state.firebaseModal = {
        configText: saved ? JSON.stringify(saved.config, null, 2) : '',
        testing: false,
        error: '',
      };
      state.modal = { type: 'firebase' };
      render();
      break;
    }

    case 'save-firebase':
      await handleSaveFirebaseConfig();
      break;

    case 'disconnect-firebase':
      if (!window.confirm('¿Desconectar Firebase y volver al modo local en este navegador?')) return;
      clearFirebaseConfig();
      state.modal = null;
      await bootService();
      pushToast('Sesión de Firebase desconectada (Modo Local)', 'warn');
      break;

    case 'seed-firestore':
      try {
        await service.seedInitialEquipmentToFirestore();
        pushToast('Equipos iniciales cargados en Firestore');
      } catch (err) {
        pushToast(`Error cargando equipos: ${err.message}`, 'error');
      }
      break;

    case 'copy-rules': {
      const rules = `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    function isSignedIn() { return request.auth != null; }\n    function isOwner() {\n      return isSignedIn() && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'owner';\n    }\n    match /users/{uid} {\n      allow read: if isSignedIn() && (request.auth.uid == uid || isOwner());\n      allow write: if isOwner();\n    }\n    match /equipment/{equipmentId} {\n      allow read: if isSignedIn();\n      allow write: if isOwner();\n    }\n    match /maintenance_logs/{logId} {\n      allow read, update, delete: if isOwner();\n      allow create: if isSignedIn();\n    }\n  }\n}`;
      try {
        await navigator.clipboard.writeText(rules);
        pushToast('Reglas copiadas al portapapeles');
      } catch {
        pushToast('Copia manualmente el bloque de reglas', 'warn');
      }
      break;
    }

    case 'close-modal':
    case 'close-modal-backdrop':
      state.modal = null;
      state.equipmentEditor = null;
      render();
      break;

    default:
      break;
  }
});

appEl.addEventListener('submit', async (event) => {
  if (event.target.id === 'login-form') {
    event.preventDefault();
    await handleLoginSubmit();
  } else if (event.target.id === 'maintenance-form') {
    event.preventDefault();
    await handleMaintenanceSubmit();
  }
});

appEl.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'login-username') {
    state.login.username = el.value;
    state.login.error = '';
  } else if (el.id === 'login-password') {
    state.login.password = el.value;
    state.login.error = '';
  } else if (el.id === 'other-tech-input') {
    state.form.otherTechnicianName = el.value;
    state.form.error = '';
  } else if (el.id === 'anomaly-text-input') {
    state.form.anomalyDescription = el.value;
    state.form.error = '';
  } else if (el.id === 'log-date-input') {
    state.form.date = el.value;
    render();
  } else if (el.id === 'owner-search-input') {
    state.filters.search = el.value;
    render();
  } else if (el.id === 'eq-name-input' && state.equipmentEditor) {
    state.equipmentEditor.name = el.value;
  } else if (el.id === 'eq-freq-input' && state.equipmentEditor) {
    state.equipmentEditor.frequency = el.value;
  } else if (el.dataset.editorTaskIdx !== undefined && state.equipmentEditor) {
    const idx = Number(el.dataset.editorTaskIdx);
    if (state.equipmentEditor.tasks[idx]) {
      state.equipmentEditor.tasks[idx].label = el.value;
    }
  } else if (el.id === 'firebase-config-textarea') {
    state.firebaseModal.configText = el.value;
  }
});

appEl.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'filter-equipment') {
    state.filters.equipmentId = el.value;
    render();
  } else if (el.id === 'filter-tech') {
    state.filters.technician = el.value;
    render();
  } else if (el.id === 'eq-category-select' && state.equipmentEditor) {
    state.equipmentEditor.category = el.value;
  } else if (el.id === 'copy-tasks-select' && state.equipmentEditor && el.value) {
    const source = state.equipment.find((e) => e.id === el.value);
    if (source) {
      state.equipmentEditor.tasks = (source.tasks || []).map((t, idx) => ({
        id: `t${idx + 1}-${Date.now().toString(36).slice(-3)}`,
        label: t.label,
      }));
      pushToast(`Tareas copiadas de ${source.name}`);
      render();
    }
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.modal) {
    state.modal = null;
    state.equipmentEditor = null;
    render();
  }
});

async function bootService() {
  await service.init({
    onDataChange: ({ equipment, logs }) => {
      state.equipment = equipment;
      state.logs = logs;
      render();
    },
    onStatusChange: (status) => {
      state.connStatus = status;
      render();
    },
  });

  if (service.mode === 'firestore' && service.app && service.db) {
    authService.attachFirebase(service.app, service.db);
  } else {
    authService.detachFirebase();
  }

  authService.watchSession(async (session) => {
    if (session) {
      const wasSignedOut = !state.session;
      applySessionDefaults(session);
      if (service.mode === 'firestore') {
        await service.startFirestoreSync();
      }
      if (wasSignedOut) render();
    } else if (state.session) {
      if (service.mode === 'firestore') {
        service.stopFirestoreSync();
      }
      applySessionDefaults(null);
      render();
    }
  });
}

render();
bootService();
