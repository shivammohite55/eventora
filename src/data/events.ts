import type { EventItem } from "../types"

/**
 * Event data layer.
 *
 * Production events start EMPTY by the owner's explicit instruction — no
 * seed rows, no sample events. Approved events are added later, when the
 * owner asks.
 *
 * TEST-ONLY SEEDING: Playwright tests set the localStorage key below
 * (via page.addInitScript) before the app loads, so the planner can be
 * tested end to end without touching production data. The key is only read
 * when present; a normal visitor never has it set, so the feed stays empty.
 * Never ship test events in the EVENTS array.
 */
export const EVENTS: EventItem[] = []

export const TEST_SEED_KEY = "eventora:test-events:v1"

export function listEvents(): EventItem[] {
  try {
    const raw = localStorage.getItem(TEST_SEED_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as EventItem[]
    }
  } catch {
    // A malformed test seed must never break the feed.
  }
  return EVENTS
}

export function getEvent(id: string): EventItem | undefined {
  return listEvents().find((e) => e.id === id)
}
