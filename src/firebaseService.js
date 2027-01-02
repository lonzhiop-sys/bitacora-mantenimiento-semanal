import { initializeApp, deleteApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { INITIAL_EQUIPMENT, createDemoLogs } from './seedData.js';

const STORAGE_KEYS = {
  firebaseConfig: 'bitacora_ms_firebase_config_v1',
  equipment: 'bitacora_ms_equipment_v1',
  logs: 'bitacora_ms_logs_v1',
};

export const DEFAULT_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBKO1YxntweNDdlqJciBwU4lF0GDj3EVPY',
  authDomain: 'bitacora-mantenimiento-semanal.firebaseapp.com',
  databaseURL: 'https://bitacora-mantenimiento-semanal-default-rtdb.firebaseio.com',
  projectId: 'bitacora-mantenimiento-semanal',
  storageBucket: 'bitacora-mantenimiento-semanal.firebasestorage.app',
  messagingSenderId: '977862303620',
  appId: '1:977862303620:web:2514997d8f620244c947d1',
  measurementId: 'G-GV4X2LBXTM',
};

const EQUIPMENT_COLLECTION = 'equipment';
const LOGS_COLLECTION = 'maintenance_logs';

function readEnvConfig() {
  const env = import.meta.env || {};
  const config = {
    apiKey: env.VITE_FIREBASE_API_KEY || '',
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: env.VITE_FIREBASE_APP_ID || '',
  };
  return isConfigComplete(config) ? config : null;
}

export function isConfigComplete(config) {
  return Boolean(
    config &&
      typeof config === 'object' &&
      config.apiKey?.trim() &&
      config.projectId?.trim() &&
      config.appId?.trim()
  );
}

export function parseFirebaseConfigInput(rawText) {
  if (!rawText || !rawText.trim()) {
    throw new Error('Pega el objeto de configuración de Firebase.');
  }

  let text = rawText.trim();

  // Attempt strict JSON parse first
  try {
    const parsed = JSON.parse(text);
    if (isConfigComplete(parsed)) return normalizeConfig(parsed);
  } catch {
    // Fall through to JS object literal extraction
  }

  // Extract from pasted `const firebaseConfig = { ... };`
  const match = text.match(/\{[\s\S]*\}/);
  if (match) {
    const body = match[0]
      .replace(/\/\/.*$/gm, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
      .replace(/'/g, '"')
      .replace(/,\s*}/g, '}');
    try {
      const parsed = JSON.parse(body);
      if (isConfigComplete(parsed)) return normalizeConfig(parsed);
    } catch {
      // Handled below
    }
  }

  throw new Error(
    'No se pudo leer la configuración. Asegúrate de incluir al menos apiKey, projectId y appId.'
  );
}

function normalizeConfig(config) {
  return {
    apiKey: String(config.apiKey || '').trim(),
    authDomain: String(config.authDomain || `${config.projectId}.firebaseapp.com`).trim(),
    projectId: String(config.projectId || '').trim(),
    storageBucket: String(config.storageBucket || '').trim(),
    messagingSenderId: String(config.messagingSenderId || '').trim(),
    appId: String(config.appId || '').trim(),
  };
}

export function getSavedFirebaseConfig() {
  const fromEnv = readEnvConfig();
  if (fromEnv) return { config: fromEnv, source: 'env' };

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.firebaseConfig);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isConfigComplete(parsed)) {
        return { config: normalizeConfig(parsed), source: 'local' };
      }
    }
  } catch {
    // Ignore and fall back to default project config
  }

  if (isConfigComplete(DEFAULT_FIREBASE_CONFIG)) {
    return { config: normalizeConfig(DEFAULT_FIREBASE_CONFIG), source: 'default' };
  }
  return null;
}

export function saveFirebaseConfig(config) {
  const normalized = normalizeConfig(config);
  if (!isConfigComplete(normalized)) {
    throw new Error('Faltan campos obligatorios (apiKey, projectId, appId).');
  }
  localStorage.setItem(STORAGE_KEYS.firebaseConfig, JSON.stringify(normalized));
  return normalized;
}

export function clearFirebaseConfig() {
  localStorage.removeItem(STORAGE_KEYS.firebaseConfig);
}

