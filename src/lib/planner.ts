import { formatTime12, minutesToTime, timeToMinutes } from "./format"
import { travelBetween } from "./travel"
import type { EventItem, Profile, TimelineItem } from "../types"

/** An event runs until its end time (at least 30 minutes after it starts),
 * or 120 minutes when no end time is stored. */
export function eventEndMinutes(e: EventItem): number {
  const start = timeToMinutes(e.startTime)
  if (e.endTime) return Math.max(timeToMinutes(e.endTime), start + 30)
  return start + 120
}

/** Tags that match any of the profile's interests (substring match either
 * way, case-insensitive). */
export function matchedTags(e: EventItem, interests: string[]): string[] {
  const lower = interests.map((i) => i.toLowerCase())
  return e.tags.filter((tag) => {
    const t = tag.toLowerCase()
    return lower.some((i) => i.includes(t) || t.includes(i))
  })
}

/**
 * How useful an event is for this student: its benefit score, plus 2 per
 * matched interest tag, plus 1 when it is at their own college.
 */
export function usefulnessScore(
  e: EventItem,
  profile: Profile,
): { score: number; reasons: string[] } {
  const matched = matchedTags(e, profile.interests)
  let score = e.benefitScore + 2 * matched.length
  const reasons: string[] = []
  if (matched.length > 0) {
    reasons.push(`Matches your interest in ${matched.slice(0, 2).join(" & ")}`)
  }
  if (
    profile.college &&
    e.college.toLowerCase() === profile.college.toLowerCase()
  ) {
    score += 1
    reasons.push("At your own college")
  }
  return { score, reasons }
}

