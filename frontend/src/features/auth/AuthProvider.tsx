import { useEffect, useState, type ReactNode } from 'react'
import { clearSession, refreshAccessToken, refreshTokenKey, sessionEnded, setAccessToken } from '../../shared/api/client'
import { AuthApiError, getCurrentUser, loginUser, logoutUser } from './api'
import type { Credentials, User } from './api'
import { AuthContext } from './auth-context'

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<'checking' | 'ready' | 'unavailable'>('checking')

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function restoreSession() {
      try {
        const refreshToken = sessionStorage.getItem(refreshTokenKey)
        if (refreshToken) {
          const { access_token } = await refreshAccessToken(refreshToken, signal)
          const currentUser = await getCurrentUser(access_token, signal)
          signal.throwIfAborted()
          setAccessToken(access_token)
          setUser(currentUser)
        }
        setStatus('ready')
      } catch (error) {
        if (signal.aborted) return

        if (error instanceof AuthApiError && error.status === 401) {
          clearSession()
          setStatus('ready')
        } else {
          setStatus('unavailable')
        }
      }
    }

    const forgetUser = () => setUser(null)
    window.addEventListener(sessionEnded, forgetUser)
    void restoreSession()
    return () => {
      controller.abort()
      window.removeEventListener(sessionEnded, forgetUser)
    }
  }, [])

  async function signIn(credentials: Credentials) {
    const { access_token, refresh_token } = await loginUser(credentials)
    const currentUser = await getCurrentUser(access_token)
    sessionStorage.setItem(refreshTokenKey, refresh_token)
    setAccessToken(access_token)
    setUser(currentUser)
  }

  async function signOut() {
    const refreshToken = sessionStorage.getItem(refreshTokenKey)
    if (refreshToken) {
      await logoutUser(refreshToken)
    }
    clearSession()
  }

  return (
    <AuthContext.Provider value={{ user, status, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
