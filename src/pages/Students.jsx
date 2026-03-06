import { useState } from 'react'
import Layout from '../components/Layout'
import { useStore, genId } from '../store'
import { Modal, Avatar, Badge, ProgressBar, SearchInput, Card, SectionHeader, StatCard, InfoRow, EmptyState, ConfirmDialog } from '../components/UI'
import { fmtDate, calcAttendancePct, calcAvgScore } from '../utils'
import toast from 'react-hot-toast'

function StudentProfileModal({ student, data, onClose }) {
  const { attendance, examResults, exams, posts, assignmentSubmissions, assignments } = data
  const myAtt = attendance.filter(a => a.studentId === student.id)
  const attPct = calcAttendancePct(attendance, student.id)
  const myResults = examResults.filter(r => r.studentId === student.id)
  const avgScore = calcAvgScore(examResults, student.id)
  const myPosts = posts.filter(p => p.authorId === student.id)
  const mySubs = assignmentSubmissions.filter(s => s.studentId === student.id)

  return (
    <Modal open title="Student Profile" icon="👤" onClose={onClose} size="modal-lg">
      {/* Profile hero */}
      <div style={{ background: 'var(--gradient)', borderRadius: 'var(--radius)', padding: 20, marginBottom: 20, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)' }} />
        <div className="flex items-center gap-4" style={{ position: 'relative' }}>
          <Avatar initials={student.avatar} size="xl" />
          <div style={{ color: 'white' }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: 4 }}>{student.name}</h2>
            <p style={{ opacity: 0.85, fontSize: 14, marginBottom: 6 }}>@{student.username} · Batch {student.batch} · {student.roll}</p>
            {student.bio && <p style={{ opacity: 0.75, fontSize: 13, fontStyle: 'italic' }}>"{student.bio}"</p>}
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid-4 mb-5">
        <div style={{ textAlign: 'center', padding: '12px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: 24, fontWeight: 900, fontFamily: 'var(--font-display)', color: attPct >= 75 ? 'var(--success)' : 'var(--danger)' }}>{attPct}%</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Attendance</div>
        </div>
        <div style={{ textAlign: 'center', padding: '12px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: 24, fontWeight: 900, fontFamily: 'var(--font-display)', color: 'var(--primary-light)' }}>{avgScore}%</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Avg. Score</div>
        </div>
        <div style={{ textAlign: 'center', padding: '12px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: 24, fontWeight: 900, fontFamily: 'var(--font-display)' }}>{mySubs.length}</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Submitted</div>
        </div>
        <div style={{ textAlign: 'center', padding: '12px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: 24, fontWeight: 900, fontFamily: 'var(--font-display)' }}>{myPosts.length}</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Posts</div>
        </div>
      </div>

      {/* Info grid */}
      <div className="grid-2 mb-5">
        <InfoRow label="📞 Phone" value={student.phone} />
        <InfoRow label="📧 Email" value={student.email} />
        <InfoRow label="🎂 Date of Birth" value={fmtDate(student.dob)} />
        <InfoRow label="📅 Joined" value={fmtDate(student.joinDate)} />
        <InfoRow label="👨‍👩‍👦 Guardian" value={student.guardian} />
        <InfoRow label="📞 Guardian Phone" value={student.guardianPhone} />
        <InfoRow label="🏠 Address" value={student.address} />
      </div>

      {/* Exam results */}
      {myResults.length > 0 && (
        <>
          <div className="divider" />
          <h4 style={{ fontWeight: 700, marginBottom: 12 }}>📝 Exam Results</h4>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Exam</th><th>Score</th><th>%</th><th>Feedback</th></tr></thead>
              <tbody>
                {myResults.map(r => {
                  const exam = exams.find(e => e.id === r.examId)
                  const pct = Math.round(r.score / r.total * 100)
                  return (
                    <tr key={r.id}>
                      <td style={{ fontSize: 13, fontWeight: 600 }}>{exam?.title || 'Unknown'}</td>
                      <td><b>{r.score}</b>/{r.total}</td>
                      <td><Badge variant={pct >= 75 ? 'success' : pct >= 50 ? 'warning' : 'danger'}>{pct}%</Badge></td>
                      <td style={{ fontSize: 12, color: 'var(--text-3)', maxWidth: 200 }}>{r.feedback || '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Attendance recent */}
      <div className="divider" />
      <h4 style={{ fontWeight: 700, marginBottom: 12 }}>📋 Recent Attendance</h4>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {myAtt.slice(-20).map(a => (
          <div key={a.id} title={`${fmtDate(a.date)}: ${a.status}`}
            style={{ width: 32, height: 32, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
              background: a.status === 'present' ? 'rgba(16,185,129,0.15)' : a.status === 'late' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
              border: `1px solid ${a.status === 'present' ? 'var(--success)' : a.status === 'late' ? 'var(--warning)' : 'var(--danger)'}` }}>
            {a.status === 'present' ? '✅' : a.status === 'late' ? '⏰' : '❌'}
          </div>
        ))}
        {myAtt.length === 0 && <span style={{ fontSize: 13, color: 'var(--text-3)' }}>No records</span>}
      </div>
    </Modal>
  )
}

function AddStudentModal({ onClose, batches }) {
  const { addItem } = useStore()
  const [form, setForm] = useState({ name: '', username: '', password: 'student123', roll: '', batch: batches[0] || '10A', phone: '', email: '', dob: '', guardian: '', guardianPhone: '', address: '', bio: '' })
  const f = (k) => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSubmit = () => {
    if (!form.name.trim() || !form.username.trim()) { toast.error('Name and username are required'); return }
    addItem('students', {
      id: genId(),
      avatar: form.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
      joinDate: new Date().toISOString().split('T')[0],
      ...form
    })
    toast.success(`${form.name} added successfully!`)
    onClose()
  }

  const fields = [
    ['name','Full Name','text'], ['username','Username','text'], ['password','Password','password'],
    ['roll','Roll Number','text'], ['phone','Phone Number','tel'], ['email','Email','email'],
    ['dob','Date of Birth','date'], ['guardian','Guardian Name','text'], ['guardianPhone','Guardian Phone','tel'],
    ['address','Address','text'],
  ]

  return (
    <Modal open title="Add New Student" icon="➕" onClose={onClose} size="modal-lg"
      footer={<><button className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={handleSubmit}>Add Student</button></>}>
      <div className="grid-2">
        {fields.map(([key, label, type]) => (
          <div key={key} className="input-wrap">
            <label className="input-label">{label}</label>
            <input className="input" type={type} value={form[key]} onChange={f(key)} placeholder={label} />
          </div>
        ))}
        <div className="input-wrap">
          <label className="input-label">Batch</label>
          <select className="input" value={form.batch} onChange={f('batch')}>
            {batches.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div className="input-wrap" style={{ gridColumn: 'span 2' }}>
          <label className="input-label">Bio (optional)</label>
          <input className="input" value={form.bio} onChange={f('bio')} placeholder="Short bio..." />
        </div>
      </div>
    </Modal>
  )
}

export default function StudentsPage() {
  const store = useStore()
  const { currentUser, students, attendance, examResults, removeItem } = store
  const [search, setSearch] = useState('')
  const [batchFilter, setBatchFilter] = useState('all')
  const [viewStudent, setViewStudent] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const myStudents = students.filter(s => currentUser.batches.includes(s.batch))
  const filtered = myStudents.filter(s => {
    const q = search.toLowerCase()
    return (batchFilter === 'all' || s.batch === batchFilter) &&
      (!q || s.name.toLowerCase().includes(q) || s.username.includes(q) || s.phone.includes(q) || s.roll.toLowerCase().includes(q) || s.email.toLowerCase().includes(q))
  })

  const handleDelete = (s) => {
    removeItem('students', s.id)
    toast.success(`${s.name} removed`)
    setConfirmDelete(null)
  }

  return (
    <Layout pageTitle="Students" pageSubtitle={`${myStudents.length} students across ${currentUser.batches.length} batches`}
      actions={<button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>+ Add Student</button>}>

      {/* Stats */}
      <div className="stats-grid mb-5">
        {currentUser.batches.map(b => {
          const count = students.filter(s => s.batch === b).length
          const avgAtt = count ? Math.round(students.filter(s => s.batch === b).reduce((sum, s) => sum + calcAttendancePct(attendance, s.id), 0) / count) : 0
          return <StatCard key={b} icon="📚" value={count} label={`Batch ${b}`} change={`${avgAtt}% avg`} changeUp={avgAtt >= 75} />
        })}
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5 flex-wrap">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name, username, phone, roll..." />
        <select className="input" style={{ width: 'auto', flexShrink: 0 }} value={batchFilter} onChange={e => setBatchFilter(e.target.value)}>
          <option value="all">All Batches</option>
          {currentUser.batches.map(b => <option key={b} value={b}>Batch {b}</option>)}
        </select>
      </div>

      {/* Table */}
      <Card>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Student</th><th>Batch</th><th>Roll No.</th><th>Phone</th><th>Attendance</th><th>Avg Score</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(s => {
                const attPct = calcAttendancePct(attendance, s.id)
                const avgSc = calcAvgScore(examResults, s.id)
                return (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <Avatar initials={s.avatar} size="sm" />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>@{s.username}</div>
                        </div>
                      </div>
                    </td>
                    <td><Badge variant="primary">{s.batch}</Badge></td>
                    <td style={{ color: 'var(--text-3)', fontSize: 13 }}>{s.roll}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-3)' }}>{s.phone}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div style={{ width: 56 }}><ProgressBar value={attPct} height="h2" /></div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: attPct >= 75 ? 'var(--success)' : 'var(--danger)' }}>{attPct}%</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: 13, fontWeight: 700, color: avgSc >= 75 ? 'var(--success)' : avgSc >= 50 ? 'var(--warning)' : avgSc === 0 ? 'var(--text-4)' : 'var(--danger)' }}>
                        {avgSc > 0 ? `${avgSc}%` : '—'}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <button className="btn btn-icon btn-icon-sm" title="View Profile" onClick={() => setViewStudent(s)}>👁️</button>
                        <button className="btn btn-icon btn-icon-sm" title="Delete" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }} onClick={() => setConfirmDelete(s)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={7}><EmptyState icon="🔍" title="No students found" desc="Try adjusting your search or filters" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {viewStudent && <StudentProfileModal student={viewStudent} data={store} onClose={() => setViewStudent(null)} />}
      {showAdd && <AddStudentModal onClose={() => setShowAdd(false)} batches={currentUser.batches} />}
      <ConfirmDialog open={!!confirmDelete} title="Remove Student"
        message={`Are you sure you want to remove ${confirmDelete?.name} from the system? This action cannot be undone.`}
        onConfirm={() => handleDelete(confirmDelete)} onCancel={() => setConfirmDelete(null)} />
    </Layout>
  )
}
