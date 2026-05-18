// src/pages/manager/TeamGoals.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { MOCK_USERS, MOCK_GOALS, MOCK_AUDIT } from '../../lib/mockData'

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')

export default function TeamGoals() {
  const { profile } = useAuth()
  const [team, setTeam]           = useState([])
  const [selectedEmp, setSelectedEmp] = useState(null)
  const [goals, setGoals]         = useState([])
  const [comment, setComment]     = useState('')
  const [msg, setMsg]             = useState('')
  const [loading, setLoading]     = useState(true)

  useEffect(() => { fetchTeam() }, [])

  async function fetchTeam() {
    if (IS_MOCK) { setTeam(MOCK_USERS.filter(u => u.manager_id === profile.id)); setLoading(false); return }
    const { supabase } = await import('../../lib/supabase')
    const { data } = await supabase.from('profiles').select('*').eq('manager_id', profile.id)
    setTeam(data || []); setLoading(false)
  }

  async function fetchGoals(empId) {
    if (IS_MOCK) { setGoals(MOCK_GOALS.filter(g => g.employee_id === empId)); setSelectedEmp(empId); return }
    const { supabase } = await import('../../lib/supabase')
    const { data } = await supabase.from('goals').select('*').eq('employee_id', empId).order('created_at')
    setGoals(data || []); setSelectedEmp(empId)
  }

  async function handleApprove(empId) {
    const pending = goals.filter(g => g.status === 'pending')
    const total   = pending.reduce((s,g) => s + Number(g.weightage), 0)
    if (total !== 100) { setMsg('error:Total weightage is ' + total + '%. Must be 100% to approve.'); return }
    if (IS_MOCK) {
      setGoals(prev => prev.map(g => g.status === 'pending' ? { ...g, status: 'approved' } : g))
      setMsg('success:Goals approved! They are now locked.')
      pending.forEach(g => MOCK_AUDIT.unshift({
    id: 'au-'+Date.now()+g.id,
    goal_id: g.id,
    changed_by: profile.id,
    action: 'Goal Approved',
    old_value: 'pending',
    new_value: 'approved',
    changed_at: new Date().toISOString(),
    profiles: { name: profile.name },
    goals: { title: g.title }
  }))
      return
    }
    const { supabase } = await import('../../lib/supabase')
    await supabase.from('goals').update({ status: 'approved', updated_at: new Date().toISOString() }).eq('employee_id', empId).eq('status', 'pending')
    for (const g of pending) await supabase.from('audit_log').insert({ goal_id: g.id, changed_by: profile.id, action: 'Goal Approved', old_value: 'pending', new_value: 'approved' })
    setMsg('success:Goals approved!'); fetchGoals(empId)
  }

  async function handleReturn(empId) {
    if (!comment.trim()) { setMsg('error:Please add a comment before returning.'); return }
    if (IS_MOCK) {
      setGoals(prev => prev.map(g => g.status === 'pending' ? { ...g, status: 'returned', manager_comment: comment } : g))
      setMsg('info:Goals returned to employee with feedback.'); setComment(''); return
    }
    const { supabase } = await import('../../lib/supabase')
    await supabase.from('goals').update({ status: 'returned', manager_comment: comment, updated_at: new Date().toISOString() }).eq('employee_id', empId).eq('status', 'pending')
    setMsg('info:Goals returned.'); setComment(''); fetchGoals(empId)
  }

  async function handleWeightEdit(goalId, newWeight) {
    if (IS_MOCK) { setGoals(prev => prev.map(g => g.id === goalId ? { ...g, weightage: Number(newWeight) } : g)); return }
    const { supabase } = await import('../../lib/supabase')
    await supabase.from('goals').update({ weightage: Number(newWeight) }).eq('id', goalId)
    await supabase.from('audit_log').insert({ goal_id: goalId, changed_by: profile.id, action: 'Manager edited weightage', old_value: String(goals.find(g=>g.id===goalId)?.weightage), new_value: String(newWeight) })
    fetchGoals(selectedEmp)
  }

  const [msgType, msgText] = msg.startsWith('error:') ? ['error',msg.slice(6)] : msg.startsWith('info:') ? ['info',msg.slice(5)] : msg.startsWith('success:') ? ['success',msg.slice(8)] : ['','']
  const emp = team.find(t => t.id === selectedEmp)
  const pendingGoals = goals.filter(g => g.status === 'pending')
  const totalWeight  = pendingGoals.reduce((s,g) => s + Number(g.weightage), 0)

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Team Goals</h1>
        <p className="page-subtitle">Review, edit, and approve employee goal submissions</p>
      </div>
      {msgText && <div className={`alert alert-${msgType==='error'?'error':msgType==='info'?'info':'success'}`}>{msgText}</div>}

      <div className="grid-2" style={{alignItems:'start'}}>
        {/* Team list */}
        <div className="card">
          <h3 style={{fontFamily:'Syne',marginBottom:16}}>My Team ({team.length})</h3>
          {loading ? <p style={{color:'var(--text3)'}}>Loading...</p> : team.length === 0 ? (
            <p style={{color:'var(--text3)'}}>No direct reports found.</p>
          ) : (
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              {team.map(e => {
                const empGoals = IS_MOCK ? MOCK_GOALS.filter(g => g.employee_id === e.id) : []
                const hasPending = empGoals.some(g => g.status === 'pending')
                return (
                  <button key={e.id} className={`nav-item ${selectedEmp===e.id?'active':''}`} onClick={() => fetchGoals(e.id)}>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:500}}>{e.name}</div>
                      <div style={{fontSize:12,color:'var(--text3)'}}>{e.department}</div>
                    </div>
                    {hasPending && <span className="badge badge-pending" style={{fontSize:10}}>PENDING</span>}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Goals review panel */}
        <div>
          {!selectedEmp ? (
            <div className="card" style={{textAlign:'center',padding:60}}>
              <div style={{fontSize:40,marginBottom:12}}>👈</div>
              <p style={{color:'var(--text2)'}}>Select a team member to review their goals</p>
            </div>
          ) : (
            <div className="card">
              <div className="flex-between" style={{marginBottom:16}}>
                <h3 style={{fontFamily:'Syne'}}>{emp?.name}'s Goals</h3>
                {pendingGoals.length > 0 && (
                  <span style={{fontWeight:700,fontSize:16,color:totalWeight===100?'var(--success)':'var(--warning)'}}>
                    Total: {totalWeight}%
                  </span>
                )}
              </div>

              {goals.length === 0 && <p style={{color:'var(--text3)'}}>No goals submitted yet.</p>}

              {goals.map(g => (
                <div key={g.id} style={{borderTop:'1px solid var(--border)',padding:'16px 0',marginTop:4}}>
                  <div className="flex-between" style={{marginBottom:8}}>
                    <div className="flex-center gap-2">
                      <span className={`badge badge-${g.status}`}>{g.status.toUpperCase()}</span>
                      <span style={{fontSize:12,color:'var(--text3)'}}>{g.thrust_area}</span>
                    </div>
                    <span style={{fontWeight:700,color:'var(--accent)'}}>{g.weightage}%</span>
                  </div>
                  <div style={{fontWeight:600,fontSize:15,marginBottom:4}}>{g.title}</div>
                  {g.description && <div style={{color:'var(--text2)',fontSize:13,marginBottom:8}}>{g.description}</div>}
                  <div style={{fontSize:12,color:'var(--text3)'}}>
                    UoM: {g.uom_type} · {g.target ? 'Target: ' + g.target : ''}{g.target_date ? 'Deadline: ' + g.target_date : ''}{g.uom_type==='zero'?'Zero-based':''}
                  </div>

                  {g.status === 'pending' && (
                    <div style={{marginTop:10}}>
                      <label className="form-label">Adjust Weightage (inline edit)</label>
                      <input className="form-input" type="number" min="10" max="100" value={g.weightage}
                        style={{maxWidth:120}}
                        onChange={e => handleWeightEdit(g.id, e.target.value)} />
                    </div>
                  )}
                </div>
              ))}

              {pendingGoals.length > 0 && (
                <div style={{marginTop:20,paddingTop:16,borderTop:'1px solid var(--border)'}}>
                  <div style={{marginBottom:10}}>
                    <div className="flex-between">
                      <span style={{fontWeight:600}}>Weightage Check</span>
                      <span style={{fontWeight:700,color:totalWeight===100?'var(--success)':'var(--warning)'}}>{totalWeight}% / 100%</span>
                    </div>
                    <div style={{background:'var(--bg)',borderRadius:6,height:8,marginTop:6,overflow:'hidden'}}>
                      <div style={{width:`${Math.min(totalWeight,100)}%`,height:'100%',background:totalWeight===100?'var(--success)':'var(--warning)',borderRadius:6}} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Manager Comment (required to return)</label>
                    <textarea className="form-textarea" value={comment} onChange={e => setComment(e.target.value)} placeholder="Add feedback for the employee if returning for rework..." />
                  </div>
                  <div style={{display:'flex',gap:10}}>
                    <button className="btn btn-success" onClick={() => handleApprove(selectedEmp)}>✅ Approve All Goals</button>
                    <button className="btn btn-danger"  onClick={() => handleReturn(selectedEmp)}>↩️ Return for Rework</button>
                  </div>
                </div>
              )}

              {pendingGoals.length === 0 && goals.length > 0 && (
                <div className="alert alert-info" style={{marginTop:16}}>
                  {goals.every(g=>g.status==='approved') ? '✅ All goals approved and locked.' : 'No pending goals to review.'}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
