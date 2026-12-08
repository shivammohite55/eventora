# Eventora

Eventora is the website for Pune college students to discover events and plan their day around them — built for the Instagram page [@openforall26](https://www.instagram.com/openforall26).

## What it does

- **Events feed** — every approved event in one feed, soonest first, with its poster, college, date and time, venue, and a **7-second brief**: what is in the event and how it helps you.
- **Event detail** — the full brief: description, schedule and flow, benefits, venue, fee or ticket link, and contact.
- **Day planner** — tell Eventora your college, branch and interests, pick the events you want, and it builds your day: departure time from home, travel time and cost between events, and small breaks. If everything does not fit in one day, it says so and suggests the best two (or one) for you.
- **My Plans** — every plan you make is saved to your account, so you can reopen it any time.
- **Submit an event** — colleges submit their event and poster for the team to post.

The feed starts empty by design: events are added once organisers start submitting them. No seed or sample events are listed.

## Technology stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui (Lucide icons) |
| Animation | GSAP + Motion |
| Icons | Lucide React |
| Backend (planned) | Supabase — accounts, saved plans, event submissions |
| Hosting (planned) | GitHub Pages |

## Project structure

```
.
├── index.html            # App shell, title and meta
├── vite.config.ts        # Vite + React + Tailwind, `@` alias to ./src
├── tsconfig.json         # Project references (app + node)
├── tsconfig.app.json     # TypeScript config for src/
├── tsconfig.node.json    # TypeScript config for vite.config.ts
├── components.json       # shadcn/ui configuration
├── package.json
└── src/
    ├── main.tsx          # Entry point
    ├── App.tsx           # App shell: header, hero, events feed, planner, footer
    ├── index.css         # Tailwind import + Eventora theme tokens
    ├── vite-env.d.ts
    └── lib/
        └── utils.ts      # `cn()` helper for shadcn/ui
```

## Setup

Prerequisites: Node.js 20+ and npm.

```bash
git clone https://github.com/shivammohite55/eventora.git
cd eventora
npm install
npm run dev        # start the dev server
```

Other commands:

```bash
npm run build      # type-check (tsc) and build for production
npm run preview    # preview the production build locally
```

## Development workflow

- `main` is the default branch. Work on a short-lived branch per change and open a pull request into `main`.
- Keep commits small and named after what changed.
- Never commit API keys, credentials, secrets or `.env` files. The `.gitignore` already excludes `.env` files; use `.env.example` (without real values) if an example is ever needed.
- The site is not deployed yet. Deployment (GitHub Pages) and the Supabase backend come as the next steps.

## Design

Forest green + sand beige + electric purple, mixed 60-30-10: sand beige 60% (backgrounds, cards), forest green 30% (headers, sections, brand), electric purple 10% (only the primary call-to-action, e.g. "Build my day plan").

## Roadmap

- [ ] Port the Eventora app (feed, event detail, planner, My Plans) into this codebase
- [ ] Supabase project: email + password and Google sign-in, saved plans in the database
- [ ] Google Form for event submissions + approval workflow
- [ ] Deploy to GitHub Pages
