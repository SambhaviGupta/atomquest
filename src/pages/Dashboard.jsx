// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { MOCK_GOALS, MOCK_USERS } from '../lib/mockData'

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')

const SCHEDULE = [
  { period: 'Phase 1 — Goal Setting',    opens: '1st May',       action: 'Employee creates goals → Manager approves',          active: true  },
  { period: 'Q1 Check-in',              opens: 'July',           action: 'Log Q1 actuals, Manager adds check-in notes',         active: false },
  { period: 'Q2 Check-in',              opens: 'October',        action: 'Log Q2 actuals, Manager adds check-in notes',         active: false },
  { period: 'Q3 Check-in',              opens: 'January',        action: 'Log Q3 actuals, Manager adds check-in notes',         active: false },
  { period: 'Q4 / Annual Review',       opens: 'March–April',    action: 'Final achievement capture + performance discussion',   active: false },
]

function EmployeeDash({ profile }) {
  const [stats, setStats] = useState({total:0,approved:0,pending:0,draft:0,weight:0})
  useEffect(() => {
    if (IS_MOCK) {
      const g = MOCK_GOALS.filter(g=>g.employee_id===profile.id)
      setStats({total:g.length,approved:g.filter(x=>x.status==='approved').length,pending:g.filter(x=>x.status==='pending').length,draft:g.filter(x=>x.status==='draft').length,weight:g.reduce((s,x)=>s+Number(x.weightage),0)})
      return
    }
    import('../lib/supabase').then(({supabase})=>{
      supabase.from('goals').select('*').eq('employee_id',profile.id).then(({data})=>{
        if(!data)return
        setStats({total:data.length,approved:data.filter(g=>g.status==='approved').length,pending:data.filter(g=>g.status==='pending').length,draft:data.filter(g=>g.status==='draft').length,weight:data.reduce((s,g)=>s+Number(g.weightage),0)})
      })
    })
  },[])
  return (
    <div className="stats-grid">
      <div className="stat-card"><div className="stat-label">My Goals</div><div className="stat-value" style={{color:'var(--accent)'}}>{stats.total}<span style={{fontSize:14,color:'var(--text3)'}}>/8</span></div><div className="stat-sub">Max 8 allowed</div></div>
      <div className="stat-card"><div className="stat-label">Approved</div><div className="stat-value" style={{color:'var(--success)'}}>{stats.approved}</div><div className="stat-sub">Locked by manager</div></div>
      <div className="stat-card"><div className="stat-label">Pending</div><div className="stat-value" style={{color:'var(--warning)'}}>{stats.pending}</div><div className="stat-sub">Awaiting review</div></div>
      <div className="stat-card"><div className="stat-label">Weightage</div><div className="stat-value" style={{color:stats.weight===100?'var(--success)':stats.weight>100?'var(--danger)':'var(--warning)'}}>{stats.weight}%</div><div className="stat-sub">Must equal 100%</div></div>
    </div>
  )
}

function ManagerDash({ profile }) {
  const [stats, setStats] = useState({team:0,pending:0,approved:0})
  useEffect(() => {
    if (IS_MOCK) {
      const team = MOCK_USERS.filter(u=>u.manager_id===profile.id)
      const teamIds = team.map(u=>u.id)
      const teamGoals = MOCK_GOALS.filter(g=>teamIds.includes(g.employee_id))
      setStats({team:team.length,pending:teamGoals.filter(g=>g.status==='pending').length,approved:teamGoals.filter(g=>g.status==='approved').length})
      return
    }
    async function load() {
      const {supabase} = await import('../lib/supabase')
      const {data:team} = await supabase.from('profiles').select('id').eq('manager_id',profile.id)
      const ids = team?.map(t=>t.id)||[]
      const {data:pg} = await supabase.from('goals').select('id').in('employee_id',ids).eq('status','pending')
      setStats({team:ids.length,pending:pg?.length||0,approved:0})
    }
    load()
  },[])
  return (
    <div className="stats-grid">
      <div className="stat-card"><div className="stat-label">Team Size</div><div className="stat-value" style={{color:'var(--accent2)'}}>{stats.team}</div><div className="stat-sub">Direct reports</div></div>
      <div className="stat-card"><div className="stat-label">Pending Approval</div><div className="stat-value" style={{color:stats.pending>0?'var(--warning)':'var(--success)'}}>{stats.pending}</div><div className="stat-sub">{stats.pending>0?'Action required':'All clear!'}</div></div>
      <div className="stat-card"><div className="stat-label">Current Phase</div><div className="stat-value" style={{fontSize:18,paddingTop:8}}>Goal Setting</div><div className="stat-sub">Phase 1 — Active</div></div>
    </div>
  )
}