function loadLocalEquipment() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.equipment);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to seed
  }
  const seeded = INITIAL_EQUIPMENT.map((item) => ({ ...item, tasks: item.tasks.map((t) => ({ ...t })) }));
  localStorage.setItem(STORAGE_KEYS.equipment, JSON.stringify(seeded));
  return seeded;
}

function saveLocalEquipment(list) {
  localStorage.setItem(STORAGE_KEYS.equipment, JSON.stringify(list));
}

function loadLocalLogs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.logs);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to demo seed
  }
  const demo = createDemoLogs();
  localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(demo));
  return demo;
}

function saveLocalLogs(list) {
  localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(list));
}

function toIsoDate(value) {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  if (typeof value.toDate === 'function') return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  return new Date().toISOString();
}

function sortEquipment(list) {
  return [...list].sort((a, b) => {
    const orderA = typeof a.order === 'number' ? a.order : 999;
    const orderB = typeof b.order === 'number' ? b.order : 999;
    if (orderA !== orderB) return orderA - orderB;
    return String(a.name || '').localeCompare(String(b.name || ''), 'es');
  });
}

function sortLogs(list) {
  return [...list].sort((a, b) => {
    const tA = new Date(a.performedAt || a.createdAt || 0).getTime();
    const tB = new Date(b.performedAt || b.createdAt || 0).getTime();
    return tB - tA;
  });
}

export class BitacoraDataService {
  constructor() {
    this.mode = 'local'; // 'firestore' | 'local'
    this.configSource = null;
    this.firebaseConfig = null;
    this.app = null;
    this.db = null;
    this.unsubscribers = [];
    this.onDataChange = null;
    this.onStatusChange = null;
    this.localEquipment = [];
    this.localLogs = [];
  }

  async init({ onDataChange, onStatusChange }) {
    this.onDataChange = onDataChange;
    this.onStatusChange = onStatusChange;

    this.detachListeners();
    await this.teardownFirebaseApp();

    const saved = getSavedFirebaseConfig();
    if (saved) {
      try {
        this.emitStatus({
          mode: 'connecting',
          projectId: saved.config.projectId,
          message: 'Conectando a Firebase...',
        });
        this.app = initializeApp(saved.config, 'bitacora-ms-app');
        this.db = getFirestore(this.app);
        this.firebaseConfig = saved.config;
        this.configSource = saved.source;
        this.mode = 'firestore';
        this.emitStatus({
          mode: 'firestore',
          projectId: saved.config.projectId,
          source: saved.source,
          message: `Listo para sincronizar con ${saved.config.projectId}`,
        });
        return;
      } catch (err) {
        console.error('Error iniciando Firebase:', err);
        await this.teardownFirebaseApp();
        this.mode = 'local';
        this.emitStatus({
          mode: 'local',
          error: err.message || 'No se pudo inicializar Firebase.',
          message: 'Modo Local (error al iniciar Firebase)',
        });
      }
    } else {
      this.mode = 'local';
      this.emitStatus({
        mode: 'local',
        message: 'Modo Local (Firestore pendiente)',
      });
    }

    this.localEquipment = sortEquipment(loadLocalEquipment());
    this.localLogs = sortLogs(loadLocalLogs());
    this.emitData({
      equipment: this.localEquipment,
      logs: this.localLogs,
    });
  }

  async startFirestoreSync() {
    if (this.mode !== 'firestore' || !this.db) return;
    this.detachListeners();
    try {
      const eqSnap = await getDocs(collection(this.db, EQUIPMENT_COLLECTION));
      if (eqSnap.empty) {
        await this.seedInitialEquipmentToFirestore();
      }
      this.subscribeFirestore();
      this.emitStatus({
        mode: 'firestore',
        projectId: this.firebaseConfig?.projectId,
        source: this.configSource,
        message: `Conectado a ${this.firebaseConfig?.projectId}`,
      });
    } catch (err) {
      console.error('Error sincronizando Firestore:', err);
      this.emitStatus({
        mode: 'firestore',
        projectId: this.firebaseConfig?.projectId,
        source: this.configSource,
        error: err.message || 'Error leyendo Cloud Firestore.',
      });
    }
  }

  stopFirestoreSync() {
    this.detachListeners();
    this.emitData({ equipment: [], logs: [] });
  }

