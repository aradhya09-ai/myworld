/**
 * Data layer for Aradhya's Little World.
 *
 * Two drivers share one API:
 *  - `local`    : seeded demo store in localStorage (works with zero setup).
 *  - `firebase` : Firestore + Firebase Auth (anonymous visitors, email/password admin).
 *
 * Set the VITE_FIREBASE_* variables in .env.local to switch drivers.
 */
import {
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, firestore, isFirebaseConfigured } from './firebase';
import {
  SEED_CERTIFICATES,
  SEED_CHALLENGES,
  SEED_MESSAGES,
  SEED_QUESTIONS,
  SEED_QUIZZES,
  SEED_RESULTS,
  SEED_VISITORS,
} from './seed';

const K = {
  seeded: 'alw_seeded_v1',
  visitors: 'alw_visitors',
  results: 'alw_results',
  certificates: 'alw_certificates',
  messages: 'alw_messages',
  questions: 'alw_questions',
  challenges: 'alw_challenges',
  quizzes: 'alw_quizzes',
  quizResults: 'alw_quiz_results',
  admin: 'alw_admin',
  adminSession: 'alw_admin_session',
  session: 'alw_visitor_session',
  myCertificates: 'alw_my_certificates',
};

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const LOCAL_EVENT = 'alw:data-changed';
const writeJson = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
  try {
    window.dispatchEvent(new Event(LOCAL_EVENT));
  } catch {
    /* not a browser window */
  }
};
const nowISO = () => new Date().toISOString();
const cleanName = (name) => String(name || '').trim().replace(/\s+/g, ' ').slice(0, 40);
const randomToken = (len = 8) =>
  Array.from({ length: len }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');
const newId = (prefix) => `${prefix}_${Date.now().toString(36)}${randomToken(5)}`;
const sortNewest = (list) =>
  [...list].sort((a, b) => new Date(b.createdAt || b.issuedAt || 0) - new Date(a.createdAt || a.issuedAt || 0));

const GAME_CODES = { quiz: 'EXP', thisorthat: 'PREF', truthdare: 'SURV', personality: 'PERS' };

export function makeCertificateId(gameId) {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `AW-${GAME_CODES[gameId] || 'GAME'}-${random}`;
}

/** Certificates are cached on the visitor's device so they can always re-download them. */
export function cacheCertificate(cert) {
  const all = readJson(K.myCertificates, {});
  all[cert.id] = cert;
  writeJson(K.myCertificates, all);
}
export function getCachedCertificate(id) {
  return readJson(K.myCertificates, {})[id] || null;
}
export function getCachedCertificates() {
  return sortNewest(Object.values(readJson(K.myCertificates, {})));
}

/* ------------------------------------------------------------------ */
/* Local password hashing (demo admin only — production uses Firebase) */
/* ------------------------------------------------------------------ */
const encoder = new TextEncoder();
const toHex = (buffer) =>
  Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
const fromHex = (hexString) =>
  new Uint8Array((hexString.match(/.{1,2}/g) || []).map((h) => parseInt(h, 16)));

function randomSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

async function hashPassword(password, saltHex) {
  if (!crypto?.subtle) {
    throw new Error('This browser cannot hash passwords securely. Please use a modern browser.');
  }
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), { name: 'PBKDF2' }, false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: fromHex(saltHex), iterations: 150000, hash: 'SHA-256' },
    key,
    256
  );
  return toHex(bits);
}

