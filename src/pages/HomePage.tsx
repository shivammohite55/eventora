import { useMemo, useState, type ReactNode } from "react"
import { Asterisk, CalendarDays, Search } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { addDaysIso, todayIso } from "@/lib/format"
import { listEvents } from "@/data/events"
import type { EventItem } from "@/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Marquee } from "@/components/ui/marquee"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EventCard } from "@/components/EventCard"
import { Reveal } from "@/components/Reveal"
import { cn } from "@/lib/utils"

type DateMode = "all" | "today" | "week" | "pick"

const DATE_MODES: { id: DateMode; label: string }[] = [
  { id: "all", label: "All" },
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "pick", label: "Pick a day" },
]

/**
 * Words for the ticker strip under the hero: real Pune college names and
 * real event categories only — no fake event names, dates or counts.
 */
const TICKER_ITEMS = [
  "PCCOE",
  "COEP Tech",
  "VIT Pune",
  "PICT",
  "Cummins",
  "MIT-WPU",
  "Symbiosis",
  "Fergusson",
  "Hackathons",
  "Cultural Fests",
  "Tech Talks",
  "Workshops",
  "Sports",
  "Competitions",
  "More events coming soon",
]

/**
 * Slow-floating decorative blobs behind the hero (inline SVG, Haikei-style).
 * Forest and sand tones only — purple stays reserved for the primary CTA.
 * When the visitor prefers reduced motion the shapes render static, with
 * no animation engine involved at all.
 */
const BLOBS: {
  id: string
  className: string
  duration: number
  drift: number
  delay: number
  fill: string
  opacity: number
  d?: string
}[] = [
  {
    id: "a",
    className: "-right-12 -top-16 w-64 sm:w-80",
    duration: 9,
    drift: -14,
    delay: 0,
    fill: "#2d6a4f",
    opacity: 0.35,
    d: "M100 8C138 4 178 30 188 72 198 114 176 156 136 176 96 196 48 188 24 156 0 124 8 76 36 44 60 18 76 12 100 8Z",
  },
  {
    id: "b",
    className: "-bottom-24 -left-16 w-72 sm:w-96",
    duration: 11,
    drift: 12,
    delay: 1.2,
    fill: "#e7dcc3",
    opacity: 0.9,
    d: "M96 6C136 10 172 38 180 82 188 126 162 168 120 182 78 196 34 182 14 146 -6 110 6 62 38 34 58 16 72 4 96 6Z",
  },
  {
    id: "c",
    className: "right-[12%] top-28 hidden w-24 sm:block",
    duration: 7,
    drift: -10,
    delay: 0.6,
    fill: "#12291f",
    opacity: 0.18,
  },
]

function HeroBlobs() {
  const reduce = useReducedMotion()
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {BLOBS.map((b) => {
        const art = (
          <svg
            viewBox="0 0 200 200"
            className="h-auto w-full"
            fill={b.fill}
            opacity={b.opacity}
          >
            {b.d ? <path d={b.d} /> : <circle cx="100" cy="100" r="80" />}
          </svg>
        )
        if (reduce) {
          return (
            <div key={b.id} className={`absolute ${b.className}`}>
              {art}
            </div>
          )
        }
        return (
          <motion.div
            key={b.id}
            className={`absolute ${b.className}`}
            animate={{ y: [0, b.drift, 0] }}
            transition={{
              duration: b.duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: b.delay,
            }}
          >
            {art}
          </motion.div>
        )
      })}
    </div>
  )
}

