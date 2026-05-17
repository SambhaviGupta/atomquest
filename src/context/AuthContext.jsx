// src/context/AuthContext.jsx
// Auto-switches between Supabase (real) and mock mode
import { createContext, useContext, useEffect, useState } from 'react'
import { MOCK_USERS } from '../lib/mockData'

const AuthContext = createContext({})

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(!IS_MOCK)

  useEffect(() => {
    if (IS_MOCK) return
    // Real Supabase auth
    import('../lib/supabase').then(({ supabase }) => {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null)
        if (session?.user) fetchProfile(session.user.id, supabase)
        else setLoading(false)
      })
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
        setUser(session?.user ?? null)
        if (session?.user) fetchProfile(session.user.id, supabase)
        else { setProfile(null); setLoading(false) }
      })
      return () => subscription.unsubscribe()
    })
  }, [])

  async function fetchProfile(userId, supabase) {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single()
    setProfile(data)
    setLoading(false)
  }

  async function signIn(email, password) {
    if (IS_MOCK) {
      const found = MOCK_USERS.find(u => u.email === email)
      if (!found || password !== 'Demo@1234')
        return { error: { message: 'Invalid credentials. Use Demo@1234 for all demo accounts.' } }
      setUser({ id: found.id, email: found.email })
      setProfile(found)
      return { error: null }
    }
    const { supabase } = await import('../lib/supabase')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }

  async function signOut() {
    if (!IS_MOCK) {
      const { supabase } = await import('../lib/supabase')
      await supabase.auth.signOut()
    }
    setUser(null)
    setProfile(null)
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signOut, isMock: IS_MOCK }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
