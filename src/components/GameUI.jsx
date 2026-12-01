import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button, Card, Progress } from './UI';
import { HeartIcon, SparkleIcon } from './Cat';
import { db } from '../lib/db';
import { downloadCertificate } from '../lib/certificate';
import { GAMES } from '../lib/seed';

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: 'easeOut' },
};

export function GameHeader({ game, progress, stepLabel, right }) {
  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <Link
          to="/games"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-dark/70 shadow-soft transition hover:-translate-y-0.5 hover:text-dark"
        >
          ← Game Zone
        </Link>
        <div className="flex items-center gap-2">
          {stepLabel ? <span className="pill bg-white/80">{stepLabel}</span> : null}
          {right}
        </div>
      </div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cherry">
            Game {game.no} · {game.emoji}
          </p>
          <h1 className="font-hand text-3xl leading-tight text-dark sm:text-4xl">{game.title}</h1>
        </div>
      </div>
      {typeof progress === 'number' ? <Progress value={progress} className="mt-4" /> : null}
    </div>
  );
}

export function GameIntro({ game, onStart, note, completed }) {
  return (
    <motion.div {...fadeUp} className="mx-auto max-w-3xl">
      <Card className="card-pad relative overflow-hidden">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-baby blur-2xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-baby to-blush text-2xl shadow-soft">
              {game.emoji}
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cherry">Game {game.no}</p>
              <h1 className="font-hand text-3xl leading-tight text-dark sm:text-4xl">{game.title}</h1>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-dark/75 sm:text-base">{game.description}</p>

          <div className="mt-5 rounded-3xl bg-baby/70 p-4 sm:p-5">
            <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-dark">
              <SparkleIcon className="h-4 w-4 text-cherry" /> How to play
            </p>
            <ul className="space-y-2 text-sm text-dark/75">
              {game.instructions.map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-0.5 text-cherry">♡</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {completed ? (
            <p className="mt-4 rounded-2xl bg-white/80 px-4 py-3 text-sm text-dark/70 ring-1 ring-blush/40">
              You already finished this game. Replays create a brand-new score and a brand-new certificate.
            </p>
          ) : null}

          {note}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={onStart} className="w-full sm:w-auto">
              {completed ? 'Play again ♡' : "Let's play 💗"}
            </Button>
            <Button as={Link} to="/games" variant="soft" size="lg" className="w-full sm:w-auto">
              Pick another game
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export function ScoreRing({ percentage = 0, size = 168, caption }) {
  const radius = size / 2 - 12;
  const circumference = 2 * Math.PI * radius;
  const value = Math.max(0, Math.min(100, Math.round(percentage)));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#FFE4EF" strokeWidth="14" fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#scoreGradient)"
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - (value / 100) * circumference }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="scoreGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFC4D6" />
            <stop offset="100%" stopColor="#F28FB5" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <div className="font-hand text-4xl leading-none text-dark">{value}%</div>
        {caption ? <div className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-dark/55">{caption}</div> : null}
      </div>
    </div>
  );
}

