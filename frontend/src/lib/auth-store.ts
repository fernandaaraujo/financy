import { useSyncExternalStore } from 'react'

const TOKEN_KEY = 'financy:token'
const listeners = new Set<() => void>()

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

let token = readToken()

function emit() {
  for (const listener of listeners) listener()
}

export const authStore = {
  getToken: () => token,

  /** `remember: false` keeps the session only while the tab is open (sessionStorage). */
  setToken(newToken: string, remember = true) {
    token = newToken
    try {
      if (remember) localStorage.setItem(TOKEN_KEY, newToken)
      else localStorage.removeItem(TOKEN_KEY)
    } catch {
      // storage unavailable: keep the token in memory only
    }
    emit()
  },

  clear() {
    token = null
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      // ignore
    }
    emit()
  },

  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export function useAuthToken() {
  return useSyncExternalStore(authStore.subscribe, authStore.getToken)
}
