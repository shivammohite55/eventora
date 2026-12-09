import { useState } from "react"
import { useAuth } from "@/lib/auth"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

/**
 * Sign-in / create-account page.
 *
 * When the Supabase backend is not connected yet, this page does not
 * pretend to sign anyone in: it says so plainly, explains that plans
 * currently save on this device, and points at the setup steps. When the
 * backend is connected, it offers email + password (sign in / create
 * account) and Google sign-in, and shows whatever error Supabase returns.
 */
export function AuthPage({ onGoHome }: { onGoHome: () => void }) {
  const auth = useAuth()
  const [tab, setTab] = useState<"signin" | "signup">("signin")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (!email.trim() || !password) {
      setError("Add your email and a password.")
      return
    }
    setBusy(true)
    try {
      if (tab === "signin") {
        const { error } = await auth.signIn(email.trim(), password)
        if (error) {
          setError(error)
        } else {
          setNotice(`Signed in as ${email.trim()}. Your plans now save to your account.`)
        }
      } else {
        const { error, needsConfirmation } = await auth.signUp(
          email.trim(),
          password,
        )
        if (error) {
          setError(error)
        } else if (needsConfirmation) {
          setNotice(
            "Account created — check your email to confirm it, then sign in here.",
          )
        } else {
          setNotice(`Signed in as ${email.trim()}. Your plans now save to your account.`)
        }
      }
    } finally {
      setBusy(false)
    }
  }

  const google = async () => {
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      const { error } = await auth.signInWithGoogle()
      if (error) setError(error)
      // On success the browser leaves for Google and comes back signed in.
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl pt-10">
      <h1 className="text-4xl font-bold">Sign in</h1>

      {!auth.configured && (
        <Card className="mt-6">
          <CardContent className="p-6">
            <p className="text-lg">
              Accounts aren&apos;t connected yet.
            </p>
            <p className="mt-2 text-forest/80">
              Eventora&apos;s sign-in runs on a backend that hasn&apos;t been
              set up for this site yet. Until it is, there is nothing to sign
              into — your plans save on this device instead, under My Plans,
              and nothing about the site changes.
            </p>
            <p className="mt-2 text-forest/80">
              Once the backend is connected, this is where you&apos;ll sign in
              with email and password or Google, and your plans will be saved
              to your account instead.
            </p>
            <Button
              onClick={onGoHome}
              className="mt-5 rounded-full bg-forest font-semibold text-sand hover:bg-forest-deep"
            >
              Back to events
            </Button>
          </CardContent>
        </Card>
      )}

      {auth.configured && auth.user && (
        <Card className="mt-6">
          <CardContent className="p-6">
            <p className="text-lg">
              You&apos;re signed in as{" "}
              <strong>{auth.user.email}</strong>.
            </p>
            <p className="mt-2 text-forest/80">
              Your plans are saved to your account, so they follow you to a
              new phone or a cleared browser.
            </p>
            {notice && (
              <Alert className="mt-4 border-forest/30 bg-forest/10">
                <AlertTitle>Done</AlertTitle>
                <AlertDescription>{notice}</AlertDescription>
              </Alert>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <Button
                onClick={onGoHome}
                className="rounded-full bg-electric font-semibold text-white hover:bg-electric-deep"
              >
                Back to events
              </Button>
              <Button
                variant="outline"
                onClick={() => void auth.signOut()}
                disabled={busy}
              >
                Sign out
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {auth.configured && !auth.user && (
        <Card className="mt-6">
          <CardContent className="p-6">
            <Tabs
              value={tab}
              onValueChange={(v) => {
                setTab(v as "signin" | "signup")
                setError(null)
                setNotice(null)
              }}
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Sign in</TabsTrigger>
                <TabsTrigger value="signup">Create account</TabsTrigger>
              </TabsList>
              <TabsContent value="signin" className="mt-5">
                <form onSubmit={submit}>
                  <AuthFields
                    email={email}
                    password={password}
                    onEmail={setEmail}
                    onPassword={setPassword}
                    error={error}
                    busy={busy}
                    submitLabel="Sign in"
                  />
                </form>
              </TabsContent>
              <TabsContent value="signup" className="mt-5">
                <form onSubmit={submit}>
                  <AuthFields
                    email={email}
                    password={password}
                    onEmail={setEmail}
                    onPassword={setPassword}
                    error={error}
                    busy={busy}
                    submitLabel="Create account"
                  />
                  <p className="mt-3 text-sm text-forest/70">
                    One account per email. We never see your password — it
                    goes straight to the sign-in service.
                  </p>
                </form>
              </TabsContent>
            </Tabs>

            {notice && (
              <Alert className="mt-4 border-forest/30 bg-forest/10">
                <AlertTitle>Done</AlertTitle>
                <AlertDescription>{notice}</AlertDescription>
              </Alert>
            )}

            <div className="mt-6 border-t border-forest/15 pt-5">
              <p className="text-sm font-semibold">Or continue with Google</p>
              <Button
                variant="outline"
                className="mt-3 w-full"
                onClick={() => void google()}
                disabled={busy}
              >
                Sign in with Google
              </Button>
              <p className="mt-2 text-sm text-forest/70">
                Google sign-in needs the Google provider switched on in the
                backend — if it isn&apos;t, the error above says so.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function AuthFields({
  email,
  password,
  onEmail,
  onPassword,
  error,
  busy,
  submitLabel,
}: {
  email: string
  password: string
  onEmail: (v: string) => void
  onPassword: (v: string) => void
  error: string | null
  busy: boolean
  submitLabel: string
}) {
  return (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel htmlFor="authEmail">Email</FieldLabel>
        <Input
          id="authEmail"
          type="email"
          autoComplete="email"
          placeholder="you@college.edu"
          value={email}
          onChange={(e) => onEmail(e.target.value)}
        />
      </Field>
      <Field data-invalid={Boolean(error)}>
        <FieldLabel htmlFor="authPassword">Password</FieldLabel>
        <Input
          id="authPassword"
          type="password"
          autoComplete={submitLabel === "Sign in" ? "current-password" : "new-password"}
          placeholder="Your password"
          value={password}
          aria-invalid={Boolean(error)}
          onChange={(e) => onPassword(e.target.value)}
        />
        {error && <FieldError>{error}</FieldError>}
      </Field>
      <Button
        type="submit"
        disabled={busy}
        className="rounded-full bg-electric font-semibold text-white hover:bg-electric-deep"
      >
        {submitLabel}
      </Button>
    </div>
  )
}
