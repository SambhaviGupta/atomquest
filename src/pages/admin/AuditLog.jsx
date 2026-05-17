// src/pages/admin/AuditLog.jsx
import { useState, useEffect } from 'react'
import { MOCK_AUDIT } from '../../lib/mockData'

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')

export default function AuditLog() {
  const [logs, setLogs]   = useState([])
  const [loading, setL]   = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    if (IS_MOCK) { setLogs(MOCK_AUDIT); setL(false); return }
    import('../../lib/supabase').then(({ supabase }) => {
      supabase.from('audit_log').select('*, profiles!audit_log_changed_by_fkey(name), goals(title)').order('changed_at',{ascending:false}).limit(200).then(({ data }) => { setLogs(data||[]); setL(false) })
    })
  }, [])

  const filtered = filter ? logs.filter(l => l.action.toLowerCase().includes(filter.toLowerCase()) || l.profiles?.name?.toLowerCase().includes(filter.toLowerCase())) : logs

  return (
    <div>
      <div className="page-header flex-between">
        <div><h1 className="page-title">Audit Log</h1><p className="page-subtitle">Complete history of all system changes</p></div>
        <div style={{fontSize:13,color:'var(--text3)'}}>{logs.length} entries</div>
      </div>

      <div className="form-group" style={{maxWidth:340,marginBottom:20}}>
        <input className="form-input" placeholder="🔍 Filter by user or action..." value={filter} onChange={e=>setFilter(e.target.value)} />
      </div>

      <div className="card">
        {loading ? <div style={{textAlign:'center',padding:40,color:'var(--text3)'}}>Loading...</div> : filtered.length===0 ? (
          <div style={{textAlign:'center',padding:40,color:'var(--text3)'}}>No audit records found.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Goal</th><th>Before</th><th>After</th></tr></thead>
              <tbody>
                {filtered.map(log=>(
                  <tr key={log.id}>
                    <td style={{fontSize:12,color:'var(--text3)',whiteSpace:'nowrap'}}>{new Date(log.changed_at).toLocaleString('en-IN')}</td>
                    <td style={{fontWeight:500,fontSize:13}}>{log.profiles?.name||'—'}</td>
                    <td><span style={{background:'rgba(249,115,22,0.12)',color:'var(--accent)',padding:'3px 10px',borderRadius:4,fontSize:12,fontWeight:500}}>{log.action}</span></td>
                    <td style={{fontSize:13,color:'var(--text2)',maxWidth:160}}>{log.goals?.title||'—'}</td>
                    <td><span style={{color:'var(--danger)',fontSize:12}}>{log.old_value||'—'}</span></td>
                    <td><span style={{color:'var(--success)',fontSize:12}}>{log.new_value||'—'}</span></td>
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
