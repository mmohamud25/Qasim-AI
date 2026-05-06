import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY

export const sb = createClient(SUPABASE_URL, SUPABASE_ANON)

export async function getSession() {
  const { data: { session } } = await sb.auth.getSession()
  return session
}

export async function getToken() {
  const session = await getSession()
  return session?.access_token || null
}

export async function signOut() {
  await sb.auth.signOut()
}
