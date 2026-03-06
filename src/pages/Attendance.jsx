import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { useStore, genId } from '../store'
import { Card, Badge, ProgressBar, StatCard } from '../components/UI'
import { fmtDate } from '../utils'
import toast from 'react-hot-toast'

// ─── Teacher Attendance ──────────────────────────────────────
function TeacherAttendance() {
  const { currentUser, students, attendance, saveAttendance } = useStore()
  const [batch, setBatch] = useState(currentUser.batches[0] || '')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [marks, setMarks] = useState({}) // { studentId: 'present' | 'absent' | 'late' }
  const [saved, setSaved] = useState(false)

  const batchStudents = students.filter(s => s.batch === batch)

  // Load existing records when batch/date changes
  useEffect(() => {
    const existing = {}
    attendance
      .filter(a => a.date === date && a.batch === batch)
      .forEach(a => { existing[a.studentId] = a.status })
    setMarks(existing)
    setSaved(Object.keys(existing).length > 0)
  }, [date, batch, attendance])

  const cycle = (sid) => {
    setSaved(false)
    setMarks(prev => {
      const cur = prev[sid]
      if (!cur) return { ...prev, [sid]: 'present' }
      if (cur === 'present') return { ...prev, [sid]: 'absent' }
      if (cur === 'absent') return { ...prev, [sid]: 'late' }
      const n = { ...prev }; delete n[sid]; return n
    })
  }

  const markAll = (status) => {
    setSaved(false)
    const all = {}
    batchStudents.forEach(s => { all[s.id] = status })
    setMarks(all)
  }

  const handleSave = () => {
    const records = Object.entries(marks).map(([sid, status]) => ({
      id: genId(), studentId: sid, date, status, batch, markedBy: currentUser.id
    }))
    saveAttendance(records, date, batch)
    setSaved(true)
    toast.success(`Attendance saved for ${fmtDate(date)}!`)
  }

  const present = Object.values(marks).filter(v => v === 'present').length
  const absent = Object.values(marks).filter(v => v === 'absent').length
  const late = Object.values(marks).filter(v => v === 'late').length

  return (
    <Layout pageTitle="Attendance" pageSubtitle="Mark and manage student attendance"
      actions={
        <div className="flex gap-2">
          {!saved && Object.keys(marks).length > 0 && (
            <button className="btn btn-primary btn-sm" onClick={handleSave}>💾 Save</button>
          )}
          {saved && <Badge variant="success">✅ Saved</Badge>}
        </div>
      }>

      {/* Controls */}
      <Card className="mb-5">
        <div className="flex gap-3 flex-wrap items-end">
          <div className="input-wrap" style={{ margin: 0, flex: 1, minWidth: 140 }}>
            <label className="input-label">Batch</label>
            <select className="input" value={batch} onChange={e => setBatch(e.target.value)}>
              {currentUser.batches.map(b => <option key={b} value={b}>Batch {b}</option>)}
            </select>
          </div>
          <div className="input-wrap" style={{ margin: 0, flex: 1, minWidth: 140 }}>
            <label className="input-label">Date</label>
            <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <button className="btn btn-success btn-sm" onClick={() => markAll('present')}>✅ All Present</button>
            <button className="btn btn-danger btn-sm" onClick={() => markAll('absent')}>❌ All Absent</button>
          </div>
        </div>
      </Card>

      {/* Summary */}
      {Object.keys(marks).length > 0 && (
        <div className="flex gap-3 mb-4 flex-wrap">
          <Badge variant="success">✅ Present: {present}</Badge>
          <Badge variant="danger">❌ Absent: {absent}</Badge>
          <Badge variant="warning">⏰ Late: {late}</Badge>
          <Badge variant="neutral">○ Unmarked: {batchStudents.length - present - absent - late}</Badge>
        </div>
      )}

      {/* Student list */}
      <Card>
        <div style={{ marginBottom: 12, fontSize: 13, color: 'var(--text-3)' }}>
          Tap a student row or button to cycle: <b>○ → ✅ Present → ❌ Absent → ⏰ Late → ○</b>
        </div>
        {batchStudents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-3)' }}>No students in Batch {batch}</div>
        ) : (
          batchStudents.map(s => {
            const status = marks[s.id]
            return (
              <div key={s.id}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 4px', borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.15s', borderRadius: 8 }}
                onClick={() => cycle(s.id)}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                onMouseLeave={e => e.currentTarget.style.background = ''}>
                <div className="flex items-center gap-3">
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                    background: status === 'present' ? 'var(--success)' : status === 'absent' ? 'var(--danger)' : status === 'late' ? 'var(--warning)' : 'var(--border)'
                  }} />
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{s.avatar}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{s.roll}</div>
                  </div>
                </div>
                <button className={`att-toggle ${status || ''}`} onClick={e => { e.stopPropagation(); cycle(s.id) }}>
                  {status === 'present' ? '✅' : status === 'absent' ? '❌' : status === 'late' ? '⏰' : '○'}
                </button>
              </div>
            )
          })
        )}
      </Card>

      {Object.keys(marks).length > 0 && !saved && (
        <div style={{ marginTop: 16 }}>
          <button className="btn btn-primary" onClick={handleSave}>💾 Save Attendance for {fmtDate(date)}</button>
        </div>
      )}
    </Layout>
  )
}

