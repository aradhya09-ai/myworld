import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button, Card, ErrorCard, Loader, Shell } from '../components/UI';
import { BeforeYouLeave, GameHeader, GameIntro, ResultPanel } from '../components/GameUI';
import { useApp, useAsync } from '../lib/store';
import { db } from '../lib/db';
import { GAMES } from '../lib/seed';
import { issueCertificate, recordResult } from '../lib/issue';
import { gameFeedback } from '../lib/feedback';

const game = GAMES.quiz;

export default function KnowMe() {
  const { visitor } = useApp();
  const navigate = useNavigate();
  const { data: questions, loading, error, reload } = useAsync(() => db.getQuestions('quiz'), []);
  const { data: previous } = useAsync(() => db.getResults({ visitorId: visitor.id }), [visitor.id]);

  const [phase, setPhase] = useState('intro');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);
  const [cert, setCert] = useState(null);
  const [saveError, setSaveError] = useState('');

  const list = questions || [];
  const answeredCount = Object.keys(answers).length;
  const alreadyPlayed = (previous || []).some((r) => r.gameId === 'quiz');

  const score = useMemo(
    () => list.reduce((total, q) => total + (answers[q.id] === q.correctIndex ? 1 : 0), 0),
    [list, answers]
  );
  const percentage = list.length ? Math.round((score / list.length) * 100) : 0;
  const feedback = gameFeedback('quiz', percentage);

  const start = () => {
    setAnswers({});
    setIndex(0);
    setCert(null);
    setSaveError('');
    setPhase('playing');
  };

  const choose = (optionIndex) => {
    const current = list[index];
    setAnswers((prev) => ({ ...prev, [current.id]: optionIndex }));
  };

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
      await recordResult({ visitor, gameId: 'quiz', score, total: list.length, percentage, details });
      const created = await issueCertificate({
        visitor,
        gameId: 'quiz',
        score,
        total: list.length,
        percentage,
        stats: [
          { label: 'Quiz score', value: `${score} / ${list.length}` },
          { label: 'Percentage', value: `${percentage}%` },
          { label: 'Result', value: percentage >= 70 ? 'Expert' : 'Sweetheart' },
        ],
      });
      setCert(created);
      setPhase('done');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSaveError(err?.message || 'Could not save your score. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Shell>
        <Loader label="Collecting the questions…" />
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
        <ErrorCard message="This quiz has no questions yet. Aradhya is probably still writing them ♡" />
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
          game="quiz"
          percentage={percentage}
          headline={feedback.headline}
          subline={feedback.subline}
          cert={cert}
          onReplay={start}
          stats={
            <>
              <span className="pill bg-white shadow-soft">
                ✓ {score} correct
              </span>
              <span className="pill bg-white shadow-soft">✗ {list.length - score} missed</span>
              <span className="pill bg-white shadow-soft">📋 {list.length} questions</span>
            </>
          }
        >
          <Card className="card-pad">
            <h2 className="font-hand text-2xl text-dark">Your answers, reviewed 💌</h2>
            <p className="mt-1 text-sm text-dark/60">Green means you got me. Pink means we have a story to tell.</p>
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
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 text-sm">{correct ? '✅' : '💗'}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-dark">
                          {i + 1}. {q.prompt}
                        </p>
                        <p className="mt-1 text-xs text-dark/70">
                          You picked <span className="font-semibold">{q.options[chosen] ?? '—'}</span>
                          {!correct ? (
                            <>
                              {' '}
                              · Aradhya&apos;s answer is{' '}
                              <span className="font-semibold text-cherry">{q.options[q.correctIndex]}</span>
                            </>
                          ) : null}
                        </p>
                        {q.explanation ? <p className="mt-1 text-xs italic text-dark/55">{q.explanation}</p> : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <BeforeYouLeave visitor={visitor} gameId="quiz" />
        </ResultPanel>
      </Shell>
    );
  }

  const current = list[index];
  const chosen = answers[current.id];
  const progress = (answeredCount / list.length) * 100;

  return (
    <Shell>
      <GameHeader
        game={game}
        progress={progress}
        stepLabel={`Question ${index + 1} of ${list.length}`}
        right={<span className="pill bg-white/80">✓ {answeredCount} answered</span>}
      />

      <motion.div
        key={current.id}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.28 }}
        className="mx-auto max-w-3xl"
      >
        <Card className="card-pad">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cherry">Question {index + 1}</p>
          <h2 className="mt-2 font-hand text-2xl leading-snug text-dark sm:text-3xl">{current.prompt}</h2>
          {current.hint ? <p className="mt-2 text-xs italic text-dark/50">Hint: {current.hint}</p> : null}

          <div className="mt-5 space-y-2.5">
            {current.options.map((option, optionIndex) => {
              const active = chosen === optionIndex;
              return (
                <button
                  key={`${current.id}-${optionIndex}`}
                  type="button"
                  onClick={() => choose(optionIndex)}
                  className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition ${
                    active
                      ? 'border-cherry bg-gradient-to-r from-baby to-blush/60 text-dark shadow-soft'
                      : 'border-blush/40 bg-white/80 text-dark/75 hover:-translate-y-0.5 hover:border-cherry/60 hover:bg-baby/60'
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      active ? 'bg-cherry text-white' : 'bg-baby text-dark/60'
                    }`}
                  >
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span>{option}</span>
                  {active ? <span className="ml-auto text-cherry">♡</span> : null}
                </button>
              );
            })}
          </div>

          {saveError ? <p className="mt-3 text-xs font-semibold text-[#B23A5F]">{saveError}</p> : null}

          <div className="mt-6 flex items-center justify-between gap-3">
            <Button variant="ghost" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
              ← Back
            </Button>
            {index < list.length - 1 ? (
              <Button onClick={() => setIndex((i) => Math.min(list.length - 1, i + 1))} disabled={chosen === undefined}>
                Next question →
              </Button>
            ) : (
              <Button
                onClick={finish}
                disabled={saving || answeredCount < list.length}
                title={answeredCount < list.length ? 'Answer every question first' : undefined}
              >
                {saving ? 'Saving your score…' : 'Finish & see my score ♡'}
              </Button>
            )}
          </div>
          {index === list.length - 1 && answeredCount < list.length ? (
            <p className="mt-3 text-right text-xs text-dark/50">
              You still have {list.length - answeredCount} question(s) unanswered — use Back to fill them in.
            </p>
          ) : null}
        </Card>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {list.map((q, i) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Go to question ${i + 1}`}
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
