import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Cat } from '../components/Cat';
import { Button, Card, Shell } from '../components/UI';
import { FloatingDecor } from '../components/Decor';
import { HeartBurst } from '../components/GameUI';
import { useApp, useAsync } from '../lib/store';
import { db } from '../lib/db';
import { GAME_ORDER } from '../lib/seed';

export default function Welcome() {
  const { visitor } = useApp();
  const navigate = useNavigate();
  const { data: results } = useAsync(() => db.getResults({ visitorId: visitor?.id }), [visitor?.id]);
  const completedGames = new Set((results || []).map((r) => r.gameId));
  const done = GAME_ORDER.filter((id) => completedGames.has(id)).length;

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <FloatingDecor hearts={14} sparkles={16} />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-5 py-10">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
          <Card className="relative overflow-hidden px-5 py-8 text-center sm:px-10 sm:py-10">
            <HeartBurst />
            <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-baby blur-2xl" />
            <div className="pointer-events-none absolute -bottom-12 -right-8 h-44 w-44 rounded-full bg-blush/40 blur-2xl" />

            <div className="relative">
              <div className="mx-auto w-fit animate-floaty">
                <Cat size={190} />
              </div>

              <h1 className="mt-2 font-hand text-4xl leading-tight text-dark sm:text-5xl">
                Hiiii, {visitor?.name}! 🎀
              </h1>
              <p className="mt-3 font-hand text-2xl text-cherry">I&apos;m so happy you&apos;re here!</p>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-dark/75 sm:text-base">
                You&apos;ve officially entered Aradhya&apos;s little world.
                <br className="hidden sm:block" /> Ready to test how well you know me?
              </p>

              <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-2">
                {[
                  { label: 'games inside', value: '4' },
                  { label: 'you finished', value: `${done}/4` },
                  { label: 'certificates', value: `${(results || []).length}` },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl bg-baby/70 px-2 py-3 ring-1 ring-blush/30">
                    <p className="font-hand text-2xl leading-none text-dark">{stat.value}</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-dark/55">{stat.label}</p>
                  </div>
                ))}
              </div>

              <Button size="lg" className="mt-7 w-full sm:w-auto sm:px-10" onClick={() => navigate('/games')}>
                ENTER THE GAME ZONE →
              </Button>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-dark/55">
                <Link to="/create-quiz" className="link">
                  or create your own quiz
                </Link>
                <span>·</span>
                <Link to="/certificates" className="link">
                  my certificates
                </Link>
              </div>
            </div>
          </Card>
        </motion.div>

        <p className="mt-5 text-center text-xs text-dark/45">
          Tip: your progress saves on this device — you can leave and come back whenever you like ♡
        </p>
      </div>
    </div>
  );
}
