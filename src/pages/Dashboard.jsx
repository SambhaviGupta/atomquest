// src/pages/Dashboard.jsx  — DROP-IN REPLACEMENT
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { MOCK_GOALS, MOCK_USERS, MOCK_ACHIEVEMENTS } from '../lib/mockData'

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')

const SCHEDULE = [
  { period: 'Phase 1 — Goal Setting',  opens: '1 May',     action: 'Create goals → Manager approves',          active: true  },
  { period: 'Q1 Check-in',             opens: 'July',       action: 'Log Q1 actuals, manager adds notes',        active: false },
  { period: 'Q2 Check-in',             opens: 'October',    action: 'Log Q2 actuals, manager adds notes',        active: false },
  { period: 'Q3 Check-in',             opens: 'January',    action: 'Log Q3 actuals, manager adds notes',        active: false },
  { period: 'Q4 / Annual Review',      opens: 'March–April','action': 'Final achievement capture + discussion',  active: false },
]

// Circular progress ring
function Ring({ pct, color, size = 72, stroke = 7 }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const dash = (pct / 100) * circ
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--surface2)" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
        strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`} style={{ transition: 'stroke-dasharray 0.6s ease' }} />
    </svg>
  )
}

function StatCard({ label, value, sub, color = 'var(--accent)', ring, max }) {
  const pct = ring && max ? Math.min((value / max) * 100, 100) : null
  return (
    <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
      {pct !== null && (
        <div style={{ position: 'absolute', top: 12, right: 12, opacity: 0.9 }}>
          <Ring pct={pct} color={color} size={56} stroke={5} />
        </div>
      )}
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ color, fontSize: 30, marginTop: 6 }}>{value}{max ? <span style={{ fontSize: 13, color: 'var(--text3)', fontFamily: 'DM Sans' }}>/{max}</span> : ''}</div>
      {sub && <div className="stat-sub" style={{ marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

function WeightBar({ weight }) {
  const color = weight === 100 ? 'var(--success)' : weight > 100 ? 'var(--danger)' : 'var(--warning)'
  return (
    <div className="stat-card">
      <div className="stat-label">Weightage</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, margin: '8px 0 6px' }}>
        <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 30, color }}>{weight}%</span>
        <span style={{ fontSize: 12, color: 'var(--text3)' }}>/ 100%</span>
      </div>
      <div style={{ background: 'var(--surface2)', borderRadius: 4, height: 6, overflow: 'hidden', marginBottom: 6 }}>
        <div style={{ width: `${Math.min(weight, 100)}%`, height: '100%', background: color, borderRadius: 4, transition: 'width 0.5s' }} />
      </div>
      <div className="stat-sub">{weight === 100 ? '✅ Ready to submit' : weight > 100 ? '❌ Over budget' : `⚠️ ${100 - weight}% unallocated`}</div>
    </div>
  )
}

function ScoreSummary({ achievements }) {
  if (!achievements.length) return null
  const avgScore = (achievements.reduce((s, a) => s + (a.score || 0), 0) / achievements.length).toFixed(1)
  const color = avgScore >= 100 ? 'var(--success)' : avgScore >= 75 ? 'var(--warning)' : 'var(--danger)'
  return (
    <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div>
        <Ring pct={Math.min(avgScore, 100)} color={color} size={72} stroke={7} />
      </div>
      <div>
        <div className="stat-label">Avg Score (Q1)</div>
        <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 30, color, marginTop: 6 }}>{avgScore}%</div>
        <div className="stat-sub">{achievements.length} goals tracked</div>
      </div>
    </div>
  )
}

function EmployeeDash({ profile }) {
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0, draft: 0, weight: 0 })
  const [achievements, setAchievements] = useState([])

  useEffect(() => {
    if (IS_MOCK) {
      const g = MOCK_GOALS.filter(g => g.employee_id === profile.id)
      setStats({ total: g.length, approved: g.filter(x => x.status === 'approved').length, pending: g.filter(x => x.status === 'pending').length, draft: g.filter(x => x.status === 'draft').length, weight: g.reduce((s, x) => s + Number(x.weightage), 0) })
      setAchievements(MOCK_ACHIEVEMENTS)
      return
    }
    import('../lib/supabase').then(({ supabase }) => {
      supabase.from('goals').select('*').eq('employee_id', profile.id).then(({ data }) => {
        if (!data) return
        setStats({ total: data.length, approved: data.filter(g => g.status === 'approved').length, pending: data.filter(g => g.status === 'pending').length, draft: data.filter(g => g.status === 'draft').length, weight: data.reduce((s, g) => s + Number(g.weightage), 0) })
      })
      supabase.from('achievements').select('*').then(({ data }) => setAchievements(data || []))
    })
  }, [])

  return (
    <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))' }}>
      <StatCard label="My Goals" value={stats.total} max={8} color="var(--accent)" ring sub="Max 8 allowed" />
      <StatCard label="Approved" value={stats.approved} color="var(--success)" sub="Locked by manager" />
      <StatCard label="Pending" value={stats.pending} color="var(--warning)" sub={stats.pending > 0 ? 'Awaiting review' : 'All clear!'} />
      <WeightBar weight={stats.weight} />
      <ScoreSummary achievements={achievements} />
    </div>
  )
}

function ManagerDash({ profile }) {
  const [stats, setStats] = useState({ team: 0, pending: 0, approved: 0 })
  useEffect(() => {
    if (IS_MOCK) {
      const team = MOCK_USERS.filter(u => u.manager_id === profile.id)
      const ids = team.map(u => u.id)
      const tg = MOCK_GOALS.filter(g => ids.includes(g.employee_id))
      setStats({ team: team.length, pending: tg.filter(g => g.status === 'pending').length, approved: tg.filter(g => g.status === 'approved').length })
      return
    }
    async function load() {
      const { supabase } = await import('../lib/supabase')
      const { data: team } = await supabase.from('profiles').select('id').eq('manager_id', profile.id)
      const ids = team?.map(t => t.id) || []
      const { data: pg } = await supabase.from('goals').select('id,status').in('employee_id', ids)
      const pending = pg?.filter(g => g.status === 'pending').length || 0
      const approved = pg?.filter(g => g.status === 'approved').length || 0
      setStats({ team: ids.length, pending, approved })
    }
    load()
  }, [])

  const approvalPct = stats.team > 0 ? Math.round((stats.approved / Math.max(stats.approved + stats.pending, 1)) * 100) : 0

  return (
    <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))' }}>
      <StatCard label="Team Size" value={stats.team} color="var(--accent2)" sub="Direct reports" />
      <StatCard label="Pending Approval" value={stats.pending} color={stats.pending > 0 ? 'var(--warning)' : 'var(--success)'} sub={stats.pending > 0 ? '🔴 Action required' : '✅ All reviewed'} />
      <StatCard label="Approved" value={stats.approved} color="var(--success)" sub="Goals locked" />
      <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Ring pct={approvalPct} color="var(--accent2)" size={72} stroke={7} />
        <div>
          <div className="stat-label">Approval Rate</div>
          <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 28, color: 'var(--accent2)', marginTop: 6 }}>{approvalPct}%</div>
          <div className="stat-sub">of submitted goals</div>
        </div>
      </div>
    </div>
  )
}

function AdminDash() {
  const [stats, setStats] = useState({ users: 0, goals: 0, approved: 0, pending: 0 })
  useEffect(() => {
    if (IS_MOCK) { setStats({ users: MOCK_USERS.length, goals: MOCK_GOALS.length, approved: MOCK_GOALS.filter(g => g.status === 'approved').length, pending: MOCK_GOALS.filter(g => g.status === 'pending').length }); return }
    async function load() {
      const { supabase } = await import('../lib/supabase')
      const [u, g, a, p] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('goals').select('*', { count: 'exact', head: true }),
        supabase.from('goals').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
        supabase.from('goals').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      ])
      setStats({ users: u.count || 0, goals: g.count || 0, approved: a.count || 0, pending: p.count || 0 })
    }
    load()
  }, [])

  const healthPct = stats.goals > 0 ? Math.round((stats.approved / stats.goals) * 100) : 0

  return (
    <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))' }}>
      <StatCard label="Total Users" value={stats.users} color="var(--accent)" sub="Active employees" />
      <StatCard label="Total Goals" value={stats.goals} color="var(--accent2)" sub="Org-wide" />
      <StatCard label="Approved" value={stats.approved} color="var(--success)" sub="Locked & tracking" />
      <StatCard label="Pending" value={stats.pending} color="var(--warning)" sub="Awaiting manager" />
      <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Ring pct={healthPct} color="var(--success)" size={72} stroke={7} />
        <div>
          <div className="stat-label">Org Health</div>
          <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 28, color: 'var(--success)', marginTop: 6 }}>{healthPct}%</div>
          <div className="stat-sub">goals approved</div>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { profile, isMock } = useAuth()
  const navigate = useNavigate()

  const quickLinks = {
    employee: [{ label: '+ Add Goal', path: '/goals', color: 'var(--accent)' }, { label: 'Log Achievement', path: '/achievements', color: 'var(--accent2)' }],
    manager:  [{ label: 'Pending Approvals', path: '/team-goals', color: 'var(--warning)' }, { label: 'Add Check-in', path: '/checkins', color: 'var(--accent2)' }, { label: 'View Reports', path: '/reports', color: 'var(--success)' }],
    admin:    [{ label: 'All Goals', path: '/all-goals', color: 'var(--accent)' }, { label: 'Audit Log', path: '/audit', color: 'var(--accent2)' }, { label: 'Reports', path: '/reports', color: 'var(--success)' }],
  }[profile?.role] || []

  return (
    <div>
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Hey, {profile?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle" style={{ textTransform: 'capitalize' }}>
            <span className={`badge badge-${profile?.role}`} style={{ marginRight: 8 }}>{profile?.role}</span>
            AtomQuest Goal Tracking Portal · FY 2025–26
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {quickLinks.map(q => (
            <button key={q.path} className="btn btn-secondary btn-sm" onClick={() => navigate(q.path)}
              style={{ borderColor: q.color, color: q.color }}>
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {isMock && (
        <div className="alert alert-info" style={{ marginBottom: 24 }}>
          🎭 <strong>Demo Mode</strong> — Running with mock data. Connect Supabase to go live. See <code>SETUP_GUIDE.md</code>.
        </div>
      )}

      {profile?.role === 'employee' && <EmployeeDash profile={profile} />}
      {profile?.role === 'manager'  && <ManagerDash  profile={profile} />}
      {profile?.role === 'admin'    && <AdminDash />}

      {/* Annual cycle timeline */}
      <div className="card" style={{ marginTop: 24 }}>
        <h3 style={{ fontFamily: 'Syne', marginBottom: 20 }}>📅 Annual Goal Cycle</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {SCHEDULE.map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start', paddingBottom: i < SCHEDULE.length - 1 ? 20 : 0, position: 'relative' }}>
              {/* timeline line */}
              {i < SCHEDULE.length - 1 && (
                <div style={{ position: 'absolute', left: 11, top: 24, bottom: 0, width: 2, background: 'var(--border)' }} />
              )}
              <div style={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, marginTop: 2,
                background: s.active ? 'var(--accent)' : 'var(--surface2)', border: `2px solid ${s.active ? 'var(--accent)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {s.active && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'white' }} />}
              </div>
              <div>
                <div style={{ fontWeight: s.active ? 700 : 400, fontSize: 14, color: s.active ? 'var(--text)' : 'var(--text2)' }}>
                  {s.period}
                  {s.active && <span className="badge badge-approved" style={{ marginLeft: 8, fontSize: 10, padding: '1px 8px' }}>ACTIVE</span>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>Opens {s.opens} · {s.action}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="alert alert-info" style={{ marginTop: 16 }}>
        <strong>📌 Rules:</strong> Total weightage = 100% · Min 10% per goal · Max 8 goals · Goals lock after manager approval · All changes are audit-logged
      </div>
    </div>
  )
}
