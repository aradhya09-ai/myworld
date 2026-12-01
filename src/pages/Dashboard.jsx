import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button, Card, PageTitle, Shell } from '../components/UI';
import { useApp, useAsync } from '../lib/store';
import { db } from '../lib/db';
import { GAMES, GAME_ORDER, gamePath } from '../lib/seed';

export default function Dashboard() {
  const { visitor } = useApp();
  const { data: results } = useAsync(() => db.getResults({ visitorId: visitor.id }), [visitor.id]);
  const { data: certificates } = useAsync(() => db.getCertificates({ visitorId: visitor.id }), [visitor.id]);

  const attemptsFor = (gameId) => (results || []).filter((r) => r.gameId === gameId);
  const bestFor = (gameId) => {
    const attempts = attemptsFor(gameId);
    return attempts.length ? Math.max(...attempts.map((a) => a.percentage || 0)) : null;
  };
  const completedCount = GAME_ORDER.filter((id) => attemptsFor(id).length > 0).length;

  return (
    <Shell wide>
      <PageTitle
        eyebrow="the game zone"
        title={`Pick your game, ${visitor?.name} ♡`}
        subtitle="No order, no rules, no pressure. Play one game, download its certificate, and come back for the rest whenever your heart wants to."
        right={
          <div className="flex flex-wrap gap-2">
            <span className="pill bg-white/85 shadow-soft">🏆 {completedCount}/4 completed</span>
            <span className="pill bg-white/85 shadow-soft">🎀 {(certificates || []).length} certificates</span>
          </div>
        }
      />

      <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
        {GAME_ORDER.map((gameId, index) => {
          const game = GAMES[gameId];
          const attempts = attemptsFor(gameId);
          const best = bestFor(gameId);
          const completed = attempts.length > 0;
          return (
            <motion.div
              key={gameId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.06 }}
            >
              <Link to={gamePath(gameId)} className="group block h-full">
                <Card className="relative flex h-full flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-6">
                  <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-baby transition group-hover:scale-125" />
                  <div className="relative flex items-start justify-between">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-white to-baby text-2xl shadow-soft ring-1 ring-white">
                      {game.emoji}
                    </span>
                    <span className="font-hand text-3xl text-blush transition group-hover:text-cherry">0{index + 1}</span>
                  </div>

                  <div className="relative mt-4 flex-1">
                    <h2 className="font-hand text-2xl leading-tight text-dark sm:text-[1.7rem]">{game.title}</h2>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-cherry">{game.rounds}</p>
                    <p className="mt-3 text-sm leading-relaxed text-dark/70">{game.tagline}</p>
                  </div>

                  <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-blush/30 pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {completed ? (
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                          ✓ played{best !== null ? ` · best ${best}%` : ''}
                        </span>
                      ) : (
                        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-dark/55 ring-1 ring-blush/40">
                          not played yet
                        </span>
                      )}
                      <span className="rounded-full bg-baby/80 px-3 py-1 text-[11px] font-semibold text-dark/70">
                        🏅 {game.certTitle}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-cherry to-blush px-4 py-2 text-xs font-bold text-white shadow-soft transition group-hover:gap-2">
                      {completed ? 'Replay' : 'Play'} <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          {
            to: '/create-quiz',
            emoji: '✏️',
            title: 'Create Your Own Quiz ♡',
            text: 'Make a quiz about you and share the link with your friends.',
          },
          {
            to: '/certificates',
            emoji: '🏆',
            title: 'My Certificates',
            text: 'Re-download any certificate without replaying a game.',
          },
          {
            to: '/my-quizzes',
            emoji: '📊',
            title: 'My Quizzes',
            text: 'See who played your quiz and how they scored.',
          },
        ].map((item) => (
          <Link key={item.to} to={item.to} className="group">
            <Card className="h-full p-5 transition hover:-translate-y-1 hover:shadow-lift">
              <p className="text-2xl">{item.emoji}</p>
              <p className="mt-2 font-hand text-xl text-dark">{item.title}</p>
              <p className="mt-1 text-sm text-dark/65">{item.text}</p>
              <p className="mt-3 text-xs font-bold text-cherry">open →</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-pink border border-white bg-white/70 p-5 text-center shadow-soft sm:flex-row sm:text-left">
        <div>
          <p className="font-hand text-xl text-dark">A little note from Aradhya ♡</p>
          <p className="mt-1 text-sm text-dark/65">
            Thank you for playing in my little world. Every certificate you earn is a tiny piece of our friendship.
          </p>
        </div>
        <Button as={Link} to="/welcome" variant="soft" size="sm">
          Back to my welcome page
        </Button>
      </div>
    </Shell>
  );
}
