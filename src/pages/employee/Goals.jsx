// src/pages/employee/Goals.jsx  — DROP-IN REPLACEMENT
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { MOCK_GOALS } from '../../lib/mockData'

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')

const THRUST_AREAS = ['Sales & Revenue','Operations & Efficiency','Customer Experience','Innovation & R&D','People & Culture','Safety & Compliance','Cost Reduction','Quality']
const UOM_TYPES = [
  { value: 'min',      label: 'Higher is Better',  example: 'Revenue, Units Sold',  icon: '📈' },
  { value: 'max',      label: 'Lower is Better',   example: 'TAT, Defect Rate',     icon: '📉' },
  { value: 'timeline', label: 'Date-based',         example: 'Project Deadline',     icon: '📅' },
  { value: 'zero',     label: 'Zero Incidents',     example: 'Safety, Compliance',   icon: '🛡️' },
]

const THRUST_COLORS = {
  'Sales & Revenue':        '#f97316',
  'Operations & Efficiency':'#3b82f6',
  'Customer Experience':    '#8b5cf6',
  'Innovation & R&D':       '#06b6d4',
  'People & Culture':       '#ec4899',
  'Safety & Compliance':    '#22c55e',
  'Cost Reduction':         '#eab308',
  'Quality':                '#f43f5e',
}

// Mini donut chart showing weightage distribution
function WeightDonut({ goals, size = 120 }) {
  const cx = size / 2, cy = size / 2, r = (size / 2) - 12
  const total = goals.reduce((s, g) => s + Number(g.weightage), 0)
  const circ = 2 * Math.PI * r

  if (total === 0) {
    return (
      <svg width={size} height={size}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border)" strokeWidth={10} />
        <text x={cx} y={cy + 5} textAnchor="middle" fill="var(--text3)" fontSize={12}>0%</text>
      </svg>
    )
  }

  let offset = 0
  const segments = goals.map(g => {
    const pct = Number(g.weightage) / 100
    const dash = pct * circ
    const seg = { dash, offset, color: THRUST_COLORS[g.thrust_area] || 'var(--accent)' }
    offset += dash
    return seg
  })

  const color = total === 100 ? 'var(--success)' : total > 100 ? 'var(--danger)' : 'var(--warning)'

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--surface2)" strokeWidth={10} />
      {segments.map((s, i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none"
          stroke={s.color} strokeWidth={10} strokeLinecap="butt"
          strokeDasharray={`${s.dash} ${circ - s.dash}`}
          strokeDashoffset={-s.offset}
          style={{ transition: 'all 0.4s ease' }}
        />
      ))}
      <text x={cx} y={cy - 6} textAnchor="middle" fill={color} fontSize={16} fontWeight="800"
        style={{ transform: 'rotate(90deg)', transformOrigin: `${cx}px ${cy}px`, fontFamily: 'Syne' }}>
        {total}%
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="var(--text3)" fontSize={10}
        style={{ transform: 'rotate(90deg)', transformOrigin: `${cx}px ${cy}px` }}>
        allocated
      </text>
    </svg>
  )
}

const STATUS_META = {
  draft:    { label: 'Draft',    bg: 'rgba(100,116,139,0.2)',   color: '#94a3b8' },
  pending:  { label: 'Pending',  bg: 'rgba(234,179,8,0.15)',    color: '#eab308' },
  approved: { label: 'Approved', bg: 'rgba(34,197,94,0.15)',    color: '#22c55e' },
  returned: { label: 'Returned', bg: 'rgba(239,68,68,0.15)',    color: '#ef4444' },
  locked:   { label: 'Locked',   bg: 'rgba(59,130,246,0.15)',   color: '#3b82f6' },
}

