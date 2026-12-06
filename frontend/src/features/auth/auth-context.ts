import { createContext, useContext } from 'react'
import type { Credentials, User } from './api'

type AuthContextValue = {
  user: User | null
  status: 'checking' | 'ready' | 'unavailable'
  signIn: (credentials: Credentials) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) {
    throw new Error('useAuth должен вызываться внутри AuthProvider')
  }
  return auth
}
