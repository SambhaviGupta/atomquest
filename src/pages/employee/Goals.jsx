// src/pages/employee/Goals.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { MOCK_GOALS } from '../../lib/mockData'

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')

const THRUST_AREAS = ['Sales & Revenue','Operations & Efficiency','Customer Experience','Innovation & R&D','People & Culture','Safety & Compliance','Cost Reduction','Quality']
const UOM_TYPES = [
  { value: 'min',      label: 'Numeric/% — Higher is Better', example: 'e.g. Revenue, Units Sold' },
  { value: 'max',      label: 'Numeric/% — Lower is Better',  example: 'e.g. TAT, Defect Rate' },
  { value: 'timeline', label: 'Timeline (Date-based)',         example: 'e.g. Project Deadline' },
  { value: 'zero',     label: 'Zero-based',                   example: 'e.g. Safety Incidents' },
]

function GoalForm({ onClose, onSaved, editGoal, existingGoals }) {
  const { profile } = useAuth()
  const blank = { thrust_area:'', title:'', description:'', uom_type:'min', target:'', target_date:'', weightage:'' }
  const [form, setForm] = useState(editGoal ? { ...editGoal } : { ...blank })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (k,v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSave() {
    if (!form.thrust_area || !form.title || !form.weightage) { setError('Fill all required fields.'); return }
    if (Number(form.weightage) < 10) { setError('Minimum weightage is 10%.'); return }
    if (form.uom_type !== 'timeline' && form.uom_type !== 'zero' && !form.target) { setError('Enter a target value.'); return }
    if (form.uom_type === 'timeline' && !form.target_date) { setError('Enter a target date.'); return }

    setLoading(true)
    const payload = {
      employee_id: profile.id, thrust_area: form.thrust_area, title: form.title,
      description: form.description, uom_type: form.uom_type,
      target: form.uom_type !== 'timeline' && form.uom_type !== 'zero' ? Number(form.target) : null,
      target_date: form.uom_type === 'timeline' ? form.target_date : null,
      weightage: Number(form.weightage), status: 'draft', manager_comment: null,
      updated_at: new Date().toISOString(), created_at: new Date().toISOString(),
    }
    if (IS_MOCK) {
      onSaved(payload, editGoal?.id)
      onClose(); return
    }
    const { supabase } = await import('../../lib/supabase')
    let err
    if (editGoal?.id) {
      const res = await supabase.from('goals').update(payload).eq('id', editGoal.id); err = res.error
    } else {
      const res = await supabase.from('goals').insert(payload); err = res.error
    }
    if (err) { setError(err.message); setLoading(false); return }
    onSaved(); onClose()
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{editGoal?.id ? 'Edit Goal' : '+ New Goal'}</span>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>✕</button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Thrust Area *</label>
            <select className="form-select" value={form.thrust_area} onChange={e => set('thrust_area', e.target.value)}>
              <option value="">Select...</option>
              {THRUST_AREAS.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Weightage (%) * <span style={{color:'var(--text3)',fontSize:11}}>min 10%</span></label>
            <input className="form-input" type="number" min="10" max="100" value={form.weightage} onChange={e => set('weightage', e.target.value)} placeholder="e.g. 25" />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Goal Title *</label>
          <input className="form-input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Achieve ₹1.2Cr sales revenue in Q3" />
        </div>
        <div className="form-group">
          <label className="form-label">Description / Success Criteria</label>
          <textarea className="form-textarea" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe what success looks like..." />
        </div>
        <div className="form-group">
          <label className="form-label">Unit of Measurement (UoM) *</label>
          <select className="form-select" value={form.uom_type} onChange={e => set('uom_type', e.target.value)}>
            {UOM_TYPES.map(u => <option key={u.value} value={u.value}>{u.label} — {u.example}</option>)}
          </select>
        </div>
        {form.uom_type === 'timeline' && (
          <div className="form-group">
            <label className="form-label">Target Date *</label>
            <input className="form-input" type="date" value={form.target_date} onChange={e => set('target_date', e.target.value)} />
          </div>
        )}
        {form.uom_type === 'zero' && (
          <div className="alert alert-info" style={{marginBottom:0}}>Zero-based goal: 0 occurrences = 100% score. No numeric target needed.</div>
        )}
        {form.uom_type !== 'timeline' && form.uom_type !== 'zero' && (
          <div className="form-group">
            <label className="form-label">Target Value *</label>
            <input className="form-input" type="number" value={form.target} onChange={e => set('target', e.target.value)} placeholder="Enter your target number" />
          </div>
        )}
        <div style={{display:'flex',gap:12,justifyContent:'flex-end',marginTop:12}}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>{loading ? 'Saving...' : 'Save Goal'}</button>
        </div>
      </div>
    </div>
  )
}

export default function EmployeeGoals() {
  const { profile } = useAuth()
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editGoal, setEditGoal] = useState(null)
  const [msg, setMsg] = useState('')

  useEffect(() => { fetchGoals() }, [])

  async function fetchGoals() {
    if (IS_MOCK) {
      setGoals(MOCK_GOALS.filter(g => g.employee_id === profile.id)); setLoading(false); return
    }
    const { supabase } = await import('../../lib/supabase')
    const { data } = await supabase.from('goals').select('*').eq('employee_id', profile.id).order('created_at')
    setGoals(data || []); setLoading(false)
  }

  function handleMockSave(payload, editId) {
    if (editId) setGoals(prev => prev.map(g => g.id === editId ? { ...g, ...payload } : g))
    else setGoals(prev => [...prev, { ...payload, id: 'g-' + Date.now() }])
  }

  const totalWeight = goals.reduce((s, g) => s + Number(g.weightage), 0)
  const hasEditable = goals.some(g => ['draft','returned'].includes(g.status))
  const canAddMore  = goals.length < 8
  const canSubmit   = goals.length > 0 && totalWeight === 100 && hasEditable

  async function handleSubmit() {
    if (totalWeight !== 100) { setMsg('error:Total weightage must equal exactly 100%. Currently: ' + totalWeight + '%'); return }
    if (IS_MOCK) {
      setGoals(prev => prev.map(g => ['draft','returned'].includes(g.status) ? { ...g, status: 'pending' } : g))
      setMsg('success:Goals submitted for manager approval!'); return
    }
    const { supabase } = await import('../../lib/supabase')
    const { error } = await supabase.from('goals').update({ status: 'pending', updated_at: new Date().toISOString() }).eq('employee_id', profile.id).in('status', ['draft','returned'])
    if (!error) { setMsg('success:Goals submitted for manager approval!'); fetchGoals() }
    else setMsg('error:' + error.message)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this goal?')) return
    if (IS_MOCK) { setGoals(prev => prev.filter(g => g.id !== id)); return }
    const { supabase } = await import('../../lib/supabase')
    await supabase.from('goals').delete().eq('id', id); fetchGoals()
  }

  const [msgType, msgText] = msg.startsWith('error:') ? ['error', msg.slice(6)] : msg.startsWith('success:') ? ['success', msg.slice(8)] : ['', msg]
  const weightColor = totalWeight === 100 ? 'var(--success)' : totalWeight > 100 ? 'var(--danger)' : 'var(--warning)'

  return (
    <div>
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">My Goals</h1>
          <p className="page-subtitle">Create, manage and submit your performance goals</p>
        </div>
        {canAddMore && (
          <button className="btn btn-primary" onClick={() => { setEditGoal(null); setShowForm(true) }}>+ Add Goal</button>
        )}
      </div>

      {msgText && <div className={`alert alert-${msgType === 'error' ? 'error' : 'success'}`}>{msgText}</div>}

      {/* Weightage Meter */}
      <div className="weight-meter mb-4">
        <div className="flex-between" style={{marginBottom:8}}>
          <span style={{fontWeight:600,fontSize:15}}>Weightage Tracker</span>
          <span style={{fontWeight:800,fontSize:22,color:weightColor,fontFamily:'Syne'}}>{totalWeight}%</span>
        </div>
        <div style={{background:'var(--bg)',borderRadius:8,height:12,overflow:'hidden',border:'1px solid var(--border)'}}>
          <div style={{width:`${Math.min(totalWeight,100)}%`,height:'100%',background:weightColor,borderRadius:8,transition:'width 0.4s,background 0.3s'}} />
        </div>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--text3)',marginTop:8}}>
          <span>{goals.length}/8 goals · Min 10% each</span>
          <span style={{color:weightColor,fontWeight:600}}>
            {totalWeight === 100 ? '✅ Ready to submit!' : totalWeight > 100 ? '❌ Exceeds 100% — reduce weightage' : `⚠️ ${100 - totalWeight}% remaining to allocate`}
          </span>
        </div>
      </div>

      {loading ? (
        <div style={{textAlign:'center',padding:60,color:'var(--text3)'}}>Loading goals...</div>
      ) : goals.length === 0 ? (
        <div className="card" style={{textAlign:'center',padding:60}}>
          <div style={{fontSize:52,marginBottom:12}}>🎯</div>
          <h3 style={{fontFamily:'Syne'}}>No goals yet</h3>
          <p style={{color:'var(--text2)',margin:'8px 0 20px'}}>Start adding your performance goals. Max 8 goals, total must equal 100%.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Create First Goal</button>
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          {goals.map(g => (
            <div key={g.id} className="card" style={{padding:'20px 24px'}}>
              <div className="flex-between">
                <div style={{flex:1}}>
                  <div className="flex-center gap-2" style={{marginBottom:6,flexWrap:'wrap'}}>
                    <span className={`badge badge-${g.status}`}>{g.status.toUpperCase()}</span>
                    <span style={{fontSize:12,color:'var(--text3)'}}>•</span>
                    <span style={{fontSize:12,color:'var(--text3)'}}>{g.thrust_area}</span>
                    <span style={{fontSize:12,color:'var(--text3)'}}>•</span>
                    <span style={{fontSize:13,color:'var(--accent)',fontWeight:700}}>{g.weightage}%</span>
                  </div>
                  <div style={{fontWeight:600,fontSize:16}}>{g.title}</div>
                  {g.description && <div style={{color:'var(--text2)',fontSize:13,marginTop:4}}>{g.description}</div>}
                  <div style={{marginTop:8,fontSize:12,color:'var(--text3)'}}>
                    UoM: <span style={{color:'var(--text2)'}}>{UOM_TYPES.find(u=>u.value===g.uom_type)?.label}</span>
                    {g.target ? <> · Target: <span style={{color:'var(--text2)',fontWeight:600}}>{g.target}</span></> : null}
                    {g.target_date ? <> · Deadline: <span style={{color:'var(--text2)',fontWeight:600}}>{g.target_date}</span></> : null}
                  </div>
                  {g.manager_comment && (
                    <div className="alert alert-info" style={{marginTop:10,marginBottom:0,fontSize:13}}>
                      💬 Manager feedback: {g.manager_comment}
                    </div>
                  )}
                </div>
                {['draft','returned'].includes(g.status) && (
                  <div className="flex gap-2" style={{marginLeft:16,flexShrink:0}}>
                    <button className="btn btn-secondary btn-sm" onClick={() => { setEditGoal(g); setShowForm(true) }}>✏️ Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(g.id)}>🗑️</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {canSubmit && (
        <div style={{marginTop:28,textAlign:'center'}}>
          <button className="btn btn-success" onClick={handleSubmit} style={{padding:'14px 40px',fontSize:16,fontWeight:600}}>
            🚀 Submit All Goals for Approval
          </button>
          <p style={{color:'var(--text3)',fontSize:12,marginTop:8}}>Once submitted, your manager will review and approve or return for changes.</p>
        </div>
      )}

      {showForm && (
        <GoalForm
          onClose={() => setShowForm(false)}
          onSaved={IS_MOCK ? handleMockSave : fetchGoals}
          editGoal={editGoal}
          existingGoals={goals}
        />
      )}
    </div>
  )
}
