import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Button, Card, ErrorCard, Loader, Shell } from '../components/UI';
import { BeforeYouLeave, GameHeader, GameIntro, ResultPanel } from '../components/GameUI';
import { useApp, useAsync } from '../lib/store';
import { db } from '../lib/db';
import { GAMES } from '../lib/seed';
import { issueCertificate, recordResult } from '../lib/issue';
import { gameFeedback } from '../lib/feedback';

const game = GAMES.personality;

export default function Personality() {
  const { visitor } = useApp();
  const { data: questions, loading, error, reload } = useAsync(() => db.getQuestions('personality'), []);
  const { data: previous } = useAsync(() => db.getResults({ visitorId: visitor.id }), [visitor.id]);

  const [phase, setPhase] = useState('intro');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [cert, setCert] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const list = questions || [];
  const score = useMemo(() => list.reduce((sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0), 0), [list, answers]);
  const percentage = list.length ? Math.round((score / list.length) * 100) : 0;
  const feedback = gameFeedback('personality', percentage);
  const answeredCount = Object.keys(answers).length;
  const alreadyPlayed = (previous || []).some((r) => r.gameId === 'personality');

  const start = () => {
    setAnswers({});
    setIndex(0);
    setCert(null);
    setSaveError('');
    setPhase('playing');
  };

  const choose = (optionIndex) => setAnswers((prev) => ({ ...prev, [list[index].id]: optionIndex }));

  const finish = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const details = list.map((q) => ({
        questionId: q.id,
        prompt: q.prompt,
        chosen: answers[q.id],
        correct: q.correctIndex,
      }));
      await recordResult({ visitor, gameId: 'personality', score, total: list.length, percentage, details });
      const created = await issueCertificate({
        visitor,
        gameId: 'personality',
        score,
        total: list.length,
        percentage,
        stats: [
          { label: 'Personality match', value: `${percentage}%` },
          { label: 'Correct answers', value: `${score} / ${list.length}` },
        ],
      });
      setCert(created);
      setPhase('done');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSaveError(err?.message || 'Could not save your result. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Shell>
        <Loader label="Reading Aradhya's personality files…" />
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
        <ErrorCard message="No personality questions yet. Aradhya is still figuring herself out ♡" />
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
          game="personality"
          percentage={percentage}
          headline={feedback.headline}
          subline={feedback.subline}
          cert={cert}
          onReplay={start}
          stats={
            <>
              <span className="pill bg-white shadow-soft">✓ {score} correct guesses</span>
              <span className="pill bg-white shadow-soft">🧸 {list.length} questions</span>
            </>
          }
        >
          <Card className="card-pad">
            <h2 className="font-hand text-2xl text-dark">Who Aradhya really is 🧸</h2>
            <p className="mt-1 text-sm text-dark/60">Your guess, her truth, and the reason why.</p>
            <div className="mt-4 space-y-3">
              {list.map((q, i) => {
                const chosen = answers[q.id];
                const correct = chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 ${
                      correct ? 'border-emerald-200 bg-emerald-50/60' : 'border-blush/60 bg-baby/40'
                    }`}
                  >
                    <p className="text-sm font-bold text-dark">
                      {i + 1}. {q.prompt}
                    </p>
                    <p className="mt-1 text-xs text-dark/70">
                      You said <span className="font-semibold">{q.options[chosen] ?? '—'}</span>
                      {correct ? ' ✓' : ' ✗'}
                    </p>
                    <p className="mt-1 text-xs text-dark/70">
                      Aradhya: <span className="font-semibold text-cherry">{q.options[q.correctIndex]}</span>
                    </p>
                    {q.explanation ? <p className="mt-1.5 text-xs italic text-dark/55">{q.explanation}</p> : null}
                  </div>
                );
              })}
            </div>
          </Card>

          <BeforeYouLeave visitor={visitor} gameId="personality" />
        </ResultPanel>
      </Shell>
    );
  }

  const current = list[index];
  const chosen = answers[current.id];
  const progress = (answeredCount / list.length) * 100;
  const isYesNo = current.type === 'yesno';

  return (
    <Shell>
      <GameHeader
        game={game}
        progress={progress}
        stepLabel={`Question ${index + 1} of ${list.length}`}
        right={<span className="pill bg-white/80">{current.type === 'yesno' ? 'Yes / No' : current.type === 'select' ? 'Pick one' : 'Multiple choice'}</span>}
      />

      <motion.div key={current.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl">
        <Card className="card-pad">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cherry">About Aradhya</p>
          <h2 className="mt-2 font-hand text-2xl leading-snug text-dark sm:text-3xl">{current.prompt}</h2>
          {current.hint ? <p className="mt-2 text-xs italic text-dark/50">Hint: {current.hint}</p> : null}

          {current.type === 'select' ? (
            <div className="mt-5">
              <label className="label" htmlFor="personality-select">
                Pick the answer you believe
              </label>
              <select
                id="personality-select"
                className="input appearance-none"
                value={chosen ?? ''}
                onChange={(event) => choose(Number(event.target.value))}
              >
                <option value="" disabled>
                  Choose one option…
                </option>
                {current.options.map((option, i) => (
                  <option key={option} value={i}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className={`mt-5 ${isYesNo ? 'grid gap-3 sm:grid-cols-2' : 'space-y-2.5'}`}>
              {current.options.map((option, optionIndex) => {
                const active = chosen === optionIndex;
                return (
                  <button
                    key={`${current.id}-${optionIndex}`}
                    type="button"
                    onClick={() => choose(optionIndex)}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-4 text-left text-sm font-semibold transition ${
                      active
                        ? 'border-cherry bg-gradient-to-r from-baby to-blush/60 text-dark shadow-soft'
                        : 'border-blush/40 bg-white/80 text-dark/75 hover:-translate-y-0.5 hover:border-cherry/60 hover:bg-baby/60'
                    } ${isYesNo ? 'justify-center text-base' : ''}`}
                  >
                    {isYesNo ? (
                      <span className="text-lg">{optionIndex === 0 ? '💗' : '🌷'}</span>
                    ) : (
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                          active ? 'bg-cherry text-white' : 'bg-baby text-dark/60'
                        }`}
                      >
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                    )}
                    <span>{option}</span>
                    {active ? <span className="ml-auto text-cherry">♡</span> : null}
                  </button>
                );
              })}
            </div>
          )}

          {saveError ? <p className="mt-3 text-xs font-semibold text-[#B23A5F]">{saveError}</p> : null}

          <div className="mt-6 flex items-center justify-between gap-3">
            <Button variant="ghost" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
              ← Back
            </Button>
            {index < list.length - 1 ? (
              <Button onClick={() => setIndex((i) => Math.min(list.length - 1, i + 1))} disabled={chosen === undefined}>
                Next →
              </Button>
            ) : (
              <Button onClick={finish} disabled={saving || answeredCount < list.length}>
                {saving ? 'Saving…' : 'Reveal my match ♡'}
              </Button>
            )}
          </div>
          {index === list.length - 1 && answeredCount < list.length ? (
            <p className="mt-3 text-right text-xs text-dark/50">
              {list.length - answeredCount} question(s) still waiting for your guess.
            </p>
          ) : null}
        </Card>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {list.map((q, i) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Question ${i + 1}`}
              className={`h-2.5 w-2.5 rounded-full transition ${
                answers[q.id] !== undefined ? 'bg-cherry' : 'bg-white ring-1 ring-blush/60'
              } ${i === index ? 'scale-150' : ''}`}
            />
          ))}
        </div>
      </motion.div>
    </Shell>
  );
}
