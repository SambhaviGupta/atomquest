# AtomQuest 1.0 — Complete Setup & Deployment Guide
## Goal Setting & Tracking Portal

---

## ⏱️ Time Estimate: 2–3 hours to live deployment

---

## STEP 1: Set Up Supabase (Free Backend — 20 min)

### 1.1 Create Project
1. Go to **https://supabase.com** → Sign up (free)
2. Click **New Project**
3. Name: `atomquest`, set a database password, choose region: **South Asia (Singapore)**
4. Wait ~2 minutes for project to spin up

### 1.2 Run the Database Schema
1. In Supabase dashboard → **SQL Editor** → New Query
2. Copy the entire contents of `SUPABASE_SCHEMA.sql` and paste it
3. Click **Run** — you'll see success messages

### 1.3 Create Demo Users
Go to **Authentication → Users → Add User** and create these 3 users:

| Email | Password | 
|-------|----------|
| employee@demo.com | Demo@1234 |
| manager@demo.com | Demo@1234 |
| admin@demo.com | Demo@1234 |

### 1.4 Create User Profiles
After creating auth users, go to **SQL Editor** and run:

```sql
-- Get user IDs first
SELECT id, email FROM auth.users;

-- Then insert profiles (replace UUIDs with actual values from above query)
INSERT INTO public.profiles (id, name, email, role, department) VALUES
  ('EMPLOYEE_UUID', 'Rahul Sharma', 'employee@demo.com', 'employee', 'Engineering'),
  ('MANAGER_UUID', 'Priya Mehta', 'manager@demo.com', 'manager', 'Engineering'),
  ('ADMIN_UUID', 'Admin User', 'admin@demo.com', 'admin', 'HR');

-- Link employee to manager
UPDATE public.profiles 
SET manager_id = 'MANAGER_UUID' 
WHERE id = 'EMPLOYEE_UUID';
```

### 1.5 Get Your API Keys
Go to **Settings → API** and copy:
- **Project URL** (looks like: https://abcdefgh.supabase.co)
- **anon public key** (long JWT string)

---

## STEP 2: Configure the App (5 min)

### 2.1 Create .env file
In the project root (`/home/claude/atomquest/`), create a file named `.env`:

```
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY_HERE
```

Replace with your actual values from Step 1.5.

### 2.2 Install & Run Locally
```bash
cd atomquest
npm install
npm run dev
```
Open **http://localhost:5173** — you should see the login page!

### 2.3 Test the Demo Flow
1. Login as **employee@demo.com** → Create 2–3 goals (total 100%)
2. Click "Submit Goals for Approval"
3. Login as **manager@demo.com** → Go to Team Goals → Approve
4. Back to employee → Go to Achievements → Log Q1 actuals
5. Manager → Check-ins → View planned vs actual → Add comment
6. Login as **admin@demo.com** → Audit Log → See all changes

---

## STEP 3: Deploy to Vercel (Free Hosting — 10 min)

### 3.1 Push to GitHub
```bash
cd atomquest
git init
git add .
git commit -m "AtomQuest 1.0 - Goal Tracking Portal"
# Create a repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/atomquest.git
git push -u origin main
```

### 3.2 Deploy on Vercel
1. Go to **https://vercel.com** → Sign up with GitHub
2. Click **New Project** → Import your `atomquest` repo
3. Framework: **Vite** (auto-detected)
4. Add Environment Variables:
   - `VITE_SUPABASE_URL` → your Supabase URL
   - `VITE_SUPABASE_ANON_KEY` → your anon key
5. Click **Deploy**
6. You get a free URL like: `https://atomquest-xyz.vercel.app`

---

## STEP 4: Architecture Diagram (for submission)

```
┌─────────────────────────────────────────────────┐
│              BROWSER (React + Vite)              │
│                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ Employee │  │ Manager  │  │ Admin / HR   │  │
│  │ Dashboard│  │ Dashboard│  │  Dashboard   │  │
│  └────┬─────┘  └────┬─────┘  └──────┬───────┘  │
│       │              │               │           │
│  ┌────▼──────────────▼───────────────▼────────┐ │
│  │           React Router + AuthContext        │ │
│  └────────────────────┬────────────────────────┘ │
└───────────────────────┼─────────────────────────┘
                        │ HTTPS
              ┌─────────▼──────────┐
              │     SUPABASE       │
              │                    │
              │  ┌──────────────┐  │
              │  │  Auth (JWT)  │  │
              │  └──────────────┘  │
              │  ┌──────────────┐  │
              │  │  PostgreSQL  │  │
              │  │  - profiles  │  │
              │  │  - goals     │  │
              │  │  - achieve.. │  │
              │  │  - checkins  │  │
              │  │  - audit_log │  │
              │  └──────────────┘  │
              │  ┌──────────────┐  │
              │  │ Row-Level    │  │
              │  │ Security     │  │
              │  └──────────────┘  │
              └────────────────────┘
                        │
              ┌─────────▼──────────┐
              │  VERCEL (Hosting)  │
              │  Global CDN        │
              │  Free SSL          │
              └────────────────────┘
```

---

## STEP 5: Submission Checklist

### Required Deliverables
- [ ] **Live demo URL** → your Vercel URL
- [ ] **GitHub repo link** → your GitHub URL  
- [ ] **Architecture diagram** → screenshot the diagram above
- [ ] **3 login credentials:**
  - Employee: employee@demo.com / Demo@1234
  - Manager: manager@demo.com / Demo@1234
  - Admin: admin@demo.com / Demo@1234

### Demo Script (present in this order)
1. **Employee Journey** (3 min)
   - Create 4 goals with different UoM types
   - Show weightage validation (must = 100%)
   - Submit for approval

2. **Manager Journey** (3 min)
   - Review submitted goals
   - Edit weightage inline
   - Approve → goals lock
   - Add Q1 check-in comment

3. **Employee → Log Achievements** (2 min)
   - Go to Achievements
   - Log Q1 actual values
   - See computed scores

4. **Admin Journey** (2 min)
   - Show All Goals with status filter
   - Show Audit Log with full history
   - Unlock a goal (triggers audit entry)

5. **Reports** (1 min)
   - Show Planned vs Actual table
   - Export CSV
   - Show bar chart by thrust area

---

## Features Implemented

### ✅ Phase 1 — Goal Creation & Approval (All Must-Haves)
- Employee goal creation with Thrust Area, Title, UoM, Target, Weightage
- Validation: Total = 100%, Min 10% per goal, Max 8 goals
- Manager L1 approval with inline editing
- Return for rework with comment
- Goals lock on approval

### ✅ Phase 2 — Achievement Tracking
- Quarterly achievement logging per goal
- All 4 score formulas: Min, Max, Timeline, Zero
- Progress status: Not Started / On Track / Completed
- Manager check-in with structured comments

### ✅ Reporting & Governance
- CSV/Excel export of Planned vs Actual
- Completion dashboard
- Full audit trail with who/what/when

### ✅ Bonus: Analytics Module (Section 5.4)
- Bar chart: Avg score by Thrust Area
- Pie chart: Goal status distribution
- Available in Reports section

---

## Tech Stack
| Layer | Technology | Cost |
|-------|-----------|------|
| Frontend | React 18 + Vite | Free |
| Styling | Custom CSS (no framework) | Free |
| Charts | Recharts | Free |
| Backend | Supabase (PostgreSQL) | Free tier |
| Auth | Supabase Auth (JWT) | Free tier |
| Hosting | Vercel | Free tier |
| **Total** | | **₹0/month** |
