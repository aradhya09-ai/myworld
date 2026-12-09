import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, ErrorCard, Field, Loader } from '../components/UI';
import { Cat } from '../components/Cat';
import { FloatingDecor } from '../components/Decor';
import { useApp, useAsync } from '../lib/store';
import { DEMO_ADMIN_EMAIL, db } from '../lib/db';
import { SEED_CHALLENGES, SEED_QUESTIONS } from '../lib/seed';
import QuestionManager from './admin/QuestionManager';
import {
  CertificatesPanel,
  GamesPanel,
  MessagesPanel,
  OverviewPanel,
  QuizzesPanel,
  VisitorsPanel,
} from './admin/Panels';

function AdminGate() {
  const { adminSetupNeeded, signInAdmin, setupAdmin, mode } = useApp();
  const isDemoSetup = mode === 'local' && adminSetupNeeded;
  const [email, setEmail] = useState(mode === 'local' ? DEMO_ADMIN_EMAIL : '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Enter the admin email.');
      return;
    }
    if (password.length < 8) {
      setError('Passwords are at least 8 characters.');
      return;
    }
    if (isDemoSetup && password !== confirm) {
      setError('Those two passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      if (isDemoSetup) await setupAdmin(email.trim(), password);
      else await signInAdmin(email.trim(), password);
    } catch (err) {
      setError(err?.message || 'Could not sign in.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <FloatingDecor hearts={8} sparkles={10} />
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
        <div className="mb-4 text-center">
          <div className="mx-auto w-fit animate-floaty">
            <Cat size={120} />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-cherry">private door</p>
          <h1 className="font-hand text-4xl text-dark">Aradhya&apos;s admin room</h1>
          <p className="mt-1 text-xs text-dark/60">Only Aradhya can open this door. No visitors allowed.</p>
        </div>

        <Card className="card-pad">
          <div className="mb-4 flex items-center justify-between">
            <p className="font-hand text-2xl text-dark">{isDemoSetup ? 'Create your admin password' : 'Admin sign in'}</p>
            <span className="rounded-full bg-baby px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-dark/60">
              {mode === 'local' ? 'demo mode' : 'firebase'}
            </span>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <Field label="Admin email">
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                placeholder="you@example.com"
              />
            </Field>
            <Field label="Password">
              <div className="relative">
                <input
                  className="input pr-16"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={isDemoSetup ? 'new-password' : 'current-password'}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold uppercase tracking-wider text-dark/40 hover:text-dark"
                >
                  {showPassword ? 'hide' : 'show'}
                </button>
              </div>
            </Field>
            {isDemoSetup ? (
              <Field label="Confirm password" hint="Stored as a salted PBKDF2 hash in this browser only.">
                <input
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  placeholder="repeat it"
                />
              </Field>
            ) : null}

            {error ? <p className="rounded-2xl bg-[#FDE8EF] px-4 py-2 text-xs font-semibold text-[#B23A5F]">{error}</p> : null}

            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? 'Checking…' : isDemoSetup ? 'Create admin account ♡' : 'Unlock dashboard'}
            </Button>
          </form>

          <div className="mt-4 rounded-2xl bg-baby/60 p-3 text-[11px] leading-relaxed text-dark/60">
            {mode === 'local' ? (
              <>
                <strong className="text-dark">Local demo mode.</strong> There is no hardcoded password — the first time
                you open this page you create the admin password, and it is hashed (PBKDF2, 150k iterations) in this
                browser. To use real Firebase email/password authentication and shared data, add your Firebase keys to{' '}
                <code className="rounded bg-white px-1">.env.local</code> (see README).
              </>
            ) : (
              <>
                Create the admin user in Firebase Console → Authentication → Users, then add a Firestore document{' '}
                <code className="rounded bg-white px-1">admin_users/&lt;uid&gt;</code> with{' '}
                <code className="rounded bg-white px-1">{'{ role: "admin" }'}</code>. Public registration is disabled.
              </>
            )}
          </div>
        </Card>

        <p className="mt-4 text-center text-xs text-dark/50">
          <Link to="/" className="link">
            ← back to Aradhya&apos;s little world
          </Link>
        </p>
      </div>
    </div>
  );
}

const TABS = [
  { id: 'overview', label: 'Overview', emoji: '📊' },
  { id: 'visitors', label: 'Visitors', emoji: '👥' },
  { id: 'games', label: 'Game tracking', emoji: '🎮' },
  { id: 'certificates', label: 'Certificates', emoji: '🏆' },
  { id: 'questions', label: 'Questions', emoji: '✏️' },
  { id: 'messages', label: 'Messages', emoji: '💌' },
  { id: 'quizzes', label: 'Quizzes', emoji: '🎀' },
];