function AdminDash() {
  const [stats, setStats] = useState({users:0,goals:0,approved:0,pending:0})
  useEffect(()=>{
    if(IS_MOCK){setStats({users:MOCK_USERS.length,goals:MOCK_GOALS.length,approved:MOCK_GOALS.filter(g=>g.status==='approved').length,pending:MOCK_GOALS.filter(g=>g.status==='pending').length});return}
    async function load(){
      const {supabase}=await import('../lib/supabase')
      const [u,g,a,p]=await Promise.all([supabase.from('profiles').select('*',{count:'exact',head:true}),supabase.from('goals').select('*',{count:'exact',head:true}),supabase.from('goals').select('*',{count:'exact',head:true}).eq('status','approved'),supabase.from('goals').select('*',{count:'exact',head:true}).eq('status','pending')])
      setStats({users:u.count||0,goals:g.count||0,approved:a.count||0,pending:p.count||0})
    }
    load()
  },[])
  return (
    <div className="stats-grid">
      <div className="stat-card"><div className="stat-label">Total Users</div><div className="stat-value" style={{color:'var(--accent)'}}>{stats.users}</div></div>
      <div className="stat-card"><div className="stat-label">Total Goals</div><div className="stat-value" style={{color:'var(--accent2)'}}>{stats.goals}</div></div>
      <div className="stat-card"><div className="stat-label">Approved</div><div className="stat-value" style={{color:'var(--success)'}}>{stats.approved}</div></div>
      <div className="stat-card"><div className="stat-label">Pending</div><div className="stat-value" style={{color:'var(--warning)'}}>{stats.pending}</div></div>
    </div>
  )
}

export default function Dashboard() {
  const { profile, isMock } = useAuth()
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Welcome, {profile?.name?.split(' ')[0]} 👋</h1>
        <p className="page-subtitle" style={{textTransform:'capitalize'}}>You are logged in as <strong style={{color:'var(--accent)'}}>{profile?.role}</strong> · AtomQuest Goal Tracking Portal</p>
      </div>

      {isMock && (
        <div className="alert alert-info" style={{marginBottom:24}}>
          🎭 <strong>Demo Mode:</strong> Running with mock data. Connect Supabase to use real database. See <code>SETUP_GUIDE.md</code> for instructions.
        </div>
      )}

      {profile?.role==='employee' && <EmployeeDash profile={profile} />}
      {profile?.role==='manager'  && <ManagerDash  profile={profile} />}
      {profile?.role==='admin'    && <AdminDash />}

      <div className="card" style={{marginTop:24}}>
        <h3 style={{fontFamily:'Syne',marginBottom:16}}>📅 Annual Goal Cycle</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Period</th><th>Window Opens</th><th>Activity</th><th>Status</th></tr></thead>
            <tbody>
              {SCHEDULE.map((s,i)=>(
                <tr key={i}>
                  <td style={{fontWeight:s.active?700:400,color:s.active?'var(--text)':'var(--text2)'}}>{s.period}</td>
                  <td style={{color:'var(--text3)'}}>{s.opens}</td>
                  <td style={{fontSize:13,color:'var(--text2)'}}>{s.action}</td>
                  <td><span className={`badge ${s.active?'badge-approved':'badge-draft'}`}>{s.active?'🟢 ACTIVE':'⏳ UPCOMING'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="alert alert-info" style={{marginTop:16}}>
        <strong>📌 Validation Rules:</strong> Total weightage = exactly 100% · Minimum 10% per goal · Maximum 8 goals per employee · Goals are locked (read-only) after manager approval · Audit trail logged for all changes
      </div>
    </div>
  )
}
