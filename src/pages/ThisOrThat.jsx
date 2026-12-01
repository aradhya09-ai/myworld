import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Button, Card, ErrorCard, Loader, Shell } from '../components/UI';
import { BeforeYouLeave, GameHeader, GameIntro, ResultPanel } from '../components/GameUI';
import { useApp, useAsync } from '../lib/store';
import { db } from '../lib/db';
import { GAMES } from '../lib/seed';
import { issueCertificate, recordResult } from '../lib/issue';
import { gameFeedback } from '../lib/feedback';

const game = GAMES.thisorthat;

const OPTION_EMOJI = {
  coffee: '☕',
  tea: '🍵',
  mountains: '🏔️',
  beaches: '🏖️',
  pink: '🩷',
  black: '🖤',
  sunrise: '🌅',
  sunset: '🌇',
  calls: '📞',
  texts: '💬',
  rain: '🌧️',
  winter: '❄️',
  bollywood: '🎬',
  hollywood: '🎥',
  love: '💗',
  money: '💰',
};

const emojiFor = (label) => OPTION_EMOJI[String(label).toLowerCase()] || '💗';

export default function ThisOrThat() {
  const { visitor } = useApp();
  const { data: questions, loading, error, reload } = useAsync(() => db.getQuestions('thisorthat'), []);
  const { data: previous } = useAsync(() => db.getResults({ visitorId: visitor.id }), [visitor.id]);

  const [phase, setPhase] = useState('intro');
  const [index, setIndex] = useState(0);
  const [choices, setChoices] = useState({});
  const [cert, setCert] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const list = questions || [];
  const score = useMemo(() => list.reduce((sum, q) => sum + (choices[q.id] === q.correctIndex ? 1 : 0), 0), [list, choices]);
  const percentage = list.length ? Math.round((score / list.length) * 100) : 0;
  const feedback = gameFeedback('thisorthat', percentage);
  const alreadyPlayed = (previous || []).some((r) => r.gameId === 'thisorthat');

  const start = () => {
    setChoices({});
    setIndex(0);
    setCert(null);
    setSaveError('');
    setPhase('playing');
  };

  const pick = (optionIndex) => {
    const current = list[index];
    setChoices((prev) => ({ ...prev, [current.id]: optionIndex }));
    if (index < list.length - 1) {
      window.setTimeout(() => setIndex((i) => Math.min(list.length - 1, i + 1)), 260);
    }
  };

  const finish = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const details = list.map((q) => ({
        questionId: q.id,
        prompt: q.prompt,
        chosen: choices[q.id],
        correct: q.correctIndex,
      }));
      await recordResult({ visitor, gameId: 'thisorthat', score, total: list.length, percentage, details });
      const created = await issueCertificate({
        visitor,
        gameId: 'thisorthat',
        score,
        total: list.length,
        percentage,
        stats: [
          { label: 'Correct answers', value: `${score} / ${list.length}` },
          { label: 'Score', value: `${percentage}%` },
        ],
      });
      setCert(created);
      setPhase('done');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSaveError(err?.message || 'Could not save your answers. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Shell>
        <Loader label="Laying out the little cards…" />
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
  if (!list.length) {
    return (
      <Shell>
        <ErrorCard message="No this-or-that pairs exist yet. Aradhya is still deciding what she prefers ♡" />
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
          game="thisorthat"
          percentage={percentage}
          headline={feedback.headline}
          subline={feedback.subline}
          cert={cert}
          onReplay={start}
          stats={
            <>
              <span className="pill bg-white shadow-soft">✓ {score} matched</span>
              <span className="pill bg-white shadow-soft">💞 {list.length} pairs</span>
            </>
          }
        >
          <Card className="card-pad">
            <h2 className="font-hand text-2xl text-dark">The real Aradhya picks 💗</h2>
            <p className="mt-1 text-sm text-dark/60">Every pair, your guess, and the truth.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {list.map((q, i) => {
                const chosen = choices[q.id];
                const correct = chosen === q.correctIndex;
                const actual = q.options[q.correctIndex];
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 ${
                      correct ? 'border-emerald-200 bg-emerald-50/60' : 'border-blush/60 bg-baby/40'
                    }`}
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-dark/45">Pair {i + 1}</p>
                    <p className="mt-1 text-sm font-bold text-dark">
                      {q.options[0]} vs {q.options[1]}
                    </p>
                    <p className="mt-2 text-xs text-dark/70">
                      She picks <span className="font-bold text-cherry">{actual}</span> {emojiFor(actual)}
                    </p>
                    <p className="mt-1 text-xs text-dark/60">
                      You picked {chosen !== undefined ? q.options[chosen] : '—'} {correct ? '✓' : '✗'}
                    </p>
                    {q.explanation ? <p className="mt-1.5 text-xs italic text-dark/55">{q.explanation}</p> : null}
                  </div>
                );
              })}
            </div>
          </Card>

          <BeforeYouLeave visitor={visitor} gameId="thisorthat" />
        </ResultPanel>
      </Shell>
    );
  }

  const current = list[index];
  const chosen = choices[current.id];
  const progress = (Object.keys(choices).length / list.length) * 100;

  return (
    <Shell>
      <GameHeader
        game={game}
        progress={progress}
        stepLabel={`Pair ${index + 1} of ${list.length}`}
        right={<span className="pill bg-white/80">💗 {score} matched</span>}
      />

      <motion.div key={current.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cherry">Which one is more Aradhya?</p>
          <h2 className="mt-1 font-hand text-3xl text-dark sm:text-4xl">{current.prompt}</h2>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-5">
          {current.options.slice(0, 2).map((option, optionIndex) => {
            const active = chosen === optionIndex;
            return (
              <button
                key={`${current.id}-${optionIndex}`}
                type="button"
                onClick={() => pick(optionIndex)}
                className={`group relative overflow-hidden rounded-pink border p-6 text-center transition-all duration-300 ${
                  active
                    ? '-translate-y-1 border-cherry bg-gradient-to-br from-baby via-white to-blush/70 shadow-lift'
                    : 'border-white bg-white/85 shadow-soft hover:-translate-y-1 hover:border-blush hover:shadow-lift'
                }`}
              >
                <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-baby/70 transition group-hover:scale-125" />
                <span className="relative block text-4xl">{emojiFor(option)}</span>
                <span className="relative mt-3 block font-hand text-2xl text-dark">{option}</span>
                <span className="relative mt-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-cherry">
                  {active ? 'picked ♡' : 'pick this'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
            ← Previous pair
          </Button>
          {index < list.length - 1 ? (
            <Button size="sm" variant="soft" onClick={() => setIndex((i) => Math.min(list.length - 1, i + 1))}>
              Skip this pair →
            </Button>
          ) : (
            <Button size="sm" onClick={finish} disabled={saving || Object.keys(choices).length < list.length}>
              {saving ? 'Saving…' : 'Reveal my score ♡'}
            </Button>
          )}
        </div>

        {saveError ? <p className="mt-3 text-center text-xs font-semibold text-[#B23A5F]">{saveError}</p> : null}

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {list.map((q, i) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Pair ${i + 1}`}
              className={`h-2.5 w-2.5 rounded-full transition ${
                choices[q.id] !== undefined ? 'bg-cherry' : 'bg-white ring-1 ring-blush/60'
              } ${i === index ? 'scale-150' : ''}`}
            />
          ))}
        </div>
      </motion.div>
    </Shell>
  );
}
