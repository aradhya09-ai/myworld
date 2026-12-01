import { useMemo, useState } from 'react';
import { Button, Card, Field } from '../../components/UI';
import { db } from '../../lib/db';
import { GAMES, SEED_CHALLENGES, SEED_QUESTIONS } from '../../lib/seed';

const GAME_TABS = [
  { id: 'quiz', label: 'Know Aradhya', emoji: '🎀' },
  { id: 'thisorthat', label: 'This or That', emoji: '💞' },
  { id: 'personality', label: 'Personality', emoji: '🧸' },
  { id: 'truthdare', label: 'Truth or Dare', emoji: '🔥' },
];

const TYPE_OPTIONS = {
  quiz: [{ value: 'mcq', label: 'Multiple choice' }],
  thisorthat: [{ value: 'thisorthat', label: 'This or that pair' }],
  personality: [
    { value: 'mcq', label: 'Multiple choice' },
    { value: 'yesno', label: 'Yes / No' },
    { value: 'select', label: 'Pick one (dropdown)' },
  ],
  truthdare: [
    { value: 'truth', label: 'Truth 💗' },
    { value: 'dare', label: 'Dare 🔥' },
  ],
};

const blankFor = (gameId) => ({
  gameId,
  type: TYPE_OPTIONS[gameId][0].value,
  prompt: '',
  options: gameId === 'truthdare' ? [] : ['', '', ''],
  correctIndex: 0,
  hint: '',
  explanation: '',
});

