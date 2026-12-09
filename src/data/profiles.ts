import { getAuthedUserId, supabase } from "@/lib/supabase"
import type { Profile } from "../types"

/**
 * The student's planner profile.
 *
 * Phase 3: when the Supabase backend is configured AND the student is
 * signed in, the profile lives in the `profiles` table on their account
 * (one row, keyed by their auth user id). Anything else — backend not
 * connected, or signed out — uses the localStorage copy on this device,
 * exactly as Phase 2 did. The planner reads and writes through these two
 * functions either way.
 *
 * A Supabase failure is surfaced to the caller as a thrown Error. The
 * planner treats a failed profile load as "no saved profile" (it just
 * does not prefill) and a failed save as a form error.
 */
const KEY = "eventora:profile:v1"

function getLocal(): Profile | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Profile) : null
  } catch {
    return null
  }
}

function saveLocal(profile: Profile): void {
  localStorage.setItem(KEY, JSON.stringify(profile))
}

function isValidProfile(value: unknown): value is Profile {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Profile).name === "string" &&
    typeof (value as Profile).college === "string" &&
    typeof (value as Profile).branch === "string" &&
    typeof (value as Profile).homeArea === "string" &&
    Array.isArray((value as Profile).interests)
  )
}

export async function getProfile(): Promise<Profile | null> {
  const userId = await getAuthedUserId()
  if (supabase && userId) {
    const { data, error } = await supabase
      .from("profiles")
      .select("name, college, branch, interests")
      .eq("id", userId)
      .maybeSingle()
    if (error) {
      throw new Error(`Couldn't load your profile: ${error.message}`)
    }
    return data && isValidProfile(data) ? (data as Profile) : null
  }
  return getLocal()
}

export async function saveProfile(profile: Profile): Promise<void> {
  const userId = await getAuthedUserId()
  if (supabase && userId) {
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      name: profile.name,
      college: profile.college,
      branch: profile.branch,
      interests: profile.interests,
      updated_at: new Date().toISOString(),
    })
    if (error) {
      throw new Error(`Couldn't save your details: ${error.message}`)
    }
    return
  }
  saveLocal(profile)
}
