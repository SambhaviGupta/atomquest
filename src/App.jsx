// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import EmployeeGoals from './pages/employee/Goals'
import Achievements from './pages/employee/Achievements'
import TeamGoals from './pages/manager/TeamGoals'
import Checkins from './pages/manager/Checkins'
import Reports from './pages/Reports'
import AdminGoals from './pages/admin/AdminGoals'
import Users from './pages/admin/Users'
import AuditLog from './pages/admin/AuditLog'

function ProtectedRoute({ children, roles }) {
  const { user, profile, loading } = useAuth()
  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>⚡</div>
        <div style={{ color: 'var(--text2)' }}>Loading...</div>
      </div>
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  if (roles && profile && !roles.includes(profile.role)) return <Navigate to="/dashboard" replace />
  return <Layout>{children}</Layout>
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/goals" element={<ProtectedRoute roles={['employee']}><EmployeeGoals /></ProtectedRoute>} />
      <Route path="/achievements" element={<ProtectedRoute roles={['employee']}><Achievements /></ProtectedRoute>} />
      <Route path="/team-goals" element={<ProtectedRoute roles={['manager']}><TeamGoals /></ProtectedRoute>} />
      <Route path="/checkins" element={<ProtectedRoute roles={['manager']}><Checkins /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute roles={['manager','admin']}><Reports /></ProtectedRoute>} />
      <Route path="/all-goals" element={<ProtectedRoute roles={['admin']}><AdminGoals /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>} />
      <Route path="/audit" element={<ProtectedRoute roles={['admin']}><AuditLog /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