/** Subtle hover/tap scale for the primary CTA, gated by reduced motion. */
function CtaMotion({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  if (reduce) return <span className="inline-flex">{children}</span>
  return (
    <motion.span
      className="inline-flex"
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
    >
      {children}
    </motion.span>
  )
}

export function HomePage({
  onOpenEvent,
  onGoPlanner,
  onGoSubmit,
}: {
  onOpenEvent: (id: string) => void
  onGoPlanner: () => void
  onGoSubmit: () => void
}) {
  const [search, setSearch] = useState("")
  const [college, setCollege] = useState("all")
  const [type, setType] = useState("all")
  const [dateMode, setDateMode] = useState<DateMode>("all")
  const [pickDate, setPickDate] = useState(todayIso())

  const events = useMemo(() => listEvents(), [])
  const colleges = useMemo(
    () => [...new Set(events.map((e) => e.college))].sort(),
    [events],
  )
  const types = useMemo(
    () => [...new Set(events.map((e) => e.type))].sort(),
    [events],
  )

  const filtersActive =
    search.trim() !== "" ||
    college !== "all" ||
    type !== "all" ||
    dateMode !== "all"

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const today = todayIso()
    const weekEnd = addDaysIso(today, 7)
    return events
      .filter((e) => {
        if (college !== "all" && e.college !== college) return false
        if (type !== "all" && e.type !== type) return false
        if (dateMode === "today" && e.date !== today) return false
        if (dateMode === "week" && (e.date < today || e.date > weekEnd))
          return false
        if (dateMode === "pick" && e.date !== pickDate) return false
        if (
          q &&
          !`${e.name} ${e.college} ${e.venue} ${e.brief} ${e.tags.join(" ")}`
            .toLowerCase()
            .includes(q)
        )
          return false
        return true
      })
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          a.startTime.localeCompare(b.startTime),
      )
  }, [events, search, college, type, dateMode, pickDate])

  const clearFilters = () => {
    setSearch("")
    setCollege("all")
    setType("all")
    setDateMode("all")
    setPickDate(todayIso())
  }

  return (
    <div>
      <section className="relative py-12 sm:py-16">
        <HeroBlobs />
        <Reveal className="relative" delay={0}>
          <p className="text-sm font-bold uppercase tracking-widest text-forest/70">
            College events · Pune
          </p>
        </Reveal>
        <Reveal className="relative" delay={0.08}>
          <h1 className="mt-4 max-w-2xl text-5xl font-bold leading-tight">
            Every event worth your day, planned into it.
          </h1>
        </Reveal>
        <Reveal className="relative" delay={0.16}>
          <p className="mt-4 max-w-xl text-lg text-forest/80">
            Posters with a 7-second brief — what&apos;s in it and how it helps
            you — plus a planner that chains your picks into one day with
            departure, travel and breaks.
          </p>
        </Reveal>
        <Reveal className="relative" delay={0.24}>
          <div className="mt-8 flex flex-wrap gap-3">
            <CtaMotion>
              <Button
                size="lg"
                onClick={onGoPlanner}
                className="rounded-full bg-electric font-semibold text-white hover:bg-electric-deep"
              >
                Plan my day
              </Button>
            </CtaMotion>
            <Button size="lg" variant="outline" onClick={onGoSubmit}>
              Submit an event
            </Button>
            <Button size="lg" variant="link" asChild>
              <a
                href="https://www.instagram.com/openforall26"
                target="_blank"
                rel="noreferrer"
              >
                @openforall26
              </a>
            </Button>
          </div>
        </Reveal>
      </section>

      <div
        data-testid="ticker-strip"
        className="ticker-strip overflow-hidden rounded-full bg-forest text-sand"
      >
        <span className="sr-only">
          Events from PCCOE, COEP Tech, VIT Pune, PICT, Cummins, MIT-WPU,
          Symbiosis and Fergusson — hackathons, cultural fests, tech talks,
          workshops, sports and competitions. More events coming soon.
        </span>
        <Marquee
          pauseOnHover
          repeat={4}
          className="[--duration:36s]"
          aria-hidden="true"
        >
          {TICKER_ITEMS.map((item) => (
            <span
              key={item}
              className="flex items-center gap-3 whitespace-nowrap text-sm font-semibold"
            >
              {item}
              <Asterisk className="size-4 opacity-60" aria-hidden="true" />
            </span>
          ))}
        </Marquee>
      </div>

      <section aria-label="Find events" className="mt-10">
        <Reveal delay={0.1}>
          <Card>
          <CardContent className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="fSearch">Search</Label>
              <Input
                id="fSearch"
                type="search"
                placeholder="Hackathon, PCCOE, AI…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="fCollege">College</Label>
              <Select value={college} onValueChange={setCollege}>
                <SelectTrigger id="fCollege">
                  <SelectValue placeholder="All colleges" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All colleges</SelectItem>
                    {colleges.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="fType">Event type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger id="fType">
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All types</SelectItem>
                    {types.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <span
                id="fDateLabel"
                className="text-sm font-medium leading-none"
              >
                Date
              </span>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-labelledby="fDateLabel"
              >
                {DATE_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={dateMode === m.id}
                    onClick={() => setDateMode(m.id)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm font-semibold transition motion-safe:hover:scale-[1.05] motion-safe:active:scale-[0.97] motion-reduce:transition-none",
                      dateMode === m.id
                        ? "border-forest bg-forest text-sand"
                        : "border-forest/20 bg-white/60 text-forest hover:border-forest/50",
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {dateMode === "pick" && (
                <Input
                  type="date"
                  aria-label="Pick a day"
                  value={pickDate}
                  onChange={(e) => setPickDate(e.target.value)}
                />
              )}
            </div>
          </CardContent>
        </Card>
        </Reveal>
        {filtersActive && (
          <div className="mt-3 text-right">
            <Button variant="link" onClick={clearFilters}>
              Clear all filters
            </Button>
          </div>
        )}
      </section>

      <section aria-label="Upcoming events" className="mt-10">
        <Reveal delay={0.05}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-bold">Upcoming events</h2>
            {events.length > 0 && (
              <p className="text-sm text-forest/70">
                {filtered.length} of {events.length} event
                {events.length === 1 ? "" : "s"} · soonest first
              </p>
            )}
          </div>
        </Reveal>

        {events.length === 0 ? (
          <>
            <Empty className="mt-6 border border-dashed border-forest/25 bg-white/50">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CalendarDays aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No events yet — check back soon</EmptyTitle>
                <EmptyDescription>
                  The first approved events will appear here, soonest first,
                  each with its poster and a 7-second brief. Running something
                  at your college?
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  onClick={onGoSubmit}
                  className="rounded-full bg-electric font-semibold text-white hover:bg-electric-deep"
                >
                  Submit an event
                </Button>
              </EmptyContent>
            </Empty>
            <div className="mt-8">
              <p className="text-sm font-bold uppercase tracking-widest text-forest/60">
                Coming soon
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <Reveal key={i} delay={0.1 + i * 0.08}>
                    <div
                      data-testid="coming-soon-tile"
                      className="overflow-hidden rounded-2xl border border-dashed border-forest/25 bg-white/50"
                    >
                      <div className="relative h-36 overflow-hidden bg-sand-deep/70">
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 animate-shimmer bg-[linear-gradient(100deg,rgba(231,220,195,0)_25%,rgba(255,255,255,0.75)_50%,rgba(231,220,195,0)_75%)] bg-[length:200%_100%] motion-reduce:animate-none"
                        />
                        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-forest">
                          Coming soon
                        </span>
                      </div>
                      <div className="flex flex-col gap-2.5 p-4">
                        <div className="h-3.5 w-3/4 rounded-full bg-sand-deep" />
                        <div className="h-3.5 w-1/2 rounded-full bg-sand-deep/70" />
                        <div className="mt-1 h-3 w-1/3 rounded-full bg-sand-deep/50" />
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </>
        ) : filtered.length === 0 ? (
          <Empty className="mt-6 border border-dashed border-forest/25 bg-white/50">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Search aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Nothing matches those filters</EmptyTitle>
              <EmptyDescription>
                Try a different day or college — new events land here as
                they&apos;re approved.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={clearFilters}>
                Clear all filters
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((event: EventItem) => (
              <EventCard key={event.id} event={event} onOpen={onOpenEvent} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