/* ------------------------------------------------------------------ */
/* Local driver                                                        */
/* ------------------------------------------------------------------ */
const local = {
  mode: 'local',

  /**
   * Near-real-time in demo mode: fires when this or another tab on the same
   * device changes the store (localStorage is per-device, so cross-device
   * updates need the Firebase driver).
   */
  subscribeChanges(onChange) {
    let timer = null;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(onChange, 200);
    };
    window.addEventListener('storage', schedule);
    window.addEventListener(LOCAL_EVENT, schedule);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('storage', schedule);
      window.removeEventListener(LOCAL_EVENT, schedule);
    };
  },

  async init() {
    if (localStorage.getItem(K.seeded) !== 'v1') {
      if (!localStorage.getItem(K.questions)) writeJson(K.questions, SEED_QUESTIONS);
      if (!localStorage.getItem(K.challenges)) writeJson(K.challenges, SEED_CHALLENGES);
      if (!localStorage.getItem(K.quizzes)) writeJson(K.quizzes, SEED_QUIZZES);
      if (!localStorage.getItem(K.visitors)) writeJson(K.visitors, SEED_VISITORS);
      if (!localStorage.getItem(K.results)) writeJson(K.results, SEED_RESULTS);
      if (!localStorage.getItem(K.certificates)) writeJson(K.certificates, SEED_CERTIFICATES);
      if (!localStorage.getItem(K.messages)) writeJson(K.messages, SEED_MESSAGES);
      localStorage.setItem(K.seeded, 'v1');
    }
  },

  /* session ------------------------------------------------------- */
  async startSession(name) {
    const display = cleanName(name);
    if (display.length < 2) throw new Error('Please enter at least 2 characters for your name ♡');
    const visitors = readJson(K.visitors, []);
    const currentId = readJson(K.session, null);
    let visitor = visitors.find((v) => v.id === currentId);
    if (visitor) {
      visitor.name = display;
      visitor.lastActive = nowISO();
    } else {
      visitor = { id: newId('v'), name: display, createdAt: nowISO(), lastActive: nowISO() };
      visitors.push(visitor);
    }
    writeJson(K.visitors, visitors);
    writeJson(K.session, visitor.id);
    return visitor;
  },

  async restoreSession() {
    const id = readJson(K.session, null);
    if (!id) return null;
    const visitor = readJson(K.visitors, []).find((v) => v.id === id);
    return visitor || null;
  },

  async signOutVisitor() {
    localStorage.removeItem(K.session);
  },

  async touchVisitor(id, name) {
    if (!id) return;
    const visitors = readJson(K.visitors, []);
    const visitor = visitors.find((v) => v.id === id);
    if (visitor) {
      visitor.lastActive = nowISO();
      if (name) visitor.name = cleanName(name);
      writeJson(K.visitors, visitors);
    }
  },

  async getVisitors() {
    return sortNewest(readJson(K.visitors, []).map((v) => ({ ...v, createdAt: v.createdAt })));
  },

  /* questions ----------------------------------------------------- */
  async getQuestions(gameId) {
    return readJson(K.questions, [])
      .filter((q) => q.gameId === gameId && Array.isArray(q.options) && q.options.length > 0)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  async getAllQuestions() {
    return readJson(K.questions, []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  async saveQuestion(question) {
    const questions = readJson(K.questions, []);
    const index = questions.findIndex((q) => q.id === question.id);
    const payload = { ...question, order: question.order ?? (questions.length ? Math.max(...questions.map((q) => q.order ?? 0)) + 1 : 1) };
    if (index >= 0) questions[index] = payload;
    else questions.push({ ...payload, id: payload.id || newId('q') });
    writeJson(K.questions, questions);
    return payload;
  },

  async deleteQuestion(id) {
    writeJson(K.questions, readJson(K.questions, []).filter((q) => q.id !== id));
  },

  async getChallenges() {
    return readJson(K.challenges, []);
  },

  async saveChallenge(challenge) {
    const list = readJson(K.challenges, []);
    const index = list.findIndex((c) => c.id === challenge.id);
    const payload = { ...challenge };
    if (index >= 0) list[index] = payload;
    else list.push({ ...payload, id: payload.id || newId('c') });
    writeJson(K.challenges, list);
    return payload;
  },

  async deleteChallenge(id) {
    writeJson(K.challenges, readJson(K.challenges, []).filter((c) => c.id !== id));
  },

  /* results + certificates ---------------------------------------- */
  async addResult(result) {
    const results = readJson(K.results, []);
    const payload = { ...result, id: result.id || newId('r'), createdAt: result.createdAt || nowISO() };
    results.push(payload);
    writeJson(K.results, results);
    return payload;
  },

  async getResults({ visitorId } = {}) {
    const all = readJson(K.results, []);
    return sortNewest(visitorId ? all.filter((r) => r.visitorId === visitorId) : all);
  },

  async addCertificate(cert) {
    const certificates = readJson(K.certificates, []);
    certificates.push(cert);
    writeJson(K.certificates, certificates);
    cacheCertificate(cert);
    return cert;
  },

  async getCertificates({ visitorId } = {}) {
    const all = readJson(K.certificates, []);
    return sortNewest(visitorId ? all.filter((c) => c.visitorId === visitorId) : all);
  },

  async getCertificateById(id) {
    return getCachedCertificate(id) || readJson(K.certificates, []).find((c) => c.id === id) || null;
  },

  /* messages ------------------------------------------------------ */
  async addMessage(message) {
    const messages = readJson(K.messages, []);
    const payload = { ...message, id: newId('m'), createdAt: nowISO() };
    messages.push(payload);
    writeJson(K.messages, messages);
    return payload;
  },

  async getMessages() {
    return sortNewest(readJson(K.messages, []));
  },

  /* personalized quizzes ------------------------------------------ */
  async createQuiz(quiz) {
    const quizzes = readJson(K.quizzes, []);
    const payload = {
      ...quiz,
      id: quiz.id || newId('qz'),
      createdAt: nowISO(),
    };
    quizzes.push(payload);
    writeJson(K.quizzes, quizzes);
    return payload;
  },

  async getQuiz(id) {
    return readJson(K.quizzes, []).find((q) => q.id === id) || null;
  },

  async getQuizzes() {
    return sortNewest(readJson(K.quizzes, []));
  },

  async getQuizzesByOwner(ownerId) {
    return sortNewest(readJson(K.quizzes, []).filter((q) => q.ownerId === ownerId));
  },

  async deleteQuiz(id) {
    writeJson(K.quizzes, readJson(K.quizzes, []).filter((q) => q.id !== id));
    writeJson(K.quizResults, readJson(K.quizResults, []).filter((r) => r.quizId !== id));
  },

  async addQuizResult(result) {
    const list = readJson(K.quizResults, []);
    const payload = { ...result, id: newId('qr'), createdAt: nowISO() };
    list.push(payload);
    writeJson(K.quizResults, list);
    return payload;
  },

  async getQuizResults({ quizId, ownerId } = {}) {
    let all = readJson(K.quizResults, []);
    if (quizId) all = all.filter((r) => r.quizId === quizId);
    if (ownerId) all = all.filter((r) => r.quizOwnerId === ownerId);
    return sortNewest(all);
  },

  /* admin auth ---------------------------------------------------- */
  async adminNeedsSetup() {
    return !readJson(K.admin, null);
  },

  async setupAdmin(email, password) {
    if (readJson(K.admin, null)) throw new Error('An admin account already exists on this device.');
    const mail = String(email || '').trim();
    if (!mail) throw new Error('Please enter the admin email.');
    if (String(password || '').length < 8) throw new Error('Use a password with at least 8 characters.');
    const salt = randomSalt();
    const hash = await hashPassword(password, salt);
    writeJson(K.admin, { email: mail, salt, hash, createdAt: nowISO() });
    writeJson(K.adminSession, { email: mail, expiresAt: Date.now() + 12 * 60 * 60 * 1000 });
    return { email: mail, uid: 'local-admin' };
  },

  async signInAdmin(email, password) {
    const admin = readJson(K.admin, null);
    if (!admin) throw new Error('No admin account yet. Set one up first.');
    if (String(email || '').trim().toLowerCase() !== admin.email.toLowerCase()) {
      throw new Error('That email is not the admin account.');
    }
    const hash = await hashPassword(password, admin.salt);
    if (hash !== admin.hash) throw new Error('Incorrect password. Try again ♡');
    writeJson(K.adminSession, { email: admin.email, expiresAt: Date.now() + 12 * 60 * 60 * 1000 });
    return { email: admin.email, uid: 'local-admin' };
  },

  async currentAdmin() {
    const session = readJson(K.adminSession, null);
    if (!session || session.expiresAt < Date.now()) return null;
    const admin = readJson(K.admin, null);
    return admin ? { email: admin.email, uid: 'local-admin' } : null;
  },

  async signOutAdmin() {
    localStorage.removeItem(K.adminSession);
  },

  onAdminChange() {
    return () => {};
  },

  /* stats --------------------------------------------------------- */
  async getVisitorStats() {
    const [visitors, results, certificates] = await Promise.all([
      local.getVisitors(),
      local.getResults(),
      local.getCertificates(),
    ]);
    return visitors.map((visitor) => {
      const mine = results.filter((r) => r.visitorId === visitor.id);
      return {
        ...visitor,
        gamesPlayed: new Set(mine.map((r) => r.gameId)).size,
        attempts: mine.length,
        certificates: certificates.filter((c) => c.visitorId === visitor.id).length,
      };
    });
  },
};

/* ------------------------------------------------------------------ */
/* Firebase driver                                                     */
/* ------------------------------------------------------------------ */
const docs = (snapshot) => snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
const mapFirebaseError = (error) => {
  const code = error?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return new Error('Email or password is incorrect.');
  }
  if (code.includes('too-many-requests')) return new Error('Too many attempts. Please wait a minute.');
  if (code.includes('operation-not-allowed')) {
    return new Error('Enable Email/Password and Anonymous sign-in in Firebase → Authentication → Sign-in method.');
  }
  if (code.includes('permission-denied')) {
    return new Error('Permission denied. Check your Firestore security rules and admin_users record.');
  }
  return new Error(error?.message || 'Something went wrong. Please try again.');
};

/** Firestore rejects `undefined` field values, so drop them (recursively) before writing. */
const cleanData = (value) => {
  if (Array.isArray(value)) return value.map(cleanData);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, field]) => field !== undefined)
        .map(([key, field]) => [key, cleanData(field)])
    );
  }
  return value;
};

