import { useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { FloatingDecor } from './components/Decor';
import { Cat } from './components/Cat';
import { useApp } from './lib/store';
import Landing from './pages/Landing';
import Welcome from './pages/Welcome';
import Dashboard from './pages/Dashboard';
import KnowMe from './pages/KnowMe';
import ThisOrThat from './pages/ThisOrThat';
import TruthOrDare from './pages/TruthOrDare';
import Personality from './pages/Personality';
import CertificateView from './pages/CertificateView';
import MyCertificates from './pages/MyCertificates';
import CreateQuiz from './pages/CreateQuiz';
import MyQuizzes from './pages/MyQuizzes';
import PlayQuiz from './pages/PlayQuiz';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [pathname]);
  return null;
}

function AdminPeek() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;
  return (
    <Link
      to="/admin"
      title="Admin dashboard"
      aria-label="Open the admin dashboard"
      className="fixed bottom-3 right-3 z-40 grid h-9 w-9 place-items-center rounded-full bg-white/60 text-sm text-cherry/60 shadow-soft ring-1 ring-blush/40 backdrop-blur transition hover:scale-105 hover:bg-white hover:text-cherry"
    >
      ♡
    </Link>
  );
}

function Booting() {
  return (
    <div className="relative grid min-h-screen place-items-center px-6">
      <FloatingDecor hearts={8} sparkles={10} />
      <div className="relative z-10 text-center">
        <div className="animate-floaty">
          <Cat size={190} />
        </div>
        <p className="font-hand text-2xl text-dark">Opening Aradhya&apos;s little world…</p>
        <div className="mx-auto mt-3 flex w-40 justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 animate-bounce rounded-full bg-cherry"
              style={{ animationDelay: `${i * 0.12}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function RequireVisitor({ children }) {
  const { visitor, ready } = useApp();
  if (!ready) return <Booting />;
  if (!visitor) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { ready } = useApp();
  if (!ready) return <Booting />;

  return (
    <>
      <ScrollToTop />
      <AdminPeek />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/welcome"
          element={
            <RequireVisitor>
              <Welcome />
            </RequireVisitor>
          }
        />
        <Route
          path="/games"
          element={
            <RequireVisitor>
              <Dashboard />
            </RequireVisitor>
          }
        />
        <Route
          path="/games/know-me"
          element={
            <RequireVisitor>
              <KnowMe />
            </RequireVisitor>
          }
        />
        <Route
          path="/games/this-or-that"
          element={
            <RequireVisitor>
              <ThisOrThat />
            </RequireVisitor>
          }
        />
        <Route
          path="/games/truth-or-dare"
          element={
            <RequireVisitor>
              <TruthOrDare />
            </RequireVisitor>
          }
        />
        <Route
          path="/games/personality"
          element={
            <RequireVisitor>
              <Personality />
            </RequireVisitor>
          }
        />
        <Route
          path="/certificate/:id"
          element={
            <RequireVisitor>
              <CertificateView />
            </RequireVisitor>
          }
        />
        <Route
          path="/certificates"
          element={
            <RequireVisitor>
              <MyCertificates />
            </RequireVisitor>
          }
        />
        <Route
          path="/create-quiz"
          element={
            <RequireVisitor>
              <CreateQuiz />
            </RequireVisitor>
          }
        />
        <Route
          path="/my-quizzes"
          element={
            <RequireVisitor>
              <MyQuizzes />
            </RequireVisitor>
          }
        />
        <Route path="/q/:id" element={<PlayQuiz />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
