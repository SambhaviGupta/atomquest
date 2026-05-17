// src/context/MockAuthContext.jsx
// Fully functional offline demo — no Supabase needed
import { createContext, useContext, useState } from 'react'
import { MOCK_USERS } from '../lib/mockData'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading]             = useState(false)

  async function signIn(email, password) {
    const found = MOCK_USERS.find(u => u.email === email)
    if (!found || password !== 'Demo@1234') {
      return { error: { message: 'Invalid email or password. Use Demo@1234 for all demo accounts.' } }
    }
    setUser({ id: found.id, email: found.email })
    setProfile(found)
    return { error: null }
  }

  async function signOut() {
    setUser(null)
    setProfile(null)
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
