import {
  getAuth,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const STORAGE_USERS_KEY = 'bitacora_ms_users_v1';
const STORAGE_SESSION_KEY = 'bitacora_ms_session_v1';
const DEFAULT_EMAIL_DOMAIN = 'imprenta.local';

// Usuarios iniciales del sistema
export const DEFAULT_ACCOUNTS = [
  {
    username: 'alonso',
    displayName: 'Alonso',
    role: 'owner', // Propietario
    roleLabel: 'Propietario',
    email: `alonso@${DEFAULT_EMAIL_DOMAIN}`,
    defaultPassword: 'alonso123',
  },
  {
    username: 'manuel',
    displayName: 'Manuel',
    role: 'collaborator', // Colaborador
    roleLabel: 'Colaborador',
    email: `manuel@${DEFAULT_EMAIL_DOMAIN}`,
    defaultPassword: 'manuel123',
  },
];

async function sha256(text) {
  const data = new TextEncoder().encode(`bitacora-ms::${text}`);
  if (window.crypto?.subtle?.digest) {
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback determinista simple si el contexto no expone subtle crypto
  let hash = 5381;
  const s = `bitacora-ms::${text}`;
  for (let i = 0; i < s.length; i += 1) {
    hash = (hash * 33) ^ s.charCodeAt(i);
  }
  return `fb-${(hash >>> 0).toString(16)}`;
}

function normalizeUsername(input) {
  return String(input || '')
    .trim()
    .toLowerCase();
}

function toAuthEmail(usernameOrEmail) {
  const clean = normalizeUsername(usernameOrEmail);
  if (clean.includes('@')) return clean;
  return `${clean}@${DEFAULT_EMAIL_DOMAIN}`;
}

export async function ensureLocalUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((u) => ({
          ...u,
          roleLabel: u.role === 'owner' ? 'Propietario' : 'Colaborador',
        }));
      }
    }
  } catch {
    // Re-seed below
  }

  const seeded = await Promise.all(
    DEFAULT_ACCOUNTS.map(async (acc) => ({
      username: acc.username,
      displayName: acc.displayName,
      role: acc.role,
      roleLabel: acc.roleLabel,
      email: acc.email,
      passwordHash: await sha256(acc.defaultPassword),
      updatedAt: new Date().toISOString(),
    }))
  );
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(seeded));
  return seeded;
}

export function getSavedSession() {
  try {
    const raw = localStorage.getItem(STORAGE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.username && parsed.role) {
      return {
        ...parsed,
        roleLabel: parsed.role === 'owner' ? 'Propietario' : 'Colaborador',
      };
    }
  } catch {
    return null;
  }
  return null;
}

function saveSession(session) {
  if (!session) {
    localStorage.removeItem(STORAGE_SESSION_KEY);
    return;
  }
  localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
}

function resolveRoleFallback(emailOrUsername) {
  const key = normalizeUsername(emailOrUsername).split('@')[0];
  if (key === 'alonso') {
    return { username: 'alonso', displayName: 'Alonso', role: 'owner', roleLabel: 'Propietario' };
  }
  if (key === 'manuel') {
    return { username: 'manuel', displayName: 'Manuel', role: 'collaborator', roleLabel: 'Colaborador' };
  }
  return {
    username: key || 'usuario',
    displayName: key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Usuario',
    role: 'collaborator',
    roleLabel: 'Colaborador',
  };
}

export class BitacoraAuthService {
  constructor() {
    this.auth = null;
    this.db = null;
    this.mode = 'local'; // 'local' | 'firebase'
    this.unsubAuth = null;
  }

  attachFirebase(app, db) {
    this.detachFirebase();
    if (app && db) {
      this.auth = getAuth(app);
      this.db = db;
      this.mode = 'firebase';
    } else {
      this.auth = null;
      this.db = null;
      this.mode = 'local';
    }
  }

  detachFirebase() {
    if (this.unsubAuth) {
      try {
        this.unsubAuth();
      } catch {
        // Ignore
      }
      this.unsubAuth = null;
    }
    this.auth = null;
    this.db = null;
    this.mode = 'local';
  }

