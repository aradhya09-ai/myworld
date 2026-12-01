# Welcome to Aradhya's Little World ♡

A cute, pink, interactive friendship-gaming website. Visitors enter their name, play any of four
games about Aradhya in any order, and earn a **different certificate for each game** that can be
downloaded as a high-resolution PNG — again and again, without replaying.

There is also a private admin dashboard for Aradhya (Firebase Auth + role check in production) and a
"Create your own quiz" builder with shareable links and owner-only results.

---

## 1. What's inside

| Route | What it is |
| --- | --- |
| `/` | Landing screen: animated cat, hearts, mandatory name entry |
| `/welcome` | Personalized welcome ("Hiiii, [name]! 🎀") |
| `/games` | Game dashboard — all four games, no forced order |
| `/games/know-me` | **Game 01** · multiple-choice quiz (10 questions) |
| `/games/this-or-that` | **Game 02** · this-or-that preference pairs (8) |
| `/games/truth-or-dare` | **Game 03** · truth/dare with 3 skips + completion % |
| `/games/personality` | **Game 04** · personality match (yes/no, MCQ, pick-one) |
| `/certificates` | Certificate shelf — re-download any time |
| `/certificate/:id` | Certificate view with PNG download |
| `/create-quiz` | Build a personalized quiz, preview, publish, copy share link |
| `/my-quizzes` | Creator's own quizzes and every friend's score |
| `/q/:id` | Public shared quiz link (friend enters name and plays) |
| `/admin` | **Private** admin dashboard (login required) |

Each game has its own intro/instructions, its own questions, its own scoring, its own completion
screen, and its own certificate:

1. **Certified Aradhya Expert** — quiz score + percentage
2. **Aradhya's Preference Specialist** — correct answers out of total + score
3. **Truth or Dare Survivor** — challenges completed + completion %
4. **Aradhya's Personality Expert** — personality match % + correct answers

Every completion stores a separate `game_results` attempt (with score, percentage, timestamp and
per-question detail) plus a `certificates` record with a unique ID such as `AW-EXP-1D7KGH`.
Replays create new attempts and new certificates; old ones stay on the shelf.

The three-word message form ("Describe Aradhya in exactly three words") is optional, appears after
any game, and never blocks the certificate.

---

## 2. Tech stack

- **React 18 + Vite** — app shell and routing (`react-router-dom`)
- **Tailwind CSS** — the pink design system (`tailwind.config.js`)
- **Framer Motion** — page/score animations
- **Firebase** — Firestore + Authentication (anonymous visitors, email/password admin)
- **Canvas renderer** (`src/lib/certificate.js`) — draws the 1600 × 1130 certificate and exports a PNG.
  Rendered on canvas instead of html2canvas so fonts, gradients, ribbons and shadows come out
  pixel-perfect at print resolution with no CSS-capture surprises.
- **Fonts** — Quicksand + Gochi Hand (Google Fonts)

---

## 3. Run it

```bash
bun install        # or: npm install
bun run dev        # or: npm run dev
```

Open **http://127.0.0.1:5173**. Production build:

```bash
bun run build      # outputs dist/
bun run preview
```

### Demo mode (no setup)

Without Firebase keys the app runs on a **local demo store** in `localStorage`, pre-seeded with
sample questions and three sample visitors so the admin dashboard is not empty.

- Everything works: games, scoring, certificates (real PNG downloads), messages, quiz builder,
  admin CRUD, visitor tracking.
- The first visit to `/admin` asks you to **create** the admin password. It is stored as a salted
  PBKDF2-SHA256 hash (150k iterations) in that browser — no password exists in the source code.
- Reset the demo by clearing the site's `localStorage` (`alw_*` keys) or running
  `localStorage.clear()` in the console.

> Demo mode is device-local by design. For a real deployment where Aradhya's laptop and a visitor's
> phone share the same data, connect Firebase (below). The app switches automatically.

---

## 4. Firebase setup (production)

