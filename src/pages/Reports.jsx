// src/pages/Reports.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { MOCK_USERS, MOCK_GOALS, MOCK_ACHIEVEMENTS } from '../lib/mockData'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')
const QUARTERS = ['Q1','Q2','Q3','Q4']
const COLORS = ['#f97316','#3b82f6','#22c55e','#eab308','#ef4444']

function computeScore(goal, ach) {
  if (!ach) return null
  const actual = Number(ach.actual_value)
  if (goal.uom_type==='min'&&goal.target) return Math.min((actual/Number(goal.target))*100,150)
  if (goal.uom_type==='max'&&goal.target&&actual) return Math.min((Number(goal.target)/actual)*100,150)
  if (goal.uom_type==='zero') return actual===0?100:0
  if (goal.uom_type==='timeline'&&ach.actual_date&&goal.target_date) return new Date(ach.actual_date)<=new Date(goal.target_date)?100:80
  return null
}

export default function Reports() {
  const { profile } = useAuth()
  const [rows, setRows]       = useState([])
  const [barData, setBarData] = useState([])
  const [pieData, setPieData] = useState([])
  const [activeQ, setActiveQ] = useState('Q1')
  const [loading, setLoading] = useState(true)

  useEffect(() => { buildReport() }, [activeQ])

  async function buildReport() {
    setLoading(true)
    let allGoals = [], allUsers = []

    if (IS_MOCK) {
      allGoals = MOCK_GOALS.filter(g => g.status === 'approved')
      allUsers = MOCK_USERS
    } else {
      const { supabase } = await import('../lib/supabase')
      let q = supabase.from('goals').select('*, profiles!goals_employee_id_fkey(name,department), achievements(*)')
      if (profile.role === 'manager') {
        const { data: team } = await supabase.from('profiles').select('id').eq('manager_id', profile.id)
        const ids = team?.map(t=>t.id)||[]
        q = q.in('employee_id', ids)
      }
      const { data } = await q.eq('status','approved')
      allGoals = data || []
    }

    const tableRows = allGoals.map(g => {
      const user = IS_MOCK ? allUsers.find(u=>u.id===g.employee_id) : g.profiles
      const ach  = IS_MOCK ? MOCK_ACHIEVEMENTS.find(a=>a.goal_id===g.id&&a.quarter===activeQ) : g.achievements?.find(a=>a.quarter===activeQ)
      const score = computeScore(g, ach)
      return { employee: user?.name||'—', department: user?.department||'—', goal: g.title, thrust: g.thrust_area, weightage: g.weightage, target: g.uom_type==='timeline'?g.target_date:g.uom_type==='zero'?'0':g.target, actual: ach?(g.uom_type==='timeline'?ach.actual_date:ach.actual_value):'—', score: score!=null?Number(score).toFixed(1):'—', status: ach?.progress_status||'not_started' }
    })
    setRows(tableRows)

    // Bar chart — avg score by thrust area
    const byThrust = {}
    allGoals.forEach(g => {
      const ach = IS_MOCK ? MOCK_ACHIEVEMENTS.find(a=>a.goal_id===g.id&&a.quarter===activeQ) : g.achievements?.find(a=>a.quarter===activeQ)
      const score = computeScore(g, ach)
      if (score!=null) { if(!byThrust[g.thrust_area]) byThrust[g.thrust_area]=[]; byThrust[g.thrust_area].push(Number(score)) }
    })
    setBarData(Object.entries(byThrust).map(([name,scores])=>({ name:name.split(' ')[0], avg:(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1) })))

    // Pie — status distribution
    const sc = {not_started:0,on_track:0,completed:0}
    allGoals.forEach(g => {
      const ach = IS_MOCK ? MOCK_ACHIEVEMENTS.find(a=>a.goal_id===g.id&&a.quarter===activeQ) : g.achievements?.find(a=>a.quarter===activeQ)
      sc[ach?.progress_status||'not_started']++
    })
    setPieData([{name:'Not Started',value:sc.not_started},{name:'On Track',value:sc.on_track},{name:'Completed',value:sc.completed}].filter(d=>d.value>0))
    setLoading(false)
  }

  function exportCSV() {
    const headers = ['Employee','Department','Goal','Thrust Area','Weightage','Target','Actual','Score','Status']
    const data = rows.map(r => [r.employee,r.department,`"${r.goal}"`,r.thrust,r.weightage,r.target,r.actual,r.score,r.status])
    const csv = [headers,...data].map(r=>r.join(',')).join('\n')
    const a = document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download=`achievement_report_${activeQ}.csv`; a.click()
  }

  return (
    <div>
      <div className="page-header flex-between">
        <div><h1 className="page-title">Reports & Analytics</h1><p className="page-subtitle">Planned vs. Actual · Performance Overview · CSV Export</p></div>
        <button className="btn btn-success" onClick={exportCSV}>⬇️ Export CSV</button>
      </div>

      <div style={{display:'flex',gap:8,marginBottom:24}}>
        {QUARTERS.map(q => <button key={q} className={`btn ${activeQ===q?'btn-primary':'btn-secondary'}`} onClick={()=>setActiveQ(q)}>{q}</button>)}
      </div>

      {!loading && (
        <div className="grid-2" style={{marginBottom:24}}>
          {barData.length>0&&(
            <div className="card">
              <h3 style={{fontFamily:'Syne',fontSize:16,marginBottom:16}}>Avg Score by Thrust Area</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2e3250" />
                  <XAxis dataKey="name" tick={{fill:'#94a3b8',fontSize:11}} />
                  <YAxis domain={[0,130]} tick={{fill:'#94a3b8',fontSize:11}} />
                  <Tooltip contentStyle={{background:'#1a1d27',border:'1px solid #2e3250',borderRadius:8}} />
                  <Bar dataKey="avg" fill="#f97316" radius={[4,4,0,0]} label={{position:'top',fill:'#f97316',fontSize:11}} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          {pieData.length>0&&(
            <div className="card">
              <h3 style={{fontFamily:'Syne',fontSize:16,marginBottom:16}}>Goal Status Distribution ({activeQ})</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" label={({name,percent})=>`${(percent*100).toFixed(0)}%`}>
                    {pieData.map((_,i)=><Cell key={i} fill={COLORS[i]}/>)}
                  </Pie>
                  <Legend formatter={(v)=><span style={{color:'var(--text2)',fontSize:12}}>{v}</span>} />
                  <Tooltip contentStyle={{background:'#1a1d27',border:'1px solid #2e3250'}} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <h3 style={{fontFamily:'Syne',marginBottom:16}}>Planned vs Actual — {activeQ}</h3>
        {loading ? (
          <div style={{textAlign:'center',padding:40,color:'var(--text3)'}}>Building report...</div>
        ) : rows.length===0 ? (
          <div style={{textAlign:'center',padding:40,color:'var(--text3)'}}>No data available for {activeQ}.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Employee</th><th>Goal</th><th>Thrust Area</th><th>Weight</th><th>Target</th><th>Actual</th><th>Score</th><th>Status</th></tr></thead>
              <tbody>
                {rows.map((r,i)=>(
                  <tr key={i}>
                    <td><div style={{fontWeight:500}}>{r.employee}</div><div style={{fontSize:11,color:'var(--text3)'}}>{r.department}</div></td>
                    <td style={{maxWidth:180,fontSize:13}}>{r.goal}</td>
                    <td style={{fontSize:12,color:'var(--text2)'}}>{r.thrust}</td>
                    <td style={{fontWeight:600,color:'var(--accent)'}}>{r.weightage}%</td>
                    <td style={{color:'var(--text2)'}}>{r.target??'—'}</td>
                    <td style={{fontWeight:600}}>{r.actual??'—'}</td>
                    <td>{r.score!=='—'?<span style={{fontWeight:700,color:Number(r.score)>=100?'var(--success)':Number(r.score)>=70?'var(--warning)':'var(--danger)'}}>{r.score}%</span>:'—'}</td>
                    <td><span className={`badge badge-${r.status}`}>{r.status.replace('_',' ').toUpperCase()}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