function GoalCard({ g, onEdit, onDelete }) {
  const sm = STATUS_META[g.status] || STATUS_META.draft
  const thrustColor = THRUST_COLORS[g.thrust_area] || 'var(--accent)'
  const uom = UOM_TYPES.find(u => u.value === g.uom_type)
  const editable = ['draft', 'returned'].includes(g.status)

  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12,
      padding: '20px 24px', borderLeft: `3px solid ${thrustColor}`, transition: 'box-shadow 0.2s',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* top row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
              background: sm.bg, color: sm.color }}>
              {sm.label.toUpperCase()}
            </span>
            <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20,
              background: `${thrustColor}18`, color: thrustColor, fontWeight: 500 }}>
              {g.thrust_area}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>{uom?.icon} {uom?.label}</span>
          </div>

          <div style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.3, marginBottom: 4 }}>{g.title}</div>
          {g.description && <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 8 }}>{g.description}</div>}

          <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text3)' }}>
            {g.target ? <span>Target: <strong style={{ color: 'var(--text2)' }}>{g.target.toLocaleString()}</strong></span> : null}
            {g.target_date ? <span>Deadline: <strong style={{ color: 'var(--text2)' }}>{g.target_date}</strong></span> : null}
          </div>

          {g.manager_comment && (
            <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 8, fontSize: 13,
              background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', color: '#93c5fd' }}>
              💬 {g.manager_comment}
            </div>
          )}
        </div>

        {/* Weightage badge */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexDirection: 'column', border: `3px solid ${thrustColor}`,
            background: `${thrustColor}12` }}>
            <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 16, color: thrustColor, lineHeight: 1 }}>{g.weightage}</span>
            <span style={{ fontSize: 9, color: thrustColor, letterSpacing: '0.3px' }}>%</span>
          </div>
          {editable && (
            <div style={{ display: 'flex', gap: 4 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => onEdit(g)} style={{ padding: '4px 10px', fontSize: 12 }}>✏️</button>
              <button className="btn btn-danger btn-sm" onClick={() => onDelete(g.id)} style={{ padding: '4px 10px', fontSize: 12 }}>🗑</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function GoalForm({ onClose, onSaved, editGoal }) {
  const { profile } = useAuth()
  const blank = { thrust_area: '', title: '', description: '', uom_type: 'min', target: '', target_date: '', weightage: '' }
  const [form, setForm] = useState(editGoal ? { ...editGoal } : { ...blank })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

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
    if (IS_MOCK) { onSaved(payload, editGoal?.id); onClose(); return }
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

  const selectedUom = UOM_TYPES.find(u => u.value === form.uom_type)

  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <span className="modal-title">{editGoal?.id ? '✏️ Edit Goal' : '+ New Goal'}</span>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>✕</button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Thrust Area *</label>
            <select className="form-select" value={form.thrust_area} onChange={e => set('thrust_area', e.target.value)}>
              <option value="">Select area…</option>
              {THRUST_AREAS.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Weightage (%) * <span style={{ color: 'var(--text3)', fontSize: 11 }}>min 10%</span></label>
            <input className="form-input" type="number" min="10" max="100" value={form.weightage}
              onChange={e => set('weightage', e.target.value)} placeholder="e.g. 25" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Goal Title *</label>
          <input className="form-input" value={form.title} onChange={e => set('title', e.target.value)}
            placeholder="e.g. Achieve ₹1.2Cr sales revenue in Q3" />
        </div>

        <div className="form-group">
          <label className="form-label">Description / Success Criteria</label>
          <textarea className="form-textarea" value={form.description} onChange={e => set('description', e.target.value)}
            placeholder="Describe what success looks like…" />
        </div>

        <div className="form-group">
          <label className="form-label">Unit of Measurement (UoM) *</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 8 }}>
            {UOM_TYPES.map(u => (
              <button key={u.value} type="button"
                onClick={() => set('uom_type', u.value)}
                style={{
                  padding: '10px 12px', borderRadius: 8, textAlign: 'left', border: '1.5px solid',
                  borderColor: form.uom_type === u.value ? 'var(--accent)' : 'var(--border)',
                  background: form.uom_type === u.value ? 'rgba(249,115,22,0.1)' : 'var(--surface2)',
                  cursor: 'pointer', transition: 'all 0.15s',
                }}>
                <div style={{ fontSize: 14 }}>{u.icon} <strong style={{ color: form.uom_type === u.value ? 'var(--accent)' : 'var(--text)' }}>{u.label}</strong></div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{u.example}</div>
              </button>
            ))}
          </div>
        </div>

        {form.uom_type === 'timeline' && (
          <div className="form-group">
            <label className="form-label">Target Date *</label>
            <input className="form-input" type="date" value={form.target_date} onChange={e => set('target_date', e.target.value)} />
          </div>
        )}
        {form.uom_type === 'zero' && (
          <div className="alert alert-info" style={{ marginBottom: 0 }}>🛡️ Zero-based: 0 incidents = 100% score. No numeric target needed.</div>
        )}
        {form.uom_type !== 'timeline' && form.uom_type !== 'zero' && (
          <div className="form-group">
            <label className="form-label">Target Value *</label>
            <input className="form-input" type="number" value={form.target} onChange={e => set('target', e.target.value)}
              placeholder="Enter your target number" />
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 16 }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            {loading ? 'Saving…' : editGoal?.id ? 'Update Goal' : 'Save Goal'}
          </button>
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
    if (IS_MOCK) { setGoals(MOCK_GOALS.filter(g => g.employee_id === profile.id)); setLoading(false); return }
    const { supabase } = await import('../../lib/supabase')
    const { data } = await supabase.from('goals').select('*').eq('employee_id', profile.id).order('created_at')
    setGoals(data || []); setLoading(false)
  }

  function handleMockSave(payload, editId) {
    if (editId) setGoals(prev => prev.map(g => g.id === editId ? { ...g, ...payload } : g))
    else setGoals(prev => [...prev, { ...payload, id: 'g-' + Date.now() }])
  }

  const totalWeight = goals.reduce((s, g) => s + Number(g.weightage), 0)
  const weightColor = totalWeight === 100 ? 'var(--success)' : totalWeight > 100 ? 'var(--danger)' : 'var(--warning)'
  const canAddMore = goals.length < 8
  const canSubmit = goals.length > 0 && totalWeight === 100 && goals.some(g => ['draft', 'returned'].includes(g.status))

  async function handleSubmit() {
    if (totalWeight !== 100) { setMsg('error:Total weightage must equal exactly 100%. Currently: ' + totalWeight + '%'); return }
    if (IS_MOCK) {
      setGoals(prev => prev.map(g => ['draft', 'returned'].includes(g.status) ? { ...g, status: 'pending' } : g))
      setMsg('success:Goals submitted for manager approval!'); return
    }
    const { supabase } = await import('../../lib/supabase')
    const { error } = await supabase.from('goals').update({ status: 'pending', updated_at: new Date().toISOString() })
      .eq('employee_id', profile.id).in('status', ['draft', 'returned'])
    if (!error) { setMsg('success:Goals submitted!'); fetchGoals() }
    else setMsg('error:' + error.message)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this goal?')) return
    if (IS_MOCK) { setGoals(prev => prev.filter(g => g.id !== id)); return }
    const { supabase } = await import('../../lib/supabase')
    await supabase.from('goals').delete().eq('id', id); fetchGoals()
  }

  const [msgType, msgText] = msg.startsWith('error:') ? ['error', msg.slice(6)] : msg.startsWith('success:') ? ['success', msg.slice(8)] : ['', '']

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

      {msgText && <div className={`alert alert-${msgType === 'error' ? 'error' : 'success'}`} style={{ marginBottom: 20 }}>{msgText}</div>}

      {/* Weightage panel with donut */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12,
        padding: '20px 24px', marginBottom: 24, display: 'flex', gap: 24, alignItems: 'center' }}>
        <WeightDonut goals={goals} size={110} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontWeight: 600, fontSize: 15 }}>Weightage Tracker</span>
            <span style={{ fontWeight: 800, fontSize: 26, color: weightColor, fontFamily: 'Syne' }}>{totalWeight}%</span>
          </div>
          <div style={{ background: 'var(--surface2)', borderRadius: 6, height: 10, overflow: 'hidden', marginBottom: 8 }}>
            <div style={{ width: `${Math.min(totalWeight, 100)}%`, height: '100%', background: weightColor, borderRadius: 6, transition: 'width 0.4s, background 0.3s' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text3)' }}>
            <span>{goals.length}/8 goals · Min 10% each</span>
            <span style={{ color: weightColor, fontWeight: 600 }}>
              {totalWeight === 100 ? '✅ Ready to submit!' : totalWeight > 100 ? '❌ Exceeds 100%' : `⚠️ ${100 - totalWeight}% remaining`}
            </span>
          </div>
          {/* thrust area legend */}
          {goals.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {goals.map(g => (
                <span key={g.id} style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20,
                  background: `${THRUST_COLORS[g.thrust_area] || 'var(--accent)'}20`,
                  color: THRUST_COLORS[g.thrust_area] || 'var(--accent)', fontWeight: 500 }}>
                  {g.thrust_area} · {g.weightage}%
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text3)' }}>Loading goals…</div>
      ) : goals.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>🎯</div>
          <h3 style={{ fontFamily: 'Syne', marginBottom: 8 }}>No goals yet</h3>
          <p style={{ color: 'var(--text2)', marginBottom: 24, maxWidth: 360, margin: '0 auto 24px' }}>
            Add your performance goals. Max 8, total weightage must equal 100%.
          </p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Create First Goal</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {goals.map(g => (
            <GoalCard key={g.id} g={g}
              onEdit={g => { setEditGoal(g); setShowForm(true) }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {canSubmit && (
        <div style={{ marginTop: 32, textAlign: 'center' }}>
          <button className="btn btn-success" onClick={handleSubmit}
            style={{ padding: '14px 48px', fontSize: 16, fontWeight: 700, borderRadius: 10 }}>
            🚀 Submit All Goals for Approval
          </button>
          <p style={{ color: 'var(--text3)', fontSize: 12, marginTop: 10 }}>
            Your manager will review and approve or return with feedback.
          </p>
        </div>
      )}

      {showForm && (
        <GoalForm
          onClose={() => { setShowForm(false); setEditGoal(null) }}
          onSaved={IS_MOCK ? handleMockSave : fetchGoals}
          editGoal={editGoal}
        />
      )}
    </div>
  )
}