export default function QuestionManager({ questions, challenges, reload }) {
  const [activeGame, setActiveGame] = useState('quiz');
  const [draft, setDraft] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [info, setInfo] = useState('');

  const list = useMemo(() => {
    if (activeGame === 'truthdare') return challenges || [];
    return (questions || []).filter((q) => q.gameId === activeGame);
  }, [questions, challenges, activeGame]);

  const startAdd = () => {
    setInfo('');
    setError('');
    setDraft(blankFor(activeGame));
  };

  const startEdit = (item) => {
    setInfo('');
    setError('');
    setDraft({ ...item, options: [...(item.options || [])] });
  };

  const updateDraft = (patch) => setDraft((prev) => ({ ...prev, ...patch }));

  const updateOption = (index, value) =>
    setDraft((prev) => ({ ...prev, options: prev.options.map((opt, i) => (i === index ? value : opt)) }));

  const changeType = (type) => {
    if (type === 'yesno') updateDraft({ type, options: ['Yes', 'No'], correctIndex: 0 });
    else updateDraft({ type });
  };

  const saveDraft = async () => {
    if (!draft) return;
    const prompt = String(draft.prompt || '').trim();
    if (prompt.length < 3) {
      setError('Write a question prompt first.');
      return;
    }
    if (draft.gameId !== 'truthdare') {
      const options = draft.options.map((o) => String(o).trim()).filter(Boolean);
      if (options.length < 2) {
        setError('Add at least two answer options.');
        return;
      }
      if (!draft.options[draft.correctIndex]?.trim()) {
        setError('Pick which option is the correct one.');
        return;
      }
    }
    setSaving(true);
    setError('');
    try {
      if (draft.gameId === 'truthdare') {
        await db.saveChallenge({
          id: draft.id,
          gameId: 'truthdare',
          type: draft.type === 'dare' ? 'dare' : 'truth',
          prompt,
        });
      } else {
        const options = draft.options.map((o) => String(o).trim()).filter(Boolean);
        const correctValue = draft.options[draft.correctIndex].trim();
        await db.saveQuestion({
          id: draft.id,
          gameId: draft.gameId,
          type: draft.type,
          prompt,
          options,
          correctIndex: options.indexOf(correctValue),
          hint: String(draft.hint || '').trim() || undefined,
          explanation: String(draft.explanation || '').trim() || undefined,
          order: draft.order ?? list.length + 1,
        });
      }
      setDraft(null);
      setInfo('Saved — it is live on the public website now ♡');
      if (reload) reload();
    } catch (err) {
      setError(err?.message || 'Could not save this question.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    setError('');
    try {
      if (activeGame === 'truthdare') await db.deleteChallenge(item.id);
      else await db.deleteQuestion(item.id);
      setDeleteId(null);
      setInfo('Question removed.');
      if (reload) reload();
    } catch (err) {
      setError(err?.message || 'Could not delete this question.');
    }
  };

  const restoreDefaults = async () => {
    setError('');
    setSaving(true);
    try {
      if (activeGame === 'truthdare') {
        const existingPrompts = new Set((challenges || []).map((c) => c.prompt));
        const missing = SEED_CHALLENGES.filter((c) => !existingPrompts.has(c.prompt));
        if (!missing.length) {
          setInfo('All the starter truths and dares are already here.');
        } else {
          for (const challenge of missing) {
            await db.saveChallenge({
              id: challenge.id,
              gameId: 'truthdare',
              type: challenge.type,
              prompt: challenge.prompt,
            });
          }
          setInfo(`Restored ${missing.length} starter challenge(s).`);
          if (reload) reload();
        }
      } else {
        const existingPrompts = new Set((questions || []).filter((q) => q.gameId === activeGame).map((q) => q.prompt));
        const missing = SEED_QUESTIONS.filter((q) => q.gameId === activeGame && !existingPrompts.has(q.prompt));
        if (!missing.length) {
          setInfo('All the starter questions are already here.');
        } else {
          for (const [index, question] of missing.entries()) {
            await db.saveQuestion({ ...question, order: list.length + index + 1 });
          }
          setInfo(`Restored ${missing.length} starter question(s).`);
          if (reload) reload();
        }
      }
    } catch (err) {
      setError(err?.message || 'Could not restore defaults.');
    } finally {
      setSaving(false);
    }
  };

  const isTruthDare = activeGame === 'truthdare';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {GAME_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveGame(tab.id);
              setDraft(null);
              setDeleteId(null);
              setInfo('');
            }}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              activeGame === tab.id ? 'bg-dark text-white shadow-soft' : 'bg-white/80 text-dark/65 hover:bg-white'
            }`}
          >
            {tab.emoji} {tab.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-hand text-2xl text-dark">
            {isTruthDare ? 'Truths & dares' : GAMES[activeGame].title}
          </h2>
          <p className="text-xs text-dark/55">
            {isTruthDare
              ? `${(challenges || []).filter((c) => c.type === 'truth').length} truths · ${(challenges || []).filter((c) => c.type === 'dare').length} dares`
              : `${list.length} question(s) · edits appear on the public site immediately`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="soft" onClick={restoreDefaults} disabled={saving}>
            Restore starters
          </Button>
          <Button size="sm" onClick={startAdd}>
            + Add {isTruthDare ? 'challenge' : 'question'}
          </Button>
        </div>
      </div>

      {info ? <p className="rounded-2xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">{info}</p> : null}
      {error ? <p className="rounded-2xl bg-[#FDE8EF] px-4 py-2 text-xs font-semibold text-[#B23A5F]">{error}</p> : null}

      {draft ? (
        <Card className="card-pad border-cherry/40">
          <div className="flex items-center justify-between">
            <h3 className="font-hand text-2xl text-dark">
              {draft.id ? 'Edit' : 'New'} {isTruthDare ? 'challenge' : 'question'}
            </h3>
            <button type="button" onClick={() => setDraft(null)} className="text-sm text-dark/50 hover:text-dark">
              ✕ close
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label={isTruthDare ? 'Prompt' : 'Question'} className="sm:col-span-2">
              <input
                className="input"
                value={draft.prompt}
                onChange={(e) => updateDraft({ prompt: e.target.value })}
                placeholder={isTruthDare ? 'e.g. What is your most embarrassing moment?' : 'e.g. What is my comfort food?'}
                maxLength={180}
              />
            </Field>

            <Field label="Type">
              <select className="input" value={draft.type} onChange={(e) => changeType(e.target.value)}>
                {TYPE_OPTIONS[activeGame].map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            {!isTruthDare ? (
              <Field label="Hint (optional)">
                <input
                  className="input"
                  value={draft.hint || ''}
                  onChange={(e) => updateDraft({ hint: e.target.value })}
                  placeholder="A tiny nudge"
                  maxLength={120}
                />
              </Field>
            ) : null}
          </div>

          {!isTruthDare ? (
            <div className="mt-4">
              <span className="label">Answer options (select the correct one)</span>
              <div className="space-y-2">
                {draft.options.map((option, index) => (
                  <div key={index} className="flex items-center gap-2 rounded-2xl bg-baby/40 px-3 py-2 ring-1 ring-blush/30">
                    <input
                      type="radio"
                      checked={draft.correctIndex === index}
                      onChange={() => updateDraft({ correctIndex: index })}
                      className="h-4 w-4 accent-[#F28FB5]"
                      aria-label={`Correct option ${index + 1}`}
                    />
                    <input
                      className="w-full bg-transparent text-sm outline-none"
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      maxLength={90}
                    />
                    {draft.options.length > 2 ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft({
                            options: draft.options.filter((_, i) => i !== index),
                            correctIndex: Math.max(0, Math.min(draft.correctIndex, draft.options.length - 2)),
                          })
                        }
                        className="text-xs text-dark/40 hover:text-[#B23A5F]"
                      >
                        remove
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
              {draft.options.length < 6 ? (
                <button
                  type="button"
                  onClick={() => updateDraft({ options: [...draft.options, ''] })}
                  className="mt-2 text-xs font-semibold text-cherry"
                >
                  + add option
                </button>
              ) : null}
            </div>
          ) : null}

          {!isTruthDare ? (
            <Field label="Explanation (optional, shown after the game)" className="mt-4">
              <input
                className="input"
                value={draft.explanation || ''}
                onChange={(e) => updateDraft({ explanation: e.target.value })}
                placeholder="The cute reason behind the answer"
                maxLength={200}
              />
            </Field>
          ) : null}

          <div className="mt-4 flex gap-2">
            <Button onClick={saveDraft} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
            <Button variant="ghost" onClick={() => setDraft(null)}>
              Cancel
            </Button>
          </div>
        </Card>
      ) : null}

      <div className="space-y-2">
        {list.length === 0 ? (
          <Card className="p-5 text-sm text-dark/60">Nothing here yet. Add your first one above.</Card>
        ) : null}
        {list.map((item, index) => (
          <Card key={item.id} className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cherry">
                  #{index + 1} · {item.type}
                  {item.gameId ? ` · ${item.gameId}` : ''}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-dark">{item.prompt}</p>
                {item.options?.length ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {item.options.map((option, i) => (
                      <span
                        key={i}
                        className={`rounded-full px-2.5 py-1 text-[11px] ${
                          i === item.correctIndex
                            ? 'bg-emerald-50 font-bold text-emerald-700 ring-1 ring-emerald-200'
                            : 'bg-baby/70 text-dark/65'
                        }`}
                      >
                        {option} {i === item.correctIndex ? '✓' : ''}
                      </span>
                    ))}
                  </div>
                ) : null}
                {item.explanation ? <p className="mt-1 text-[11px] italic text-dark/50">{item.explanation}</p> : null}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-dark/70 ring-1 ring-blush/40 hover:bg-baby"
                >
                  Edit
                </button>
                {deleteId === item.id ? (
                  <span className="flex items-center gap-1 text-[11px] font-semibold">
                    <button type="button" onClick={() => remove(item)} className="rounded-full bg-[#B23A5F] px-2 py-1 text-white">
                      Delete
                    </button>
                    <button type="button" onClick={() => setDeleteId(null)} className="px-1 text-dark/50">
                      No
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDeleteId(item.id)}
                    className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-dark/45 ring-1 ring-blush/40 hover:text-[#B23A5F]"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
