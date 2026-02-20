import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim()
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim()

/** placeholder가 아니고 실제 Supabase 주소인지 확인 */
export function isSupabaseConfigured(): boolean {
  if (!supabaseUrl || !supabaseAnonKey) return false
  if (supabaseUrl.includes("your-project") || supabaseAnonKey.includes("your-anon")) return false
  if (!supabaseUrl.startsWith("https://") || !supabaseUrl.includes(".supabase.co")) return false
  return true
}

/** 타임아웃이 있는 fetch로 네트워크 오류 완화 */
function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const timeoutMs = 20000
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)
  return fetch(input, {
    ...init,
    signal: init?.signal ?? controller.signal,
  }).finally(() => clearTimeout(timeoutId))
}

function createSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: { fetch: fetchWithTimeout },
  })
}

export const supabase = createSupabaseClient()