### 4.1 Create the project

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Add project**.
2. **Build → Firestore Database → Create database** → choose a region → start in **production mode**
   (the rules file below replaces the defaults).
3. **Build → Authentication → Get started → Sign-in method** and enable:
   - **Anonymous** (visitors get a stable uid so they can re-download their own certificates)
   - **Email/Password** (only for the admin)
4. **Project settings → Your apps** → add a **Web app** (`</>`) → copy the `firebaseConfig` values.

### 4.2 Add the keys

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_ADMIN_EMAIL=your-admin-email@example.com
```

Restart `bun run dev`. The app now uses Firestore + Firebase Auth (the admin badge says
"firebase").

### 4.3 Deploy the security rules

```bash
npm i -g firebase-tools
firebase login
firebase use --add          # pick your project
firebase deploy --only firestore:rules
```

`firestore.rules` in this repo is the source of truth. It enforces:

- visitors: each anonymous visitor can read/write only their own `visitors/{uid}` document.
- game results & certificates: a visitor can create/read only records with their own uid; only the
  admin can read everything, update or delete.
- messages: visitors may create their own; only admin can read them.
- personalized quizzes: public read (the share link), owner-only update/delete.
- personalized quiz results: readable by the visitor or the quiz owner only.
- questions & challenges: public read (needed to play), admin-only writes.
- `admin_users`: nobody can write from the client — you create that document by hand.
- Everything not listed is denied by default.

### 4.4 Create the admin account (once)

1. **Authentication → Users → Add user** → email + strong password.
2. Copy the new user's **UID**.
3. **Firestore → Start collection** `admin_users` → **Document ID = that UID** → field
   `role` (string) = `admin`.
4. Open `/admin` (no link is shown in the public navigation), sign in with that email/password.
5. The dashboard's Overview tab will offer **"Load starter content"** — it writes the 26 starter
   questions and 20 truths/dares into Firestore so the games are playable immediately.

There is no admin registration in the UI, and the rules reject admin writes from any account without
that `admin_users` document.

### 4.5 Authorized domains

When deploying, add your domain (and `localhost` for development) under
**Authentication → Settings → Authorized domains**, otherwise anonymous sign-in will fail.

---

## 5. Deployment

### Vercel (recommended)

1. Push this folder to GitHub.
2. In Vercel: **Add New → Project → Import** the repo.
3. Framework preset **Vite**, build command `bun run build` (or `npm run build`), output `dist`.
4. Add the six `VITE_FIREBASE_*` variables (and `VITE_ADMIN_EMAIL`) under **Settings → Environment
   Variables**.
5. Deploy. `vercel.json` already rewrites every route to `index.html` so `/q/:id`, `/certificate/:id`
   and `/admin` work on refresh.
6. Add the Vercel domain to Firebase **Authorized domains**.

### Firebase Hosting

```bash
bun run build
firebase deploy --only hosting,firestore:rules
```

`firebase.json` serves `dist/` with the same SPA rewrite. Add the hosting domain to Firebase
**Authorized domains** as well.

> The Firebase web config is not a secret; it is meant to be public. All protection lives in the
> security rules and the `admin_users` role document. Never put a service-account key or an API secret
> in this project.

---

## 6. Data model

```
visitors/{visitorId}          { name, createdAt, lastActive, visitorId }
questions/{questionId}        { gameId, type, prompt, options[], correctIndex, hint?, explanation?, order }
challenges/{challengeId}      { gameId: 'truthdare', type: 'truth'|'dare', prompt }
game_results/{resultId}       { visitorId, visitorName, gameId, score, total, percentage, completed, details, createdAt }
certificates/{certificateId}  { id, visitorId, visitorName, gameId, title, gameTitle, score, total, percentage, stats[], flavour, issuedAt }
messages/{messageId}          { visitorId, visitorName, words[3], text, gameId, createdAt }
personalized_quizzes/{id}     { id, ownerId, creatorName, title, theme, questions[], createdAt }
personalized_quiz_results/{id}{ quizId, quizOwnerId, quizTitle, visitorId, visitorName, score, total, percentage, details, createdAt }
admin_users/{uid}             { role: 'admin' }
```

`src/lib/db.js` holds one API with two drivers (local + Firebase), so all pages use the same calls.

---

## 7. Admin dashboard

- **Overview** — unique visitors, games played, certificates, personalized quizzes, messages, most
  popular game, recent visitors with a ✓/✗ row per game. Also loads starter content on a fresh
  Firebase project.
- **Visitors** — table of name / games played / attempts / last active / certificates; click
  **Details** for every attempt, best score per game and all three-word messages from that visitor.
- **Game tracking** — a ✓/✗ completion matrix per visitor, plus a per-game results table with date &
  time, score, percentage, completion status, certificate flag and certificate ID.
- **Certificates** — every certificate, filterable by game, with unique ID and issue date.
- **Questions** — full CRUD for all four games (prompt, options, correct answer, hints,
  explanations), truth/dare challenge CRUD, and "Restore starters". Changes appear on the public site
  immediately.
- **Messages** — every three-word description with visitor and timestamp.
- **Quizzes** — creator, title, question count, participant count, creation date, open/delete.

---

## 8. Customising

- **Questions** — easiest through `/admin` → Questions. The defaults live in `src/lib/seed.js`
  (also used for demo seeding and the admin "restore starters" button).
- **Colours** — `tailwind.config.js` (`baby`, `blush`, `cherry`, `dark`, `cream`).
- **Fonts** — the Google Fonts `<link>` in `index.html` and `fontFamily` in the Tailwind config.
- **Certificate text/design** — `src/lib/certificate.js` (title, stats, cat, seal, signature, ID, date).
- **Aradhya's own name/signature** — the canvas signature string and `flavour` lines in
  `src/lib/issue.js`.

---

## 9. Security notes & honest limitations

- Public visitors are anonymous Firebase users. Rules scope every read/write to `request.auth.uid`;
  the admin role is a Firestore document, not a hidden button.
- Demo mode's admin is local to one browser. It exists only so the site is fully functional before
  Firebase is configured.
- **Scoring happens in the browser** because the games must run without Cloud Functions. The
  questions collection is publicly readable (the games need prompts and options), so a determined
  visitor could read the correct answers in DevTools before playing. Result/certificate documents are
  validated by the rules (owner, game id, numeric bounds, name length) but the score itself is
  client-reported. If scores ever need to be cheat-proof, move scoring into a Cloud Function and make
  `correctIndex` admin-only.
- Certificates are cached on the visitor's device (`alw_my_certificates`) so "download again later"
  always works, even offline; the Firestore copy is the durable record.
- Admin passwords are never present in the client bundle. The demo hash is produced with Web Crypto
  (PBKDF2, random salt) only when you create the account.

---

## 10. Tested flows (what was verified)

- Landing → mandatory name validation → personalized welcome → dashboard.
- All four games played to completion; scores, percentage, review and per-game certificate generated.
- Certificate page renders a 1600 × 1130 PNG and downloads it.
- Three-word message saved and shown in the admin Messages tab.
- `/certificates` shelf lists every earned certificate.
- Admin demo setup (hashed password), sign-in, refresh persistence, all seven tabs, and creating a
  question that appears on the public game.
- Create-your-own-quiz → publish → share link → a friend enters their name → plays → score saved →
  visible to the creator under "Results".
- Layout checked at 1280 px and 390 px with no horizontal overflow.

Not verified in this environment: real Firebase network calls (no project keys here), and genuine
mouse clicks inside the preview panel (its background tab does not receive synthetic pointer events),
so UI flows were driven through the same DOM/React handlers programmatically. The certificate design
is rendered by canvas and was reviewed as an image.

---

Made with love, glitter and a little bit of chaos ♡
