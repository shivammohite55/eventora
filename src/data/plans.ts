import { getAuthedUserId, supabase } from "@/lib/supabase"
import type { BuiltPlan } from "../types"

/**
 * Saved plans.
 *
 * Phase 3: when the Supabase backend is configured AND the student is
 * signed in, plans live in the `plans` table on their account (the whole
 * plan is the `payload`, with `name` / `plan_date` as queryable columns).
 * Anything else — backend not connected, or signed out — uses the
 * localStorage copy on this device, exactly as Phase 2 did. The screens
 * call these same functions either way.
 *
 * A Supabase failure (network down, migration not run yet) is surfaced to
 * the caller as a thrown Error so the UI can say so — plans are never
 * silently saved somewhere the student did not expect.
 */
const KEY = "eventora:plans:v1"

function listLocal(): BuiltPlan[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return (parsed as BuiltPlan[])
      .filter(isValidPlan)
      .sort(
        (a, b) =>
          b.planDate.localeCompare(a.planDate) ||
          b.createdAt.localeCompare(a.createdAt),
      )
  } catch {
    return []
  }
}

function saveLocal(plan: BuiltPlan): void {
  const plans = listLocal().filter((p) => p.id !== plan.id)
  plans.push(plan)
  localStorage.setItem(KEY, JSON.stringify(plans))
}

function deleteLocal(id: string): void {
  localStorage.setItem(
    KEY,
    JSON.stringify(listLocal().filter((p) => p.id !== id)),
  )
}

function isValidPlan(value: unknown): value is BuiltPlan {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as BuiltPlan).id === "string" &&
    typeof (value as BuiltPlan).title === "string" &&
    typeof (value as BuiltPlan).planDate === "string" &&
    Array.isArray((value as BuiltPlan).items)
  )
}

export async function listPlans(): Promise<BuiltPlan[]> {
  const userId = await getAuthedUserId()
  if (supabase && userId) {
    const { data, error } = await supabase
      .from("plans")
      .select("payload")
      .eq("user_id", userId)
      .order("plan_date", { ascending: false })
      .order("created_at", { ascending: false })
    if (error) {
      throw new Error(`Couldn't load your saved plans: ${error.message}`)
    }
    return (data ?? [])
      .map((row) => row.payload)
      .filter(isValidPlan)
  }
  return listLocal()
}

export async function getPlan(id: string): Promise<BuiltPlan | undefined> {
  const userId = await getAuthedUserId()
  if (supabase && userId) {
    const { data, error } = await supabase
      .from("plans")
      .select("payload")
      .eq("user_id", userId)
      .eq("id", id)
      .maybeSingle()
    if (error) {
      throw new Error(`Couldn't load that plan: ${error.message}`)
    }
    return data && isValidPlan(data.payload) ? data.payload : undefined
  }
  return listLocal().find((p) => p.id === id)
}

export async function savePlan(plan: BuiltPlan): Promise<void> {
  const userId = await getAuthedUserId()
  if (supabase && userId) {
    const { error } = await supabase.from("plans").insert({
      id: plan.id,
      user_id: userId,
      name: plan.title,
      plan_date: plan.planDate,
      payload: plan,
    })
    if (error) {
      throw new Error(`Couldn't save this plan: ${error.message}`)
    }
    return
  }
  saveLocal(plan)
}

export async function deletePlan(id: string): Promise<void> {
  const userId = await getAuthedUserId()
  if (supabase && userId) {
    const { error } = await supabase
      .from("plans")
      .delete()
      .eq("user_id", userId)
      .eq("id", id)
    if (error) {
      throw new Error(`Couldn't delete that plan: ${error.message}`)
    }
    return
  }
  deleteLocal(id)
}

export function newPlanId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `plan-${Date.now()}-${Math.random().toString(36).slice(2)}`
}
