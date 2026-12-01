import { db, makeCertificateId } from './db';
import { GAMES } from './seed';

/** Save one completed attempt (every replay is stored separately). */
export function recordResult({ visitor, gameId, score, total, percentage, details }) {
  return db.addResult({
    visitorId: visitor.id,
    visitorName: visitor.name,
    gameId,
    score,
    total,
    percentage,
    completed: true,
    details: details || null,
  });
}

/** Create the certificate that belongs to this exact game + attempt. */
export async function issueCertificate({ visitor, gameId, score, total, percentage, stats }) {
  const game = GAMES[gameId];
  const cert = {
    id: makeCertificateId(gameId),
    visitorId: visitor.id,
    visitorName: visitor.name,
    gameId,
    title: game.certTitle,
    gameTitle: game.title,
    score,
    total,
    percentage,
    stats:
      stats ||
      [
        { label: 'Score', value: `${score} / ${total}` },
        { label: 'Percentage', value: `${percentage}%` },
      ],
    flavour: `${visitor.name} ${game.certFlavour}.`,
    issuedAt: new Date().toISOString(),
  };
  await db.addCertificate(cert);
  return cert;
}
