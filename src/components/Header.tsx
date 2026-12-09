import { AtSign, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth"

export type View = "home" | "event" | "planner" | "plans" | "submit" | "auth"

const NAV: { id: View; label: string }[] = [
  { id: "home", label: "Events" },
  { id: "planner", label: "Plan my day" },
  { id: "plans", label: "My Plans" },
  { id: "submit", label: "Submit" },
]

export function Header({
  view,
  onNavigate,
}: {
  view: View
  onNavigate: (view: View) => void
}) {
  const auth = useAuth()
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-forest text-sand">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="font-display text-2xl font-bold tracking-tight transition-colors hover:text-white"
        >
          Eventora
        </button>
        <nav
          aria-label="Main"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
        >
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={view === item.id ? "page" : undefined}
              className={cn(
                item.id === "planner"
                  ? "rounded-full bg-electric px-4 py-2 font-semibold text-white transition hover:bg-electric-deep"
                  : "font-medium transition-colors hover:underline",
                view === item.id &&
                  item.id !== "planner" &&
                  "font-bold underline underline-offset-4",
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4">
          {auth.configured && auth.user ? (
            <>
              <span className="hidden max-w-48 truncate text-sm opacity-80 sm:inline">
                {auth.user.email}
              </span>
              <button
                type="button"
                onClick={() => void auth.signOut()}
                className="flex items-center gap-1.5 text-sm font-medium transition-colors hover:underline"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("auth")}
              aria-current={view === "auth" ? "page" : undefined}
              className="text-sm font-medium transition-colors hover:underline"
            >
              Sign in
            </button>
          )}
          <a
            href="https://www.instagram.com/openforall26"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-sm transition-colors hover:underline"
          >
            <AtSign className="size-4" aria-hidden="true" />
            @openforall26
          </a>
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-forest-deep py-8 text-sand">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-lg font-bold">Eventora</p>
          <p className="text-sm opacity-70">
            College events across Pune, planned into your day.
          </p>
        </div>
        <p className="text-sm opacity-70">Made for Pune college students.</p>
        <a
          href="https://www.instagram.com/openforall26"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 text-sm transition-colors hover:underline"
        >
          <AtSign className="size-4" aria-hidden="true" />
          @openforall26 on Instagram
        </a>
      </div>
    </footer>
  )
}
