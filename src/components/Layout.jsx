import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '../store'
import { Avatar, ThemeSwitcher } from './UI'

const TEACHER_NAV = [
  { section: 'Overview', items: [
    { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/students', icon: '👥', label: 'Students' },
    { path: '/attendance', icon: '📋', label: 'Attendance' },
  ]},
  { section: 'Academics', items: [
    { path: '/exams', icon: '📝', label: 'Exams & Quizzes' },
    { path: '/assignments', icon: '📚', label: 'Assignments' },
    { path: '/notes', icon: '📄', label: 'Notes & Files' },
  ]},
  { section: 'Community', items: [
    { path: '/feed', icon: '🌐', label: 'Community Feed' },
  ]},
  { section: 'Account', items: [
    { path: '/profile', icon: '👤', label: 'My Profile' },
    { path: '/settings', icon: '⚙️', label: 'Settings' },
  ]},
]

const STUDENT_NAV = [
  { section: 'Overview', items: [
    { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/attendance', icon: '📋', label: 'My Attendance' },
  ]},
  { section: 'Academics', items: [
    { path: '/exams', icon: '📝', label: 'Exams & Quizzes' },
    { path: '/assignments', icon: '📚', label: 'Assignments' },
    { path: '/notes', icon: '📄', label: 'Notes & Files' },
    { path: '/results', icon: '🏆', label: 'Results & Ranks' },
  ]},
  { section: 'Community', items: [
    { path: '/feed', icon: '🌐', label: 'Community Feed' },
  ]},
  { section: 'Account', items: [
    { path: '/profile', icon: '👤', label: 'My Profile' },
    { path: '/settings', icon: '⚙️', label: 'Settings' },
  ]},
]

function NavItem({ item, active, onClick }) {
  return (
    <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>
      <span className="nav-item-icon">{item.icon}</span>
      <span>{item.label}</span>
    </button>
  )
}

export default function Layout({ children, pageTitle, pageSubtitle, actions }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { currentUser, currentRole, theme, setTheme, logout, login } = useStore()

  const nav = currentRole === 'teacher' ? TEACHER_NAV : STUDENT_NAV

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-layout">
      {/* Sidebar overlay (mobile) */}
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎓</div>
          <div className="sidebar-logo-text">
            <h2>StdPort</h2>
            <p>{currentRole === 'teacher' ? 'Teacher Portal' : 'Student Portal'}</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {nav.map(section => (
            <div key={section.section} className="nav-section">
              <div className="nav-section-label">{section.section}</div>
              {section.items.map(item => (
                <NavItem key={item.path} item={item}
                  active={location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path))}
                  onClick={() => { navigate(item.path); setSidebarOpen(false) }}
                />
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="sidebar-user-card">
            <Avatar initials={currentUser?.avatar || '?'} size="sm" />
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div className="sidebar-user-name truncate">{currentUser?.name}</div>
              <div className="sidebar-user-role">@{currentUser?.username}</div>
            </div>
          </div>
          <ThemeSwitcher current={theme} onChange={setTheme} compact />
          <button className="btn btn-secondary w-full" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }} onClick={handleLogout}>
            🚪 Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-wrap">
        {/* Topbar */}
        <header className="topbar">
          {/* <button className="btn btn-icon" style={{ display: 'none' }} id="hamburger"
            onClick={() => setSidebarOpen(true)}>
            ☰
          </button> */}
          {/* Mobile hamburger visible via CSS */}
          <button className="btn btn-icon" style={{ flexShrink: 0 }}
            onClick={() => setSidebarOpen(v => !v)}>
            ☰
          </button>
          <div style={{ flex: 1 }}>
            <div className="topbar-title">{pageTitle}</div>
            {pageSubtitle && <div className="topbar-subtitle">{pageSubtitle}</div>}
          </div>
          {actions}
          <Avatar initials={currentUser?.avatar || '?'} size="sm"
            style={{ cursor: 'pointer' }}
            onClick={()=>{navigate('/profile');setSidebarOpen(false);}} />
        </header>

        {/* Page */}
        <main className="page">
          {children}
        </main>
      </div>

      <style>{`
        @media (min-width: 901px) {
          .topbar .btn-icon:first-child { display: none !important; }
        }
        @media (max-width: 900px) {
          .topbar .btn-icon:first-child { display: flex !important; }
        }
      `}</style>
    </div>
  )
}