  subscribeFirestore() {
    let latestEquipment = [];
    let latestLogs = [];

    const eqRef = collection(this.db, EQUIPMENT_COLLECTION);
    const logsQuery = query(collection(this.db, LOGS_COLLECTION), orderBy('performedAt', 'desc'));

    const unsubEq = onSnapshot(
      eqRef,
      (snapshot) => {
        latestEquipment = sortEquipment(
          snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }))
        );
        this.emitData({ equipment: latestEquipment, logs: latestLogs });
      },
      (err) => {
        if (err?.code === 'permission-denied') return;
        console.error('Error escuchando equipos:', err);
        this.emitStatus({
          mode: 'firestore',
          projectId: this.firebaseConfig?.projectId,
          error: `Error leyendo colección equipment: ${err.message}`,
        });
      }
    );

    const unsubLogs = onSnapshot(
      logsQuery,
      (snapshot) => {
        latestLogs = sortLogs(
          snapshot.docs.map((docSnap) => {
            const data = docSnap.data();
            return {
              id: docSnap.id,
              ...data,
              performedAt: toIsoDate(data.performedAt),
              createdAt: toIsoDate(data.createdAt),
            };
          })
        );
        this.emitData({ equipment: latestEquipment, logs: latestLogs });
      },
      (err) => {
        if (err?.code === 'permission-denied') {
          latestLogs = [];
          this.emitData({ equipment: latestEquipment, logs: latestLogs });
          return;
        }
        console.error('Error escuchando registros:', err);
        this.emitStatus({
          mode: 'firestore',
          projectId: this.firebaseConfig?.projectId,
          error: `Error leyendo colección maintenance_logs: ${err.message}`,
        });
      }
    );

    this.unsubscribers = [unsubEq, unsubLogs];
  }

  async seedInitialEquipmentToFirestore() {
    if (!this.db) throw new Error('Firestore no está conectado.');
    const batch = writeBatch(this.db);
    for (const item of INITIAL_EQUIPMENT) {
      const ref = doc(this.db, EQUIPMENT_COLLECTION, item.id);
      batch.set(ref, {
        name: item.name,
        category: item.category,
        frequency: item.frequency,
        active: item.active,
        order: item.order,
        notes: item.notes || '',
        tasks: item.tasks,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  }

  async testConnection(config) {
    const normalized = normalizeConfig(config);
    const probeName = `bitacora-probe-${Date.now()}`;
    const tempApp = initializeApp(normalized, probeName);
    try {
      const tempDb = getFirestore(tempApp);
      await getDocs(collection(tempDb, EQUIPMENT_COLLECTION));
      return { ok: true, projectId: normalized.projectId };
    } catch (err) {
      if (err?.code === 'permission-denied') {
        return { ok: true, projectId: normalized.projectId };
      }
      throw err;
    } finally {
      await deleteApp(tempApp);
    }
  }

  async saveLog(logPayload) {
    const record = {
      equipmentId: logPayload.equipmentId,
      equipmentName: logPayload.equipmentName,
      equipmentCategory: logPayload.equipmentCategory || '',
      technicianRole: logPayload.technicianRole,
      technicianName: logPayload.technicianName,
      frequency: logPayload.frequency,
      weekKey: logPayload.weekKey,
      performedAt: logPayload.performedAt || new Date().toISOString(),
      tasks: logPayload.tasks,
      completedCount: logPayload.tasks.filter((t) => t.completed).length,
      totalCount: logPayload.tasks.length,
      hasAnomaly: Boolean(logPayload.hasAnomaly),
      anomalyDescription: logPayload.hasAnomaly ? String(logPayload.anomalyDescription || '').trim() : '',
    };

    if (this.mode === 'firestore' && this.db) {
      const docRef = await addDoc(collection(this.db, LOGS_COLLECTION), {
        ...record,
        createdAt: serverTimestamp(),
      });
      return { id: docRef.id, ...record };
    }

    const localRecord = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...record,
      createdAt: new Date().toISOString(),
    };
    this.localLogs = sortLogs([localRecord, ...this.localLogs]);
    saveLocalLogs(this.localLogs);
    this.emitData({ equipment: this.localEquipment, logs: this.localLogs });
    return localRecord;
  }

  async deleteLog(logId) {
    if (this.mode === 'firestore' && this.db) {
      await deleteDoc(doc(this.db, LOGS_COLLECTION, logId));
      return;
    }

    this.localLogs = this.localLogs.filter((l) => l.id !== logId);
    saveLocalLogs(this.localLogs);
    this.emitData({ equipment: this.localEquipment, logs: this.localLogs });
  }

  async clearDemoLogs() {
    if (this.mode !== 'local') return;
    this.localLogs = this.localLogs.filter((l) => !l.isDemo);
    saveLocalLogs(this.localLogs);
    this.emitData({ equipment: this.localEquipment, logs: this.localLogs });
  }

  async createEquipment(equipmentPayload) {
    const cleanTasks = (equipmentPayload.tasks || [])
      .map((t, idx) => ({
        id: t.id || `t${idx + 1}-${Date.now().toString(36).slice(-3)}`,
        label: String(t.label || '').trim(),
      }))
      .filter((t) => t.label.length > 0);

    const baseId = String(equipmentPayload.name || 'equipo')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 36);
    const id = `${baseId || 'equipo'}-${Date.now().toString(36).slice(-4)}`;

    const record = {
      name: String(equipmentPayload.name || '').trim(),
      category: String(equipmentPayload.category || 'Otro').trim(),
      frequency: String(equipmentPayload.frequency || 'Mantenimiento Semanal').trim(),
      notes: String(equipmentPayload.notes || '').trim(),
      active: true,
      order: typeof equipmentPayload.order === 'number' ? equipmentPayload.order : 99,
      tasks: cleanTasks,
    };

    if (this.mode === 'firestore' && this.db) {
      await setDoc(doc(this.db, EQUIPMENT_COLLECTION, id), {
        ...record,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id, ...record };
    }

    const localRecord = { id, ...record };
    this.localEquipment = sortEquipment([...this.localEquipment, localRecord]);
    saveLocalEquipment(this.localEquipment);
    this.emitData({ equipment: this.localEquipment, logs: this.localLogs });
    return localRecord;
  }

  async updateEquipment(equipmentId, updates) {
    const cleanTasks = (updates.tasks || [])
      .map((t, idx) => ({
        id: t.id || `t${idx + 1}-${Date.now().toString(36).slice(-3)}`,
        label: String(t.label || '').trim(),
      }))
      .filter((t) => t.label.length > 0);

    const payload = {
      name: String(updates.name || '').trim(),
      category: String(updates.category || 'Otro').trim(),
      frequency: String(updates.frequency || 'Mantenimiento Semanal').trim(),
      notes: String(updates.notes || '').trim(),
      active: updates.active !== false,
      tasks: cleanTasks,
    };

    if (this.mode === 'firestore' && this.db) {
      await updateDoc(doc(this.db, EQUIPMENT_COLLECTION, equipmentId), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      return { id: equipmentId, ...payload };
    }

    this.localEquipment = sortEquipment(
      this.localEquipment.map((item) => (item.id === equipmentId ? { ...item, ...payload } : item))
    );
    saveLocalEquipment(this.localEquipment);
    this.emitData({ equipment: this.localEquipment, logs: this.localLogs });
    return { id: equipmentId, ...payload };
  }

  async deleteEquipment(equipmentId) {
    if (this.mode === 'firestore' && this.db) {
      await deleteDoc(doc(this.db, EQUIPMENT_COLLECTION, equipmentId));
      return;
    }

    this.localEquipment = this.localEquipment.filter((item) => item.id !== equipmentId);
    saveLocalEquipment(this.localEquipment);
    this.emitData({ equipment: this.localEquipment, logs: this.localLogs });
  }

  detachListeners() {
    for (const unsub of this.unsubscribers) {
      try {
        unsub();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.unsubscribers = [];
  }

  async teardownFirebaseApp() {
    if (this.app) {
      try {
        await deleteApp(this.app);
      } catch {
        // Ignore
      }
    }
    this.app = null;
    this.db = null;
    this.firebaseConfig = null;
    this.configSource = null;

    // Clean any lingering named app instance
    const existing = getApps().find((a) => a.name === 'bitacora-ms-app');
    if (existing) {
      try {
        await deleteApp(existing);
      } catch {
        // Ignore
      }
    }
  }

  emitData(payload) {
    if (typeof this.onDataChange === 'function') {
      this.onDataChange(payload);
    }
  }

  emitStatus(payload) {
    if (typeof this.onStatusChange === 'function') {
      this.onStatusChange(payload);
    }
  }
}
