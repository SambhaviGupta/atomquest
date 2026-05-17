// src/pages/Login.jsx
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await signIn(email, password)
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate('/dashboard')
    }
  }

  function fillDemo(role) {
    const creds = {
      employee: { email: 'employee@demo.com', password: 'Demo@1234' },
      manager: { email: 'manager@demo.com', password: 'Demo@1234' },
      admin: { email: 'admin@demo.com', password: 'Demo@1234' },
    }
    setEmail(creds[role].email)
    setPassword(creds[role].password)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontFamily: 'Syne', fontSize: 32, fontWeight: 800, color: 'var(--accent)', letterSpacing: -1 }}>
            AtomQuest
          </div>
          <div style={{ color: 'var(--text2)', marginTop: 6, fontSize: 15 }}>Goal Setting & Tracking Portal</div>
        </div>

        <div className="card">
          <h2 style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Welcome back</h2>
          <p style={{ color: 'var(--text2)', marginBottom: 24, fontSize: 14 }}>Sign in to your account</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Demo quick login */}
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
            <p style={{ color: 'var(--text3)', fontSize: 12, marginBottom: 12, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>Quick Demo Login</p>
            <div style={{ display: 'flex', gap: 8 }}>
              {['employee', 'manager', 'admin'].map(role => (
                <button key={role} className="btn btn-secondary btn-sm" onClick={() => fillDemo(role)} style={{ flex: 1, justifyContent: 'center', textTransform: 'capitalize' }}>
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--text3)', fontSize: 12, marginTop: 24 }}>
          AtomQuest Hackathon 1.0 · Atomberg Technologies
        </p>
      </div>
    </div>
  )
}
