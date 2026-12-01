import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { db } from './db';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [visitor, setVisitor] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [adminSetupNeeded, setAdminSetupNeeded] = useState(false);
  const [ready, setReady] = useState(false);
  const [bootError, setBootError] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await db.init();
        const [existingVisitor, existingAdmin, needsSetup] = await Promise.all([
          db.restoreSession(),
          db.currentAdmin(),
          db.adminNeedsSetup(),
        ]);
        if (!alive) return;
        if (existingVisitor) {
          setVisitor(existingVisitor);
          db.touchVisitor(existingVisitor.id);
        }
        setAdmin(existingAdmin);
        setAdminSetupNeeded(Boolean(needsSetup));
      } catch (error) {
        if (alive) setBootError(error?.message || 'Could not start the app.');
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const signInVisitor = useCallback(async (name) => {
    const created = await db.startSession(name);
    setVisitor(created);
    return created;
  }, []);

  const signOutVisitor = useCallback(async () => {
    await db.signOutVisitor();
    setVisitor(null);
  }, []);

  const signInAdmin = useCallback(async (email, password) => {
    const signedIn = await db.signInAdmin(email, password);
    setAdmin(signedIn);
    setAdminSetupNeeded(false);
    return signedIn;
  }, []);

  const setupAdmin = useCallback(async (email, password) => {
    const created = await db.setupAdmin(email, password);
    setAdmin(created);
    setAdminSetupNeeded(false);
    return created;
  }, []);

  const signOutAdmin = useCallback(async () => {
    await db.signOutAdmin();
    setAdmin(null);
    setAdminSetupNeeded(await db.adminNeedsSetup());
  }, []);

  const value = useMemo(
    () => ({
      visitor,
      admin,
      adminSetupNeeded,
      ready,
      bootError,
      signInVisitor,
      signOutVisitor,
      signInAdmin,
      setupAdmin,
      signOutAdmin,
      mode: db.mode,
    }),
    [visitor, admin, adminSetupNeeded, ready, bootError, signInVisitor, signOutVisitor, signInAdmin, setupAdmin, signOutAdmin]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside <AppProvider>');
  return context;
}

/** Small async-resource hook used across pages. */
export function useAsync(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: '' }));
    Promise.resolve()
      .then(loader)
      .then((data) => {
        if (alive) setState({ data, loading: false, error: '' });
      })
      .catch((error) => {
        if (alive) setState({ data: null, loading: false, error: error?.message || 'Something went wrong.' });
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  return { ...state, reload: useCallback(() => setNonce((n) => n + 1), []) };
}
