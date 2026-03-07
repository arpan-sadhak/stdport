import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { ThemeSwitcher } from '../components/UI'

export default function LoginPage() {
 
  
  const [username, setUsername] = useState( localStorage.getItem("IslogggedIn") === "true" ? localStorage.getItem("username") : '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState(localStorage.getItem("IslogggedIn") === "true" ? localStorage.getItem("role") : 'student')
  const { teachers, students, login, theme, setTheme } = useStore()

  if (localStorage.getItem("IslogggedIn") === "true") {
    login(JSON.parse(localStorage.getItem('username')), role)
  }

  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const demo = (r, u, p) => { setRole(r); setUsername(u); setPassword(p); setError('') }

  const handleLogin = () => {
    setError('')
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      const pool = role === 'teacher' ? teachers : students
      const user = pool.find(u => u.username === username && u.password === password)
      if (user) {
        login(user, role)
        localStorage.setItem('username', JSON.stringify(user));
        localStorage.setItem("IslogggedIn", "true")
        localStorage.setItem("role", `${role}`)
        navigate('/dashboard')
      } else {
        setError('Invalid username or password. Try a demo account below.')
      }
    }, 700)
  }

  return (
    <div className="login-bg" data-theme={theme === 'midnight' ? undefined : theme}>
      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>

        {/* Logo */}
        <div className="text-center mb-6">
          <div style={{ fontSize: 56, marginBottom: 12 }}>🎓</div>
          <h1 className="font-display gradient-text" style={{ fontSize: 36, fontWeight: 900, marginBottom: 6 }}>StdPort</h1>
          <p className="text-muted text-sm">Student Management system</p>
        </div>

        <div className="login-card">
          {/* Theme picker */}
          <div className="flex justify-center mb-5">
            <ThemeSwitcher current={theme} onChange={setTheme} />
          </div>

          {/* Role toggle */}
          <div className="flex mb-5" style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', padding: 4, gap: 4 }}>
            {['student', 'teacher'].map(r => (
              <button key={r} onClick={() => { setRole(r); setError('') }}
                className="btn" style={{ flex: 1, justifyContent: 'center', borderRadius: 6,
                  background: role === r ? 'var(--gradient)' : 'transparent',
                  color: role === r ? 'white' : 'var(--text-3)',
                  boxShadow: role === r ? '0 4px 12px var(--primary-glow)' : 'none',
                  border: 'none', padding: '8px' }}>
                {r === 'student' ? '👨‍🎓' : '👨‍🏫'} {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="input-wrap">
            <label className="input-label">Username</label>
            <input className="input" placeholder="Enter your username" value={username}
              onChange={e => { setUsername(e.target.value); setError('') }}
              onKeyDown={e => e.key === 'Enter' && handleLogin()} autoComplete="username" />
          </div>
          <div className="input-wrap">
            <label className="input-label">Password</label>
            <input className="input" type="password" placeholder="Enter your password" value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
              onKeyDown={e => e.key === 'Enter' && handleLogin()} autoComplete="current-password" />
          </div>

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', marginBottom: 14, fontSize: 13, color: 'var(--danger)' }}>
              ⚠️ {error}
            </div>
          )}

          <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginBottom: 20 }}
            onClick={handleLogin} disabled={loading}>
            {loading ? '⏳ Signing in…' : '→ Sign In'}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-4">
            <div className="divider" style={{ flex: 1, margin: 0 }} />
            <span className="text-xs text-dim">Demo Accounts</span>
            <div className="divider" style={{ flex: 1, margin: 0 }} />
          </div>

          <div className="flex flex-col gap-2">
            <button className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start', gap: 10 }}
              onClick={() => demo('teacher', 'mr.sharma', 'teach123')}>
              <span>👨‍🏫</span><span style={{ flex: 1, textAlign: 'left' }}>Mr. Sharma (Math Teacher)</span><span style={{ opacity: 0.5, fontSize: 11 }}>mr.sharma</span>
            </button>
            <button className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start', gap: 10 }}
              onClick={() => demo('student', 'arjun.k', 'stud123')}>
              <span>👨‍🎓</span><span style={{ flex: 1, textAlign: 'left' }}>Arjun Kumar (10A)</span><span style={{ opacity: 0.5, fontSize: 11 }}>arjun.k</span>
            </button>
            <button className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start', gap: 10 }}
              onClick={() => demo('student', 'sneha.p', 'stud456')}>
              <span>👩‍🎓</span><span style={{ flex: 1, textAlign: 'left' }}>Sneha Patel (10A)</span><span style={{ opacity: 0.5, fontSize: 11 }}>sneha.p</span>
            </button>
            <button className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start', gap: 10 }}
              onClick={() => demo('student', 'ananya.s', 'stud654')}>
              <span>👩‍🎓</span><span style={{ flex: 1, textAlign: 'left' }}>Ananya Singh (11B)</span><span style={{ opacity: 0.5, fontSize: 11 }}>ananya.s</span>
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-dim" style={{ marginTop: 20 }}>
          StdPort v1.0 · PWA · Works Offline
        </p>
      </div>
    </div>
  )
}