function AdminHome({ admin, signOutAdmin }) {
  const [tab, setTab] = useState('overview');
  const [busyQuiz, setBusyQuiz] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');

  const { data, loading, error, reload } = useAsync(async () => {
    const [visitors, results, certificates, messages, quizzes, quizResults, questions, challenges] = await Promise.all([
      db.getVisitors(),
      db.getResults(),
      db.getCertificates(),
      db.getMessages(),
      db.getQuizzes(),
      db.getQuizResults(),
      db.getAllQuestions(),
      db.getChallenges(),
    ]);
    return { visitors, results, certificates, messages, quizzes, quizResults, questions, challenges };
  }, [admin.uid]);

  /** Live stream: reload the dashboard whenever a visitor plays, leaves a message or earns a certificate. */
  const live = typeof db.subscribeChanges === 'function';
  useEffect(() => {
    if (!live) return undefined;
    return db.subscribeChanges(() => reload());
  }, [live, reload]);

  const counts = {
    overview: null,
    visitors: data?.visitors.length,
    games: data?.results.length,
    certificates: data?.certificates.length,
    questions: (data?.questions.length || 0) + (data?.challenges.length || 0),
    messages: data?.messages.length,
    quizzes: data?.quizzes.length,
  };

  const seedContent = async () => {
    setSeeding(true);
    setSeedMessage('');
    try {
      for (const [index, question] of SEED_QUESTIONS.entries()) {
        await db.saveQuestion({ ...question, order: index + 1 });
      }
      for (const challenge of SEED_CHALLENGES) {
        await db.saveChallenge({ ...challenge });
      }
      setSeedMessage('Starter questions and challenges loaded ♡');
      reload();
    } catch (err) {
      setSeedMessage(err?.message || 'Could not load starter content.');
    } finally {
      setSeeding(false);
    }
  };

  const deleteQuiz = async (quizId) => {
    setDeleteError('');
    if (!window.confirm('Remove this quiz and its results? This cannot be undone.')) return;
    setBusyQuiz(quizId);
    try {
      await db.deleteQuiz(quizId);
      reload();
    } catch (err) {
      setDeleteError(err?.message || 'Could not remove this quiz.');
    } finally {
      setBusyQuiz(null);
    }
  };

  return (
    <div className="relative min-h-screen">
      <FloatingDecor hearts={6} sparkles={8} />
      <header className="sticky top-0 z-30 glass-nav">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-2xl bg-dark text-sm text-white">🔐</span>
            <div>
              <p className="font-hand text-xl leading-none text-dark">Admin dashboard</p>
              <p className="flex items-center gap-1.5 text-[10px] text-dark/50">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${live ? 'animate-pulse bg-[#4CAF7D]' : 'bg-dark/25'}`}
                  aria-hidden="true"
                />
                <span className={live ? 'font-bold text-[#3E8B65]' : ''}>{live ? 'live' : 'manual refresh'}</span>
                <span>· {admin.email} · {db.mode === 'local' ? 'local demo store' : 'Firebase connected'}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/games" className="rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-bold text-dark/60 hover:bg-white">
              View site
            </Link>
            <Button size="sm" variant="soft" onClick={signOutAdmin}>
              Sign out
            </Button>
          </div>
        </div>
        <div className="mx-auto w-full max-w-7xl px-4 pb-2 sm:px-6">
          <div className="hide-scrollbar flex gap-1 overflow-x-auto">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold transition ${
                  tab === item.id ? 'bg-dark text-white shadow-soft' : 'text-dark/55 hover:bg-white/80 hover:text-dark'
                }`}
              >
                <span className="mr-1">{item.emoji}</span>
                {item.label}
                {counts[item.id] != null ? (
                  <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[9px] ${tab === item.id ? 'bg-white/20' : 'bg-baby'}`}>
                    {counts[item.id]}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-20 pt-5 sm:px-6">
        {loading && !data ? <Loader label="Loading private data…" /> : null}
        {error ? (
          <ErrorCard
            message={`${error} — if you are on Firebase, check that your account has an admin_users document with role "admin" and that the Firestore rules are deployed.`}
            onRetry={reload}
          />
        ) : null}
        {deleteError ? <p className="mb-3 text-sm font-semibold text-[#B23A5F]">{deleteError}</p> : null}

        {data && !loading && !data.questions.length && !data.challenges.length ? (
          <Card className="mb-4 border-cherry/40 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-hand text-2xl text-dark">Your question library is empty 📝</p>
                <p className="mt-1 text-sm text-dark/65">
                  Load the 26 starter questions and 20 truths &amp; dares, then edit them any time in the Questions tab.
                </p>
                {seedMessage ? <p className="mt-1 text-xs font-semibold text-cherry">{seedMessage}</p> : null}
              </div>
              <Button onClick={seedContent} disabled={seeding}>
                {seeding ? 'Loading…' : 'Load starter content'}
              </Button>
            </div>
          </Card>
        ) : null}

        {/* Keep the panels mounted while a reload runs, so a "Saved" note is not wiped. */}
        {data ? (
          <>
            {tab === 'overview' ? <OverviewPanel data={data} /> : null}
            {tab === 'visitors' ? <VisitorsPanel data={data} /> : null}
            {tab === 'games' ? <GamesPanel data={data} /> : null}
            {tab === 'certificates' ? <CertificatesPanel data={data} /> : null}
            {tab === 'questions' ? (
              <QuestionManager questions={data.questions} challenges={data.challenges} reload={reload} />
            ) : null}
            {tab === 'messages' ? <MessagesPanel data={data} /> : null}
            {tab === 'quizzes' ? <QuizzesPanel data={data} onDelete={deleteQuiz} busyId={busyQuiz} /> : null}
          </>
        ) : null}
      </main>
    </div>
  );
}

export default function Admin() {
  const { admin, signOutAdmin } = useApp();
  if (!admin) return <AdminGate />;
  return <AdminHome admin={admin} signOutAdmin={signOutAdmin} />;
}
