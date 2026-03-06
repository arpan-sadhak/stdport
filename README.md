# 🎓 EduPortal — Smart School Management System

A full-featured **React + Vite PWA** for school management, with separate Teacher and Student portals.

## ✨ Features

### 👨‍🏫 Teacher Portal
- **Dashboard** — Stats, batch overview, weekly attendance chart
- **Students** — Add/delete/search students by name, username, phone, roll number or batch. Full profile view with attendance history and results.
- **Attendance** — Mark present/absent/late per batch per date. Mark-all shortcuts.
- **Exams & Quizzes** — Create multi-question exams (MCQ + short answer), track submissions, grade answers with feedback.
- **Assignments** — Create with deadline and max marks, track submission rates.
- **Notes & Files** — Post notes/file references to specific batches.
- **Community Feed** — Like and reply to student posts.

### 👨‍🎓 Student Portal
- **Dashboard** — Attendance %, pending exams, score overview, recent teacher notes.
- **Attendance** — Full history with monthly calendar view, 75% progress tracking.
- **Exam Portal** — Timed exam with anti-screenshot, anti-copy, anti-context-menu protection. Per-question navigation.
- **Assignments** — View and submit assignments, see grades and teacher feedback.
- **Notes & Files** — Access teacher notes and shared file references.
- **Results & Rankings** — Per-exam rank, interactive batch leaderboard, score trend chart (Recharts).
- **Community Feed** — Post achievements/questions, like & comment, view public profiles.
- **Profile** — Edit personal info, view activity stats.

### 🎨 Design
- **6 Themes**: Midnight, Aurora, Solar, Ocean, Forest, Rose
- Fully responsive — mobile sidebar + desktop layout
- PWA — installable, offline-capable
- Smooth animations throughout

---

## 🚀 Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Build for production
npm run build
```

## 🔐 Demo Accounts

| Role    | Username    | Password   |
|---------|-------------|------------|
| Teacher | mr.sharma   | teach123   |
| Teacher | ms.priya    | teach456   |
| Teacher | mr.khan     | teach789   |
| Student | arjun.k     | stud123    |
| Student | sneha.p     | stud456    |
| Student | ananya.s    | stud654    |
| Student | dev.r       | stud987    |

## 📦 Stack

- **React 18** + **Vite 5**
- **React Router v6** — client-side routing
- **Zustand + Immer** — state management
- **Recharts** — charts and graphs
- **react-hot-toast** — notifications
- **date-fns** — date utilities
- **vite-plugin-pwa** — PWA manifest + service worker

## 📁 Project Structure

```
src/
  pages/
    Login.jsx        # Login page with demo accounts
    Dashboard.jsx    # Teacher + Student dashboards
    Students.jsx     # Student management (Teacher only)
    Attendance.jsx   # Attendance marking / history
    Exams.jsx        # Exam creation, taking (secure), results
    Other.jsx        # Notes, Assignments, Results, Feed, Profile, Settings
  components/
    Layout.jsx       # Sidebar + Topbar
    UI.jsx           # Reusable UI components
  store.js           # Zustand store + seed data
  utils.js           # Helper functions
  App.jsx            # Router + theme applier
  index.css          # Full design system (CSS variables + components)
```
