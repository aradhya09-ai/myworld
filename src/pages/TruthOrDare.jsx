import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Button, Card, ErrorCard, Loader, Progress, Shell } from '../components/UI';
import { BeforeYouLeave, GameHeader, GameIntro, ResultPanel } from '../components/GameUI';
import { useApp, useAsync } from '../lib/store';
import { db } from '../lib/db';
import { GAMES } from '../lib/seed';
import { issueCertificate, recordResult } from '../lib/issue';
import { gameFeedback } from '../lib/feedback';

const game = GAMES.truthdare;
const TOTAL_ROUNDS = 5;
const MAX_SKIPS = 3;

export default function TruthOrDare() {
  const { visitor } = useApp();
  const { data: challenges, loading, error, reload } = useAsync(() => db.getChallenges(), []);
  const { data: previous } = useAsync(() => db.getResults({ visitorId: visitor.id }), [visitor.id]);

  const [phase, setPhase] = useState('intro');
  const [round, setRound] = useState(1);
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const [used, setUsed] = useState([]);
  const [skipsLeft, setSkipsLeft] = useState(MAX_SKIPS);
  const [cert, setCert] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const pool = challenges || [];
  const completed = useMemo(() => history.filter((h) => h.completed).length, [history]);
  const attempted = history.length;
  const percentage = attempted ? Math.round((completed / attempted) * 100) : 0;
  const feedback = gameFeedback('truthdare', percentage);
  const alreadyPlayed = (previous || []).some((r) => r.gameId === 'truthdare');

  const start = () => {
    setRound(1);
    setCurrent(null);
    setHistory([]);
    setUsed([]);
    setSkipsLeft(MAX_SKIPS);
    setCert(null);
    setSaveError('');
    setPhase('playing');
  };

  const draw = (mode) => {
    if (!pool.length) return;
    let candidates = pool.filter((c) => !used.includes(c.id) && (mode === 'random' || c.type === mode));
    if (!candidates.length) {
      // everything has been seen — reshuffle this category
      candidates = pool.filter((c) => mode === 'random' || c.type === mode);
      setUsed([]);
    }
    if (!candidates.length) return;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    setCurrent(picked);
    setUsed((prev) => [...prev, picked.id]);
  };

  const settleRound = (didComplete) => {
    if (!current) return;
    const nextHistory = [...history, { challenge: current, completed: didComplete }];
    setHistory(nextHistory);
    setCurrent(null);
    if (nextHistory.length >= TOTAL_ROUNDS) {
      setPhase('confirm');
    } else {
      setRound(nextHistory.length + 1);
    }
  };

  const skip = () => {
    if (skipsLeft <= 0) return;
    setSkipsLeft((n) => n - 1);
    settleRound(false);
  };

  const finish = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const finalPercentage = attempted ? Math.round((completed / attempted) * 100) : 0;
      await recordResult({
        visitor,
        gameId: 'truthdare',
        score: completed,
        total: attempted,
        percentage: finalPercentage,
        details: history.map((h) => ({
          prompt: h.challenge.prompt,
          type: h.challenge.type,
          completed: h.completed,
        })),
      });
      const created = await issueCertificate({
        visitor,
        gameId: 'truthdare',
        score: completed,
        total: attempted,
        percentage: finalPercentage,
        stats: [
          { label: 'Challenges completed', value: `${completed} / ${attempted}` },
          { label: 'Completion', value: `${finalPercentage}%` },
          { label: 'Skips used', value: `${MAX_SKIPS - skipsLeft}` },
        ],
      });
      setCert(created);
      setPhase('done');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSaveError(err?.message || 'Could not save your game. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Shell>
        <Loader label="Shuffling truths and dares…" />
      </Shell>
    );
  }
  if (error) {
    return (
      <Shell>
        <ErrorCard message={error} onRetry={reload} />
      </Shell>
    );
  }
  if (!pool.length) {
    return (
      <Shell>
        <ErrorCard message="No truths or dares have been written yet. Check back soon ♡" />
      </Shell>
    );
  }

  if (phase === 'intro') {
    return (
      <Shell>
        <GameIntro game={game} onStart={start} completed={alreadyPlayed} />
      </Shell>
    );
  }

  if (phase === 'done') {
    return (
      <Shell>
        <ResultPanel
          game="truthdare"
          percentage={cert?.percentage ?? percentage}
          headline={feedback.headline}
          subline={feedback.subline}
          cert={cert}
          onReplay={start}
          stats={
            <>
              <span className="pill bg-white shadow-soft">✓ {completed} completed</span>
              <span className="pill bg-white shadow-soft">🎲 {attempted} rounds</span>
              <span className="pill bg-white shadow-soft">💨 {MAX_SKIPS - skipsLeft} skips</span>
            </>
          }
        >
          <Card className="card-pad">
            <h2 className="font-hand text-2xl text-dark">Your round-by-round receipt 🎟️</h2>
            <div className="mt-4 space-y-2.5">
              {history.length ? (
                history.map((entry, i) => (
                  <div
                    key={`${entry.challenge.id}-${i}`}
                    className={`rounded-2xl border p-4 ${
                      entry.completed ? 'border-emerald-200 bg-emerald-50/60' : 'border-blush/60 bg-baby/40'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 text-sm">{entry.completed ? '✅' : '💨'}</span>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cherry">
                          {entry.challenge.type === 'truth' ? 'Truth 💗' : 'Dare 🔥'}
                        </p>
                        <p className="mt-0.5 text-sm text-dark/80">{entry.challenge.prompt}</p>
                        <p className="mt-1 text-xs text-dark/50">{entry.completed ? 'completed' : 'skipped'}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-dark/60">No rounds recorded.</p>
              )}
            </div>
          </Card>

          <BeforeYouLeave visitor={visitor} gameId="truthdare" />
        </ResultPanel>
      </Shell>
    );
  }

  if (phase === 'confirm') {
    return (
      <Shell>
        <GameHeader game={game} progress={100} stepLabel="Final check" />
        <Card className="card-pad mx-auto max-w-2xl text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-baby text-3xl">🎲</div>
          <h2 className="mt-3 font-hand text-3xl text-dark">Did you really complete your challenges?</h2>
          <p className="mt-2 text-sm text-dark/70">
            Be honest — this is a safe, judgement-free pink space. You marked{' '}
            <span className="font-bold text-cherry">{completed}</span> of{' '}
            <span className="font-bold text-cherry">{attempted}</span> rounds as done.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {history.map((entry, i) => (
              <div key={`${entry.challenge.id}-${i}`} className="rounded-2xl bg-baby/60 p-3 text-left text-xs text-dark/70">
                <p className="text-[10px] font-bold uppercase tracking-wider text-cherry">
                  {entry.challenge.type} {entry.completed ? '✓' : '✗'}
                </p>
                <p className="mt-1 line-clamp-2">{entry.challenge.prompt}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={finish} disabled={saving}>
              {saving ? 'Issuing certificate…' : 'Yes, all done ✓'}
            </Button>
            <Button size="lg" variant="soft" onClick={finish} disabled={saving}>
              {saving ? 'Issuing certificate…' : 'Mostly… be gentle 🥺'}
            </Button>
          </div>
          {saveError ? <p className="mt-3 text-xs font-semibold text-[#B23A5F]">{saveError}</p> : null}
          <p className="mt-4 text-[11px] text-dark/45">
            Either way you get your certificate with your honest completion percentage.
          </p>
        </Card>
      </Shell>
    );
  }

  const progress = (history.length / TOTAL_ROUNDS) * 100;

  return (
    <Shell>
      <GameHeader
        game={game}
        progress={progress}
        stepLabel={`Round ${round} of ${TOTAL_ROUNDS}`}
        right={<span className="pill bg-white/80">💨 {skipsLeft} skips left</span>}
      />

      <div className="mx-auto max-w-3xl">
        <div className="grid gap-2.5 sm:grid-cols-3">
          {[
            { mode: 'truth', label: 'TRUTH 💗', className: 'from-blush to-cherry' },
            { mode: 'dare', label: 'DARE 🔥', className: 'from-[#E86C93] to-[#C2527A]' },
            { mode: 'random', label: 'RANDOM 🎲', className: 'from-[#B98BA5] to-[#8F5D7A]' },
          ].map((button) => (
            <button
              key={button.mode}
              type="button"
              onClick={() => draw(button.mode)}
              className={`rounded-2xl bg-gradient-to-br ${button.className} px-4 py-3.5 text-sm font-bold tracking-wide text-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0`}
            >
              {button.label}
            </button>
          ))}
        </div>

        <div className="mt-5">
          {current ? (
            <motion.div key={current.id} initial={{ opacity: 0, rotate: -1.5, y: 16 }} animate={{ opacity: 1, rotate: 0, y: 0 }}>
              <Card className="card-pad relative overflow-hidden text-center">
                <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-baby blur-2xl" />
                <span className="pill bg-white shadow-soft">
                  {current.type === 'truth' ? 'A soft truth 💗' : 'A tiny dare 🔥'}
                </span>
                <p className="mt-5 font-hand text-3xl leading-snug text-dark sm:text-4xl">{current.prompt}</p>
                <p className="mt-3 text-xs text-dark/50">No pressure, but Aradhya is absolutely watching 👀</p>

                <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
                  <Button onClick={() => settleRound(true)}>I did it ✓</Button>
                  <Button variant="soft" onClick={skip} disabled={skipsLeft <= 0}>
                    {skipsLeft > 0 ? `Skip (${skipsLeft} left)` : 'No skips left'}
                  </Button>
                </div>
                {skipsLeft <= 0 ? (
                  <p className="mt-2 text-[11px] text-dark/45">You used all your skips — brave soul.</p>
                ) : null}
              </Card>
            </motion.div>
          ) : (
            <Card className="card-pad text-center">
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-baby text-4xl">🎴</div>
              <h2 className="mt-3 font-hand text-3xl text-dark">
                {history.length === 0 ? 'Pick your poison, cutie' : `Round ${round} — draw again`}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-dark/65">
                Tap TRUTH for a soft secret, DARE for something silly, or RANDOM if you like living dangerously.
              </p>
              {history.length > 0 ? (
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <span className="pill bg-white shadow-soft">✓ {completed} done</span>
                  <span className="pill bg-white shadow-soft">💨 {skipsLeft} skips left</span>
                </div>
              ) : null}
              <Button className="mt-5" variant="soft" onClick={() => draw('random')}>
                Surprise me 🎲
              </Button>
              {history.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setPhase('confirm')}
                  className="mt-4 block w-full text-xs font-semibold text-dark/45 underline decoration-blush underline-offset-4 hover:text-dark"
                >
                  I&apos;m done early — finish my game
                </button>
              ) : null}
            </Card>
          )}
        </div>

        <div className="mt-5 rounded-pink border border-white bg-white/70 p-4 shadow-soft">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-dark/60">
            <span>Round progress</span>
            <span>
              {history.length}/{TOTAL_ROUNDS}
            </span>
          </div>
          <Progress value={progress} />
        </div>
      </div>
    </Shell>
  );
}
