import { ArrowLeft, Check, MapPin } from "lucide-react"
import { formatDateLong, formatDateShort, formatTime12 } from "@/lib/format"
import { eventEndMinutes } from "@/lib/planner"
import { minutesToTime } from "@/lib/format"
import type { EventItem } from "@/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PosterArt } from "@/components/PosterArt"
import { Reveal } from "@/components/Reveal"

export function EventDetailPage({
  event,
  onBack,
  onPlanDay,
}: {
  event: EventItem
  onBack: () => void
  onPlanDay: (event: EventItem) => void
}) {
  return (
    <Reveal>
      <div className="pt-6">
        <Button variant="ghost" onClick={onBack}>
        <ArrowLeft data-icon="inline-start" aria-hidden="true" />
        All events
      </Button>

      <div className="mt-4 overflow-hidden rounded-2xl">
        <PosterArt
          eventId={event.id}
          type={event.type}
          college={event.college}
          hasPoster={event.hasPoster}
          tall
        />
      </div>

      <p className="mt-6 text-xs font-bold uppercase tracking-widest text-forest/70">
        {event.type} · {event.college}
      </p>
      <h1 className="mt-2 text-4xl font-bold leading-tight">{event.name}</h1>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-forest/15 bg-white/60 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-forest/60">
            Date
          </p>
          <p className="mt-1 font-semibold">{formatDateLong(event.date)}</p>
        </div>
        <div className="rounded-xl border border-forest/15 bg-white/60 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-forest/60">
            Time
          </p>
          <p className="mt-1 font-semibold">
            {event.endTime
              ? `${formatTime12(event.startTime)} – ${formatTime12(event.endTime)}`
              : `${formatTime12(event.startTime)} onwards`}
          </p>
        </div>
        <div className="rounded-xl border border-forest/15 bg-white/60 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-forest/60">
            Venue
          </p>
          <p className="mt-1 flex items-start gap-1.5 font-semibold">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {event.venue} · {event.area}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-electric/25 bg-electric/10 p-4">
        <p className="text-xs font-bold uppercase tracking-widest text-electric">
          The 7-second brief
        </p>
        <p className="mt-2 text-lg leading-snug">{event.brief}</p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-6">
          {event.description && (
            <section>
              <h2 className="text-2xl font-bold">About this event</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed">
                {event.description}
              </p>
            </section>
          )}
          {event.schedule.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold">How the day flows</h2>
              <ol className="mt-3 flex flex-col gap-3">
                {event.schedule.map((line, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-7 shrink-0 place-items-center rounded-full bg-forest text-sm font-bold text-sand"
                    >
                      {i + 1}
                    </span>
                    <span className="pt-1">{line}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {event.benefits.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold">What you get out of it</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {event.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-6 shrink-0 place-items-center rounded-full bg-forest/10 text-forest"
                    >
                      <Check className="size-4" />
                    </span>
                    <span className="pt-0.5">{b}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <Card className="h-fit">
          <CardContent className="flex flex-col gap-4 p-5">
            <h2 className="text-xl font-bold">Good to know</h2>
            <dl className="flex flex-col gap-3 text-sm">
              <div className="border-b border-dashed border-forest/20 pb-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-forest/60">
                  Venue
                </dt>
                <dd className="mt-1">
                  {event.venue}, {event.area}, Pune
                </dd>
              </div>
              <div className="border-b border-dashed border-forest/20 pb-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-forest/60">
                  Fee
                </dt>
                <dd className="mt-1">Fee: {event.feeLabel}</dd>
              </div>
              {event.ticketUrl && (
                <div className="border-b border-dashed border-forest/20 pb-3">
                  <dt className="text-xs font-bold uppercase tracking-wider text-forest/60">
                    Tickets
                  </dt>
                  <dd className="mt-1">
                    <Button variant="link" className="h-auto p-0" asChild>
                      <a
                        href={event.ticketUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Get tickets / register
                      </a>
                    </Button>
                  </dd>
                </div>
              )}
              {event.contact && (
                <div className="border-b border-dashed border-forest/20 pb-3">
                  <dt className="text-xs font-bold uppercase tracking-wider text-forest/60">
                    Contact
                  </dt>
                  <dd className="mt-1">{event.contact}</dd>
                </div>
              )}
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-forest/60">
                  Best for
                </dt>
                <dd className="mt-1">{event.tags.join(", ")}</dd>
              </div>
            </dl>
            <Button
              onClick={() => onPlanDay(event)}
              className="w-full rounded-full bg-electric font-semibold text-white hover:bg-electric-deep"
            >
              Plan my day around this
            </Button>
            <p className="text-sm text-forest/70">
              On {formatDateShort(event.date)} — add it in the planner and
              chain it with other events that day.
            </p>
            <p className="text-xs text-forest/50">
              Event ends{" "}
              {formatTime12(minutesToTime(eventEndMinutes(event)))}.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
    </Reveal>
  )
}
