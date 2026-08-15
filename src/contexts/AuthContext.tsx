import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { getSession, onAuthChange, signIn, signUp, signInWithGoogle, signOut, type UserProfile } from '../lib/authService'

type AuthState = {
  user: UserProfile | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string) => Promise<void>
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  login: async () => {},
  signup: async () => {},
  loginWithGoogle: async () => {},
  logout: async () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getSession().then((session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email ?? '',
          created_at: session.user.created_at ?? new Date().toISOString(),
        })
      }
      setLoading(false)
    })

    const { data } = onAuthChange((session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email ?? '',
          created_at: session.user.created_at ?? new Date().toISOString(),
        })
      } else {
        setUser(null)
      }
    })

    return () => { data.subscription.unsubscribe() }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    await signIn(email, password)
  }, [])

  const signup = useCallback(async (email: string, password: string) => {
    await signUp(email, password)
  }, [])

  const loginWithGoogle = useCallback(async () => {
    await signInWithGoogle()
  }, [])

  const logout = useCallback(async () => {
    await signOut()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
