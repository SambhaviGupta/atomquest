// src/pages/Login.jsx  — DROP-IN REPLACEMENT
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const ROLES = [
  { key: 'employee', label: 'Employee',   icon: '👤', desc: 'Set & track your goals',         email: 'employee@demo.com' },
  { key: 'manager',  label: 'Manager',    icon: '👔', desc: 'Approve & coach your team',       email: 'manager@demo.com'  },
  { key: 'admin',    label: 'Admin / HR', icon: '🛡️', desc: 'Govern, audit & report',          email: 'admin@demo.com'    },
]

export default function Login() {
  const { signIn } = useAuth()
  const navigate   = useNavigate()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const [active,   setActive]   = useState(null)   // which role card is selected

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true); setError('')
    const { error } = await signIn(email, password)
    if (error) { setError(error.message); setLoading(false) }
    else navigate('/dashboard')
  }

  function pickRole(role) {
    setActive(role.key)
    setEmail(role.email)
    setPassword('Demo@1234')
    setError('')
  }

  return (
    <div style={styles.shell}>
      {/* Subtle grid bg */}
      <div style={styles.gridBg} aria-hidden="true" />

      <div style={styles.wrapper}>
        {/* Left — branding */}
        <div style={styles.left}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>⚡</span>
            <span style={styles.logoText}>AtomQuest</span>
          </div>
          <h1 style={styles.headline}>Performance,<br />measured precisely.</h1>
          <p style={styles.subtext}>
            Atomberg's internal goal-setting portal.<br />
            Set targets, track actuals, drive results.
          </p>
          <div style={styles.pillRow}>
            {['Goal Creation','Manager Approvals','Score Formulas','Audit Trail'].map(p => (
              <span key={p} style={styles.pill}>{p}</span>
            ))}
          </div>
        </div>

        {/* Right — login card */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Sign in</h2>
          <p style={styles.cardSub}>Choose a demo role or enter credentials</p>

          {/* Role selector */}
          <div style={styles.roleGrid}>
            {ROLES.map(role => (
              <button
                key={role.key}
                onClick={() => pickRole(role)}
                style={{
                  ...styles.roleCard,
                  ...(active === role.key ? styles.roleCardActive : {})
                }}
              >
                <span style={styles.roleIcon}>{role.icon}</span>
                <span style={styles.roleLabel}>{role.label}</span>
                <span style={styles.roleDesc}>{role.desc}</span>
              </button>
            ))}
          </div>

          {error && (
            <div style={styles.errorBox}>⚠ {error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Email</label>
              <input
                style={styles.input}
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@atomberg.com"
                required
              />
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Password</label>
              <input
                style={styles.input}
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button style={{ ...styles.submitBtn, ...(loading ? styles.submitBtnDisabled : {}) }} type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
          </form>

          <p style={styles.hint}>Demo password for all roles: <code style={styles.code}>Demo@1234</code></p>
        </div>
      </div>
    </div>
  )
}

const styles = {
  shell: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg)',
    padding: '24px',
    position: 'relative',
    overflow: 'hidden',
  },
  gridBg: {
    position: 'absolute', inset: 0,
    backgroundImage: `linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)`,
    backgroundSize: '48px 48px',
    opacity: 0.35,
    pointerEvents: 'none',
  },
  wrapper: {
    position: 'relative',
    display: 'flex',
    gap: '64px',
    alignItems: 'center',
    width: '100%',
    maxWidth: '960px',
  },
  left: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  logo: { display: 'flex', alignItems: 'center', gap: '10px' },
  logoIcon: { fontSize: '28px' },
  logoText: {
    fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '24px',
    color: 'var(--accent)', letterSpacing: '-0.5px',
  },
  headline: {
    fontFamily: 'Syne, sans-serif', fontWeight: 800,
    fontSize: '40px', lineHeight: 1.15, letterSpacing: '-1px',
    color: 'var(--text)',
  },
  subtext: { color: 'var(--text2)', lineHeight: 1.7, fontSize: '15px' },
  pillRow: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' },
  pill: {
    padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 500,
    background: 'rgba(249,115,22,0.12)', color: 'var(--accent)',
    border: '1px solid rgba(249,115,22,0.25)',
  },
  card: {
    width: '100%', maxWidth: '420px',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
    flexShrink: 0,
  },
  cardTitle: { fontFamily: 'Syne, sans-serif', fontSize: '22px', fontWeight: 800, marginBottom: '4px' },
  cardSub: { color: 'var(--text2)', fontSize: '13px', marginBottom: '24px' },
  roleGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '20px' },
  roleCard: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: '4px', padding: '12px 8px', borderRadius: '10px',
    background: 'var(--surface2)', border: '1.5px solid var(--border)',
    cursor: 'pointer', transition: 'all 0.15s',
  },
  roleCardActive: {
    border: '1.5px solid var(--accent)',
    background: 'rgba(249,115,22,0.1)',
  },
  roleIcon: { fontSize: '20px' },
  roleLabel: { fontSize: '12px', fontWeight: 600, color: 'var(--text)' },
  roleDesc: { fontSize: '10px', color: 'var(--text3)', textAlign: 'center', lineHeight: 1.3 },
  errorBox: {
    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
    color: '#fca5a5', borderRadius: '8px', padding: '10px 14px',
    fontSize: '13px', marginBottom: '16px',
  },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' },
  label: { fontSize: '12px', fontWeight: 500, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.4px' },
  input: {
    background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: '8px', color: 'var(--text)', fontFamily: 'DM Sans, sans-serif',
    fontSize: '14px', padding: '10px 14px', width: '100%', outline: 'none',
    transition: 'border-color 0.2s', boxSizing: 'border-box',
  },
  submitBtn: {
    width: '100%', padding: '12px', borderRadius: '8px', fontSize: '15px',
    fontWeight: 600, fontFamily: 'Syne, sans-serif', border: 'none',
    background: 'var(--accent)', color: 'white', cursor: 'pointer',
    marginTop: '4px', letterSpacing: '0.2px', transition: 'all 0.2s',
  },
  submitBtnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  hint: { textAlign: 'center', fontSize: '11px', color: 'var(--text3)', marginTop: '16px' },
  code: {
    background: 'var(--surface2)', padding: '2px 6px', borderRadius: '4px',
    fontFamily: 'monospace', fontSize: '11px', color: 'var(--text2)',
  },
}
