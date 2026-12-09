import { useCallback, useEffect, useState } from "react"
import { ArrowLeft, CalendarDays, Trash2 } from "lucide-react"
import { formatDateLong, formatTime12 } from "@/lib/format"
import { DROPPED_REASON } from "@/lib/planner"
import { useAuth } from "@/lib/auth"
import { getEvent } from "@/data/events"
import { deletePlan, listPlans } from "@/data/plans"
import type { BuiltPlan } from "@/types"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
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
import { PlanTimeline } from "@/components/PlanTimeline"
import { cn } from "@/lib/utils"

export function MyPlansPage({
  onGoPlanner,
}: {
  onGoPlanner: () => void
}) {
  const [plans, setPlans] = useState<BuiltPlan[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const auth = useAuth()

  const reloadPlans = useCallback(() => {
    listPlans()
      .then((loaded) => {
        setPlans(loaded)
        setLoadError(null)
      })
      .catch((err) => {
        setLoadError(
          err instanceof Error ? err.message : "Couldn't load your plans.",
        )
      })
  }, [])

  // Reload when the signed-in user changes: signed in, the list comes
  // from the account; signed out, from this device.
  useEffect(() => {
    reloadPlans()
  }, [auth.user, reloadPlans])

  const selected = selectedId
    ? plans.find((p) => p.id === selectedId)
    : undefined

  const handleDelete = async (id: string) => {
    try {
      await deletePlan(id)
      reloadPlans()
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Couldn't delete that plan.",
      )
      return
    }
    setDeleteConfirmId(null)
    if (selectedId === id) setSelectedId(null)
  }

  if (selected) {
    return (
      <PlanDetail plan={selected} onBack={() => setSelectedId(null)} />
    )
  }

  return (
    <div className="pt-10">
      <h1 className="text-4xl font-bold">My Plans</h1>
      <p className="mt-3 max-w-2xl text-lg text-forest/80">
        {auth.configured && auth.user
          ? "Every plan you save goes to your account — here whenever you come back, on any device."
          : auth.configured
            ? "Plans you save while signed in live on your account. The plans below were saved on this device."
            : "Every plan you build is saved on this device — they'll be here when you come back. Sign-in is coming, and then your plans will follow you to a new phone too."}
      </p>

      {loadError && (
        <Alert className="mt-6 border-electric/30 bg-electric/10">
          <AlertTitle>Couldn&apos;t load your plans</AlertTitle>
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      )}
      {loadError && (
        <Button variant="outline" className="mt-4" onClick={reloadPlans}>
          Try again
        </Button>
      )}
      {plans.length === 0 ? (
        <Empty className="mt-8 border border-dashed border-forest/25 bg-white/50">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarDays aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No plans yet</EmptyTitle>
            <EmptyDescription>
              When events are listed, pick a day, choose the ones worth your
              time, and Eventora builds the plan — departure, travel, breaks
              and all.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              onClick={onGoPlanner}
              className="rounded-full bg-electric font-semibold text-white hover:bg-electric-deep"
            >
              Plan my day
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="mt-8 flex flex-col gap-3">
          {plans.map((plan) => (
            <Card key={plan.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-forest text-center text-sand">
                  <div>
                    <p className="font-display text-xl font-bold leading-none">
                      {new Date(`${plan.planDate}T00:00:00`).getDate()}
                    </p>
                    <p className="text-[11px] font-bold uppercase">
                      {new Date(`${plan.planDate}T00:00:00`).toLocaleDateString(
                        "en-IN",
                        { month: "short" },
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(plan.id)}
                  aria-label={`Open plan ${plan.title}`}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate font-display text-lg font-bold">
                    {formatDateLong(plan.planDate)} — {plan.eventIds.length}{" "}
                    event{plan.eventIds.length === 1 ? "" : "s"}
                  </p>
                  <p className="truncate text-sm text-forest/70">
                    {plan.title} · {plan.totalTravelMinutes} min travel · ≈
                    ₹{plan.totalCostInr}
                  </p>
                </button>
                {deleteConfirmId === plan.id ? (
                  <div className="flex shrink-0 flex-col gap-2">
                    <p className="text-sm font-semibold">
                      Delete this plan for good?
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => void handleDelete(plan.id)}
                      >
                        Delete
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDeleteConfirmId(null)}
                      >
                        Keep
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete plan ${plan.title}`}
                    onClick={() => setDeleteConfirmId(plan.id)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function PlanDetail({
  plan,
  onBack,
}: {
  plan: BuiltPlan
  onBack: () => void
}) {
  const droppedNames = plan.droppedIds.map(
    (id) => getEvent(id)?.name ?? "An event that is no longer listed",
  )
  return (
    <div className="pt-6">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft data-icon="inline-start" aria-hidden="true" />
        All my plans
      </Button>
      <h1 className="mt-4 text-4xl font-bold">{plan.title}</h1>
      <p className="mt-2 text-forest/70">
        {formatDateLong(plan.planDate)} · Planned for {plan.profile.name} ·{" "}
        {plan.profile.college} · {plan.profile.branch}
        {plan.profile.interests.length > 0 &&
          ` · Into ${plan.profile.interests.join(", ")}`}
      </p>

      <Alert
        className={cn(
          "mt-6",
          plan.fitsAll
            ? "border-forest/30 bg-forest/10"
            : "border-electric/30 bg-electric/10",
        )}
      >
        <AlertTitle>{plan.fitsAll ? "Everything fits" : "Not everything fits"}</AlertTitle>
        <AlertDescription>{plan.note}</AlertDescription>
      </Alert>

      <div className="mt-4 flex flex-wrap gap-2">
        <Badge variant="secondary">
          {plan.totalTravelMinutes} min travelling
        </Badge>
        <Badge variant="secondary">
          ≈ ₹{plan.totalCostInr} estimated travel cost
        </Badge>
        <Badge variant="secondary">
          {plan.totalFeesInr === 0 ? "Free entry" : `₹${plan.totalFeesInr} event fees`}
        </Badge>
      </div>
      <p className="mt-3 text-sm text-forest/70">
        Travel times and costs are estimates based on distance between areas
        — leave a little buffer on the day.
      </p>

      <div className="mt-6 rounded-2xl border border-forest/15 bg-white/60 p-5">
        <PlanTimeline items={plan.items} />
      </div>

      {droppedNames.length > 0 && (
        <section data-testid="dropped" className="mt-6">
          <h2 className="text-xl font-bold">Left out of this plan</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {droppedNames.map((name, i) => (
              <li
                key={i}
                className="rounded-xl border border-forest/15 bg-white/60 p-4"
              >
                <p className="font-semibold">{name}</p>
                <p className="mt-1 text-sm text-forest/70">
                  {DROPPED_REASON}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-6 text-sm text-forest/60">
        Leave home at {formatTime12(plan.departMinutes)} · plan saved{" "}
        {new Date(plan.createdAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
        .
      </p>
    </div>
  )
}
