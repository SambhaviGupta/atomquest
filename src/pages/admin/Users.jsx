// src/pages/admin/Users.jsx
import { useState, useEffect } from 'react'
import { MOCK_USERS } from '../../lib/mockData'

const IS_MOCK = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('YOUR_PROJECT')

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (IS_MOCK) { setUsers(MOCK_USERS); setLoading(false); return }
    import('../../lib/supabase').then(({ supabase }) => {
      supabase.from('profiles').select('*').order('role').then(({ data }) => { setUsers(data||[]); setLoading(false) })
    })
  }, [])

  const byRole = (role) => users.filter(u=>u.role===role)

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-subtitle">All users and their roles in the organization</p>
      </div>
      <div className="stats-grid" style={{marginBottom:24}}>
        {[['admin','Admin','var(--accent)'],['manager','Managers','var(--accent2)'],['employee','Employees','var(--success)']].map(([role,label,color])=>(
          <div key={role} className="stat-card">
            <div className="stat-label">{label}</div>
            <div className="stat-value" style={{color}}>{byRole(role).length}</div>
          </div>
        ))}
      </div>
      <div className="card">
        {loading ? <div style={{textAlign:'center',padding:40,color:'var(--text3)'}}>Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>Reports To</th></tr></thead>
              <tbody>
                {users.map(u=>(
                  <tr key={u.id}>
                    <td style={{fontWeight:500}}>{u.name}</td>
                    <td style={{color:'var(--text2)',fontSize:13}}>{u.email}</td>
                    <td><span className={`badge badge-${u.role==='admin'?'locked':u.role==='manager'?'approved':'pending'}`} style={{textTransform:'capitalize'}}>{u.role}</span></td>
                    <td style={{color:'var(--text2)'}}>{u.department}</td>
                    <td style={{color:'var(--text3)',fontSize:13}}>{u.manager_id?users.find(m=>m.id===u.manager_id)?.name||'—':'—'}</td>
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
