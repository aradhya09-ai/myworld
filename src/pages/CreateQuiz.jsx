import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Field, PageTitle, Shell } from '../components/UI';
import { useApp } from '../lib/store';
import { db } from '../lib/db';
import { QUIZ_THEMES, DEFAULT_THEME } from '../lib/seed';

const blankQuestion = () => ({
  id: `qq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  prompt: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  hint: '',
});

export default function CreateQuiz() {
  const { visitor } = useApp();
  const navigate = useNavigate();
  const [creatorName, setCreatorName] = useState(visitor?.name || '');
  const [title, setTitle] = useState('');
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [questions, setQuestions] = useState([blankQuestion()]);
  const [showPreview, setShowPreview] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);

  const selectedTheme = QUIZ_THEMES.find((t) => t.id === theme) || QUIZ_THEMES[0];
  const shareLink = created ? `${window.location.origin}/q/${created.id}` : '';

  const updateQuestion = (index, patch) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)));
    setErrors((prev) => ({ ...prev, [`q${index}`]: '' }));
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === questionIndex ? { ...q, options: q.options.map((opt, oi) => (oi === optionIndex ? value : opt)) } : q
      )
    );
  };

  const addQuestion = () => setQuestions((prev) => [...prev, blankQuestion()]);
  const removeQuestion = (index) =>
    setQuestions((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));

  const validate = () => {
    const nextErrors = {};
    if (creatorName.trim().length < 2) nextErrors.creatorName = 'Add your name (at least 2 characters).';
    if (title.trim().length < 3) nextErrors.title = 'Give your quiz a cute title.';
    questions.forEach((question, index) => {
      const filled = question.options.map((o) => o.trim()).filter(Boolean);
      if (question.prompt.trim().length < 3) nextErrors[`q${index}`] = 'Every question needs a prompt.';
      else if (filled.length < 2) nextErrors[`q${index}`] = 'Add at least two answer options.';
      else if (!question.options[question.correctIndex]?.trim()) nextErrors[`q${index}`] = 'Mark one filled option as correct.';
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const save = async () => {
    if (!validate()) {
      setSaveError('A few tiny things need fixing before the quiz can be published.');
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      const payloadQuestions = questions.map((question) => {
        const options = question.options.map((o) => o.trim()).filter(Boolean);
        const correctValue = question.options[question.correctIndex].trim();
        return {
          id: question.id,
          prompt: question.prompt.trim(),
          options,
          correctIndex: options.indexOf(correctValue),
          hint: question.hint.trim() || undefined,
        };
      });
      const quiz = await db.createQuiz({
        ownerId: visitor.id,
        creatorName: creatorName.trim(),
        title: title.trim(),
        theme,
        questions: payloadQuestions,
      });
      setCreated(quiz);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSaveError(err?.message || 'Could not publish your quiz. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
      setSaveError('Copy did not work — select the link and copy it manually.');
    }
  };

  const previewQuestions = useMemo(
    () => questions.filter((q) => q.prompt.trim()).slice(0, 10),
    [questions]
  );

  if (created) {
    return (
      <Shell>
        <PageTitle eyebrow="published" title="Your quiz is live! 🎉" subtitle="Send this link to your friends. They enter their name, play, and get a score at the end." />
        <Card className="card-pad mx-auto max-w-2xl">
          <div className="text-center">
            <p className="text-4xl">{selectedTheme.emoji}</p>
            <h2 className="mt-2 font-hand text-3xl text-dark">{created.title}</h2>
            <p className="text-sm text-dark/60">
              by {created.creatorName} · {created.questions.length} questions · {selectedTheme.name} theme
            </p>
          </div>
          <div className="mt-5 rounded-2xl bg-baby/70 p-4 ring-1 ring-blush/40">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cherry">Shareable quiz link</p>
            <p className="mt-1 break-all text-sm font-semibold text-dark">{shareLink}</p>
            <Button size="sm" className="mt-3" onClick={copyLink}>
              {copied ? 'Copied! ✓' : 'Copy link 📋'}
            </Button>
          </div>
          {saveError ? <p className="mt-3 text-xs font-semibold text-[#B23A5F]">{saveError}</p> : null}
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Button onClick={() => navigate(`/q/${created.id}`)}>Play my quiz</Button>
            <Button variant="soft" onClick={() => navigate('/my-quizzes')}>
              Manage my quizzes
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setCreated(null);
                setQuestions([blankQuestion()]);
                setTitle('');
              }}
            >
              Create another
            </Button>
          </div>
        </Card>
      </Shell>
    );
  }

  return (
    <Shell>
      <PageTitle
        eyebrow="make it yours"
        title="Create Your Own Quiz ♡"
        subtitle="Write a quiz about yourself, pick a theme, and share one cute link. Your friends' scores land in your private results page."
        right={
          <Button variant="soft" size="sm" as={Link} to="/my-quizzes">
            My quizzes →
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-4">
          <Card className="card-pad">
            <h2 className="font-hand text-2xl text-dark">The basics</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Quiz creator's name" error={errors.creatorName}>
                <input className="input" value={creatorName} onChange={(e) => setCreatorName(e.target.value)} placeholder="e.g. Riya" maxLength={40} />
              </Field>
              <Field label="Quiz title" error={errors.title}>
                <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. How well do you know Riya?" maxLength={80} />
              </Field>
            </div>

            <div className="mt-4">
              <span className="label">Pick a theme</span>
              <div className="grid gap-2 sm:grid-cols-3">
                {QUIZ_THEMES.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setTheme(option.id)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      theme === option.id ? 'border-cherry bg-baby/70 shadow-soft' : 'border-blush/40 bg-white/70 hover:border-cherry/60'
                    }`}
                  >
                    <span className="flex gap-1">
                      {option.swatch.map((color) => (
                        <span key={color} className="h-4 w-4 rounded-full ring-1 ring-white" style={{ backgroundColor: color }} />
                      ))}
                    </span>
                    <p className="mt-2 text-sm font-bold text-dark">
                      {option.emoji} {option.name}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-dark/55">{option.note}</p>
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card className="card-pad">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-hand text-2xl text-dark">Questions ♡</h2>
                <p className="text-xs text-dark/55">Add as many as you like. Two options minimum, four looks prettiest.</p>
              </div>
              <Button size="sm" variant="soft" onClick={addQuestion}>
                + Add question
              </Button>
            </div>

            <div className="mt-4 space-y-4">
              {questions.map((question, index) => (
                <div key={question.id} className="rounded-3xl border border-blush/40 bg-white/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="pill bg-baby">Question {index + 1}</p>
                    <button
                      type="button"
                      onClick={() => removeQuestion(index)}
                      disabled={questions.length === 1}
                      className="text-xs font-semibold text-dark/45 hover:text-[#B23A5F] disabled:opacity-30"
                    >
                      Remove
                    </button>
                  </div>
                  <Field label="Question" error={errors[`q${index}`]} className="mt-3">
                    <input
                      className="input"
                      value={question.prompt}
                      onChange={(e) => updateQuestion(index, { prompt: e.target.value })}
                      placeholder="e.g. What is my comfort food?"
                      maxLength={160}
                    />
                  </Field>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {question.options.map((option, optionIndex) => (
                      <label key={optionIndex} className="flex items-center gap-2 rounded-2xl bg-baby/40 px-3 py-2 ring-1 ring-blush/30">
                        <input
                          type="radio"
                          name={`correct-${question.id}`}
                          checked={question.correctIndex === optionIndex}
                          onChange={() => updateQuestion(index, { correctIndex: optionIndex })}
                          className="h-4 w-4 accent-[#F28FB5]"
                          aria-label={`Mark option ${optionIndex + 1} correct`}
                        />
                        <input
                          className="w-full bg-transparent text-sm text-dark outline-none placeholder:text-dark/35"
                          value={option}
                          onChange={(e) => updateOption(index, optionIndex, e.target.value)}
                          placeholder={`Option ${optionIndex + 1}`}
                          maxLength={80}
                        />
                      </label>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-dark/45">Pick the radio button next to the correct answer.</p>

                  <Field label="Hint (optional)" className="mt-3">
                    <input
                      className="input"
                      value={question.hint || ''}
                      onChange={(e) => updateQuestion(index, { hint: e.target.value })}
                      placeholder="A tiny nudge for your friends"
                      maxLength={120}
                    />
                  </Field>
                </div>
              ))}
            </div>

            {saveError ? <p className="mt-4 text-sm font-semibold text-[#B23A5F]">{saveError}</p> : null}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Button onClick={() => setShowPreview(true)} variant="soft">
                Preview quiz 👀
              </Button>
              <Button onClick={save} disabled={saving}>
                {saving ? 'Publishing…' : 'Publish & get my link ♡'}
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className={`card-pad bg-gradient-to-br ${theme === 'cherry' ? 'from-white to-blush/40' : 'from-white to-baby'}`}>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cherry">Live card preview</p>
            <p className="mt-2 font-hand text-3xl leading-tight text-dark">{title.trim() || 'Your quiz title'}</p>
            <p className="mt-1 text-sm text-dark/60">by {creatorName.trim() || 'you'} · {questions.length} questions</p>
            <div className="mt-4 space-y-2">
              {questions.slice(0, 3).map((q, i) => (
                <div key={q.id} className="rounded-2xl bg-white/80 p-3 text-sm text-dark/70 ring-1 ring-blush/30">
                  <span className="font-bold text-dark">Q{i + 1}.</span> {q.prompt || 'Your question goes here…'}
                </div>
              ))}
              {questions.length > 3 ? <p className="text-xs text-dark/50">+ {questions.length - 3} more</p> : null}
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-dark/55">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: selectedTheme.swatch[2] }} />
              {selectedTheme.name} theme
            </div>
          </Card>

          <Card className="card-pad">
            <p className="font-hand text-xl text-dark">How sharing works 🎀</p>
            <ul className="mt-2 space-y-2 text-sm text-dark/65">
              <li>1. Publish your quiz to get one link.</li>
              <li>2. Friends open it, enter their name and play.</li>
              <li>3. Their scores appear in “My Quizzes”.</li>
              <li>4. Only you can see the results for your quiz.</li>
            </ul>
          </Card>
        </div>
      </div>

      {showPreview ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-dark/40 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-pink bg-cream p-5 shadow-lift">
            <div className="flex items-center justify-between">
              <p className="font-hand text-2xl text-dark">Preview · {title.trim() || 'Untitled quiz'}</p>
              <button type="button" onClick={() => setShowPreview(false)} className="rounded-full bg-white px-3 py-1 text-sm font-bold text-dark/60">
                ✕
              </button>
            </div>
            {previewQuestions.length === 0 ? (
              <p className="mt-4 text-sm text-dark/60">Add at least one question to preview your quiz.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {previewQuestions.map((q, i) => (
                  <Card key={q.id} className="p-4">
                    <p className="text-sm font-bold text-dark">
                      {i + 1}. {q.prompt}
                    </p>
                    <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                      {q.options.filter(Boolean).map((option, oi) => (
                        <span
                          key={oi}
                          className={`rounded-xl px-3 py-2 text-xs ${
                            q.correctIndex === oi ? 'bg-emerald-50 font-semibold text-emerald-700 ring-1 ring-emerald-200' : 'bg-white text-dark/70 ring-1 ring-blush/30'
                          }`}
                        >
                          {option} {q.correctIndex === oi ? '✓' : ''}
                        </span>
                      ))}
                    </div>
                    {q.hint ? <p className="mt-2 text-[11px] italic text-dark/50">Hint: {q.hint}</p> : null}
                  </Card>
                ))}
              </div>
            )}
            <Button className="mt-4 w-full" onClick={() => setShowPreview(false)}>
              Looks cute, take me back
            </Button>
          </div>
        </div>
      ) : null}
    </Shell>
  );
}
