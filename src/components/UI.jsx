import { createElement } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { HeartIcon, SparkleIcon } from './Cat';

export function Logo({ small = false }) {
  return (
    <Link to="/games" className="group inline-flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-blush to-cherry text-lg shadow-soft transition group-hover:rotate-6">
        🐾
      </span>
      <span className={`font-hand leading-none text-dark ${small ? 'text-lg' : 'text-2xl'}`}>
        Aradhya&apos;s Little World <span className="text-cherry">♡</span>
      </span>
    </Link>
  );
}

const NAV = [
  { to: '/games', label: 'Game Zone', emoji: '🎮' },
  { to: '/create-quiz', label: 'Create a Quiz', emoji: '✏️' },
  { to: '/certificates', label: 'Certificates', emoji: '🏆' },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-30 glass-nav">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Logo />
        <nav className="hide-scrollbar -mx-1 flex max-w-full items-center gap-1 overflow-x-auto px-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  isActive ? 'bg-white text-dark shadow-soft' : 'text-dark/65 hover:bg-white/70 hover:text-dark'
                }`
              }
            >
              <span className="mr-1">{item.emoji}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-10 pt-4 text-center text-xs text-dark/60">
      <p className="font-hand text-lg text-cherry">made with love, glitter and a little bit of chaos ♡</p>
      <p className="mt-1">Aradhya&apos;s Little World · a friendship gaming corner · every heart belongs here</p>
    </footer>
  );
}

export function Shell({ children, wide = false, noFooter = false }) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Nav />
      <main className={`relative z-10 mx-auto w-full flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-10 ${wide ? 'max-w-7xl' : 'max-w-6xl'}`}>
        {children}
      </main>
      {noFooter ? null : <Footer />}
    </div>
  );
}

const VARIANTS = {
  primary: 'btn-primary',
  soft: 'btn-soft',
  ghost: 'btn-ghost',
  dark: 'bg-dark text-white hover:-translate-y-0.5 hover:bg-dark/90',
};

const SIZES = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-base',
  lg: 'px-8 py-3.5 text-base sm:text-lg',
};

export function Button({ as = 'button', variant = 'primary', size = 'md', className = '', children, ...props }) {
  return createElement(
    as,
    {
      className: `btn ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`,
      ...props,
    },
    children
  );
}

export function Card({ className = '', children, ...props }) {
  return (
    <div className={`card ${className}`} {...props}>
      {children}
    </div>
  );
}

export function Field({ label, hint, error, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      {label ? <span className="label">{label}</span> : null}
      {children}
      {hint && !error ? <span className="mt-1.5 block text-xs text-dark/55">{hint}</span> : null}
      {error ? <span className="mt-1.5 block text-xs font-semibold text-[#B23A5F]">{error}</span> : null}
    </label>
  );
}

export function Progress({ value = 0, className = '' }) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={`h-2.5 w-full overflow-hidden rounded-full bg-white/70 ring-1 ring-blush/40 ${className}`}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-blush via-cherry to-cherry transition-all duration-500"
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}

export function Loader({ label = 'Sprinkling pink dust…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-3 w-3 animate-bounce rounded-full bg-cherry"
            style={{ animationDelay: `${i * 0.12}s` }}
          />
        ))}
      </div>
      <p className="font-hand text-xl text-dark/70">{label}</p>
    </div>
  );
}

export function ErrorCard({ message, onRetry, children }) {
  return (
    <Card className="card-pad mx-auto max-w-xl text-center">
      <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-baby text-2xl">🥺</div>
      <h2 className="font-hand text-2xl text-dark">A tiny hiccup</h2>
      <p className="mt-2 text-sm text-dark/70">{message}</p>
      {children}
      {onRetry ? (
        <Button className="mt-5" onClick={onRetry}>
          Try again ♡
        </Button>
      ) : null}
    </Card>
  );
}

export function PageTitle({ eyebrow, title, subtitle, right }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? (
          <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-cherry">
            <SparkleIcon className="h-4 w-4" /> {eyebrow}
          </p>
        ) : null}
        <h1 className="font-hand text-4xl leading-tight text-dark sm:text-5xl">{title}</h1>
        {subtitle ? <p className="mt-2 max-w-2xl text-sm text-dark/70 sm:text-base">{subtitle}</p> : null}
      </div>
      {right}
    </div>
  );
}

export function VisitorChip({ name }) {
  if (!name) return null;
  return (
    <span className="pill bg-white/85 shadow-soft">
      <HeartIcon className="h-3.5 w-3.5 text-cherry" />
      {name}
    </span>
  );
}
