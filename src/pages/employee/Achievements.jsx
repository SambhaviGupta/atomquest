// src/pages/employee/Achievements.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { MOCK_GOALS, MOCK_ACHIEVEMENTS } from '../../lib/mockData'

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')
const QUARTERS = ['Q1','Q2','Q3','Q4']

function computeScore(goal, ach) {
  if (!ach) return null
  const { uom_type, target, target_date } = goal
  const actual = Number(ach.actual_value)
  if (uom_type === 'min' && target) return Math.min((actual / Number(target)) * 100, 150).toFixed(1)
  if (uom_type === 'max' && target && actual && actual >0) return Math.min((Number(target) / actual > 0) * 100, 150).toFixed(1)
  if (uom_type === 'zero') return actual === 0 ? 100 : 0
  if (uom_type === 'timeline') {
    if (!ach.actual_date || !target_date) return null
    return new Date(ach.actual_date) <= new Date(target_date) ? 100 : 80
  }
  return null
}

export default function Achievements() {
  const { profile } = useAuth()
  const [goals, setGoals]         = useState([])
  const [achievements, setAch]    = useState({})
  const [activeQ, setActiveQ]     = useState('Q1')
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const [msg, setMsg]             = useState('')

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    if (IS_MOCK) {
      const g = MOCK_GOALS.filter(g => g.employee_id === profile.id && g.status === 'approved')
      setGoals(g)
      const map = {}
      MOCK_ACHIEVEMENTS.forEach(a => { map[`${a.goal_id}_${a.quarter}`] = a })
      setAch(map)
      setLoading(false); return
    }
    const { supabase } = await import('../../lib/supabase')
    const { data: g } = await supabase.from('goals').select('*').eq('employee_id', profile.id).eq('status', 'approved')
    setGoals(g || [])
    if (g?.length) {
      const { data: a } = await supabase.from('achievements').select('*').in('goal_id', g.map(x=>x.id))
      const map = {}; a?.forEach(ac => { map[`${ac.goal_id}_${ac.quarter}`] = ac }); setAch(map)
    }
    setLoading(false)
  }

  const getAch = gid => achievements[`${gid}_${activeQ}`] || {}
  const setField = (gid, field, val) => {
    const key = `${gid}_${activeQ}`
    setAch(prev => ({ ...prev, [key]: { ...prev[key], goal_id: gid, quarter: activeQ, [field]: val } }))
  }

  async function handleSave() {
    setSaving(true)
    for (const g of goals) {
      const key = `${g.id}_${activeQ}`
      const ach = achievements[key]; if (!ach) continue
      const score = computeScore(g, ach)
      const payload = { goal_id: g.id, quarter: activeQ, actual_value: ach.actual_value != null ? Number(ach.actual_value) : null, actual_date: ach.actual_date || null, progress_status: ach.progress_status || 'not_started', score: score != null ? Number(score) : null, updated_at: new Date().toISOString() }
      if (IS_MOCK) {
        setAch(prev => ({ ...prev, [key]: { ...prev[key], ...payload, id: prev[key]?.id || ('a-' + Date.now()) } }))
        continue
      }
      const { supabase } = await import('../../lib/supabase')
      if (ach.id) await supabase.from('achievements').update(payload).eq('id', ach.id)
      else await supabase.from('achievements').insert(payload)
    }
    if (!IS_MOCK) await fetchData()
    setSaving(false)
    setMsg('✅ ' + activeQ + ' achievements saved!')
    setTimeout(() => setMsg(''), 3000)
  }

  // Weighted overall score
  const totalWeight = goals.reduce((s,g) => s + Number(g.weightage), 0)
  const weightedScore = goals.reduce((s, g) => {
    const ach = achievements[`${g.id}_${activeQ}`]
    const score = computeScore(g, ach)
    return score != null ? s + (Number(score) * Number(g.weightage) / 100) : s
  }, 0)

  return (
    <div>
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Quarterly Achievements</h1>
          <p className="page-subtitle">Log actual performance vs planned targets</p>
        </div>
        {goals.length > 0 && (
          <div style={{textAlign:'right'}}>
            <div style={{fontSize:28,fontFamily:'Syne',fontWeight:800,color:weightedScore>=80?'var(--success)':weightedScore>=60?'var(--warning)':'var(--danger)'}}>{weightedScore.toFixed(1)}%</div>
            <div style={{fontSize:12,color:'var(--text3)'}}>Weighted Score ({activeQ})</div>
          </div>
        )}
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div style={{display:'flex',gap:8,marginBottom:24}}>
        {QUARTERS.map(q => (
          <button key={q} className={`btn ${activeQ===q?'btn-primary':'btn-secondary'}`} onClick={() => setActiveQ(q)}>{q}</button>
        ))}
      </div>

      {loading ? (
        <div style={{textAlign:'center',padding:60,color:'var(--text3)'}}>Loading...</div>
      ) : goals.length === 0 ? (
        <div className="card" style={{textAlign:'center',padding:60}}>
          <div style={{fontSize:40,marginBottom:12}}>📋</div>
          <h3>No approved goals</h3>
          <p style={{color:'var(--text2)',marginTop:8}}>Goals must be approved by your manager before you can log achievements.</p>
        </div>
      ) : (
        <>
          <div style={{display:'flex',flexDirection:'column',gap:16}}>
            {goals.map(g => {
              const ach = getAch(g.id)
              const score = computeScore(g, ach)
              const scoreNum = score != null ? Number(score) : null
              const scoreColor = scoreNum == null ? 'var(--text3)' : scoreNum >= 100 ? 'var(--success)' : scoreNum >= 70 ? 'var(--warning)' : 'var(--danger)'
              return (
                <div key={g.id} className="card">
                  <div className="flex-between" style={{marginBottom:16}}>
                    <div>
                      <div style={{fontWeight:600,fontSize:15}}>{g.title}</div>
                      <div style={{fontSize:12,color:'var(--text3)',marginTop:3}}>
                        {g.thrust_area} · <strong style={{color:'var(--accent)'}}>{g.weightage}%</strong> weight
                        {g.uom_type!=='timeline' && g.uom_type!=='zero' ? <> · Target: <strong>{g.target}</strong></> : null}
                        {g.target_date ? <> · Deadline: <strong>{g.target_date}</strong></> : null}
                        {g.uom_type==='zero' ? ' · Target: 0 incidents' : null}
                      </div>
                    </div>
                    <div style={{textAlign:'right',minWidth:80}}>
                      <div style={{fontSize:26,fontFamily:'Syne',fontWeight:800,color:scoreColor}}>
                        {scoreNum != null ? scoreNum.toFixed(1)+'%' : '—'}
                      </div>
                      <div style={{fontSize:11,color:'var(--text3)'}}>Score</div>
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="form-group" style={{marginBottom:0}}>
                      <label className="form-label">Progress Status</label>
                      <select className="form-select" value={ach.progress_status||'not_started'} onChange={e => setField(g.id,'progress_status',e.target.value)}>
                        <option value="not_started">Not Started</option>
                        <option value="on_track">On Track</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                    {g.uom_type==='timeline' ? (
                      <div className="form-group" style={{marginBottom:0}}>
                        <label className="form-label">Actual Completion Date</label>
                        <input className="form-input" type="date" value={ach.actual_date||''} onChange={e => setField(g.id,'actual_date',e.target.value)} />
                      </div>
                    ) : (
                      <div className="form-group" style={{marginBottom:0}}>
                        <label className="form-label">{g.uom_type==='zero' ? 'Actual Incidents (0 = 100%)' : 'Actual Achievement'}</label>
                        <input className="form-input" type="number" min={g.uom_type==='zero'?0:undefined} value={ach.actual_value??''} onChange={e => setField(g.id,'actual_value',e.target.value)} placeholder={g.uom_type==='zero'?'Enter 0 for full score':'Enter actual value'} />
                      </div>
                    )}
                  </div>

                  {scoreNum != null && (
                    <div style={{marginTop:12}}>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{width:`${Math.min(scoreNum,100)}%`,background:scoreColor}} />
                      </div>
                      <div style={{fontSize:11,color:'var(--text3)',marginTop:4}}>
                        {scoreNum > 100 ? `🎉 Exceeded target! (capped at 150%)`
  : scoreNum === 100 ? '🎉 Exactly on target!':scoreNum>=70?'📈 Good progress, keep going':' ⚠️ Below target — needs attention'}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <div style={{marginTop:24,textAlign:'right'}}>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{padding:'12px 32px'}}>
              {saving ? 'Saving...' : `💾 Save ${activeQ} Achievements`}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
