import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card } from '../../components/UI';
import { GAMES, GAME_ORDER } from '../../lib/seed';

const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';
const fmtDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

function StatCard({ label, value, note, emoji }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-dark/50">{label}</p>
        <span className="text-lg">{emoji}</span>
      </div>
      <p className="mt-2 font-hand text-3xl leading-none text-dark">{value}</p>
      {note ? <p className="mt-1 text-[11px] text-dark/50">{note}</p> : null}
    </Card>
  );
}

export function OverviewPanel({ data }) {
  const { visitors, results, certificates, quizzes, messages, quizResults } = data;
  const popular = useMemo(() => {
    if (!results.length) return '—';
    const counts = {};
    results.forEach((r) => {
      counts[r.gameId] = (counts[r.gameId] || 0) + 1;
    });
    const [topId] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return GAMES[topId]?.title || topId;
  }, [results]);

  const recent = useMemo(
    () => [...visitors].sort((a, b) => new Date(b.lastActive || 0) - new Date(a.lastActive || 0)).slice(0, 6),
    [visitors]
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Unique visitors" value={visitors.length} emoji="👥" note="everyone who entered a name" />
        <StatCard label="Games played" value={results.length} emoji="🎮" note={`${new Set(results.map((r) => r.gameId)).size} of 4 games used`} />
        <StatCard label="Certificates generated" value={certificates.length} emoji="🏆" />
        <StatCard label="Personalized quizzes" value={quizzes.length} emoji="✏️" note={`${quizResults.length} plays by friends`} />
        <StatCard label="Messages received" value={messages.length} emoji="💌" note="three-word descriptions" />
        <StatCard label="Most popular game" value={popular} emoji="💗" />
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-hand text-2xl text-dark">Recent visitors</h2>
          <span className="pill bg-baby">latest activity</span>
        </div>
        <div className="mt-3 space-y-2">
          {recent.length === 0 ? <p className="text-sm text-dark/55">No visitors yet.</p> : null}
          {recent.map((visitor) => {
            const attempts = results.filter((r) => r.visitorId === visitor.id);
            return (
              <div key={visitor.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-baby/40 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-white font-hand text-lg text-cherry">
                    {visitor.name?.[0]?.toUpperCase() || '♡'}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-dark">{visitor.name}</p>
                    <p className="text-[11px] text-dark/50">{attempts.length} attempt(s) · {fmtDate(visitor.lastActive)}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  {GAME_ORDER.map((gameId) => (
                    <span
                      key={gameId}
                      title={GAMES[gameId].title}
                      className={`grid h-6 w-6 place-items-center rounded-full text-[10px] ${
                        attempts.some((a) => a.gameId === gameId) ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-dark/25'
                      }`}
                    >
                      {attempts.some((a) => a.gameId === gameId) ? '✓' : '·'}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export function VisitorsPanel({ data }) {
  const { visitors, results, certificates, messages } = data;
  const [expanded, setExpanded] = useState(null);

  const rows = visitors.map((visitor) => {
    const attempts = results.filter((r) => r.visitorId === visitor.id);
    return {
      ...visitor,
      attempts,
      gamesPlayed: new Set(attempts.map((a) => a.gameId)).size,
      certificates: certificates.filter((c) => c.visitorId === visitor.id).length,
    };
  });

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <h2 className="font-hand text-2xl text-dark">Visitor activity</h2>
        <p className="text-xs text-dark/55">Click a visitor to see everything they played. {rows.length} visitor(s) total.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-dark/45">
                <th className="py-2 pr-3">Visitor</th>
                <th className="py-2 pr-3">Games played</th>
                <th className="py-2 pr-3">Attempts</th>
                <th className="py-2 pr-3">Last active</th>
                <th className="py-2 pr-3">Certificates</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-blush/30 align-top">
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-dark">{row.name}</p>
                    <p className="text-[10px] text-dark/40">{row.id}</p>
                  </td>
                  <td className="py-3 pr-3 text-dark/70">{row.gamesPlayed}/4</td>
                  <td className="py-3 pr-3 text-dark/70">{row.attempts.length}</td>
                  <td className="py-3 pr-3 text-dark/70">{fmtDate(row.lastActive)}</td>
                  <td className="py-3 pr-3 text-dark/70">{row.certificates}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setExpanded(expanded === row.id ? null : row.id)}
                      className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-dark/60 ring-1 ring-blush/40 hover:bg-baby"
                    >
                      {expanded === row.id ? 'Hide' : 'Details'}
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-sm text-dark/50">
                    No visitors recorded yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>

      {expanded ? (
        <Card className="p-5">
          {(() => {
            const row = rows.find((r) => r.id === expanded);
            if (!row) return null;
            const mine = messages.filter((m) => m.visitorId === row.id);
            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-hand text-2xl text-dark">{row.name}&apos;s full activity</h2>
                  <span className="pill bg-baby">
                    joined {fmtDate(row.createdAt)} · active {fmtDateTime(row.lastActive)}
                  </span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-4">
                  {GAME_ORDER.map((gameId) => {
                    const attempts = row.attempts.filter((a) => a.gameId === gameId);
                    const best = attempts.length ? Math.max(...attempts.map((a) => a.percentage)) : null;
                    return (
                      <div
                        key={gameId}
                        className={`rounded-2xl p-3 ring-1 ${
                          attempts.length ? 'bg-emerald-50/70 ring-emerald-200' : 'bg-white ring-blush/30'
                        }`}
                      >
                        <p className="text-[10px] font-bold uppercase tracking-wider text-dark/50">
                          {GAMES[gameId].emoji} {GAMES[gameId].short}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-dark">
                          {attempts.length ? `${best}% best` : 'not played'}
                        </p>
                        <p className="text-[10px] text-dark/50">{attempts.length} attempt(s)</p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-dark/45">Every attempt</p>
                  {row.attempts.length === 0 ? <p className="text-sm text-dark/50">No attempts yet.</p> : null}
                  {row.attempts.map((attempt) => {
                    const cert = certificates.find((c) => c.visitorId === row.id && c.gameId === attempt.gameId);
                    return (
                      <div key={attempt.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-baby/40 px-3 py-2 text-xs">
                        <span className="font-semibold text-dark">{GAMES[attempt.gameId]?.title || attempt.gameId}</span>
                        <span className="text-dark/65">
                          {attempt.score}/{attempt.total} · {attempt.percentage}%
                        </span>
                        <span className="text-dark/50">{fmtDateTime(attempt.createdAt)}</span>
                        <span className="rounded-full bg-white px-2 py-1 text-[10px] text-dark/50">
                          {cert ? `cert ${cert.id}` : 'no certificate'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-dark/45">Three-word messages</p>
                  {mine.length ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {mine.map((message) => (
                        <span key={message.id} className="pill bg-white shadow-soft">
                          “{message.text}”
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-sm text-dark/50">None yet.</p>
                  )}
                </div>
              </>
            );
          })()}
        </Card>
      ) : null}
    </div>
  );
}

export function GamesPanel({ data }) {
  const { results, visitors, certificates } = data;
  const [activeGame, setActiveGame] = useState('quiz');

  const gameResults = results.filter((r) => r.gameId === activeGame).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const rows = visitors
    .map((visitor) => ({
      visitor,
      attempts: results.filter((r) => r.visitorId === visitor.id),
    }))
    .filter((row) => row.attempts.length > 0);

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <h2 className="font-hand text-2xl text-dark">Who completed what</h2>
        <p className="text-xs text-dark/55">✓ means they finished that game at least once.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-dark/45">
                <th className="py-2 pr-3">Visitor</th>
                {GAME_ORDER.map((gameId) => (
                  <th key={gameId} className="py-2 pr-3 text-center">
                    {GAMES[gameId].short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ visitor, attempts }) => (
                <tr key={visitor.id} className="border-t border-blush/30">
                  <td className="py-2 pr-3 font-semibold text-dark">{visitor.name}</td>
                  {GAME_ORDER.map((gameId) => {
                    const done = attempts.some((a) => a.gameId === gameId);
                    return (
                      <td key={gameId} className="py-2 pr-3 text-center">
                        <span
                          className={`inline-grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
                            done ? 'bg-emerald-100 text-emerald-700' : 'bg-baby/60 text-dark/30'
                          }`}
                        >
                          {done ? '✓' : '✗'}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        {GAME_ORDER.map((gameId) => (
          <button
            key={gameId}
            type="button"
            onClick={() => setActiveGame(gameId)}
            className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
              activeGame === gameId ? 'bg-dark text-white' : 'bg-white/80 text-dark/60 hover:bg-white'
            }`}
          >
            {GAMES[gameId].emoji} {GAMES[gameId].short} ({results.filter((r) => r.gameId === gameId).length})
          </button>
        ))}
      </div>

      <Card className="p-5">
        <h2 className="font-hand text-2xl text-dark">{GAMES[activeGame].title} · attempts</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-dark/45">
                <th className="py-2 pr-3">Visitor</th>
                <th className="py-2 pr-3">Date & time</th>
                <th className="py-2 pr-3">Score</th>
                <th className="py-2 pr-3">Percentage</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Certificate</th>
                <th className="py-2">Certificate ID</th>
              </tr>
            </thead>
            <tbody>
              {gameResults.map((result) => {
                const cert = certificates.find((c) => c.visitorId === result.visitorId && c.gameId === result.gameId);
                return (
                  <tr key={result.id} className="border-t border-blush/30 text-dark/70">
                    <td className="py-2 pr-3 font-semibold text-dark">{result.visitorName}</td>
                    <td className="py-2 pr-3 text-xs">{fmtDateTime(result.createdAt)}</td>
                    <td className="py-2 pr-3">
                      {result.score}/{result.total}
                    </td>
                    <td className="py-2 pr-3 font-semibold text-dark">{result.percentage}%</td>
                    <td className="py-2 pr-3">
                      <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">completed</span>
                    </td>
                    <td className="py-2 pr-3 text-xs">{cert ? '✓ generated' : '—'}</td>
                    <td className="py-2 text-[11px]">{cert?.id || '—'}</td>
                  </tr>
                );
              })}
              {gameResults.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-sm text-dark/50">
                    Nobody has played this game yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export function CertificatesPanel({ data }) {
  const { certificates } = data;
  const [filter, setFilter] = useState('all');
  const list = filter === 'all' ? certificates : certificates.filter((c) => c.gameId === filter);

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-hand text-2xl text-dark">Certificate management</h2>
          <p className="text-xs text-dark/55">{certificates.length} certificate(s) generated across all games.</p>
        </div>
        <select className="input w-auto py-2 text-xs" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All games</option>
          {GAME_ORDER.map((gameId) => (
            <option key={gameId} value={gameId}>
              {GAMES[gameId].title}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider text-dark/45">
              <th className="py-2 pr-3">Visitor</th>
              <th className="py-2 pr-3">Game</th>
              <th className="py-2 pr-3">Certificate title</th>
              <th className="py-2 pr-3">Score</th>
              <th className="py-2 pr-3">Certificate ID</th>
              <th className="py-2">Issued</th>
            </tr>
          </thead>
          <tbody>
            {list.map((cert) => (
              <tr key={cert.id} className="border-t border-blush/30 text-dark/70">
                <td className="py-2 pr-3 font-semibold text-dark">{cert.visitorName}</td>
                <td className="py-2 pr-3 text-xs">{GAMES[cert.gameId]?.short || cert.gameId}</td>
                <td className="py-2 pr-3 text-xs">{cert.title}</td>
                <td className="py-2 pr-3">
                  {cert.score}/{cert.total} · {cert.percentage}%
                </td>
                <td className="py-2 pr-3 text-[11px]">{cert.id}</td>
                <td className="py-2 text-xs">{fmtDate(cert.issuedAt)}</td>
              </tr>
            ))}
            {list.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-sm text-dark/50">
                  No certificates yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function MessagesPanel({ data }) {
  const { messages } = data;
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <h2 className="font-hand text-2xl text-dark">Messages & three-word descriptions</h2>
        <p className="text-xs text-dark/55">{messages.length} message(s) from visitors.</p>
      </Card>
      <div className="grid gap-3 sm:grid-cols-2">
        {messages.map((message) => (
          <Card key={message.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-dark">{message.visitorName}</p>
                <p className="text-[10px] text-dark/45">
                  {fmtDateTime(message.createdAt)} · after {GAMES[message.gameId]?.short || message.gameId}
                </p>
              </div>
              <span className="text-lg">💌</span>
            </div>
            <p className="mt-2 font-hand text-2xl text-cherry">
              {(message.words || String(message.text || '').split(' ')).join(' · ')}
            </p>
          </Card>
        ))}
        {messages.length === 0 ? <Card className="p-5 text-sm text-dark/50">No messages yet.</Card> : null}
      </div>
    </div>
  );
}

export function QuizzesPanel({ data, onDelete, busyId }) {
  const { quizzes, quizResults } = data;
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-hand text-2xl text-dark">Personalized quiz management</h2>
          <p className="text-xs text-dark/55">Every visitor-created quiz. Remove anything inappropriate.</p>
        </div>
        <span className="pill bg-baby">{quizzes.length} quizzes</span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider text-dark/45">
              <th className="py-2 pr-3">Creator</th>
              <th className="py-2 pr-3">Quiz title</th>
              <th className="py-2 pr-3">Questions</th>
              <th className="py-2 pr-3">Participants</th>
              <th className="py-2 pr-3">Created</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {quizzes.map((quiz) => {
              const participants = quizResults.filter((r) => r.quizId === quiz.id);
              return (
                <tr key={quiz.id} className="border-t border-blush/30 text-dark/70">
                  <td className="py-2 pr-3 font-semibold text-dark">{quiz.creatorName}</td>
                  <td className="py-2 pr-3">{quiz.title}</td>
                  <td className="py-2 pr-3">{quiz.questions?.length || 0}</td>
                  <td className="py-2 pr-3">{participants.length}</td>
                  <td className="py-2 pr-3 text-xs">{fmtDate(quiz.createdAt)}</td>
                  <td className="py-2">
                    <div className="flex items-center gap-2">
                      <Link to={`/q/${quiz.id}`} className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-dark/60 ring-1 ring-blush/40">
                        open
                      </Link>
                      <Button size="sm" variant="ghost" disabled={busyId === quiz.id} onClick={() => onDelete(quiz.id)}>
                        {busyId === quiz.id ? 'removing…' : 'delete'}
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {quizzes.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-sm text-dark/50">
                  No personalized quizzes yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