// ─── Student Attendance ──────────────────────────────────────
function StudentAttendance() {
  const { currentUser, attendance } = useStore()
  const myAtt = attendance.filter(a => a.studentId === currentUser.id).sort((a, b) => b.date.localeCompare(a.date))
  const present = myAtt.filter(a => a.status === 'present').length
  const absent = myAtt.filter(a => a.status === 'absent').length
  const late = myAtt.filter(a => a.status === 'late').length
  const total = myAtt.length
  const pct = total ? Math.round(present / total * 100) : 0
  const needed = Math.max(0, Math.ceil(total * 0.75) - present)

  // Monthly grouping
  const byMonth = {}
  myAtt.forEach(a => {
    const m = a.date.slice(0, 7)
    if (!byMonth[m]) byMonth[m] = []
    byMonth[m].push(a)
  })

  return (
    <Layout pageTitle="My Attendance" pageSubtitle={`Batch ${currentUser.batch} · Overall: ${pct}%`}>
      <div className="stats-grid mb-6">
        <StatCard icon="📋" value={total} label="Total Days" />
        <StatCard icon="✅" value={present} label="Present" color="var(--success)" />
        <StatCard icon="❌" value={absent} label="Absent" color="var(--danger)" />
        <StatCard icon="⏰" value={late} label="Late" color="var(--warning)" />
      </div>

      {/* Progress */}
      <Card className="mb-5">
        <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 700 }}>Overall Attendance</span>
          <span style={{ fontSize: 28, fontWeight: 900, fontFamily: 'var(--font-display)', color: pct >= 75 ? 'var(--success)' : 'var(--danger)' }}>{pct}%</span>
        </div>
        <ProgressBar value={pct} height="h4" />
        <div style={{ marginTop: 10, fontSize: 13, fontWeight: 600, color: pct >= 75 ? 'var(--success)' : 'var(--danger)' }}>
          {pct >= 75
            ? `✅ Your attendance is satisfactory. Keep it up!`
            : `⚠️ You need ${needed} more present day${needed > 1 ? 's' : ''} to reach 75% minimum.`}
        </div>
      </Card>

      {/* Month-by-month */}
      {Object.entries(byMonth).sort(([a], [b]) => b.localeCompare(a)).map(([month, records]) => {
        const mPresent = records.filter(r => r.status === 'present').length
        const mPct = Math.round(mPresent / records.length * 100)
        return (
          <Card key={month} className="mb-4">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontWeight: 700 }}>
                {new Date(month + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </span>
              <Badge variant={mPct >= 75 ? 'success' : 'warning'}>{mPct}%</Badge>
            </div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {records.sort((a, b) => a.date.localeCompare(b.date)).map(a => (
                <div key={a.id} title={`${fmtDate(a.date)}: ${a.status}`}
                  style={{ width: 34, height: 34, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, cursor: 'default', transition: 'transform 0.15s', flexDirection: 'column', gap: 2,
                    background: a.status === 'present' ? 'rgba(16,185,129,0.12)' : a.status === 'late' ? 'rgba(245,158,11,0.12)' : 'rgba(239,68,68,0.12)',
                    border: `1.5px solid ${a.status === 'present' ? 'var(--success)' : a.status === 'late' ? 'var(--warning)' : 'var(--danger)'}` }}>
                  <span>{a.status === 'present' ? '✅' : a.status === 'late' ? '⏰' : '❌'}</span>
                  <span style={{ fontSize: 9, color: 'var(--text-3)' }}>{a.date.slice(8)}</span>
                </div>
              ))}
            </div>
          </Card>
        )
      })}

      {myAtt.length === 0 && (
        <Card>
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-3)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <div>No attendance records yet</div>
          </div>
        </Card>
      )}
    </Layout>
  )
}

// ─── Export ──────────────────────────────────────────────────
export default function AttendancePage() {
  const { currentRole } = useStore()
  return currentRole === 'teacher' ? <TeacherAttendance /> : <StudentAttendance />
}