  watchSession(callback) {
    if (this.mode === 'firebase' && this.auth) {
      this.unsubAuth = onAuthStateChanged(this.auth, async (fbUser) => {
        if (!fbUser) {
          // Allow local session fallback if user hasn't configured Firebase Auth users yet
          const local = getSavedSession();
          callback(local?.provider === 'local' ? local : null);
          return;
        }
        const profile = await this.fetchFirebaseProfile(fbUser);
        saveSession(profile);
        callback(profile);
      });
      return;
    }
    callback(getSavedSession());
  }

  async fetchFirebaseProfile(fbUser) {
    const fallback = resolveRoleFallback(fbUser.email || fbUser.uid);
    if (this.db) {
      try {
        const snap = await getDoc(doc(this.db, 'users', fbUser.uid));
        if (snap.exists()) {
          const data = snap.data();
          const isOwner = data.role === 'owner';
          return {
            uid: fbUser.uid,
            username: data.username || fallback.username,
            displayName: data.displayName || fallback.displayName,
            role: isOwner ? 'owner' : 'collaborator',
            roleLabel: isOwner ? 'Propietario' : 'Colaborador',
            email: fbUser.email || '',
            provider: 'firebase',
          };
        }
      } catch {
        // Fallback to username mapping
      }
    }
    return {
      uid: fbUser.uid,
      ...fallback,
      email: fbUser.email || '',
      provider: 'firebase',
    };
  }

  async login(usernameInput, passwordInput) {
    const username = normalizeUsername(usernameInput);
    const password = String(passwordInput || '');

    if (!username || !password) {
      throw new Error('Ingresa tu usuario y contraseña.');
    }

    // 1. Si Firebase está conectado, intentar primero Firebase Auth
    if (this.mode === 'firebase' && this.auth) {
      const email = toAuthEmail(username);
      try {
        const cred = await signInWithEmailAndPassword(this.auth, email, password);
        const profile = await this.fetchFirebaseProfile(cred.user);
        saveSession(profile);
        return profile;
      } catch (err) {
        const code = err?.code || '';
        // Si Firebase Auth aún no tiene usuarios creados o no está habilitado, usar credenciales locales de respaldo
        const shouldFallbackLocal =
          code === 'auth/configuration-not-found' ||
          code === 'auth/operation-not-allowed';
        if (!shouldFallbackLocal) {
          throw new Error('Usuario o contraseña incorrectos.');
        }
      }
    }

    // 2. Autenticación local (SHA-256 en localStorage)
    const users = await ensureLocalUsers();
    const match = users.find((u) => u.username === username || u.email === username);
    if (!match) {
      throw new Error('Usuario o contraseña incorrectos.');
    }

    const hash = await sha256(password);
    if (hash !== match.passwordHash) {
      throw new Error('Usuario o contraseña incorrectos.');
    }

    const session = {
      username: match.username,
      displayName: match.displayName,
      role: match.role,
      roleLabel: match.roleLabel,
      email: match.email,
      provider: 'local',
    };
    saveSession(session);
    return session;
  }

  async logout() {
    if (this.mode === 'firebase' && this.auth?.currentUser) {
      try {
        await fbSignOut(this.auth);
      } catch {
        // Ignore signOut errors
      }
    }
    saveSession(null);
  }

  async changeLocalPassword(targetUsername, newPassword) {
    const clean = String(newPassword || '').trim();
    if (clean.length < 4) {
      throw new Error('La nueva contraseña debe tener al menos 4 caracteres.');
    }
    const users = await ensureLocalUsers();
    const key = normalizeUsername(targetUsername);
    const idx = users.findIndex((u) => u.username === key);
    if (idx === -1) {
      throw new Error('Usuario no encontrado.');
    }
    users[idx] = {
      ...users[idx],
      passwordHash: await sha256(clean),
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
    return users[idx];
  }

  async listLocalUsers() {
    const users = await ensureLocalUsers();
    return users.map(({ passwordHash: _omit, ...safe }) => safe);
  }
}

export function isOwner(session) {
  return Boolean(session && session.role === 'owner');
}
