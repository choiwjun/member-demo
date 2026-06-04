// @file src/lib/AuthContext.tsx
// Lightweight auth state shared across all 3 surfaces via React Context.
// Single localStorage key = SSO: both 자사몰 and 멤버십 read the same token.

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { authApi, setToken, clearToken, getToken, type Member } from './api'

interface AuthState {
  member: Member | null
  token: string | null
  loading: boolean
  sessionValid: boolean | null
}

interface AuthContextValue extends AuthState {
  loginWithToken: (token: string, member: Member) => void
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
  updateMember: (member: Member) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    member: null,
    token: getToken(),
    loading: true,
    sessionValid: null,
  })

  // On mount: verify existing token with /auth/session
  const refreshSession = useCallback(async () => {
    const token = getToken()
    if (!token) {
      setState({ member: null, token: null, loading: false, sessionValid: false })
      return
    }
    const res = await authApi.getSession()
    if (res.ok && res.data.valid) {
      setState({ member: res.data.member, token, loading: false, sessionValid: true })
    } else {
      clearToken()
      setState({ member: null, token: null, loading: false, sessionValid: false })
    }
  }, [])

  useEffect(() => {
    refreshSession()
  }, [refreshSession])

  // Listen for storage events so other "surfaces" react when one logs in/out
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === 'demo_sso_token') {
        refreshSession()
      }
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [refreshSession])

  const loginWithToken = useCallback((token: string, member: Member) => {
    setToken(token)
    setState({ member, token, loading: false, sessionValid: true })
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    clearToken()
    setState({ member: null, token: null, loading: false, sessionValid: false })
  }, [])

  const updateMember = useCallback((member: Member) => {
    setState(prev => ({ ...prev, member }))
  }, [])

  return (
    <AuthContext.Provider value={{ ...state, loginWithToken, logout, refreshSession, updateMember }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
