# Eventora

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
marquee installed for when events exist). Tests run in
[Playwright](https://playwright.dev).

## Development

```bash
npm install
npm run dev      # start the dev server
npm run build    # typecheck + production build
npx playwright test   # end-to-end tests (builds first: npm run build)
```

## Data layer

`src/data/` is the boundary between the app and its storage:

- `listEvents()` / `getEvent(id)` — events. The production list is **empty
  by the owner's explicit instruction**: no seed events, no sample events.
  Approved events are added only when the owner asks.
- `getProfile()` / `saveProfile(profile)` — the student's planner profile.
- `savePlan()` / `listPlans()` / `getPlan(id)` / `deletePlan(id)` — saved
  day plans.

For Phase 2, profiles and plans live in **localStorage on this device** —
there is no sign-in yet, and no fake or demo sign-in. Phase 3 replaces
this layer with Supabase (email + password and Google sign-in, plans saved
server-side to the account) without changing the screens that use it.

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
  data/
    events.ts             # event list (empty) + test-only seed key
    profiles.ts           # profile storage (localStorage for now)
    plans.ts              # saved-plan storage (localStorage for now)
  components/
    Header.tsx            # sticky forest header + footer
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
tests/
  planner.spec.ts         # feed, planner flow, clash path, save/delete
  mobile.spec.ts          # iPhone 15 emulation
  reduced-motion.spec.ts  # reduced-motion behaviour
```

## Workflow

- New events come from colleges via the submission form (Google Form,
  once live), are reviewed by the owners, and only approved events are
  published to the feed.
- Nothing is deployed yet. GitHub Pages deployment and the Supabase
  backend (real sign-in, server-side saved plans) are Phase 3.
