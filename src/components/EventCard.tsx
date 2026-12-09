import { ArrowRight, MapPin } from "lucide-react"
import { formatDateShort, formatTime12 } from "@/lib/format"
import type { EventItem } from "@/types"
import { Card, CardContent } from "./ui/card"
import { PosterArt } from "./PosterArt"

/**
 * One event in the feed. The whole card opens the full brief — it is a
 * single keyboard-focusable control (role="button") with no nested buttons
 * inside it.
 */
export function EventCard({
  event,
  onOpen,
}: {
  event: EventItem
  onOpen: (id: string) => void
}) {
  return (
    <Card
      role="button"
      tabIndex={0}
      aria-label={`Open full brief for ${event.name}`}
      onClick={() => onOpen(event.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onOpen(event.id)
        }
      }}
      className="cursor-pointer overflow-hidden transition-all duration-300 motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric motion-reduce:transition-none"
    >
      <PosterArt
        eventId={event.id}
        type={event.type}
        college={event.college}
        hasPoster={event.hasPoster}
      />
      <CardContent className="flex flex-col gap-2 p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-forest/70">
          {formatDateShort(event.date)} · {formatTime12(event.startTime)}
        </p>
        <h3 className="font-display text-xl font-bold leading-tight">
          {event.name}
        </h3>
        <p className="text-sm font-semibold">{event.college}</p>
        <p className="flex items-center gap-1.5 text-sm text-forest/70">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          {event.venue}, {event.area}
        </p>
        <div className="rounded-xl bg-sand-deep/60 p-3 text-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-forest">
            7-second brief
          </p>
          <p className="mt-1">{event.brief}</p>
        </div>
        <p className="mt-auto flex items-center gap-1 pt-1 text-sm font-bold text-electric">
          Read the full brief
          <ArrowRight className="size-4" aria-hidden="true" />
        </p>
      </CardContent>
    </Card>
  )
}
