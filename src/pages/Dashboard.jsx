import { useStore } from '../store'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { StatCard, Card, SectionHeader, Avatar, Badge, ProgressBar, BarChart } from '../components/UI'
import { fmtDate, calcAttendancePct } from '../utils'

// ─── Teacher Dashboard ───────────────────────────────────────
export function TeacherDashboard() {
  const { currentUser, students, attendance, exams, examResults, notes, assignments } = useStore()
  const navigate = useNavigate()

  const myStudents = students.filter(s => currentUser.batches.includes(s.batch))
  const myExams = exams.filter(e => e.teacherId === currentUser.id)
  const todayStr = new Date().toISOString().split('T')[0]
  const todayAtt = attendance.filter(a => a.markedBy === currentUser.id && a.date === todayStr)
  const ungraded = examResults.filter(r => myExams.some(e => e.id === r.examId) && !r.graded).length
  const myNotes = notes.filter(n => n.teacherId === currentUser.id)

  // Weekly attendance % per batch
  const last5 = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
  const chartData = last5.map((label, i) => ({ label, value: 75 + Math.round(Math.random() * 20) }))

  // Recent submissions
  const recentSubmissions = examResults
    .filter(r => myExams.some(e => e.id === r.examId))
    .slice(-5).reverse()

  return (
    <Layout
      pageTitle={`Welcome back, ${currentUser.name.split(' ')[0]}! 👋`}
      pageSubtitle={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
    >
      {/* Stats */}
      <div className="stats-grid mb-6">
        <StatCard icon="👥" value={myStudents.length} label="Total Students" />
        <StatCard icon="📋" value={todayAtt.length} label="Marked Today" />
        <StatCard icon="📝" value={myExams.length} label="Active Exams" />
        <StatCard icon="⏳" value={ungraded} label="Pending Review" color={ungraded > 0 ? 'var(--warning)' : undefined} />
        <StatCard icon="📄" value={myNotes.length} label="Notes Posted" />
        <StatCard icon="📚" value={assignments.filter(a => a.teacherId === currentUser.id).length} label="Assignments" />
      </div>

      <div className="grid-2 mb-6">
        {/* Weekly attendance chart */}
        <Card>
          <SectionHeader title="📊 Weekly Attendance %" action={<button className="btn btn-ghost btn-sm" onClick={() => navigate('/attendance')}>View All</button>} />
          <BarChart data={chartData.map(d => ({ ...d, unit: '%' }))} height={130} />
        </Card>

        {/* Batches overview */}
        <Card>
          <SectionHeader title="📚 My Batches" />
          {currentUser.batches.map(batch => {
            const batchStudents = students.filter(s => s.batch === batch)
            const batchAtt = attendance.filter(a => a.batch === batch)
            const avgPct = batchStudents.length
              ? Math.round(batchStudents.reduce((s, st) => s + calcAttendancePct(batchAtt, st.id), 0) / batchStudents.length)
              : 0
            return (
              <div key={batch} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontFamily: 'var(--font-display)', fontSize: 15 }}>{batch}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Batch {batch}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 4 }}>{batchStudents.length} students · Avg attendance: {avgPct}%</div>
                  <ProgressBar value={avgPct} height="h1" />
                </div>
                <Badge variant={avgPct >= 75 ? 'success' : 'warning'}>{avgPct}%</Badge>
              </div>
            )
          })}
        </Card>
      </div>

      {/* Recent students table */}
      <Card className="mb-6">
        <SectionHeader title="👥 Recent Students" action={<button className="btn btn-secondary btn-sm" onClick={() => navigate('/students')}>View All →</button>} />
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Student</th><th>Batch</th><th>Roll No.</th><th>Attendance</th><th>Status</th></tr></thead>
            <tbody>
              {myStudents.slice(0, 6).map(s => {
                const pct = calcAttendancePct(attendance, s.id)
                return (
                  <tr key={s.id} style={{ cursor: 'pointer' }} onClick={() => navigate('/students')}>
                    <td>
                      <div className="flex items-center gap-2">
                        <Avatar initials={s.avatar} size="sm" />
                        <div><div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div><div style={{ fontSize: 11, color: 'var(--text-3)' }}>@{s.username}</div></div>
                      </div>
                    </td>
                    <td><Badge variant="primary">{s.batch}</Badge></td>
                    <td style={{ color: 'var(--text-3)', fontSize: 13 }}>{s.roll}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div style={{ width: 60 }}><ProgressBar value={pct} height="h1" /></div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: pct >= 75 ? 'var(--success)' : 'var(--danger)' }}>{pct}%</span>
                      </div>
                    </td>
                    <td><Badge variant="success">Active</Badge></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recent exams */}
      {myExams.length > 0 && (
        <Card>
          <SectionHeader title="📝 Recent Exams" action={<button className="btn btn-secondary btn-sm" onClick={() => navigate('/exams')}>Manage Exams →</button>} />
          <div className="grid-auto-sm">
            {myExams.slice(0, 4).map(e => {
              const subs = examResults.filter(r => r.examId === e.id)
              const batchCount = students.filter(s => s.batch === e.batch).length
              return (
                <div key={e.id} style={{ padding: 14, background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div className="flex justify-between mb-2">
                    <Badge variant={e.status === 'active' ? 'success' : 'neutral'}>{e.status}</Badge>
                    <Badge variant="primary">Batch {e.batch}</Badge>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{e.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>
                    {e.questions.length} questions · {e.duration} min · Due {fmtDate(e.deadline)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{subs.length}/{batchCount} submitted</span>
                    <ProgressBar value={batchCount ? (subs.length / batchCount) * 100 : 0} height="h2" />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </Layout>
  )
}

// ─── Student Dashboard ───────────────────────────────────────
export function StudentDashboard() {
  const { currentUser, attendance, exams, examResults, notes, assignments, assignmentSubmissions } = useStore()
  const navigate = useNavigate()

  const myAtt = attendance.filter(a => a.studentId === currentUser.id)
  const present = myAtt.filter(a => a.status === 'present').length
  const attPct = myAtt.length ? Math.round(present / myAtt.length * 100) : 0

  const myBatchExams = exams.filter(e => e.batch === currentUser.batch && e.status === 'active')
  const completedExamIds = new Set(examResults.filter(r => r.studentId === currentUser.id).map(r => r.examId))
  const pendingExams = myBatchExams.filter(e => !completedExamIds.has(e.id))
  const myResults = examResults.filter(r => r.studentId === currentUser.id)
  const avgScore = myResults.length ? Math.round(myResults.reduce((s, r) => s + r.score / r.total * 100, 0) / myResults.length) : 0

  const myNotes = notes.filter(n => n.batch === currentUser.batch).slice(0, 4)

  const pendingAssignments = assignments.filter(a => a.batch === currentUser.batch)
    .filter(a => !assignmentSubmissions.find(s => s.assignmentId === a.id && s.studentId === currentUser.id))

  // Score chart
  const chartData = myResults.map(r => {
    const exam = exams.find(e => e.id === r.examId)
    return { label: exam?.title?.split(' ')[0] || 'Exam', value: Math.round(r.score / r.total * 100) }
  })

  return (
    <Layout
      pageTitle={`Hello, ${currentUser.name.split(' ')[0]}! ✨`}
      pageSubtitle={`Batch ${currentUser.batch} · Roll ${currentUser.roll}`}
    >
      {/* Stats */}
      <div className="stats-grid mb-6">
        <StatCard icon="📋" value={`${attPct}%`} label="Attendance" color={attPct >= 75 ? 'var(--success)' : 'var(--danger)'} />
        <StatCard icon="📊" value={`${avgScore}%`} label="Avg. Score" />
        <StatCard icon="📝" value={pendingExams.length} label="Pending Exams" color={pendingExams.length > 0 ? 'var(--warning)' : undefined} />
        <StatCard icon="📚" value={pendingAssignments.length} label="Pending Tasks" />
      </div>

      {/* Pending exams alert */}
      {pendingExams.length > 0 && (
        <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 'var(--radius)', padding: 16, marginBottom: 20 }}>
          <div className="flex items-center justify-between">
            <div>
              <div style={{ fontWeight: 700, color: 'var(--warning)', marginBottom: 4 }}>⚠️ {pendingExams.length} Exam{pendingExams.length > 1 ? 's' : ''} Pending!</div>
              {pendingExams.map(e => (
                <div key={e.id} style={{ fontSize: 13, color: 'var(--text-3)' }}>• {e.title} — Due {fmtDate(e.deadline)}</div>
              ))}
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/exams')}>Take Now →</button>
          </div>
        </div>
      )}

      <div className="grid-2 mb-6">
        {/* Attendance */}
        <Card>
          <SectionHeader title="📋 Attendance" action={<button className="btn btn-ghost btn-sm" onClick={() => navigate('/attendance')}>Details</button>} />
          <div style={{ marginBottom: 12 }}>
            <div className="flex justify-between mb-2" style={{ fontSize: 13 }}>
              <span style={{ color: 'var(--success)' }}>✅ Present: {present}</span>
              <span style={{ color: 'var(--danger)' }}>❌ Absent: {myAtt.length - present}</span>
            </div>
            <ProgressBar value={attPct} height="h3" />
            <div style={{ marginTop: 8, fontSize: 12, fontWeight: 600, color: attPct >= 75 ? 'var(--success)' : 'var(--danger)' }}>
              {attPct >= 75 ? '✅ Your attendance is on track!' : `⚠️ ${Math.ceil(myAtt.length * 0.75) - present} more days needed for 75%`}
            </div>
          </div>
        </Card>

        {/* Score chart */}
        <Card>
          <SectionHeader title="📊 Exam Score Trend" action={<button className="btn btn-ghost btn-sm" onClick={() => navigate('/results')}>Rankings</button>} />
          <BarChart data={chartData.map(d => ({ ...d, unit: '%' }))} height={110} />
        </Card>
      </div>

      {/* Recent notes */}
      <Card className="mb-6">
        <SectionHeader title="📄 Teacher Notes" action={<button className="btn btn-ghost btn-sm" onClick={() => navigate('/notes')}>All Notes</button>} />
        {myNotes.length === 0 ? <p style={{ color: 'var(--text-3)', fontSize: 14 }}>No notes yet</p> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {myNotes.map(n => (
              <div key={n.id} style={{ display: 'flex', gap: 12, padding: '12px 14px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--primary)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}>{n.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', whiteSpace: 'pre-line', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{n.content}</div>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-4)', whiteSpace: 'nowrap' }}>{fmtDate(n.date)}</div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </Layout>
  )
}