let sessionUser = null;

const firebaseDriver = {
  mode: 'firebase',

  async init() {
    await new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(
        auth,
        (user) => {
          sessionUser = user;
          unsubscribe();
          resolve();
        },
        () => resolve()
      );
    });
  },

  async startSession(name) {
    const display = cleanName(name);
    if (display.length < 2) throw new Error('Please enter at least 2 characters for your name ♡');
    try {
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
      const user = auth.currentUser;
      const ref = doc(firestore, 'visitors', user.uid);
      const snap = await getDoc(ref);
      const createdAt = snap.exists() ? snap.data().createdAt : nowISO();
      await setDoc(
        ref,
        cleanData({ name: display, createdAt, lastActive: nowISO(), visitorId: user.uid }),
        { merge: true }
      );
      return { id: user.uid, name: display, createdAt, lastActive: nowISO() };
    } catch (error) {
      throw mapFirebaseError(error);
    }
  },

  async restoreSession() {
    const user = auth.currentUser;
    if (!user || user.isAnonymous === false) return null;
    try {
      const snap = await getDoc(doc(firestore, 'visitors', user.uid));
      if (!snap.exists()) return null;
      return { id: user.uid, ...snap.data() };
    } catch {
      return null;
    }
  },

  async signOutVisitor() {
    await signOut(auth);
  },

  async touchVisitor(id) {
    if (!id) return;
    try {
      await setDoc(doc(firestore, 'visitors', id), { lastActive: nowISO() }, { merge: true });
    } catch {
      /* non-critical */
    }
  },

  async getVisitors() {
    const snap = await getDocs(collection(firestore, 'visitors'));
    return sortNewest(docs(snap));
  },

  async getQuestions(gameId) {
    const snap = await getDocs(collection(firestore, 'questions'));
    return docs(snap)
      .filter((q) => q.gameId === gameId && Array.isArray(q.options) && q.options.length > 0)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  async getAllQuestions() {
    const snap = await getDocs(collection(firestore, 'questions'));
    return docs(snap).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  async saveQuestion(question) {
    const id = question.id || newId('q');
    const payload = { ...question, id };
    // Full overwrite: an emptied hint or explanation must be removed, not kept.
    await setDoc(doc(firestore, 'questions', id), cleanData(payload));
    return payload;
  },

  async deleteQuestion(id) {
    await deleteDoc(doc(firestore, 'questions', id));
  },

  async getChallenges() {
    const snap = await getDocs(collection(firestore, 'challenges'));
    return docs(snap);
  },

  async saveChallenge(challenge) {
    const id = challenge.id || newId('c');
    const payload = { ...challenge, id };
    await setDoc(doc(firestore, 'challenges', id), cleanData(payload));
    return payload;
  },

  async deleteChallenge(id) {
    await deleteDoc(doc(firestore, 'challenges', id));
  },

  async addResult(result) {
    const id = result.id || newId('r');
    const payload = { ...result, id, createdAt: result.createdAt || nowISO() };
    await setDoc(doc(firestore, 'game_results', id), cleanData(payload));
    return payload;
  },

  async getResults({ visitorId } = {}) {
    const ref = collection(firestore, 'game_results');
    const snap = await getDocs(visitorId ? query(ref, where('visitorId', '==', visitorId)) : ref);
    return sortNewest(docs(snap));
  },

  async addCertificate(cert) {
    await setDoc(doc(firestore, 'certificates', cert.id), cleanData(cert));
    cacheCertificate(cert);
    return cert;
  },

  async getCertificates({ visitorId } = {}) {
    const ref = collection(firestore, 'certificates');
    const snap = await getDocs(visitorId ? query(ref, where('visitorId', '==', visitorId)) : ref);
    return sortNewest(docs(snap));
  },

  async getCertificateById(id) {
    const cached = getCachedCertificate(id);
    if (cached) return cached;
    const snap = await getDoc(doc(firestore, 'certificates', id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },

  async addMessage(message) {
    const id = newId('m');
    const payload = { ...message, id, createdAt: nowISO() };
    await setDoc(doc(firestore, 'messages', id), cleanData(payload));
    return payload;
  },

  async getMessages() {
    const snap = await getDocs(collection(firestore, 'messages'));
    return sortNewest(docs(snap));
  },

  async createQuiz(quiz) {
    const id = quiz.id || `qz${randomToken(10)}`;
    const payload = { ...quiz, id, createdAt: nowISO() };
    await setDoc(doc(firestore, 'personalized_quizzes', id), cleanData(payload));
    return payload;
  },

  async getQuiz(id) {
    const snap = await getDoc(doc(firestore, 'personalized_quizzes', id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },

  async getQuizzes() {
    const snap = await getDocs(collection(firestore, 'personalized_quizzes'));
    return sortNewest(docs(snap));
  },

  async getQuizzesByOwner(ownerId) {
    const ref = collection(firestore, 'personalized_quizzes');
    const snap = await getDocs(ownerId ? query(ref, where('ownerId', '==', ownerId)) : ref);
    return sortNewest(docs(snap));
  },

  async deleteQuiz(id) {
    await deleteDoc(doc(firestore, 'personalized_quizzes', id));
  },

  async addQuizResult(result) {
    const id = newId('qr');
    const payload = { ...result, id, createdAt: nowISO() };
    await setDoc(doc(firestore, 'personalized_quiz_results', id), cleanData(payload));
    return payload;
  },

  async getQuizResults({ quizId, ownerId } = {}) {
    const ref = collection(firestore, 'personalized_quiz_results');
    const field = quizId ? 'quizId' : ownerId ? 'quizOwnerId' : null;
    const value = quizId || ownerId;
    const snap = await getDocs(field ? query(ref, where(field, '==', value)) : ref);
    let all = docs(snap);
    if (quizId && ownerId) all = all.filter((r) => r.quizOwnerId === ownerId);
    return sortNewest(all);
  },

  /** Live updates: Firestore pushes every change straight to the dashboard. */
  subscribeChanges(onChange) {
    const liveCollections = [
      'visitors',
      'game_results',
      'certificates',
      'messages',
      'personalized_quizzes',
      'personalized_quiz_results',
      'questions',
      'challenges',
    ];
    let pendingFirst = liveCollections.length;
    let timer = null;
    const unsubs = liveCollections.map((name) => {
      let first = true;
      const settleFirst = () => {
        if (!first) return false;
        first = false;
        pendingFirst -= 1;
        return true;
      };
      return onSnapshot(
        collection(firestore, name),
        () => {
          if (settleFirst()) return;
          if (pendingFirst > 0) return;
          clearTimeout(timer);
          timer = setTimeout(onChange, 300);
        },
        (error) => {
          settleFirst();
          console.warn(`Live updates unavailable for ${name}:`, error?.message || error);
        }
      );
    });
    return () => {
      clearTimeout(timer);
      unsubs.forEach((unsub) => unsub());
    };
  },

  async adminNeedsSetup() {
    return false;
  },

  async setupAdmin() {
    throw new Error('Create the admin user in Firebase Console, then sign in here.');
  },

  async signInAdmin(email, password) {
    try {
      const credential = await signInWithEmailAndPassword(auth, String(email || '').trim(), password);
      const snap = await getDoc(doc(firestore, 'admin_users', credential.user.uid));
      if (!snap.exists() || snap.data().role !== 'admin') {
        await signOut(auth);
        throw new Error('This account is not an admin.');
      }
      return { email: credential.user.email, uid: credential.user.uid };
    } catch (error) {
      throw error?.message === 'This account is not an admin.' ? error : mapFirebaseError(error);
    }
  },

  async currentAdmin() {
    const user = auth.currentUser;
    if (!user || user.isAnonymous) return null;
    try {
      const snap = await getDoc(doc(firestore, 'admin_users', user.uid));
      if (!snap.exists() || snap.data().role !== 'admin') return null;
      return { email: user.email, uid: user.uid };
    } catch {
      return null;
    }
  },

  async signOutAdmin() {
    await signOut(auth);
  },

  async getVisitorStats() {
    const [visitors, results, certificates] = await Promise.all([
      firebaseDriver.getVisitors(),
      firebaseDriver.getResults(),
      firebaseDriver.getCertificates(),
    ]);
    return visitors.map((visitor) => {
      const mine = results.filter((r) => r.visitorId === visitor.id);
      return {
        ...visitor,
        gamesPlayed: new Set(mine.map((r) => r.gameId)).size,
        attempts: mine.length,
        certificates: certificates.filter((c) => c.visitorId === visitor.id).length,
      };
    });
  },
};

export const db = isFirebaseConfigured ? firebaseDriver : local;
export const isDemoMode = !isFirebaseConfigured;

/** Default admin email shown in demo setup (no password is ever hardcoded). */
export const DEMO_ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'aradhya@littleworld.love';
