import type { BuiltPlan } from "../types"

/**
 * Saved plans, kept in localStorage on this device for Phase 2.
 * Phase 3 (Supabase) moves plans server-side to the student's account, so
 * they survive a new phone or a cleared browser; the planner reads and
 * writes through these functions either way.
 */
const KEY = "eventora:plans:v1"

export function listPlans(): BuiltPlan[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return (parsed as BuiltPlan[]).sort(
      (a, b) =>
        b.planDate.localeCompare(a.planDate) ||
        b.createdAt.localeCompare(a.createdAt),
    )
  } catch {
    return []
  }
}

export function getPlan(id: string): BuiltPlan | undefined {
  return listPlans().find((p) => p.id === id)
}

export function savePlan(plan: BuiltPlan): void {
  const plans = listPlans().filter((p) => p.id !== plan.id)
  plans.push(plan)
  localStorage.setItem(KEY, JSON.stringify(plans))
}

export function deletePlan(id: string): void {
  localStorage.setItem(
    KEY,
    JSON.stringify(listPlans().filter((p) => p.id !== id)),
  )
}

export function newPlanId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `plan-${Date.now()}-${Math.random().toString(36).slice(2)}`
}
