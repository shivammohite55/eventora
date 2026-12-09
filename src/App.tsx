import { useState } from "react"
import { getEvent } from "./data/events"
import { AuthProvider } from "./lib/auth"
import { Footer, Header, type View } from "./components/Header"
import { HomePage } from "./pages/HomePage"
import { EventDetailPage } from "./pages/EventDetailPage"
import { PlannerPage } from "./pages/PlannerPage"
import { MyPlansPage } from "./pages/MyPlansPage"
import { SubmitPage } from "./pages/SubmitPage"
import { AuthPage } from "./pages/AuthPage"
import { Button } from "./components/ui/button"

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  )
}

function Shell() {
  const [view, setView] = useState<View>("home")
  const [eventId, setEventId] = useState<string | null>(null)
  const [plannerSeed, setPlannerSeed] = useState<{
    date?: string
    eventId?: string
  } | null>(null)
  const [plannerNonce, setPlannerNonce] = useState(0)

  const go = (v: View) => {
    setView(v)
    window.scrollTo({ top: 0 })
  }
  const openEvent = (id: string) => {
    setEventId(id)
    setView("event")
    window.scrollTo({ top: 0 })
  }
  const goPlanner = (seed?: { date?: string; eventId?: string }) => {
    setPlannerSeed(seed ?? null)
    setPlannerNonce((n) => n + 1)
    setView("planner")
    window.scrollTo({ top: 0 })
  }

  const event = eventId ? getEvent(eventId) : undefined

  return (
    <div className="min-h-screen bg-sand text-forest">
      <Header view={view} onNavigate={go} />
      <main className="mx-auto max-w-6xl px-6 pb-16">
        {view === "home" && (
          <HomePage
            onOpenEvent={openEvent}
            onGoPlanner={() => goPlanner()}
            onGoSubmit={() => go("submit")}
          />
        )}
        {view === "event" &&
          (event ? (
            <EventDetailPage
              event={event}
              onBack={() => go("home")}
              onPlanDay={(e) => goPlanner({ date: e.date, eventId: e.id })}
            />
          ) : (
            <div className="pt-16 text-center">
              <p className="text-xl font-semibold">
                That event isn&apos;t listed any more.
              </p>
              <Button className="mt-4" variant="outline" onClick={() => go("home")}>
                Back to all events
              </Button>
            </div>
          ))}
        {view === "planner" && (
          <PlannerPage
            key={plannerNonce}
            seed={plannerSeed}
            onViewPlans={() => go("plans")}
            onGoSubmit={() => go("submit")}
          />
        )}
        {view === "plans" && <MyPlansPage onGoPlanner={() => goPlanner()} />}
        {view === "submit" && <SubmitPage />}
        {view === "auth" && <AuthPage onGoHome={() => go("home")} />}
      </main>
      <Footer />
    </div>
  )
}
