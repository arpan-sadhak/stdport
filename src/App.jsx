import { useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useStore } from './store'

import LoginPage from './pages/Login'
import { TeacherDashboard, StudentDashboard } from './pages/Dashboard'
import StudentsPage from './pages/Students'
import AttendancePage from './pages/Attendance'
import ExamsPage from './pages/Exams'
import { NotesPage, AssignmentsPage, ResultsPage, FeedPage, ProfilePage, SettingsPage } from './pages/Other'

// ─── Apply theme to document root ───────────────────────────
function ThemeApplier() {
  const theme = useStore(s => s.theme)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme === 'midnight' ? '' : theme)
  }, [theme])
  return null
}

// ─── Protected Route ───────────────────────────────────────────
function Protected({ children, teacherOnly = false }) {
  const { currentUser, currentRole } = useStore()
  if (!currentUser) return <Navigate to="/login" replace />
  if (teacherOnly && currentRole !== 'teacher') return <Navigate to="/dashboard" replace />
  return children
}

// ─── App ─────────────────────────────────────────────────────
export default function App() {
  const { currentUser, currentRole } = useStore()
  

  return (
    <>
      <ThemeApplier />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--surface)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            fontSize: '14px',
            fontFamily: 'var(--font)',
            boxShadow: 'var(--shadow-lg)',
          },
          success: { iconTheme: { primary: 'var(--success)', secondary: 'white' } },
          error: { iconTheme: { primary: 'var(--danger)', secondary: 'white' } },
        }}
      />
      <Routes>
        <Route path="/login" element={currentUser ? <Navigate to="/dashboard" replace /> : <LoginPage />} />

        <Route path="/dashboard" element={
          <Protected>
            {currentRole === 'teacher' ? <TeacherDashboard /> : <StudentDashboard />}
          </Protected>
        } />

        <Route path="/students" element={<Protected teacherOnly><StudentsPage /></Protected>} />
        <Route path="/attendance" element={<Protected><AttendancePage /></Protected>} />
        <Route path="/exams" element={<Protected><ExamsPage /></Protected>} />
        <Route path="/assignments" element={<Protected><AssignmentsPage /></Protected>} />
        <Route path="/notes" element={<Protected><NotesPage /></Protected>} />
        <Route path="/results" element={<Protected><ResultsPage /></Protected>} />
        <Route path="/feed" element={<Protected><FeedPage /></Protected>} />
        <Route path="/profile" element={<Protected><ProfilePage /></Protected>} />
        <Route path="/settings" element={<Protected><SettingsPage /></Protected>} />

        <Route path="/" element={<Navigate to={currentUser ? '/dashboard' : '/login'} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