/** Rank events for a student: usefulness first, then earliest start. */
export function rankEvents(
  events: EventItem[],
  profile: Profile,
): { event: EventItem; score: number; reasons: string[] }[] {
  return events
    .map((event) => ({ event, ...usefulnessScore(event, profile) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        timeToMinutes(a.event.startTime) - timeToMinutes(b.event.startTime),
    )
}

function subsetScore(subset: EventItem[], profile: Profile): number {
  let s = 0.5 * subset.length
  for (const e of subset) {
    s += e.benefitScore * 2 + matchedTags(e, profile.interests).length * 3
  }
  return s
}

/**
 * A sequence of events (sorted by start) is feasible when, walking it in
 * order, you can always reach the next event no more than 15 minutes after
 * it starts. A single event is always feasible.
 */
function subsetFeasible(seq: EventItem[]): boolean {
  for (let i = 0; i < seq.length - 1; i++) {
    const travel = travelBetween(seq[i].area, seq[i + 1].area)
    if (
      eventEndMinutes(seq[i]) + travel.minutes >
      timeToMinutes(seq[i + 1].startTime) + 15
    ) {
      return false
    }
  }
  return true
}

export const DROPPED_REASON =
  "There isn't enough travel time to fit this in with the rest of your day, so the plan keeps the events that benefit you most."

export interface DayPlanResult {
  kept: EventItem[]
  dropped: { event: EventItem; reason: string }[]
  fitsAll: boolean
  items: TimelineItem[]
  departMinutes: number
  totalTravelMinutes: number
  totalCostInr: number
  totalFeesInr: number
  note: string
}

/**
 * Build a timed day plan from the picked events: brute-force every subset,
 * keep the feasible one that benefits this student most, and lay out the
 * timeline — departure, travel legs, breaks of 20 minutes or more, and the
 * trip back home. Travel times and costs are estimates, not live routing.
 */
export function buildDayPlan(
  profile: Profile,
  picked: EventItem[],
): DayPlanResult {
  const sorted = [...picked].sort(
    (a, b) =>
      timeToMinutes(a.startTime) - timeToMinutes(b.startTime) ||
      a.id.localeCompare(b.id),
  )

  let best: EventItem[] = []
  let bestScore = -1
  const n = sorted.length
  for (let mask = 1; mask < 1 << n; mask++) {
    const subset = sorted.filter((_, i) => mask & (1 << i))
    if (!subsetFeasible(subset)) continue
    const score = subsetScore(subset, profile)
    if (score > bestScore || (score === bestScore && subset.length > best.length)) {
      bestScore = score
      best = subset
    }
  }

  const kept = best
  const dropped = sorted
    .filter((e) => !kept.includes(e))
    .map((event) => ({ event, reason: DROPPED_REASON }))
  const fitsAll = dropped.length === 0

  const items: TimelineItem[] = []
  let totalTravelMinutes = 0
  let totalCostInr = 0

  const first = kept[0]
  const t0 = travelBetween(profile.homeArea, first.area)
  totalTravelMinutes += t0.minutes
  totalCostInr += t0.costInr
  const departMinutes = timeToMinutes(first.startTime) - t0.minutes
  items.push({
    kind: "depart",
    timeMinutes: departMinutes,
    title: `Leave from home (${profile.homeArea})`,
    text: `Travel to ${first.area} · ${t0.minutes} min${t0.km ? ` · approx ${t0.km} km` : ""} · ${t0.costInr === 0 ? "Free" : `about ₹${t0.costInr}`} by ${t0.mode}${t0.rough ? " (rough estimate)" : ""}.`,
  })

  kept.forEach((e, idx) => {
    items.push({
      kind: "event",
      timeMinutes: timeToMinutes(e.startTime),
      title: e.name,
      text: `${formatTime12(e.startTime)} – ${formatTime12(
        e.endTime ?? minutesToTime(eventEndMinutes(e)),
      )} · ${e.venue}, ${e.area} · ${e.college} · ${e.feeLabel}`,
      eventId: e.id,
    })
    const nxt = kept[idx + 1]
    if (nxt) {
      const t = travelBetween(e.area, nxt.area)
      totalTravelMinutes += t.minutes
      totalCostInr += t.costInr
      const arrive = eventEndMinutes(e) + t.minutes
      const gap = timeToMinutes(nxt.startTime) - arrive
      const travelCore = `${t.minutes} min${t.km ? ` · approx ${t.km} km` : ""} · ${t.costInr === 0 ? "Free" : `about ₹${t.costInr}`} · ${t.mode}${t.rough ? " (rough estimate)" : ""}`
      // In the break branch the travel item is timestamped at the latest
      // departure (next start minus travel), so the arrival shown must be
      // that departure plus travel — i.e. the next event's start — not the
      // arrival if you left the moment the previous event ended. Showing
      // the early arrival next to the late departure read as arriving
      // before leaving (e.g. depart 1:44 PM, "reach by 1:16 PM").
      const travelText = `${travelCore}. You reach by ${formatTime12(arrive)}`
      if (gap >= 20) {
        items.push({
          kind: "break",
          timeMinutes: eventEndMinutes(e),
          title: `Coffee ${gap} min break from ${formatTime12(eventEndMinutes(e))} — grab a bite, recharge, no rush`,
          text: `Finish at ${e.area}, grab food or rest. No rush — you only need to leave by ${formatTime12(
            timeToMinutes(nxt.startTime) - t.minutes,
          )} to reach ${nxt.area} in time.`,
        })
        items.push({
          kind: "travel",
          timeMinutes: timeToMinutes(nxt.startTime) - t.minutes,
          title: `Travel: ${e.area} → ${nxt.area}`,
          text: `${travelCore}. You reach by ${formatTime12(timeToMinutes(nxt.startTime))}.`,
        })
      } else {
        items.push({
          kind: "travel",
          timeMinutes: eventEndMinutes(e),
          title: `Travel: ${e.area} → ${nxt.area}`,
          text: `${travelText}, just in time for the ${formatTime12(nxt.startTime)} start.`,
        })
      }
    }
  })

  // Trip back home after the last event.
  const last = kept[kept.length - 1]
  const tBack = travelBetween(last.area, profile.homeArea)
  totalTravelMinutes += tBack.minutes
  totalCostInr += tBack.costInr
  items.push({
    kind: "return",
    timeMinutes: eventEndMinutes(last),
    title: `Head back to ${profile.homeArea}`,
    text: `${tBack.minutes} min · ${tBack.costInr === 0 ? "Free" : `about ₹${tBack.costInr}`} · ${tBack.mode}${tBack.rough ? " (rough estimate)" : ""}. Home by about ${formatTime12(
      eventEndMinutes(last) + tBack.minutes,
    )}.`,
  })

  const totalFeesInr = kept.reduce((s, e) => s + e.feeInr, 0)
  const note = fitsAll
    ? kept.length > 1
      ? "Everything you picked fits into this day."
      : "Your day, planned."
    : `Not everything fits in one day — this plan keeps the ${kept.length} event${
        kept.length === 1 ? "" : "s"
      } that benefit you most. The rest are listed below so you can swap.`

  return {
    kept,
    dropped,
    fitsAll,
    items,
    departMinutes,
    totalTravelMinutes,
    totalCostInr,
    totalFeesInr,
    note,
  }
}
