import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import type { User } from "@supabase/supabase-js"
import { supabase, supabaseConfigured } from "./supabase"

export interface AuthState {
  /** False until a Supabase project is connected (see .env.example). */
  configured: boolean
  /** The signed-in user, or null. */
  user: User | null
  /** True while the initial session is being read. */
  loading: boolean
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null }>
  signUp: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null; needsConfirmation: boolean }>
  signInWithGoogle: () => Promise<{ error: string | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

/**
 * Provides the signed-in user to the app. When Supabase is not
 * configured, `user` stays null, `loading` is false immediately, and every
 * auth action returns a plain error message instead of calling a client
 * that does not exist — the app then behaves exactly as it does today.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(supabaseConfigured)

  useEffect(() => {
    if (!supabase) return
    let cancelled = false
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!cancelled) {
          setUser(data.session?.user ?? null)
          setLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false)
      })
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!cancelled) {
          setUser(session?.user ?? null)
          setLoading(false)
        }
      },
    )
    return () => {
      cancelled = true
      listener.subscription.unsubscribe()
    }
  }, [])

  const state: AuthState = {
    configured: supabaseConfigured,
    user,
    loading,
    signIn: async (email, password) => {
      if (!supabase) {
        return {
          error:
            "Accounts aren't connected yet — the Eventora backend hasn't been set up.",
        }
      }
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      return { error: error ? error.message : null }
    },
    signUp: async (email, password) => {
      if (!supabase) {
        return {
          error:
            "Accounts aren't connected yet — the Eventora backend hasn't been set up.",
          needsConfirmation: false,
        }
      }
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) return { error: error.message, needsConfirmation: false }
      // With email confirmation on (Supabase default), sign-up returns no
      // session: the student confirms by email, then signs in.
      return { error: null, needsConfirmation: !data.session }
    },
    signInWithGoogle: async () => {
      if (!supabase) {
        return {
          error:
            "Accounts aren't connected yet — the Eventora backend hasn't been set up.",
        }
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          // Back to the site itself after Google: /eventora/ on Pages,
          // / in local dev.
          redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
        },
      })
      return { error: error ? error.message : null }
    },
    signOut: async () => {
      if (supabase) await supabase.auth.signOut()
    },
  }

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider")
  return ctx
}
