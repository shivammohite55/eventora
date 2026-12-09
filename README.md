# Eventora
Live site: https://shivammohite55.github.io/eventora/



Eventora is an event discovery and day planner for Pune college students.
It is built by Shivam and a friend, with the Instagram page
[@openforall26](https://www.instagram.com/openforall26) posting event
posters for PCCOE and nearby colleges.

- **Home feed** — every approved event, soonest first, with search and
  date / college / type filters. Each event carries a **7-second brief**:
  what is in it, and how it helps the student.
- **Event detail** — the full brief, how the day flows, what you get out
  of it, fee, tickets and contact.
- **Day planner** — three steps. Your details, your picks (ranked by how
  useful each event is for you), then a timed day plan with departure time,
  travel time and cost estimates, breaks, and clash handling. If everything
  you pick does not fit in one day, the planner says so and keeps the
  events that benefit you most.
- **My Plans** — every plan you save, reopened in full, any time.
- **Submit an event** — colleges send events in for review; approved
  events appear in the feed. The Google Form is not live yet — until then
  the fastest way in is a DM to @openforall26.
- **Sign in** — email + password and Google sign-in. When the backend is
  connected, plans save to the account and follow the student to a new
  phone; until then the sign-in page says so plainly and plans save on
  this device.

## Design

Forest green + sand beige + electric purple, 60-30-10: sand beige is the
page and card background (60%), forest green is the header, footer and
brand (30%), electric purple is used only on the primary call-to-action
(10%).

## Tech stack

React 19 + TypeScript + Vite 7 + Tailwind CSS v4, with
[shadcn/ui](https://ui.shadcn.com) primitives, [Motion](https://motion.dev)
as the single animation engine, [Lucide](https://lucide.dev) icons, and
[Magic UI](https://magicui.design) effects (blur-fade on the hero;
marquee installed for when events exist). The backend is
[Supabase](https://supabase.com) (PostgreSQL + Auth), wired in as an
optional layer — see "Data layer". Tests run in
[Playwright](https://playwright.dev).

## Development

```bash
npm install
npm run dev      # start the dev server (serves the app under /eventora/)
npm run build    # typecheck + production build
npx playwright test   # end-to-end tests (builds first: npm run build)
```

Local development with the backend connected: copy `.env.example` to
`.env` and fill in the two values (see "Setup", step 1). With `.env`
absent or empty, the app runs with the localStorage fallback and no
sign-in — the same mode the tests run in. Never commit a filled-in
`.env`; `.gitignore` excludes it.

## Data layer

`src/data/` is the boundary between the app and its storage:

- `listEvents()` / `getEvent(id)` — events. The production list is **empty
  by the owner's explicit instruction**: no seed events, no sample events.
  Approved events are added only when the owner asks.
- `getProfile()` / `saveProfile(profile)` — the student's planner profile.
- `savePlan()` / `listPlans()` / `getPlan(id)` / `deletePlan(id)` — saved
  day plans.

Profiles and plans have two backends, chosen at call time:

- **Supabase** (tables `profiles` and `plans`) — when the backend is
  connected (both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set)
  **and** the student is signed in. Plans and profiles then live on the
  account and follow the student to a new phone.
- **localStorage on this device** — anything else: backend not connected,
  or signed out. This is what the tests exercise, and it is exactly how
  Phase 2 behaved.

Saving a plan while the backend is connected but the student is signed
out opens the sign-in dialog instead of silently saving to this device.
A Supabase failure (network down, migration not run) is shown in the UI
as an error, never hidden. Your details move to your account the next
time you save them after signing in; plans saved on this device while
signed out stay on this device.

## Setup — backend and deployment (dashboard steps)

The code, the deploy workflow and the migration are in this repo. The
steps below are done by hand, in the Supabase and GitHub dashboards, in
this order. Nothing here needs a real key in the repo — the two values
are repository secrets, never files.

1. **Create a Supabase project** at [supabase.com](https://supabase.com)
   (New project). Note its **Project URL** and **Publishable / anon key**
   from the dashboard (Settings → API Keys). Never use the Secret /
   service_role key anywhere in this app.
2. **Run the migration once** — in the Supabase dashboard, SQL Editor →
   New query, paste in `supabase/migrate_eventora.sql`, Run. It creates
   the `profiles`, `plans` and `events` tables, turns on row level
   security, and adds the policies (students see and change only their
   own rows; anyone can read approved events; signed-in users can submit
   events, which land as `pending` until approved by hand).
3. **Add two repository secrets** — GitHub repo → Settings → Secrets and
   variables → Actions → New repository secret:
   - `VITE_SUPABASE_URL` — the Project URL from step 1.
   - `VITE_SUPABASE_ANON_KEY` — the Publishable / anon key from step 1.
   The deploy workflow (`.github/workflows/deploy.yml`) reads these at
   build time. The build also succeeds with them unset — the site then
   runs with the localStorage fallback.
4. **Enable Pages** — GitHub repo → Settings → Pages → Build and
   deployment → Source: **GitHub Actions**. The workflow deploys on every
   push to `main`, and the site is served at
   `https://shivammohite55.github.io/eventora/`. One catch: **GitHub
   Pages works on a private repo only with a Pro plan — on a free
   account the repo must be public.** This repo is private; either make
   it public or upgrade before step 4, or the Pages setting will refuse.
5. **Google sign-in (optional)** — email + password works as soon as
   steps 1–3 are done. Google needs its provider switched on in Supabase
   (Authentication → Providers → Google) with a Google Cloud OAuth client
   (client ID + secret from Google Cloud Console). Until then, the
   "Sign in with Google" button shows the error Supabase returns.

### Testing without touching production data

The feed stays empty in production, but the planner needs events to test.
Tests seed events through a localStorage key the app reads only when
present — `eventora:test-events:v1`, set with `page.addInitScript` before
the app loads. A normal visitor never has that key set. Never ship test
events in the production events array.

## Project structure

```
src/
  App.tsx                 # state-based view switching (no router)
  main.tsx
  index.css               # Tailwind v4 theme tokens (60-30-10 palette)
  types.ts                # EventItem, Profile, BuiltPlan, TimelineItem
  lib/
    format.ts             # 12-hour time, date formatting
    travel.ts             # Pune areas + rough travel estimates
    planner.ts            # ranking, feasibility, day-plan builder
    supabase.ts           # Supabase client + configured flag
    auth.tsx              # AuthProvider: user, sign in/up/out, Google
  data/
    events.ts             # event list (empty) + test-only seed key
    profiles.ts           # profile storage (Supabase or localStorage)
    plans.ts              # saved-plan storage (Supabase or localStorage)
  components/
    Header.tsx            # sticky forest header + footer + sign-in state
    PosterArt.tsx         # designed "Poster coming soon" slot
    EventCard.tsx         # feed card (whole card opens the brief)
    PlanTimeline.tsx      # timed timeline (planner + saved plans)
    Reveal.tsx            # entrance reveal, disabled under reduced motion
    ui/                   # shadcn/ui + Magic UI components
  pages/
    HomePage.tsx          # feed + filters + empty states
    EventDetailPage.tsx   # full brief, schedule, benefits, tickets
    PlannerPage.tsx       # 3-step planner
    MyPlansPage.tsx       # saved plans list + detail + delete
    SubmitPage.tsx        # submit flow (form not live yet; DM route)
    AuthPage.tsx          # sign in / create account / Google
supabase/
  migrate_eventora.sql    # run once in the Supabase SQL Editor
.github/workflows/
  deploy.yml              # build + deploy to GitHub Pages on push to main
tests/
  planner.spec.ts         # feed, planner flow, clash path, save/delete
  auth.spec.ts            # sign-in view with no backend connected
  mobile.spec.ts          # iPhone 15 emulation
  reduced-motion.spec.ts  # reduced-motion behaviour
```

## Workflow

- New events come from colleges via the submission form (Google Form,
  once live), are reviewed by the owners, and only approved events are
  published to the feed.
- Deployment is wired up (`.github/workflows/deploy.yml`), but the site
  is not live until the dashboard steps above are done: Supabase project
  + migration + two repo secrets + Pages enabled (and the private-repo
  rule in step 4). Until then the app runs entirely from local data.
