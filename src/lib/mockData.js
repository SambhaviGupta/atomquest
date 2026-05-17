// src/lib/mockData.js
// Used when VITE_SUPABASE_URL is not configured — fully functional demo

export const MOCK_USERS = [
  { id: 'emp-001', name: 'Rahul Sharma', email: 'employee@demo.com', role: 'employee', manager_id: 'mgr-001', department: 'Engineering' },
  { id: 'mgr-001', name: 'Priya Mehta',  email: 'manager@demo.com',  role: 'manager',  manager_id: null,      department: 'Engineering' },
  { id: 'adm-001', name: 'Admin User',   email: 'admin@demo.com',    role: 'admin',    manager_id: null,      department: 'HR' },
]

export const MOCK_GOALS = [
  { id: 'g1', employee_id: 'emp-001', thrust_area: 'Sales & Revenue',         title: 'Increase Q3 Sales Revenue',       description: 'Grow Q3 sales by 20% YoY', uom_type: 'min',      target: 1200000, target_date: null, weightage: 30, status: 'approved', is_shared: false, manager_comment: null },
  { id: 'g2', employee_id: 'emp-001', thrust_area: 'Operations & Efficiency', title: 'Reduce Customer Response Time',   description: 'Bring avg TAT under 4 hrs', uom_type: 'max',      target: 4,       target_date: null, weightage: 25, status: 'approved', is_shared: false, manager_comment: null },
  { id: 'g3', employee_id: 'emp-001', thrust_area: 'Innovation & R&D',        title: 'Complete Product Roadmap v2',     description: 'Deliver new roadmap doc',   uom_type: 'timeline', target: null,    target_date: '2025-09-30', weightage: 25, status: 'approved', is_shared: false, manager_comment: null },
  { id: 'g4', employee_id: 'emp-001', thrust_area: 'Safety & Compliance',     title: 'Zero Safety Incidents',           description: 'Maintain zero incident rate',uom_type: 'zero',    target: null,    target_date: null, weightage: 20, status: 'approved', is_shared: false, manager_comment: null },
]

export const MOCK_ACHIEVEMENTS = [
  { id: 'a1', goal_id: 'g1', quarter: 'Q1', actual_value: 980000, actual_date: null, progress_status: 'on_track',   score: 81.7 },
  { id: 'a2', goal_id: 'g2', quarter: 'Q1', actual_value: 3.5,    actual_date: null, progress_status: 'completed',  score: 114.3 },
  { id: 'a3', goal_id: 'g3', quarter: 'Q1', actual_value: null,   actual_date: '2025-09-28', progress_status: 'completed', score: 100 },
  { id: 'a4', goal_id: 'g4', quarter: 'Q1', actual_value: 0,      actual_date: null, progress_status: 'completed',  score: 100 },
]

export const MOCK_CHECKINS = [
  { id: 'c1', manager_id: 'mgr-001', employee_id: 'emp-001', quarter: 'Q1', comment: 'Good progress on sales. Keep pushing — Q2 target is slightly higher. Response time improvement is excellent.', created_at: '2025-04-15T10:30:00Z' },
]

export const MOCK_AUDIT = [
  { id: 'au1', goal_id: 'g1', changed_by: 'mgr-001', action: 'Goal Approved', old_value: 'pending', new_value: 'approved', changed_at: '2025-04-01T09:00:00Z', profiles: { name: 'Priya Mehta' }, goals: { title: 'Increase Q3 Sales Revenue' } },
  { id: 'au2', goal_id: 'g2', changed_by: 'mgr-001', action: 'Goal Approved', old_value: 'pending', new_value: 'approved', changed_at: '2025-04-01T09:01:00Z', profiles: { name: 'Priya Mehta' }, goals: { title: 'Reduce Customer Response Time' } },
  { id: 'au3', goal_id: 'g1', changed_by: 'adm-001', action: 'Manager edited weightage', old_value: '25', new_value: '30', changed_at: '2025-04-01T08:55:00Z', profiles: { name: 'Admin User' }, goals: { title: 'Increase Q3 Sales Revenue' } },
]
