// src/components/Layout.jsx
import { useAuth } from '../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

const NAV = {
  employee: [
    { label: 'Dashboard', icon: '🏠', path: '/dashboard' },
    { label: 'My Goals', icon: '🎯', path: '/goals' },
    { label: 'Achievements', icon: '📈', path: '/achievements' },
  ],
  manager: [
    { label: 'Dashboard', icon: '🏠', path: '/dashboard' },
    { label: 'Team Goals', icon: '👥', path: '/team-goals' },
    { label: 'Check-ins', icon: '✅', path: '/checkins' },
    { label: 'Reports', icon: '📊', path: '/reports' },
  ],
  admin: [
    { label: 'Dashboard', icon: '🏠', path: '/dashboard' },
    { label: 'All Goals', icon: '🗂️', path: '/all-goals' },
    { label: 'Users', icon: '👤', path: '/users' },
    { label: 'Reports', icon: '📊', path: '/reports' },
    { label: 'Audit Log', icon: '🔍', path: '/audit' },
  ],
}

export default function Layout({ children }) {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  if (!profile) return null
  const navItems = NAV[profile.role] || []

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">⚡ AtomQuest</div>

        <div className="sidebar-section">Navigation</div>
        {navItems.map(item => (
          <button
            key={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}

        <div className="sidebar-bottom">
          <div style={{ padding: '12px', background: 'var(--surface2)', borderRadius: 8, marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{profile.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', textTransform: 'capitalize', marginTop: 2 }}>
              <span className={`badge badge-${profile.role}`} style={{ padding: '2px 8px', fontSize: 11 }}>
                {profile.role}
              </span>
            </div>
          </div>
          <button className="nav-item" onClick={signOut}>
            <span>🚪</span><span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  )
}
