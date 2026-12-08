import type { Profile } from "../types"

/**
 * The student's planner profile, kept on this device for now.
 * Phase 3 (Supabase) moves profiles to the account, so they follow the
 * student to a new phone; the planner reads and writes through these two
 * functions either way.
 */
const KEY = "eventora:profile:v1"

export function getProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Profile) : null
  } catch {
    return null
  }
}

export function saveProfile(profile: Profile): void {
  localStorage.setItem(KEY, JSON.stringify(profile))
}
