/**
 * Supabase 없이 로컬(localStorage) 회원가입/로그인용.
 * 개발·데모용이며, 실제 서비스에서는 Supabase 등 백엔드 사용을 권장합니다.
 */

const LOCAL_USERS_KEY = "pullup-counter-local-users"
const LOCAL_SESSION_KEY = "pullup-counter-local-session"

export type LocalUser = { email: string; password: string }

function getLocalUsers(): LocalUser[] {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function setLocalUsers(users: LocalUser[]): void {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users))
}

/** 로컬에 회원가입(이메일 중복 시 false) */
export function localSignUp(email: string, password: string): boolean {
  const users = getLocalUsers()
  const normalized = email.trim().toLowerCase()
  if (users.some((u) => u.email.toLowerCase() === normalized)) return false
  users.push({ email: normalized, password })
  setLocalUsers(users)
  return true
}

/** 로컬 로그인 확인 */
export function localSignIn(email: string, password: string): boolean {
  const users = getLocalUsers()
  const normalized = email.trim().toLowerCase()
  const user = users.find((u) => u.email.toLowerCase() === normalized)
  return user ? user.password === password : false
}

/** 로컬 로그인 시 Navbar 등에서 구독하는 이벤트 이름 */
export const LOCAL_LOGIN_EVENT = "pullup-counter-local-login"

/** 로컬 로그인 세션 저장 */
export function setLocalSession(email: string): void {
  localStorage.setItem(LOCAL_SESSION_KEY, email.trim().toLowerCase())
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(LOCAL_LOGIN_EVENT))
  }
}

/** 로컬 로그인 세션 조회 */
export function getLocalSession(): string | null {
  return localStorage.getItem(LOCAL_SESSION_KEY)
}

/** 로컬 로그아웃 */
export function clearLocalSession(): void {
  localStorage.removeItem(LOCAL_SESSION_KEY)
}
