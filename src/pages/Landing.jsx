import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FloatingDecor } from '../components/Decor';
import { Cat } from '../components/Cat';
import { Button, Card, Footer, Logo } from '../components/UI';
import { useApp } from '../lib/store';

export default function Landing() {
  const { visitor, signInVisitor } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const enter = async (event) => {
    event?.preventDefault();
    const clean = name.trim();
    if (clean.length < 2) {
      setError('Your name is mandatory, cutie — at least 2 letters ♡');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await signInVisitor(clean);
      navigate('/welcome');
    } catch (err) {
      setError(err?.message || 'Could not save your name. Try again?');
      setBusy(false);
    }
  };

  const continueAsVisitor = () => navigate('/games');

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <FloatingDecor hearts={18} sparkles={22} />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <span className="hidden rounded-full border border-white bg-white/70 px-4 py-2 text-xs font-semibold text-dark/70 shadow-soft sm:inline-flex">
          ✨ a friendship gaming world
        </span>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-6 px-5 pb-10 pt-2 sm:px-8 md:grid-cols-[1.02fr_1fr] md:gap-10">
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="order-2 text-center md:order-1 md:text-left"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-cherry shadow-soft">
            🎀 psst… there are certificates inside
          </span>

          <h1 className="mt-4 font-hand text-[2.6rem] leading-[1.05] text-dark sm:text-6xl">
            Welcome to
            <br />
            Aradhya&apos;s Little
            <br />
            <span className="relative inline-block text-cherry">
              World
              <svg
                viewBox="0 0 200 16"
                className="absolute -bottom-2 left-0 h-3 w-full text-blush"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M2 12 C 50 2, 150 2, 198 10" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
              </svg>
            </span>{' '}
            ♡
          </h1>

          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-dark/70 sm:text-base md:mx-0">
            Four little games, one very pink world, and a whole lot of Aradhya to find out about. Play any game, any
            time — every one gives you your own certificate.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
            {['4 games', '4 certificates', 'infinite replay'].map((item) => (
              <span key={item} className="pill bg-white/80 shadow-soft">
                ♡ {item}
              </span>
            ))}
          </div>

          <div className="relative mx-auto mt-6 w-fit md:mx-0">
            <div className="animate-floaty">
              <Cat size={230} className="drop-shadow-[0_24px_35px_rgba(242,143,181,0.35)]" />
            </div>
            <span className="absolute -left-8 top-6 animate-twinkle text-xl">✨</span>
            <span className="absolute -right-6 top-16 animate-twinkle text-lg" style={{ animationDelay: '1s' }}>
              🩷
            </span>
            <span className="absolute bottom-6 right-0 animate-floaty font-hand text-sm text-cherry" style={{ animationDelay: '.6s' }}>
              meow ♡
            </span>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="order-1 md:order-2"
        >
          <Card className="card-pad relative overflow-hidden">
            <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-baby blur-2xl" />
            <div className="relative">
              <p className="font-hand text-3xl text-cherry sm:text-4xl">Hewwooo! ฅ^•ﻌ•^ฅ</p>
              <p className="mt-2 text-sm text-dark/75 sm:text-base">Welcome to my little corner of the internet.</p>

              {visitor ? (
                <div className="mt-6">
                  <div className="rounded-3xl bg-baby/70 p-4 ring-1 ring-blush/40">
                    <p className="text-sm text-dark/70">
                      Welcome back, <span className="font-bold text-dark">{visitor.name}</span>! Your certificates are
                      still saved.
                    </p>
                  </div>
                  <Button size="lg" className="mt-4 w-full" onClick={continueAsVisitor}>
                    Continue as {visitor.name} ♡
                  </Button>
                  <p className="mt-3 text-center text-xs text-dark/50">or enter a new name below to start fresh</p>
                  <div className="my-4 flex items-center gap-3 text-xs text-dark/40">
                    <span className="h-px flex-1 bg-blush/50" /> ✦ <span className="h-px flex-1 bg-blush/50" />
                  </div>
                </div>
              ) : null}

              <form onSubmit={enter} className="mt-5">
                <label htmlFor="visitor-name" className="mb-2 block text-sm font-bold text-dark">
                  {visitor ? 'A new name?' : "Before we begin, what's your name?"}
                </label>
                <input
                  id="visitor-name"
                  className="input"
                  placeholder="Enter your name..."
                  value={name}
                  maxLength={40}
                  autoComplete="given-name"
                  onChange={(event) => {
                    setName(event.target.value);
                    setError('');
                  }}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'name-error' : undefined}
                />
                {error ? (
                  <p id="name-error" className="mt-2 text-xs font-semibold text-[#B23A5F]">
                    {error}
                  </p>
                ) : (
                  <p className="mt-2 text-[11px] text-dark/50">Your name appears on your certificates, so spell it cute.</p>
                )}

                <Button type="submit" size="lg" className="mt-4 w-full" disabled={busy}>
                  {busy ? 'Opening the gate…' : "Let's Go ♡"}
                </Button>
              </form>

              <p className="mt-4 text-center text-[11px] leading-relaxed text-dark/45">
                No sign-up, no passwords, no spam. Just a name and a lot of pink.
              </p>
            </div>
          </Card>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center">
            <span className="pill bg-white/70">🩷 made by Aradhya</span>
            <span className="pill bg-white/70">🏆 4 certificates</span>
          </div>
        </motion.section>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