export function CertificateCard({ cert, onView }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  if (!cert) return null;
  const viewCertificate = onView || (() => navigate(`/certificate/${cert.id}`));

  const handleDownload = async () => {
    setBusy(true);
    setError('');
    try {
      await downloadCertificate(cert);
    } catch (err) {
      setError(err?.message || 'Could not build the PNG. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-3xl border border-blush/50 bg-gradient-to-br from-white via-cream to-baby p-4 shadow-soft sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-cherry">
            <SparkleIcon className="h-3.5 w-3.5" /> Certificate unlocked
          </p>
          <p className="font-hand text-2xl text-dark">{cert.title}</p>
          <p className="text-xs text-dark/60">
            ID {cert.id} · {new Date(cert.issuedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        </div>
        <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-2xl shadow-soft">🎀</span>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button variant="primary" size="sm" onClick={viewCertificate} className="w-full sm:w-auto">
          View certificate
        </Button>
        <Button variant="soft" size="sm" onClick={handleDownload} disabled={busy} className="w-full sm:w-auto">
          {busy ? 'Preparing PNG…' : 'Download PNG ⬇'}
        </Button>
      </div>
      {error ? <p className="mt-2 text-xs font-semibold text-[#B23A5F]">{error}</p> : null}
    </div>
  );
}

export function BeforeYouLeave({ visitor, gameId }) {
  const [value, setValue] = useState('');
  const [status, setStatus] = useState('idle'); // idle | saving | done | skipped
  const [error, setError] = useState('');
  const words = value.trim().split(/\s+/).filter(Boolean);

  const submit = async (event) => {
    event.preventDefault();
    if (words.length !== 3) {
      setError('Exactly three words, cutie. Not two, not four ♡');
      return;
    }
    setStatus('saving');
    setError('');
    try {
      await db.addMessage({
        visitorId: visitor?.id || 'guest',
        visitorName: visitor?.name || 'A lovely visitor',
        words,
        text: words.join(' '),
        gameId,
      });
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setError(err?.message || 'Could not send that. Try once more?');
    }
  };

  if (status === 'done') {
    return (
      <Card className="card-pad bg-gradient-to-br from-white to-baby/70">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <p className="text-3xl">💌</p>
          <h3 className="mt-2 font-hand text-2xl text-dark">Saved in Aradhya&apos;s heart</h3>
          <p className="mt-1 text-sm text-dark/70">
            “{words.join(' ')}” — thank you for describing her so sweetly. She reads every single one.
          </p>
        </motion.div>
      </Card>
    );
  }

  if (status === 'skipped') {
    return (
      <Card className="card-pad">
        <p className="text-sm text-dark/70">
          No worries, you can always describe Aradhya later — your certificate is already yours ♡
        </p>
      </Card>
    );
  }

  return (
    <Card className="card-pad bg-gradient-to-br from-white to-baby/60">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cherry">Before you leave…</p>
      <h3 className="mt-1 font-hand text-2xl text-dark">Describe Aradhya in exactly three words.</h3>
      <p className="mt-1 text-sm text-dark/65">Optional, but she would absolutely print it and stick it on her wall.</p>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          className="input"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setError('');
          }}
          placeholder="e.g. soft chaotic golden"
          maxLength={60}
          aria-label="Three words describing Aradhya"
        />
        <Button type="submit" disabled={status === 'saving'} className="shrink-0">
          {status === 'saving' ? 'Sending…' : 'Submit ♡'}
        </Button>
      </form>
      {error ? <p className="mt-2 text-xs font-semibold text-[#B23A5F]">{error}</p> : null}
      <button
        type="button"
        onClick={() => setStatus('skipped')}
        className="mt-3 text-xs font-semibold text-dark/50 underline decoration-blush underline-offset-4 hover:text-dark"
      >
        Skip this, take me to my certificate
      </button>
    </Card>
  );
}

export function ResultPanel({ game, percentage, headline, subline, cert, onReplay, children, stats }) {
  return (
    <motion.div {...fadeUp} className="mx-auto max-w-4xl space-y-5">
      <Card className="card-pad overflow-hidden">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          <ScoreRing percentage={percentage} caption="your score" />
          <div className="flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cherry">
              {GAMES[game]?.title || 'Game'} · finished
            </p>
            <h1 className="mt-1 font-hand text-3xl leading-tight text-dark sm:text-4xl">{headline}</h1>
            <p className="mt-2 text-sm leading-relaxed text-dark/70">{subline}</p>
            {stats ? <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">{stats}</div> : null}
          </div>
        </div>
      </Card>

      {cert ? <CertificateCard cert={cert} /> : null}

      {children}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={onReplay} variant="primary" size="lg" className="w-full sm:w-auto">
          Play again ♡
        </Button>
        <Button as={Link} to="/games" variant="soft" size="lg" className="w-full sm:w-auto">
          Back to the game zone
        </Button>
        <Button as={Link} to="/certificates" variant="ghost" size="lg" className="w-full sm:w-auto">
          My certificates
        </Button>
      </div>
    </motion.div>
  );
}

export function HeartBurst() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 0, scale: 0.5 }}
          animate={{ opacity: [0, 1, 0], y: -90 - i * 14, scale: 1 }}
          transition={{ duration: 1.8, delay: i * 0.08, repeat: Infinity, repeatDelay: 1.6 }}
          className="absolute text-lg"
          style={{ left: `${12 + i * 15}%`, bottom: '8%' }}
        >
          {['💗', '✨', '🩷', '💕', '✦', '🎀'][i]}
        </motion.span>
      ))}
    </div>
  );
}

export { HeartIcon };
