import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button, Card, ErrorCard, Loader, Progress, Shell } from '../components/UI';
import { ScoreRing } from '../components/GameUI';
import { Cat } from '../components/Cat';
import { FloatingDecor } from '../components/Decor';
import { useApp, useAsync } from '../lib/store';
import { db } from '../lib/db';
import { QUIZ_THEMES } from '../lib/seed';

export default function PlayQuiz() {
  const { id } = useParams();
  const { visitor, signInVisitor } = useApp();
  const { data: quiz, loading, error, reload } = useAsync(() => db.getQuiz(id), [id]);

  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [joining, setJoining] = useState(false);
  const [phase, setPhase] = useState('intro');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const questions = quiz?.questions || [];
  const score = useMemo(
    () => questions.reduce((sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0), 0),
    [questions, answers]
  );
  const percentage = questions.length ? Math.round((score / questions.length) * 100) : 0;
  const theme = QUIZ_THEMES.find((t) => t.id === quiz?.theme) || QUIZ_THEMES[0];
  const answeredCount = Object.keys(answers).length;

  const join = async (event) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setNameError('Enter at least 2 characters so your friend knows who played ♡');
      return;
    }
    setJoining(true);
    setNameError('');
    try {
      await signInVisitor(name.trim());
    } catch (err) {
      setNameError(err?.message || 'Could not save your name.');
    } finally {
      setJoining(false);
    }
  };

  const finish = async () => {
    setSaving(true);
    setSaveError('');
    try {
      await db.addQuizResult({
        quizId: quiz.id,
        quizOwnerId: quiz.ownerId,
        quizTitle: quiz.title,
        visitorId: visitor.id,
        visitorName: visitor.name,
        score,
        total: questions.length,
        percentage,
        details: questions.map((q) => ({ questionId: q.id, prompt: q.prompt, chosen: answers[q.id], correct: q.correctIndex })),
      });
      setResult({ score, percentage, total: questions.length });
      setPhase('done');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSaveError(err?.message || 'Could not save your score. Ask your friend for the link again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Shell>
        <Loader label="Opening this cute little quiz…" />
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
  if (!quiz) {
    return (
      <Shell>
        <ErrorCard message="This quiz link does not exist (or the creator removed it). Ask your friend for a fresh link ♡">
          <Button as={Link} to="/create-quiz" className="mt-4" variant="soft">
            Make your own quiz instead
          </Button>
        </ErrorCard>
      </Shell>
    );
  }

  const header = (
    <div className="mb-5 text-center">
      <span className="pill bg-white/85 shadow-soft">
        {theme.emoji} {theme.name} quiz
      </span>
      <h1 className="mt-3 font-hand text-4xl leading-tight text-dark sm:text-5xl">{quiz.title}</h1>
      <p className="mt-1 text-sm text-dark/65">
        by <span className="font-bold text-dark">{quiz.creatorName}</span> · {questions.length} questions
      </p>
    </div>
  );

  if (!visitor) {
    return (
      <div className="relative flex min-h-screen flex-col overflow-hidden">
        <FloatingDecor hearts={10} sparkles={12} />
        <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-5 py-10">
          {header}
          <Card className="card-pad">
            <div className="text-center">
              <div className="mx-auto w-fit animate-floaty">
                <Cat size={120} />
              </div>
              <h2 className="font-hand text-2xl text-dark">What should we call you?</h2>
              <p className="mt-1 text-sm text-dark/60">Your name is used for your score, and nothing else.</p>
            </div>
            <form onSubmit={join} className="mt-4">
              <input
                className="input"
                placeholder="Enter your name..."
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameError('');
                }}
                maxLength={40}
              />
              {nameError ? <p className="mt-2 text-xs font-semibold text-[#B23A5F]">{nameError}</p> : null}
              <Button type="submit" className="mt-3 w-full" disabled={joining}>
                {joining ? 'Saving…' : 'Join the quiz ♡'}
              </Button>
            </form>
            <p className="mt-3 text-center text-[11px] text-dark/45">
              Playing <span className="font-semibold">{quiz.creatorName}</span>&apos;s quiz ·{' '}
              <Link to="/" className="link">
                not now?
              </Link>
            </p>
          </Card>
        </div>
      </div>
    );
  }

  if (phase === 'done' && result) {
    return (
      <Shell>
        {header}
        <Card className="card-pad mx-auto max-w-2xl text-center">
          <div className="mx-auto w-fit">
            <ScoreRing percentage={result.percentage} caption="your score" />
          </div>
          <h2 className="mt-4 font-hand text-3xl text-dark">
            {result.percentage >= 80
              ? `Wow ${visitor.name}, you know ${quiz.creatorName} so well! 💗`
              : result.percentage >= 50
                ? `Not bad, ${visitor.name}! 🌸`
                : `Now you have a reason to talk more, ${visitor.name} 👀`}
          </h2>
          <p className="mt-2 text-sm text-dark/70">
            You scored <span className="font-bold text-cherry">{result.score}</span> out of {result.total} ({result.percentage}%).
            {quiz.creatorName} will see your score on their quiz page.
          </p>

          <div className="mt-5 space-y-2 text-left">
            {questions.map((q, i) => {
              const correct = answers[q.id] === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-3 ${correct ? 'border-emerald-200 bg-emerald-50/60' : 'border-blush/60 bg-baby/40'}`}
                >
                  <p className="text-sm font-semibold text-dark">
                    {correct ? '✅' : '💗'} {i + 1}. {q.prompt}
                  </p>
                  <p className="mt-1 text-xs text-dark/65">
                    You said {q.options[answers[q.id]] ?? '—'}
                    {!correct ? ` · correct: ${q.options[q.correctIndex]}` : ' ✓'}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Button as={Link} to="/create-quiz">
              Create your own quiz ♡
            </Button>
            {quiz.ownerId === visitor.id ? (
              <Button as={Link} to="/my-quizzes" variant="soft">
                See everyone&apos;s scores
              </Button>
            ) : null}
            <Button as={Link} to="/games" variant="ghost">
              Explore Aradhya&apos;s world
            </Button>
          </div>
        </Card>
      </Shell>
    );
  }

  if (phase === 'intro') {
    return (
      <Shell>
        {header}
        <Card className="card-pad mx-auto max-w-2xl text-center">
          <p className="text-4xl">{theme.emoji}</p>
          <h2 className="mt-2 font-hand text-3xl text-dark">Ready, {visitor.name}?</h2>
          <p className="mt-2 text-sm text-dark/70">
            Answer {questions.length} questions about {quiz.creatorName}. No timer, no pressure — just pick the answers
            that feel right.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <span className="pill bg-white shadow-soft">🎀 {questions.length} questions</span>
            <span className="pill bg-white shadow-soft">⏱ no timer</span>
            <span className="pill bg-white shadow-soft">💗 instant score</span>
          </div>
          <Button
            className="mt-5"
            size="lg"
            onClick={() => {
              setAnswers({});
              setIndex(0);
              setPhase('playing');
            }}
            disabled={!questions.length}
          >
            Start the quiz ♡
          </Button>
        </Card>
      </Shell>
    );
  }

  const current = questions[index];
  if (!current) {
    return (
      <Shell>
        <ErrorCard message="This quiz has no questions yet." />
      </Shell>
    );
  }
  const chosen = answers[current.id];
  const progress = (answeredCount / questions.length) * 100;

  return (
    <Shell>
      {header}
      <div className="mx-auto max-w-2xl">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-dark/55">
          <span>
            Question {index + 1} of {questions.length}
          </span>
          <span>{answeredCount} answered</span>
        </div>
        <Progress value={progress} className="mb-4" />

        <motion.div key={current.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="card-pad">
            <h2 className="font-hand text-2xl leading-snug text-dark sm:text-3xl">{current.prompt}</h2>
            {current.hint ? <p className="mt-2 text-xs italic text-dark/50">Hint: {current.hint}</p> : null}

            <div className="mt-5 space-y-2.5">
              {current.options.map((option, optionIndex) => {
                const active = chosen === optionIndex;
                return (
                  <button
                    key={optionIndex}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: optionIndex }))}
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
                    {option}
                  </button>
                );
              })}
            </div>

            {saveError ? <p className="mt-3 text-xs font-semibold text-[#B23A5F]">{saveError}</p> : null}

            <div className="mt-6 flex items-center justify-between gap-3">
              <Button variant="ghost" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
                ← Back
              </Button>
              {index < questions.length - 1 ? (
                <Button onClick={() => setIndex((i) => i + 1)} disabled={chosen === undefined}>
                  Next →
                </Button>
              ) : (
                <Button onClick={finish} disabled={saving || answeredCount < questions.length}>
                  {saving ? 'Saving…' : 'See my score ♡'}
                </Button>
              )}
            </div>
          </Card>
        </motion.div>
      </div>
    </Shell>
  );
}
