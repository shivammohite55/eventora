import {
  ArrowRight,
  Coffee,
  Home,
  LogOut,
  Ticket,
} from "lucide-react"
import { formatTime12 } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { TimelineItem } from "@/types"

/**
 * The timed day plan, shared by the planner's Step 3 and the saved-plan
 * detail: a vertical dashed line with departure, travel legs, event cards,
 * breaks and the trip home.
 */
export function PlanTimeline({ items }: { items: TimelineItem[] }) {
  return (
    <ul
      data-testid="timeline"
      className="relative flex flex-col gap-5 border-l-2 border-dashed border-electric/40 pl-6"
    >
      {items.map((item, i) => {
        if (item.kind === "event") {
          return (
            <li key={i} className="relative">
              <span className="absolute -left-[37px] top-1 grid size-6 place-items-center rounded-full border-2 border-forest bg-sand text-forest">
                <Ticket className="size-3.5" aria-hidden="true" />
              </span>
              <div className="rounded-xl border border-forest/15 bg-white/70 p-3">
                <p className="font-mono text-xs font-bold text-electric">
                  {formatTime12(item.timeMinutes)}
                </p>
                <p className="mt-1 font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-forest/70">{item.text}</p>
              </div>
            </li>
          )
        }
        const Icon =
          item.kind === "depart"
            ? LogOut
            : item.kind === "break"
              ? Coffee
              : item.kind === "return"
                ? Home
                : ArrowRight
        return (
          <li key={i} className="relative">
            <span
              className={cn(
                "absolute -left-[37px] top-1 grid size-6 place-items-center rounded-full border-2 bg-sand",
                item.kind === "break"
                  ? "border-forest text-forest"
                  : "border-forest/40 text-forest/60",
              )}
            >
              <Icon className="size-3.5" aria-hidden="true" />
            </span>
            <p className="font-mono text-xs font-bold text-electric">
              {formatTime12(item.timeMinutes)}
            </p>
            <p className="mt-1 font-semibold">{item.title}</p>
            <p className="mt-1 text-sm text-forest/70">{item.text}</p>
          </li>
        )
      })}
    </ul>
  )
}
