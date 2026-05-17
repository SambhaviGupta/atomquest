// src/pages/admin/AdminGoals.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { MOCK_USERS, MOCK_GOALS } from '../../lib/mockData'

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')

export default function AdminGoals() {
  const { profile } = useAuth()
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [msg, setMsg] = useState('')

  useEffect(() => { fetchGoals() }, [])

  async function fetchGoals() {
    if (IS_MOCK) {
      setGoals(MOCK_GOALS.map(g => ({ ...g, profiles: MOCK_USERS.find(u=>u.id===g.employee_id) })))
      setLoading(false); return
    }
    const { supabase } = await import('../../lib/supabase')
    const { data } = await supabase.from('goals').select('*, profiles!goals_employee_id_fkey(name,email)').order('created_at',{ascending:false})
    setGoals(data||[]); setLoading(false)
  }

  async function handleUnlock(goalId) {
    const reason = prompt('Reason for unlocking this goal? (Required for audit trail)')
    if (!reason) return
    if (IS_MOCK) {
      setGoals(prev => prev.map(g => g.id===goalId?{...g,status:'draft'}:g))
      setMsg('✅ Goal unlocked. A new draft has been created.'); return
    }
    const { supabase } = await import('../../lib/supabase')
    await supabase.from('goals').update({status:'draft',updated_at:new Date().toISOString()}).eq('id',goalId)
    await supabase.from('audit_log').insert({goal_id:goalId,changed_by:profile.id,action:'Admin Unlocked Goal',old_value:'approved',new_value:reason})
    setMsg('✅ Goal unlocked.'); fetchGoals()
  }

  const filtered = filter==='all' ? goals : goals.filter(g=>g.status===filter)
  const counts = goals.reduce((acc,g)=>{acc[g.status]=(acc[g.status]||0)+1;return acc},{})

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">All Goals</h1>
        <p className="page-subtitle">Organization-wide goal management and oversight</p>
      </div>
      {msg&&<div className="alert alert-success">{msg}</div>}

      <div className="stats-grid" style={{marginBottom:20}}>
        {Object.entries({all:goals.length,approved:counts.approved||0,pending:counts.pending||0,draft:counts.draft||0,returned:counts.returned||0}).map(([k,v])=>(
          <div key={k} className="stat-card" style={{cursor:'pointer',border:filter===k?'1px solid var(--accent)':'1px solid var(--border)'}} onClick={()=>setFilter(k)}>
            <div className="stat-label" style={{textTransform:'capitalize'}}>{k}</div>
            <div className="stat-value" style={{fontSize:28,color:k==='approved'?'var(--success)':k==='pending'?'var(--warning)':k==='returned'?'var(--danger)':'var(--text)'}}>{v}</div>
          </div>
        ))}
      </div>

      <div className="card">
        {loading ? <div style={{textAlign:'center',padding:40,color:'var(--text3)'}}>Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Employee</th><th>Goal</th><th>Thrust Area</th><th>Weight</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {filtered.map(g=>(
                  <tr key={g.id}>
                    <td><div style={{fontWeight:500}}>{g.profiles?.name||'—'}</div><div style={{fontSize:11,color:'var(--text3)'}}>{g.profiles?.email||''}</div></td>
                    <td style={{fontSize:13,maxWidth:200}}>{g.title}</td>
                    <td style={{fontSize:12,color:'var(--text2)'}}>{g.thrust_area}</td>
                    <td style={{fontWeight:600,color:'var(--accent)'}}>{g.weightage}%</td>
                    <td><span className={`badge badge-${g.status}`}>{g.status.toUpperCase()}</span></td>
                    <td>{g.status==='approved'&&<button className="btn btn-danger btn-sm" onClick={()=>handleUnlock(g.id)}>🔓 Unlock</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length===0&&<div style={{textAlign:'center',padding:30,color:'var(--text3)'}}>No goals with status "{filter}"</div>}
          </div>
        )}
      </div>
    </div>
  )
}
