# ⚡ AtomQuest 1.0 — Goal Setting & Tracking Portal

> **Atomberg Technologies Hackathon 2026** · Built by Sambhavi Gupta

A full-stack HR performance management portal that covers the complete goal lifecycle — from employee goal creation and manager approval, to quarterly achievement tracking, check-ins, and analytics reporting.

---

## 🔗 Links

| | |
|---|---|
| 🌐 **Live Demo** | https://atomquest-rust.vercel.app |
| 📁 **GitHub Repo** | https://github.com/SambhaviGupta/atomquest |

---

## 👤 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| 👨‍💻 Employee | employee@demo.com | Demo@1234 |
| 👩‍💼 Manager | manager@demo.com | Demo@1234 |
| 🛡️ Admin / HR | admin@demo.com | Demo@1234 |

---

## 🎯 Problem Statement

Atomberg needed an internal HR portal to digitize and streamline the annual goal-setting cycle — replacing manual spreadsheets with a structured, role-based workflow covering:

- **Phase 1:** Employee goal creation → Manager approval
- **Phase 2:** Quarterly check-ins with planned vs. actual tracking

---

## ✅ Features Implemented

### Employee
- Create up to **8 goals** per cycle with Thrust Area, Title, Description, UoM, and Target
- **Live weightage meter** — total must equal exactly 100% (min 10% per goal)
- Submit goals for manager approval
- Goals lock (read-only) after approval
- **Quarterly achievement logging** with auto-computed performance scores
- View manager feedback when goals are returned for rework

### Manager (L1)
- Review team members' submitted goals
- **Inline edit** target and weightage before approving
- Approve all goals (validates 100% total) or return with comment
- **Quarterly check-in module** — view planned vs. actual per goal per quarter
- Document structured check-in discussion notes

### Admin / HR
- Organisation-wide view of all goals with status filter
- **Unlock approved goals** (with audit trail entry)
- User management — all employees, roles, and reporting lines
- **Full audit log** — every change tracked with who, what, when, before, after

### Reports & Analytics
- **Planned vs. Actual table** with weighted performance scores
- **Bar chart** — average score by Thrust Area
- **Pie chart** — goal status distribution per quarter
- **CSV export** of achievement data

---

## 📊 Score Computation Logic

| UoM Type | Formula | Example |
|----------|---------|---------|
| **Min** (higher is better) | `(Actual ÷ Target) × 100` | Revenue, Units |
| **Max** (lower is better) | `(Target ÷ Actual) × 100` | TAT, Defect Rate |
| **Timeline** | 100% if on/before deadline, 80% if late | Project deadlines |
| **Zero-based** | 100% if actual = 0, else 0% | Safety incidents |

Weighted overall score = Σ (Goal Score × Weightage / 100)

---

## 🗓️ Goal Cycle Schedule

| Period | Activity |
|--------|---------|
| Phase 1 — Goal Setting | Employee creates goals → Manager approves |
| Q1 Check-in (July) | Log Q1 actuals + manager discussion |
| Q2 Check-in (October) | Log Q2 actuals + manager discussion |
| Q3 Check-in (January) | Log Q3 actuals + manager discussion |
| Q4 / Annual Review (Mar–Apr) | Final achievement capture |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│           React 18 + Vite (Frontend)         │
│                                              │
│  Employee     Manager      Admin/HR          │
│  Dashboard    Dashboard    Dashboard         │
│     │             │             │            │
│  React Router + AuthContext (role-based)     │
└──────────────────┬──────────────────────────┘
                   │ HTTPS
         ┌─────────▼──────────┐
         │      SUPABASE       │
         │  ┌──────────────┐  │
         │  │  Auth (JWT)  │  │
         │  ├──────────────┤  │
         │  │  PostgreSQL  │  │
         │  │  - profiles  │  │
         │  │  - goals     │  │
         │  │  - achievements│ │
         │  │  - checkins  │  │
         │  │  - audit_log │  │
         │  ├──────────────┤  │
         │  │  Row-Level   │  │
         │  │  Security    │  │
         │  └──────────────┘  │
         └─────────┬──────────┘
                   │
         ┌─────────▼──────────┐
         │  Vercel (Hosting)  │
         │  Global CDN + SSL  │
         └────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology | Cost |
|-------|-----------|------|
| Frontend | React 18 + Vite | Free |
| Routing | React Router v7 | Free |
| Styling | Custom CSS (design system) | Free |
| Charts | Recharts | Free |
| Backend/DB | Supabase (PostgreSQL) | Free tier |
| Auth | Supabase Auth (JWT + RLS) | Free tier |
| Hosting | Vercel | Free tier |
| **Total** | | **₹0/month** |

---

## 🚀 Run Locally

```bash
git clone https://github.com/SambhaviGupta/atomquest.git
cd atomquest
npm install
npm run dev
```

Open **http://localhost:5173** — works instantly with demo data (no Supabase setup needed).

To connect a real database, create a `.env` file:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```
Then run the `SUPABASE_SCHEMA.sql` file in Supabase SQL Editor.

---

## 📁 Project Structure

```
atomquest/
├── src/
│   ├── context/         # Auth context (mock + real Supabase)
│   ├── lib/             # Supabase client + mock data
│   ├── components/      # Layout, Sidebar
│   ├── pages/
│   │   ├── employee/    # Goals, Achievements
│   │   ├── manager/     # TeamGoals, Checkins
│   │   ├── admin/       # AdminGoals, Users, AuditLog
│   │   ├── Dashboard.jsx
│   │   └── Reports.jsx
│   ├── App.jsx          # Routes
│   └── index.css        # Design system
├── SUPABASE_SCHEMA.sql  # Full DB schema with RLS
└── SETUP_GUIDE.md       # Step-by-step deployment guide
```

---

*Built for AtomQuest Hackathon 1.0 · Atomberg Technologies · 2026*
