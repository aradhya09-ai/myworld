import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, ErrorCard, Loader, PageTitle, Shell } from '../components/UI';
import { useApp, useAsync } from '../lib/store';
import { db } from '../lib/db';

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export default function MyQuizzes() {
  const { visitor } = useApp();
  const navigate = useNavigate();
  const [openResults, setOpenResults] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [actionError, setActionError] = useState('');

  const { data, loading, error, reload } = useAsync(
    async () => {
      const [quizzes, results] = await Promise.all([
        db.getQuizzesByOwner(visitor.id),
        db.getQuizResults({ ownerId: visitor.id }),
      ]);
      return { quizzes, results };
    },
    [visitor.id]
  );

  const quizzes = data?.quizzes || [];
  const results = data?.results || [];

  const participantsFor = (quizId) => results.filter((r) => r.quizId === quizId);
  const shareLink = (quizId) => `${window.location.origin}/q/${quizId}`;

  const copy = async (quizId) => {
    try {
      await navigator.clipboard.writeText(shareLink(quizId));
      setCopiedId(quizId);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setActionError('Could not copy automatically — open the link and copy it from the address bar.');
    }
  };

  const remove = async (quizId) => {
    try {
      await db.deleteQuiz(quizId);
      setConfirmDelete(null);
      reload();
    } catch (err) {
      setActionError(err?.message || 'Could not delete this quiz.');
    }
  };

  const totalParticipants = useMemo(() => new Set(results.map((r) => `${r.quizId}:${r.visitorId}`)).size, [results]);

  return (
    <Shell>
      <PageTitle
        eyebrow="your little quiz studio"
        title="My Quizzes 📊"
        subtitle="Quizzes you created on this account. Share the link, then come back to see every friend's score."
        right={
          <div className="flex flex-wrap gap-2">
            <span className="pill bg-white/85 shadow-soft">🎀 {quizzes.length} quizzes</span>
            <span className="pill bg-white/85 shadow-soft">👥 {totalParticipants} plays</span>
            <Button as={Link} to="/create-quiz" size="sm">
              + New quiz
            </Button>
          </div>
        }
      />

      {loading ? <Loader label="Opening your quiz drawer…" /> : null}
      {error ? <ErrorCard message={error} onRetry={reload} /> : null}
      {actionError ? <p className="mb-3 text-sm font-semibold text-[#B23A5F]">{actionError}</p> : null}

      {!loading && !error && quizzes.length === 0 ? (
        <Card className="card-pad mx-auto max-w-xl text-center">
          <p className="text-4xl">✏️</p>
          <h2 className="mt-2 font-hand text-2xl text-dark">No quizzes yet</h2>
          <p className="mt-2 text-sm text-dark/65">
            Make a quiz about yourself and send one cute link to your friends. It takes about two minutes.
          </p>
          <Button as={Link} to="/create-quiz" className="mt-5">
            Create my first quiz ♡
          </Button>
        </Card>
      ) : null}

      <div className="space-y-4">
        {quizzes.map((quiz) => {
          const participants = participantsFor(quiz.id);
          const isOpen = openResults === quiz.id;
          return (
            <Card key={quiz.id} className="card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cherry">by {quiz.creatorName}</p>
                  <h2 className="font-hand text-2xl leading-tight text-dark sm:text-3xl">{quiz.title}</h2>
                  <p className="mt-1 text-xs text-dark/55">
                    {quiz.questions.length} questions · {participants.length} participant{participants.length === 1 ? '' : 's'} · created{' '}
                    {formatDate(quiz.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="soft" onClick={() => copy(quiz.id)}>
                    {copiedId === quiz.id ? 'Copied ✓' : 'Copy link'}
                  </Button>
                  <Button size="sm" variant="soft" onClick={() => navigate(`/q/${quiz.id}`)}>
                    Preview
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setOpenResults(isOpen ? null : quiz.id)}>
                    {isOpen ? 'Hide results' : `Results (${participants.length})`}
                  </Button>
                  {confirmDelete === quiz.id ? (
                    <span className="flex items-center gap-1.5 rounded-full bg-[#FDE8EF] px-2 py-1 text-xs font-semibold text-[#B23A5F]">
                      Sure?
                      <button type="button" onClick={() => remove(quiz.id)} className="rounded-full bg-[#B23A5F] px-2 py-1 text-[10px] text-white">
                        Delete
                      </button>
                      <button type="button" onClick={() => setConfirmDelete(null)} className="px-1 text-[10px] text-dark/50">
                        No
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(quiz.id)}
                      className="text-xs font-semibold text-dark/40 underline decoration-blush underline-offset-4 hover:text-[#B23A5F]"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 rounded-2xl bg-baby/50 px-3 py-2 text-xs text-dark/65 ring-1 ring-blush/30">
                <span className="font-semibold text-dark/70">Share link: </span>
                <span className="break-all">{shareLink(quiz.id)}</span>
              </div>

              {isOpen ? (
                <div className="mt-4">
                  <p className="mb-2 font-hand text-xl text-dark">Everyone who played 💌</p>
                  {participants.length === 0 ? (
                    <p className="rounded-2xl bg-white/70 p-4 text-sm text-dark/60">
                      No one has played yet. Send the link to your group chat — they have no excuse now.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[480px] text-left text-sm">
                        <thead>
                          <tr className="text-[10px] uppercase tracking-wider text-dark/45">
                            <th className="py-2">Visitor</th>
                            <th className="py-2">Score</th>
                            <th className="py-2">Percentage</th>
                            <th className="py-2">Played</th>
                          </tr>
                        </thead>
                        <tbody>
                          {participants.map((result) => (
                            <tr key={result.id} className="border-t border-blush/30 text-dark/75">
                              <td className="py-2 font-semibold text-dark">{result.visitorName}</td>
                              <td className="py-2">
                                {result.score} / {result.total}
                              </td>
                              <td className="py-2">{result.percentage}%</td>
                              <td className="py-2 text-xs">{formatDate(result.createdAt)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </Shell>
  );
}
