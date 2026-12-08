import { CalendarDays, Instagram, MapPin, Sparkles } from "lucide-react"

export default function App() {
  return (
    <div className="min-h-screen bg-sand text-forest">
      <header className="bg-forest text-sand">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#" className="text-2xl font-bold tracking-tight">
            Eventora
          </a>
          <nav className="flex items-center gap-6 text-sm">
            <a href="#events" className="hover:underline">
              Events
            </a>
            <a href="#planner" className="hover:underline">
              Day planner
            </a>
            <a
              href="https://www.instagram.com/openforall26"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:underline"
            >
              <Instagram className="h-4 w-4" /> @openforall26
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-6 py-16">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-electric">
            <Sparkles className="h-4 w-4" /> Pune college events
          </p>
          <h1 className="mt-4 max-w-2xl text-5xl font-bold leading-tight">
            Discover events. Plan your day.
          </h1>
          <p className="mt-4 max-w-xl text-lg opacity-80">
            Every event in one feed, with a 7-second brief that tells you what is in it
            and how it helps you — then a day plan that fits the events you pick, with
            travel time, cost and breaks.
          </p>
          <a
            href="#planner"
            className="mt-8 inline-block rounded-full bg-electric px-6 py-3 font-semibold text-white shadow-lg transition hover:bg-electric-deep"
          >
            Build my day plan
          </a>
        </section>

        <section id="events" className="mx-auto max-w-6xl px-6 pb-16">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <CalendarDays className="h-6 w-6" /> Upcoming events
          </h2>
          <div className="mt-6 rounded-2xl border border-forest/15 bg-white/60 p-8 text-center">
            <p className="text-lg font-medium">No events yet — check back soon.</p>
            <p className="mt-2 opacity-70">
              Events will appear here once organisers start submitting them.
            </p>
          </div>
        </section>

        <section id="planner" className="mx-auto max-w-6xl px-6 pb-16">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <MapPin className="h-6 w-6" /> Day planner
          </h2>
          <p className="mt-4 max-w-xl opacity-80">
            Tell us your college, branch and interests, pick the events you want, and
            Eventora builds your day — departure time, travel between events, costs and
            breaks. If everything does not fit in one day, it suggests the best two for
            you.
          </p>
        </section>
      </main>

      <footer className="bg-forest-deep py-8 text-sand">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center">
          <p className="font-semibold">Eventora</p>
          <p className="text-sm opacity-70">Made for Pune college students.</p>
          <a
            href="https://www.instagram.com/openforall26"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-sm hover:underline"
          >
            <Instagram className="h-4 w-4" /> @openforall26
          </a>
        </div>
      </footer>
    </div>
  )
}
