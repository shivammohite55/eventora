import { createClient, type SupabaseClient } from "@supabase/supabase-js"

/**
 * Supabase client for Eventora.
 *
 * The credentials come from the build environment:
 *   VITE_SUPABASE_URL       the Supabase Project URL
 *   VITE_SUPABASE_ANON_KEY  the Supabase Publishable / anon key
 * In the GitHub Pages deploy these are repository secrets; for local
 * development they live in `.env` (see `.env.example` — never commit a
 * filled-in `.env`, and never use the Secret / service_role key here).
 *
 * There is NO Eventora Supabase project yet. Until one exists and the two
 * values are set, `supabaseConfigured` is false, `supabase` is null, and
 * the app runs exactly as it does today: plans and profiles in
 * localStorage on this device, no sign-in. Nothing in the app invents or
 * hard-codes a project URL or key.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabaseConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null =
  supabaseConfigured && url && anonKey
    ? createClient(url, anonKey)
    : null

/**
 * The signed-in user, if the backend is configured and a session exists.
 * The data layer calls this to decide whether plans and profiles come
 * from Supabase tables (signed in) or from localStorage (anything else).
 */
export async function getAuthedUserId(): Promise<string | null> {
  if (!supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error || !data.session) return null
  return data.session.user.id
}
