import { useMemo, useState } from "react"
import { CalendarDays, Search } from "lucide-react"
import { addDaysIso, todayIso } from "@/lib/format"
import { listEvents } from "@/data/events"
import type { EventItem } from "@/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
      <section className="py-12 sm:py-16">
        <Reveal>
          <p className="text-sm font-bold uppercase tracking-widest text-forest/70">
            College events · Pune
          </p>
          <h1 className="mt-4 max-w-2xl text-5xl font-bold leading-tight">
            Every event worth your day, planned into it.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-forest/80">
            Posters with a 7-second brief — what&apos;s in it and how it helps
            you — plus a planner that chains your picks into one day with
            departure, travel and breaks.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              onClick={onGoPlanner}
              className="rounded-full bg-electric font-semibold text-white hover:bg-electric-deep"
            >
              Plan my day
            </Button>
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

      <section aria-label="Find events">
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
                      "rounded-full border px-3 py-1.5 text-sm font-semibold transition",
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
        {filtersActive && (
          <div className="mt-3 text-right">
            <Button variant="link" onClick={clearFilters}>
              Clear all filters
            </Button>
          </div>
        )}
      </section>

      <section aria-label="Upcoming events" className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-bold">Upcoming events</h2>
          {events.length > 0 && (
            <p className="text-sm text-forest/70">
              {filtered.length} of {events.length} event
              {events.length === 1 ? "" : "s"} · soonest first
            </p>
          )}
        </div>

        {events.length === 0 ? (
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
