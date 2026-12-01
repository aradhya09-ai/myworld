import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, ErrorCard, Loader, PageTitle, Shell } from '../components/UI';
import { CertificateCard } from '../components/GameUI';
import { useApp, useAsync } from '../lib/store';
import { db, getCachedCertificates } from '../lib/db';
import { GAMES } from '../lib/seed';

export default function MyCertificates() {
  const { visitor } = useApp();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => db.getCertificates({ visitorId: visitor.id }), [visitor.id]);

  const certificates = useMemo(() => {
    const cached = getCachedCertificates().filter((cert) => cert.visitorId === visitor.id);
    const merged = [...(data || []), ...cached];
    const unique = new Map();
    merged.forEach((cert) => {
      if (!unique.has(cert.id)) unique.set(cert.id, cert);
    });
    return [...unique.values()].sort((a, b) => new Date(b.issuedAt) - new Date(a.issuedAt));
  }, [data, visitor.id]);

  const missingGames = GAMES.quiz
    ? Object.values(GAMES).filter((game) => !certificates.some((cert) => cert.gameId === game.id))
    : [];

  return (
    <Shell>
      <PageTitle
        eyebrow="your trophy shelf"
        title="My Certificates 🏆"
        subtitle="Every certificate you have earned in Aradhya's little world. Download them as many times as you like — no replay needed."
        right={<span className="pill bg-white/85 shadow-soft">🎀 {certificates.length} total</span>}
      />

      {loading ? <Loader label="Gathering your ribbons…" /> : null}
      {error ? <ErrorCard message={error} onRetry={reload} /> : null}

      {!loading && !error && certificates.length === 0 ? (
        <Card className="card-pad mx-auto max-w-xl text-center">
          <p className="text-4xl">🎀</p>
          <h2 className="mt-2 font-hand text-2xl text-dark">Your shelf is empty (for now)</h2>
          <p className="mt-2 text-sm text-dark/65">
            Finish any game — just one is enough — and your very own pink certificate appears right here.
          </p>
          <Button as={Link} to="/games" className="mt-5">
            Go play a game ♡
          </Button>
        </Card>
      ) : null}

      {certificates.length > 0 ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {certificates.map((cert) => (
              <CertificateCard key={cert.id} cert={cert} onView={() => navigate(`/certificate/${cert.id}`)} />
            ))}
          </div>

          {missingGames.length ? (
            <div className="mt-7">
              <p className="mb-3 font-hand text-2xl text-dark">Still up for grabs 💗</p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {missingGames.map((game) => (
                  <Link key={game.id} to={`/games`} className="group">
                    <Card className="h-full p-4 transition hover:-translate-y-1 hover:shadow-lift">
                      <p className="text-2xl">{game.emoji}</p>
                      <p className="mt-1 font-hand text-lg leading-tight text-dark">{game.certTitle}</p>
                      <p className="mt-1 text-xs text-dark/55">from {game.title}</p>
                      <p className="mt-2 text-xs font-bold text-cherry">play now →</p>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <Card className="mt-7 p-5 text-center">
              <p className="font-hand text-2xl text-dark">You collected all four certificates! 🎉</p>
              <p className="mt-1 text-sm text-dark/65">Aradhya is officially impressed. Show these off everywhere.</p>
            </Card>
          )}
        </>
      ) : null}
    </Shell>
  );
}
