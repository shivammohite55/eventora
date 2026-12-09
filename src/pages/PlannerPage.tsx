import { useEffect, useRef, useState } from "react"
import { Check } from "lucide-react"
import { formatDateLong, formatTime12, todayIso } from "@/lib/format"
import { buildDayPlan, rankEvents } from "@/lib/planner"
import { PUNE_AREAS } from "@/lib/travel"
import { useAuth } from "@/lib/auth"
import { getEvent, listEvents } from "@/data/events"
import { getProfile, saveProfile } from "@/data/profiles"
import { newPlanId, savePlan } from "@/data/plans"
import { AuthPage } from "./AuthPage"
import {
  BRANCHES,
  INTERESTS,
  type BuiltPlan,
  type EventItem,
  type Profile,
} from "@/types"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
  FieldLegend,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { PlanTimeline } from "@/components/PlanTimeline"
import { Reveal } from "@/components/Reveal"
import { cn } from "@/lib/utils"

type Step = 1 | 2 | 3

const STEP_LABELS = ["Your details", "Pick your events", "Your day plan"]

export function PlannerPage({
  seed,
  onViewPlans,
  onGoSubmit,
}: {
  seed: { date?: string; eventId?: string } | null
  onViewPlans: () => void
  onGoSubmit: () => void
}) {
  const [step, setStep] = useState<Step>(1)
  const [name, setName] = useState("")
  const [college, setCollege] = useState("")
  const [branch, setBranch] = useState("")
  const [homeArea, setHomeArea] = useState("")
  const [interests, setInterests] = useState<string[]>([])
  const [extras, setExtras] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [errorField, setErrorField] = useState<string | null>(null)

  const [date, setDate] = useState(seed?.date ?? todayIso())
  const [picks, setPicks] = useState<string[]>(() => {
    if (seed?.eventId) {
      const e = getEvent(seed.eventId)
      if (e && e.date === (seed.date ?? todayIso())) return [e.id]
    }
    return []
  })
  const [profile, setProfile] = useState<Profile | null>(null)
  const [result, setResult] = useState<ReturnType<typeof buildDayPlan> | null>(
    null,
  )
  const [planTitle, setPlanTitle] = useState("")
  const [savedMessage, setSavedMessage] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [authDialogOpen, setAuthDialogOpen] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const auth = useAuth()

  // Close the sign-in dialog once the student signs in — the built plan
  // is still here, ready to save.
  useEffect(() => {
    if (auth.user) setAuthDialogOpen(false)
  }, [auth.user])

  // Prefill the student's details once, from the saved profile.
  useEffect(() => {
    let cancelled = false
    getProfile()
      .then((p) => {
        if (cancelled || !p) return
        // Only fill fields the student hasn't typed in yet — the profile
        // can arrive after they started, and must never clobber them.
        setName((prev) => (prev === "" ? p.name : prev))
        setCollege((prev) => (prev === "" ? p.college : prev))
        setBranch((prev) => (prev === "" ? p.branch : prev))
        setHomeArea((prev) => (prev === "" ? p.homeArea : prev))
        setInterests((prev) =>
          prev.length === 0
            ? p.interests.filter((i) =>
                (INTERESTS as readonly string[]).includes(i),
              )
            : prev,
        )
        setExtras((prev) =>
          prev === ""
            ? p.interests
                .filter(
                  (i) => !(INTERESTS as readonly string[]).includes(i),
                )
                .join(", ")
            : prev,
        )
      })
      .catch(() => {
        // A failed profile load just means no prefill; planning continues.
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(
    () => () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    },
    [],
  )

  const allInterests = [
    ...interests,
    ...extras
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  ]

  const dayEvents = profile
    ? rankEvents(
        listEvents().filter((e) => e.date === date),
        profile,
      )
    : []

  const submitDetails = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError("Add your name so your plans feel like yours.")
      setErrorField("name")
      return
    }
    if (!college.trim()) {
      setError("Add your college — the planner weighs events at your own college.")
      setErrorField("college")
      return
    }
    if (!branch) {
      setError("Add your branch — it helps rank what's useful for you.")
      setErrorField("branch")
      return
    }
    if (!homeArea) {
      setError("Pick the area you start your day from.")
      setErrorField("homeArea")
      return
    }
    setError(null)
    setErrorField(null)
    const p: Profile = {
      name: name.trim(),
      college: college.trim(),
      branch,
      homeArea,
      interests: allInterests,
    }
    try {
      await saveProfile(p)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Couldn't save your details — try again.",
      )
      setErrorField(null)
      return
    }
    setProfile(p)
    setStep(2)
    window.scrollTo({ top: 0 })
  }

  const togglePick = (id: string, checked: boolean) => {
    setPicks((prev) =>
      checked ? [...prev, id] : prev.filter((x) => x !== id),
    )
  }

  const handleBuild = () => {
    if (!profile) return
    const chosen: EventItem[] = picks
      .map((id) => getEvent(id))
      .filter((e): e is EventItem => Boolean(e))
    if (chosen.length === 0) return
    const built = buildDayPlan(profile, chosen)
    setResult(built)
    setPlanTitle(`My day — ${formatDateLong(date)}`)
    setStep(3)
    window.scrollTo({ top: 0 })
  }

  const handleSave = async () => {
    if (!profile || !result || !planTitle.trim()) return
    if (auth.configured && !auth.user) {
      // Signed out with a live backend: prompt sign-in instead of
      // silently saving to this device. The built plan stays here.
      setAuthDialogOpen(true)
      return
    }
    const plan: BuiltPlan = {
      id: newPlanId(),
      title: planTitle.trim(),
      planDate: date,
      profile,
      eventIds: result.kept.map((e) => e.id),
      droppedIds: result.dropped.map((d) => d.event.id),
      fitsAll: result.fitsAll,
      departMinutes: result.departMinutes,
      totalTravelMinutes: result.totalTravelMinutes,
      totalCostInr: result.totalCostInr,
      totalFeesInr: result.totalFeesInr,
      items: result.items,
      note: result.note,
      createdAt: new Date().toISOString(),
    }
    setSaveError(null)
    try {
      await savePlan(plan)
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Couldn't save this plan.",
      )
      return
    }
    setSavedMessage("Saved! Find it any time under My Plans.")
    saveTimer.current = setTimeout(onViewPlans, 900)
  }

  const resetPlanner = () => {
    setStep(1)
    setDate(todayIso())
    setPicks([])
    setResult(null)
    setPlanTitle("")
    setSavedMessage(null)
    setError(null)
    setErrorField(null)
    window.scrollTo({ top: 0 })
  }

  const firstName = profile ? profile.name.split(" ")[0] : name.split(" ")[0]

  return (
    <Reveal>
      <div className="pt-10">
        <h1 className="text-4xl font-bold">Plan my day</h1>
      <p className="mt-3 max-w-2xl text-lg text-forest/80">
        Three quick steps.{" "}
        {auth.configured && auth.user
          ? "Your plans save to your account, so they're here whenever you come back — on any device."
          : auth.configured
            ? "Sign in to save your plans to your account — or plan without signing in and save on this device for now."
            : "Your details and every plan you build are saved on this device for now — accounts are coming, and then your plans will be here whenever you come back."}
      </p>

      <div
        className="mt-6 flex flex-wrap gap-2"
        role="list"
        aria-label="Planner steps"
      >
        {STEP_LABELS.map((label, i) => {
          const n = (i + 1) as Step
          const done = step > n
          const active = step === n
          return (
            <div
              key={label}
              role="listitem"
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex min-w-40 flex-1 items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold",
                active && "border-forest bg-forest/10 text-forest",
                done && "border-forest/30 bg-forest/5 text-forest/70",
                !active && !done && "border-forest/15 bg-white/50 text-forest/50",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold",
                  done
                    ? "bg-forest text-sand"
                    : active
                      ? "bg-electric text-white"
                      : "bg-forest/10 text-forest/60",
                )}
              >
                {done ? <Check className="size-4" /> : `0${n}`}
              </span>
              {label}
            </div>
          )
        })}
      </div>

      {step === 1 && (
        <Card className="mt-6">
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold">Step 1 — About you</h2>
            <form onSubmit={submitDetails} className="mt-5">
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field data-invalid={errorField === "name"}>
                    <FieldLabel htmlFor="pName">Your name</FieldLabel>
                    <Input
                      id="pName"
                      autoComplete="name"
                      placeholder="e.g. Aarav Patil"
                      value={name}
                      aria-invalid={errorField === "name"}
                      onChange={(e) => setName(e.target.value)}
                    />
                    {errorField === "name" && error && (
                      <FieldError>{error}</FieldError>
                    )}
                  </Field>
                  <Field data-invalid={errorField === "homeArea"}>
                    <FieldLabel htmlFor="pHome">
                      Where do you start your day?
                    </FieldLabel>
                    <Select value={homeArea} onValueChange={setHomeArea}>
                      <SelectTrigger
                        id="pHome"
                        aria-invalid={errorField === "homeArea"}
                      >
                        <SelectValue placeholder="Choose your area…" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {PUNE_AREAS.map((a) => (
                            <SelectItem key={a} value={a}>
                              {a}, Pune
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldDescription>
                      Used for your departure time and the first travel leg.
                    </FieldDescription>
                    {errorField === "homeArea" && error && (
                      <FieldError>{error}</FieldError>
                    )}
                  </Field>
                  <Field data-invalid={errorField === "college"}>
                    <FieldLabel htmlFor="pCollege">Your college</FieldLabel>
                    <Input
                      id="pCollege"
                      placeholder="e.g. PCCOE, Pune"
                      value={college}
                      aria-invalid={errorField === "college"}
                      onChange={(e) => setCollege(e.target.value)}
                    />
                    {errorField === "college" && error && (
                      <FieldError>{error}</FieldError>
                    )}
                  </Field>
                  <Field data-invalid={errorField === "branch"}>
                    <FieldLabel htmlFor="pBranch">Branch</FieldLabel>
                    <Select value={branch} onValueChange={setBranch}>
                      <SelectTrigger
                        id="pBranch"
                        aria-invalid={errorField === "branch"}
                      >
                        <SelectValue placeholder="Choose your branch" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {BRANCHES.map((b) => (
                            <SelectItem key={b} value={b}>
                              {b}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    {errorField === "branch" && error && (
                      <FieldError>{error}</FieldError>
                    )}
                  </Field>
                </div>
                <FieldSet>
                  <FieldLegend>Your interests</FieldLegend>
                  <FieldDescription>
                    Tap all that fit — the planner ranks events by how well
                    they match.
                  </FieldDescription>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {INTERESTS.map((interest) => {
                      const selected = interests.includes(interest)
                      return (
                        <button
                          key={interest}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            setInterests((prev) =>
                              selected
                                ? prev.filter((i) => i !== interest)
                                : [...prev, interest],
                            )
                          }
                          className={cn(
                            "rounded-full border px-4 py-2 text-sm font-bold transition",
                            selected
                              ? "border-forest bg-forest text-sand"
                              : "border-forest/20 bg-white/60 text-forest hover:border-forest/50",
                          )}
                        >
                          {interest}
                        </button>
                      )
                    })}
                  </div>
                </FieldSet>
                <Field>
                  <FieldLabel htmlFor="pExtras">
                    Anything else? (comma-separated)
                  </FieldLabel>
                  <Input
                    id="pExtras"
                    placeholder="e.g. Astronomy, Poetry, Chess"
                    value={extras}
                    onChange={(e) => setExtras(e.target.value)}
                  />
                </Field>
              </FieldGroup>
              {error && !errorField && (
                <Alert className="mt-4 border-electric/30 bg-electric/10">
                  <AlertTitle>Couldn&apos;t save</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <p className="mt-4 text-sm text-forest/70">
                {auth.configured && auth.user
                  ? "Signed in — your details and plans save to your account."
                  : auth.configured
                    ? "No account needed to plan — but sign in to save this plan to your account."
                    : "No account needed yet — plans save on this device. Sign-in arrives with the next release."}
              </p>
              <Button
                type="submit"
                className="mt-4 rounded-full bg-electric px-6 font-semibold text-white hover:bg-electric-deep"
              >
                Show my events →
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {step === 2 && profile && (
        <Card className="mt-6">
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold">Step 2 — Pick your events</h2>
            <p className="mt-2 text-forest/70">
              Ranked by how useful each one is for {firstName} — your
              interests and college counted.
            </p>
            <div className="mt-5 max-w-xs">
              <Label htmlFor="pDate">Day you want to plan</Label>
              <Input
                id="pDate"
                type="date"
                className="mt-2"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value)
                  setPicks([])
                }}
              />
            </div>
            {dayEvents.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-forest/25 bg-white/50 p-6 text-center">
                <p className="font-semibold">
                  No events on {formatDateLong(date)} yet
                </p>
                <p className="mt-1 text-sm text-forest/70">
                  Try another day — or if your college is running something
                  that day, send it in so it can be listed.
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={onGoSubmit}
                >
                  Submit an event
                </Button>
              </div>
            ) : (
              <>
                <p className="mt-5 text-sm text-forest/70">
                  Hi {firstName} — events on{" "}
                  <strong>{formatDateLong(date)}</strong>
                  {allInterests.length > 0
                    ? ", ranked by how well they match your interests."
                    : " — you skipped interests, so here's everything on that day, in time order."}{" "}
                  Pick the ones you want and we&apos;ll chain them into one
                  day.
                </p>
                <div className="mt-4 flex flex-col gap-3">
                  {dayEvents.map(({ event, reasons }) => {
                    const checked = picks.includes(event.id)
                    return (
                      <label
                        key={event.id}
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-xl border bg-white/70 p-4 transition",
                          checked
                            ? "border-forest ring-2 ring-forest/20"
                            : "border-forest/15 hover:border-forest/40",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            togglePick(event.id, e.target.checked)
                          }
                          className="mt-1 size-5 shrink-0 accent-forest"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-lg font-bold leading-tight">
                            {event.name}
                          </span>
                          <span className="mt-1 block text-sm text-forest/70">
                            {event.startTime} – {event.endTime ?? "…"} ·{" "}
                            {event.college} · {event.area} · {event.feeLabel}
                          </span>
                          <span className="mt-1 block text-sm text-forest/80">
                            {event.brief}
                          </span>
                          {reasons.length > 0 && (
                            <span className="mt-1 block text-sm font-semibold text-electric">
                              {reasons.join(" · ")}
                            </span>
                          )}
                        </span>
                      </label>
                    )
                  })}
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    ← Edit details
                  </Button>
                  <Button
                    onClick={handleBuild}
                    disabled={picks.length === 0}
                    className="rounded-full bg-electric font-semibold text-white hover:bg-electric-deep disabled:opacity-50"
                  >
                    Build my day plan
                    {picks.length > 0 ? ` (${picks.length} picked)` : ""}
                  </Button>
                </div>
                {picks.length === 0 && (
                  <p className="mt-3 text-sm text-forest/70">
                    Pick at least one event to continue.
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}

      {step === 3 && profile && result && (
        <div className="mt-6">
          <Card>
            <CardContent className="p-6">
              <h2 className="font-display text-2xl font-bold">
                {firstName}&apos;s day — {formatDateLong(date)}
              </h2>
              <Alert
                className={cn(
                  "mt-4",
                  result.fitsAll
                    ? "border-forest/30 bg-forest/10"
                    : "border-electric/30 bg-electric/10",
                )}
              >
                <AlertTitle>
                  {result.fitsAll ? "Everything fits" : "Not everything fits"}
                </AlertTitle>
                <AlertDescription>{result.note}</AlertDescription>
              </Alert>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="secondary">
                  {result.totalTravelMinutes} min travelling
                </Badge>
                <Badge variant="secondary">
                  ≈ ₹{result.totalCostInr} estimated travel cost
                </Badge>
                <Badge variant="secondary">
                  {result.totalFeesInr === 0
                    ? "Free entry"
                    : `₹${result.totalFeesInr} event fees`}
                </Badge>
              </div>
              <p className="mt-3 text-sm text-forest/70">
                Travel times and costs are estimates based on distance between
                areas — leave a little buffer on the day.
              </p>
              <div className="mt-6">
                <PlanTimeline items={result.items} />
              </div>
              {result.dropped.length > 0 && (
                <section data-testid="dropped" className="mt-6">
                  <h3 className="text-xl font-bold">Left out of this plan</h3>
                  <ul className="mt-3 flex flex-col gap-2">
                    {result.dropped.map((d) => (
                      <li
                        key={d.event.id}
                        className="rounded-xl border border-forest/15 bg-white/60 p-4"
                      >
                        <p className="font-semibold">{d.event.name}</p>
                        <p className="mt-1 text-sm text-forest/70">
                          {d.reason}
                        </p>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-forest/70">
                    Want a different mix? Go back and change your picks — the
                    planner reworks the day around them.
                  </p>
                </section>
              )}
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardContent className="flex flex-col gap-4 p-6">
              <Field>
                <FieldLabel htmlFor="planTitle">Name this plan</FieldLabel>
                <Input
                  id="planTitle"
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                />
              </Field>
              {savedMessage && (
                <Alert className="border-forest/30 bg-forest/10">
                  <AlertTitle>Saved!</AlertTitle>
                  <AlertDescription>{savedMessage}</AlertDescription>
                </Alert>
              )}
              {saveError && (
                <Alert className="border-electric/30 bg-electric/10">
                  <AlertTitle>Couldn&apos;t save</AlertTitle>
                  <AlertDescription>{saveError}</AlertDescription>
                </Alert>
              )}
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => setStep(2)}>
                  ← Change picks
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!planTitle.trim() || savedMessage !== null}
                  className="rounded-full bg-forest font-semibold text-sand hover:bg-forest-deep"
                >
                  Save this plan
                </Button>
                <Button variant="outline" onClick={resetPlanner}>
                  Start a new plan
                </Button>
              </div>
              <p className="text-sm text-forest/70">
                Leave home at {formatTime12(result.departMinutes)} ·{" "}
                {auth.configured && auth.user
                  ? "saved to your account, under My Plans."
                  : "saved on this device, under My Plans."}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogTitle className="sr-only">Sign in</DialogTitle>
          <AuthPage onGoHome={() => setAuthDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
    </Reveal>
  )
}
