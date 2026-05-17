// src/pages/manager/Checkins.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { MOCK_USERS, MOCK_GOALS, MOCK_ACHIEVEMENTS, MOCK_CHECKINS } from '../../lib/mockData'

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')
const QUARTERS = ['Q1','Q2','Q3','Q4']

function computeScore(goal, ach) {
  if (!ach) return null
  const actual = Number(ach.actual_value)
  if (goal.uom_type === 'min' && goal.target) return Math.min((actual / Number(goal.target)) * 100, 150).toFixed(1)
  if (goal.uom_type === 'max' && goal.target && actual) return Math.min((Number(goal.target) / actual) * 100, 150).toFixed(1)
  if (goal.uom_type === 'zero') return actual === 0 ? 100 : 0
  if (goal.uom_type === 'timeline') {
    if (!ach.actual_date || !goal.target_date) return null
    return new Date(ach.actual_date) <= new Date(goal.target_date) ? 100 : 80
  }
  return null
}

export default function Checkins() {
  const { profile } = useAuth()
  const [team, setTeam]       = useState([])
  const [selEmp, setSelEmp]   = useState(null)
  const [activeQ, setActiveQ] = useState('Q1')
  const [goals, setGoals]     = useState([])
  const [achs, setAchs]       = useState([])
  const [checkins, setCheckins] = useState([])
  const [comment, setComment] = useState('')
  const [msg, setMsg]         = useState('')

  useEffect(() => { fetchTeam() }, [])
  useEffect(() => { if (selEmp) fetchEmpData(selEmp) }, [selEmp, activeQ])

  async function fetchTeam() {
    if (IS_MOCK) { setTeam(MOCK_USERS.filter(u => u.manager_id === profile.id)); return }
    const { supabase } = await import('../../lib/supabase')
    const { data } = await supabase.from('profiles').select('*').eq('manager_id', profile.id)
    setTeam(data || [])
  }

  async function fetchEmpData(empId) {
    if (IS_MOCK) {
      const g = MOCK_GOALS.filter(g => g.employee_id === empId && g.status === 'approved')
      setGoals(g)
      setAchs(MOCK_ACHIEVEMENTS.filter(a => g.map(x=>x.id).includes(a.goal_id) && a.quarter === activeQ))
      setCheckins(MOCK_CHECKINS.filter(c => c.employee_id === empId && c.quarter === activeQ))
      return
    }
    const { supabase } = await import('../../lib/supabase')
    const { data: g } = await supabase.from('goals').select('*').eq('employee_id', empId).eq('status', 'approved')
    setGoals(g || [])
    if (g?.length) {
      const { data: a } = await supabase.from('achievements').select('*').in('goal_id', g.map(x=>x.id)).eq('quarter', activeQ)
      setAchs(a || [])
    }
    const { data: c } = await supabase.from('checkins').select('*').eq('employee_id', empId).eq('quarter', activeQ)
    setCheckins(c || [])
  }

  async function handleCheckin() {
    if (!comment.trim()) { setMsg('❌ Please enter a comment.'); return }
    const newCheckin = { id:'ci-'+Date.now(), manager_id: profile.id, employee_id: selEmp, quarter: activeQ, comment, created_at: new Date().toISOString() }
    if (IS_MOCK) { setCheckins(prev => [...prev, newCheckin]); setComment(''); setMsg('✅ Check-in saved!'); return }
    const { supabase } = await import('../../lib/supabase')
    const { error } = await supabase.from('checkins').insert({ manager_id: profile.id, employee_id: selEmp, quarter: activeQ, comment })
    if (!error) { setComment(''); setMsg('✅ Check-in saved!'); fetchEmpData(selEmp) }
    else setMsg('❌ ' + error.message)
  }

  const emp = team.find(t => t.id === selEmp)

  // Weighted score for this quarter
  const weightedScore = goals.reduce((s, g) => {
    const ach = achs.find(a => a.goal_id === g.id)
    const score = computeScore(g, ach)
    return score != null ? s + (Number(score) * Number(g.weightage) / 100) : s
  }, 0)

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Quarterly Check-ins</h1>
        <p className="page-subtitle">Review planned vs. actual and document discussion notes</p>
      </div>
      {msg && <div className={`alert ${msg.startsWith('✅')?'alert-success':'alert-error'}`}>{msg}</div>}

      <div className="grid-2" style={{alignItems:'start'}}>
        {/* Team list */}
        <div className="card">
          <h3 style={{fontFamily:'Syne',marginBottom:16}}>Team Members</h3>
          <div style={{display:'flex',flexDirection:'column',gap:6}}>
            {team.map(e => (
              <button key={e.id} className={`nav-item ${selEmp===e.id?'active':''}`} onClick={() => setSelEmp(e.id)}>
                <div>
                  <div style={{fontWeight:500}}>{e.name}</div>
                  <div style={{fontSize:12,color:'var(--text3)'}}>{e.department}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Check-in panel */}
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          {!selEmp ? (
            <div className="card" style={{textAlign:'center',padding:60}}>
              <div style={{fontSize:40,marginBottom:12}}>👈</div>
              <p style={{color:'var(--text2)'}}>Select a team member</p>
            </div>
          ) : (<>
            {/* Quarter tabs */}
            <div style={{display:'flex',gap:8}}>
              {QUARTERS.map(q => (
                <button key={q} className={`btn btn-sm ${activeQ===q?'btn-primary':'btn-secondary'}`} onClick={() => setActiveQ(q)}>{q}</button>
              ))}
            </div>

            {/* Planned vs Actual table */}
            <div className="card">
              <div className="flex-between" style={{marginBottom:16}}>
                <h3 style={{fontFamily:'Syne',fontSize:16}}>{emp?.name} — {activeQ}</h3>
                {goals.length > 0 && <span style={{fontWeight:700,color:weightedScore>=80?'var(--success)':weightedScore>=60?'var(--warning)':'var(--danger)'}}>Weighted Score: {weightedScore.toFixed(1)}%</span>}
              </div>
              {goals.length === 0 ? <p style={{color:'var(--text3)'}}>No approved goals.</p> : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Goal</th><th>Wt</th><th>Target</th><th>Actual</th><th>Score</th><th>Status</th></tr></thead>
                    <tbody>
                      {goals.map(g => {
                        const ach = achs.find(a => a.goal_id === g.id)
                        const score = computeScore(g, ach)
                        return (
                          <tr key={g.id}>
                            <td><div style={{fontWeight:500,fontSize:13}}>{g.title}</div><div style={{fontSize:11,color:'var(--text3)'}}>{g.thrust_area}</div></td>
                            <td style={{fontWeight:600,color:'var(--accent)'}}>{g.weightage}%</td>
                            <td style={{color:'var(--text2)',fontSize:13}}>{g.uom_type==='timeline'?g.target_date:g.uom_type==='zero'?'0':g.target??'—'}</td>
                            <td style={{color:'var(--accent)',fontWeight:600,fontSize:13}}>{ach?(g.uom_type==='timeline'?ach.actual_date:ach.actual_value??'—'):'—'}</td>
                            <td>{score!=null?<span style={{fontWeight:700,color:Number(score)>=100?'var(--success)':Number(score)>=70?'var(--warning)':'var(--danger)'}}>{Number(score).toFixed(1)}%</span>:'—'}</td>
                            <td><span className={`badge badge-${ach?.progress_status||'not_started'}`}>{(ach?.progress_status||'not_started').replace('_',' ').toUpperCase()}</span></td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Previous check-ins */}
            {checkins.length > 0 && (
              <div className="card">
                <h3 style={{fontFamily:'Syne',fontSize:16,marginBottom:12}}>Previous Check-in Notes</h3>
                {checkins.map(c => (
                  <div key={c.id} style={{padding:12,background:'var(--surface2)',borderRadius:8,marginBottom:8}}>
                    <div style={{fontSize:14}}>{c.comment}</div>
                    <div style={{fontSize:11,color:'var(--text3)',marginTop:6}}>{new Date(c.created_at).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Add check-in */}
            <div className="card">
              <h3 style={{fontFamily:'Syne',fontSize:16,marginBottom:12}}>Add Check-in Note</h3>
              <div className="form-group">
                <textarea className="form-textarea" value={comment} onChange={e => setComment(e.target.value)} placeholder="Document the check-in discussion, feedback, action items and next steps..." style={{minHeight:100}} />
              </div>
              <button className="btn btn-blue" onClick={handleCheckin}>💬 Save Check-in</button>
            </div>
          </>)}
        </div>
      </div>
    </div>
  )
}
