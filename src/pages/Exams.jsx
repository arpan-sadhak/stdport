import { useState, useEffect, useRef } from 'react'
import Layout from '../components/Layout'
import { useStore, genId } from '../store'
import { Modal, Card, Badge, TabBar, EmptyState, SectionHeader, Avatar } from '../components/UI'
import { fmtDate, fmtDateTime } from '../utils'
import toast from 'react-hot-toast'

// ─── Exam Taking (secure) ────────────────────────────────────
function ExamTakingPage({ exam, onDone }) {
  const { currentUser, addItem } = useStore()
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState(null)
  const [timeLeft, setTimeLeft] = useState(exam.duration * 60)
  const [currentQ, setCurrentQ] = useState(0)
  const submitRef = useRef(false)

  // Anti-screenshot / anti-copy CSS
  useEffect(() => {
    const style = document.createElement('style')
    style.id = 'exam-protection'
    style.textContent = `
      body { -webkit-user-select: none !important; user-select: none !important; }
      * { -webkit-touch-callout: none !important; }
    `
    document.head.appendChild(style)

    const blockCtx = e => e.preventDefault()
    const blockKey = e => {
      if (e.ctrlKey || e.metaKey) e.preventDefault()
      if (e.key === 'PrintScreen') e.preventDefault()
    }
    document.addEventListener('contextmenu', blockCtx)
    document.addEventListener('keydown', blockKey)
    document.addEventListener('copy', blockCtx)
    document.addEventListener('cut', blockCtx)

    return () => {
      document.getElementById('exam-protection')?.remove()
      document.removeEventListener('contextmenu', blockCtx)
      document.removeEventListener('keydown', blockKey)
      document.removeEventListener('copy', blockCtx)
      document.removeEventListener('cut', blockCtx)
    }
  }, [])

  // Timer
  useEffect(() => {
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(t); if (!submitRef.current) doSubmit(); return 0 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [])

  const doSubmit = () => {
    if (submitRef.current) return
    submitRef.current = true
    let score = 0
    exam.questions.forEach(q => {
      if (q.type === 'mcq' && answers[q.id] === q.correct) score += q.marks
    })
    const total = exam.questions.reduce((s, q) => s + q.marks, 0)
    const r = { id: genId(), examId: exam.id, studentId: currentUser.id, answers: { ...answers }, score, total, submittedAt: new Date().toISOString(), graded: false }
    addItem('examResults', r)
    setResult(r)
    setSubmitted(true)
    toast.success('Exam submitted!')
  }

  const mins = Math.floor(timeLeft / 60)
  const secs = timeLeft % 60
  const answered = Object.keys(answers).length

  if (submitted && result) {
    const pct = Math.round(result.score / result.total * 100)
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div style={{ textAlign: 'center', maxWidth: 420 }} className="animate-bounce-in">
          <div style={{ fontSize: 72, marginBottom: 16 }}>{pct >= 75 ? '🎉' : pct >= 50 ? '👍' : '📚'}</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 900, marginBottom: 8 }}>Exam Submitted!</h1>
          <p style={{ color: 'var(--text-3)', marginBottom: 32 }}>{exam.title}</p>
          <div style={{ fontSize: 72, fontWeight: 900, fontFamily: 'var(--font-display)', color: pct >= 75 ? 'var(--success)' : pct >= 50 ? 'var(--warning)' : 'var(--danger)', lineHeight: 1, marginBottom: 8 }}>{pct}%</div>
          <div style={{ fontSize: 18, color: 'var(--text-3)', marginBottom: 32 }}>{result.score} / {result.total} marks</div>
          <button className="btn btn-primary btn-lg" onClick={onDone}>← Back to Exams</button>
        </div>
      </div>
    )
  }

  const q = exam.questions[currentQ]
  const isLast = currentQ === exam.questions.length - 1

  return (
    <div className="exam-secure" style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Exam Header */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 16, position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>{exam.title}</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Q{currentQ + 1} of {exam.questions.length} · {answered} answered</div>
        </div>
        <div style={{ textAlign: 'center', padding: '8px 16px', background: timeLeft < 300 ? 'rgba(239,68,68,0.1)' : 'var(--surface-2)', borderRadius: 'var(--radius-sm)', border: `1px solid ${timeLeft < 300 ? 'var(--danger)' : 'var(--border)'}` }}>
          <div style={{ fontSize: 22, fontWeight: 900, fontFamily: 'var(--font-display)', color: timeLeft < 300 ? 'var(--danger)' : 'var(--text)' }}>
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-3)' }}>remaining</div>
        </div>
        <button className="btn btn-primary" onClick={doSubmit}>Submit Exam</button>
      </div>

      <div style={{ flex: 1, padding: 20, maxWidth: 780, width: '100%', margin: '0 auto' }}>
        {/* Progress dots */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 24, flexWrap: 'wrap' }}>
          {exam.questions.map((q, i) => (
            <button key={q.id} onClick={() => setCurrentQ(i)}
              style={{ width: 32, height: 32, borderRadius: 7, border: `2px solid ${currentQ === i ? 'var(--primary)' : answers[q.id] ? 'var(--success)' : 'var(--border)'}`,
                background: currentQ === i ? 'var(--primary)' : answers[q.id] ? 'rgba(16,185,129,0.15)' : 'var(--surface-2)',
                color: currentQ === i ? 'white' : 'var(--text-3)', fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'var(--transition)' }}>
              {i + 1}
            </button>
          ))}
        </div>

        {/* Question */}
        <Card className="mb-5">
          <div style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
            <div style={{ width: 34, height: 34, background: 'var(--gradient)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 14, flexShrink: 0 }}>
              {currentQ + 1}
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: 16, lineHeight: 1.6, marginBottom: 6 }}>{q.text}</p>
              <Badge variant="neutral">{q.marks} mark{q.marks > 1 ? 's' : ''}</Badge>
            </div>
          </div>

          {q.type === 'mcq' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {q.options.map(opt => (
                <label key={opt}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', borderRadius: 'var(--radius-sm)',
                    border: `2px solid ${answers[q.id] === opt ? 'var(--primary)' : 'var(--border)'}`,
                    background: answers[q.id] === opt ? 'rgba(99,102,241,0.08)' : 'var(--surface-2)',
                    cursor: 'pointer', transition: 'var(--transition)', userSelect: 'none' }}>
                  <input type="radio" name={`q_${q.id}`} value={opt} checked={answers[q.id] === opt}
                    onChange={() => setAnswers(p => ({ ...p, [q.id]: opt }))}
                    style={{ accentColor: 'var(--primary)', width: 17, height: 17, flexShrink: 0 }} />
                  <span style={{ fontSize: 15 }}>{opt}</span>
                </label>
              ))}
            </div>
          ) : (
            <textarea className="input" placeholder="Type your answer here..." rows={5}
              value={answers[q.id] || ''} onChange={e => setAnswers(p => ({ ...p, [q.id]: e.target.value }))}
              style={{ userSelect: 'text', WebkitUserSelect: 'text' }} />
          )}
        </Card>

        {/* Nav */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
          <button className="btn btn-secondary" onClick={() => setCurrentQ(Math.max(0, currentQ - 1))} disabled={currentQ === 0}>← Previous</button>
          {isLast
            ? <button className="btn btn-primary" onClick={doSubmit}>Submit Exam 🎯</button>
            : <button className="btn btn-primary" onClick={() => setCurrentQ(currentQ + 1)}>Next →</button>}
        </div>
      </div>
    </div>
  )
}

// ─── Create Exam Modal ────────────────────────────────────────
function CreateExamModal({ onClose }) {
  const { currentUser, addItem } = useStore()
  const [step, setStep] = useState(1)
  const [meta, setMeta] = useState({ title: '', batch: currentUser.batches[0] || '', deadline: '', duration: '60', status: 'active' })
  const [questions, setQuestions] = useState([])
  const [qForm, setQForm] = useState({ type: 'mcq', text: '', options: ['', '', '', ''], correct: '', marks: 2 })
  const qf = k => e => setQForm(p => ({ ...p, [k]: e.target.value }))

  const addQ = () => {
    if (!qForm.text.trim()) { toast.error('Question text required'); return }
    setQuestions(p => [...p, { id: genId(), ...qForm, options: qForm.type === 'mcq' ? qForm.options.filter(Boolean) : [] }])
    setQForm({ type: qForm.type, text: '', options: ['', '', '', ''], correct: '', marks: 2 })
    toast.success('Question added!')
  }

  const handleCreate = () => {
    if (!meta.title) { toast.error('Title required'); return }
    if (questions.length === 0) { toast.error('Add at least one question'); return }
    addItem('exams', { id: genId(), ...meta, teacherId: currentUser.id, createdAt: new Date().toISOString().split('T')[0], questions })
    toast.success('Exam created!')
    onClose()
  }

  return (
    <Modal open title={`Create Exam — Step ${step}/2`} icon="📝" onClose={onClose} size="modal-lg"
      footer={step === 1
        ? <><button className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!meta.title} onClick={() => setStep(2)}>Next: Questions →</button></>
        : <><button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button><button className="btn btn-primary" onClick={handleCreate}>Create Exam 🎯</button></>}>

      {step === 1 ? (
        <div className="grid-2">
          <div className="input-wrap" style={{ gridColumn: 'span 2' }}>
            <label className="input-label">Exam Title</label>
            <input className="input" value={meta.title} onChange={e => setMeta(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Mid-Term Mathematics" />
          </div>
          <div className="input-wrap">
            <label className="input-label">Batch</label>
            <select className="input" value={meta.batch} onChange={e => setMeta(p => ({ ...p, batch: e.target.value }))}>
              {currentUser.batches.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div className="input-wrap">
            <label className="input-label">Duration (minutes)</label>
            <input className="input" type="number" value={meta.duration} onChange={e => setMeta(p => ({ ...p, duration: e.target.value }))} />
          </div>
          <div className="input-wrap" style={{ gridColumn: 'span 2' }}>
            <label className="input-label">Deadline</label>
            <input className="input" type="datetime-local" value={meta.deadline} onChange={e => setMeta(p => ({ ...p, deadline: e.target.value }))} />
          </div>
        </div>
      ) : (
        <div>
          {/* Add question form */}
          <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: 16, marginBottom: 20 }}>
            <h4 style={{ fontWeight: 700, marginBottom: 14 }}>Add Question</h4>
            <div className="grid-2">
              <div className="input-wrap">
                <label className="input-label">Type</label>
                <select className="input" value={qForm.type} onChange={qf('type')}>
                  <option value="mcq">Multiple Choice (MCQ)</option>
                  <option value="short">Short Answer</option>
                </select>
              </div>
              <div className="input-wrap">
                <label className="input-label">Marks</label>
                <input className="input" type="number" min={1} value={qForm.marks} onChange={qf('marks')} />
              </div>
              <div className="input-wrap" style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Question Text</label>
                <textarea className="input" value={qForm.text} onChange={qf('text')} placeholder="Enter your question here..." rows={2} />
              </div>
              {qForm.type === 'mcq' && (
                <>
                  {qForm.options.map((opt, i) => (
                    <div key={i} className="input-wrap">
                      <label className="input-label">Option {i + 1}</label>
                      <input className="input" value={opt} onChange={e => setQForm(p => ({ ...p, options: p.options.map((o, j) => j === i ? e.target.value : o) }))} placeholder={`Option ${i + 1}`} />
                    </div>
                  ))}
                  <div className="input-wrap" style={{ gridColumn: 'span 2' }}>
                    <label className="input-label">Correct Answer (exact text of correct option)</label>
                    <input className="input" value={qForm.correct} onChange={qf('correct')} placeholder="Type the exact correct answer" />
                  </div>
                </>
              )}
            </div>
            <button className="btn btn-success btn-sm" onClick={addQ}>+ Add Question</button>
          </div>

          {/* Question list */}
          <h4 style={{ fontWeight: 700, marginBottom: 10 }}>Questions ({questions.length})</h4>
          {questions.length === 0 ? <p style={{ color: 'var(--text-3)', fontSize: 13 }}>No questions yet. Add questions above.</p> : (
            questions.map((q, i) => (
              <div key={q.id} style={{ display: 'flex', gap: 10, padding: '10px 14px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', marginBottom: 8, border: '1px solid var(--border)' }}>
                <span style={{ fontWeight: 800, color: 'var(--primary-light)', fontSize: 13, minWidth: 24 }}>Q{i + 1}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{q.text}</p>
                  <div className="flex gap-2">
                    <Badge variant={q.type === 'mcq' ? 'primary' : 'neutral'}>{q.type === 'mcq' ? '⊙ MCQ' : '✏️ Short'}</Badge>
                    <Badge variant="neutral">{q.marks} mark{q.marks > 1 ? 's' : ''}</Badge>
                    {q.type === 'mcq' && <Badge variant="success">✅ {q.correct}</Badge>}
                  </div>
                </div>
                <button className="btn btn-icon btn-icon-sm" onClick={() => setQuestions(p => p.filter((_, j) => j !== i))}>🗑️</button>
              </div>
            ))
          )}
          <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--text-3)' }}>
            Total marks: <b style={{ color: 'var(--text)' }}>{questions.reduce((s, q) => s + Number(q.marks), 0)}</b>
          </div>
        </div>
      )}
    </Modal>
  )
}

// ─── Exam Results Modal (Teacher) ────────────────────────────
function ExamResultsModal({ exam, onClose }) {
  const { students, examResults, updateItem } = useStore()
  const batchStudents = students.filter(s => s.batch === exam.batch)
  const results = examResults.filter(r => r.examId === exam.id)
  const [viewAnswers, setViewAnswers] = useState(null)
  const [gradeForm, setGradeForm] = useState({ score: '', feedback: '' })

  const handleGrade = (resultId) => {
    if (!gradeForm.score) { toast.error('Score required'); return }
    updateItem('examResults', resultId, { score: Number(gradeForm.score), feedback: gradeForm.feedback, graded: true })
    toast.success('Grade saved!')
    setViewAnswers(null)
  }

  return (
    <Modal open title={`Results: ${exam.title}`} icon="📊" onClose={onClose} size="modal-lg">
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Student</th><th>Score</th><th>%</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {batchStudents.map(s => {
              const r = results.find(x => x.studentId === s.id)
              const pct = r ? Math.round(r.score / r.total * 100) : null
              return (
                <tr key={s.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 12 }}>{s.avatar}</div>
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</span>
                    </div>
                  </td>
                  <td>{r ? `${r.score}/${r.total}` : <span style={{ color: 'var(--text-4)' }}>—</span>}</td>
                  <td>{pct != null ? <Badge variant={pct >= 75 ? 'success' : pct >= 50 ? 'warning' : 'danger'}>{pct}%</Badge> : '—'}</td>
                  <td>
                    {r ? <Badge variant={r.graded ? 'success' : 'warning'}>{r.graded ? '✅ Graded' : '⏳ Pending'}</Badge> : <Badge variant="neutral">Not submitted</Badge>}
                  </td>
                  <td>
                    {r && <button className="btn btn-secondary btn-sm" onClick={() => { setViewAnswers(r); setGradeForm({ score: r.score, feedback: r.feedback || '' }) }}>View</button>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {viewAnswers && (
        <div style={{ marginTop: 20, padding: 16, background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
          <div style={{ fontWeight: 700, marginBottom: 12 }}>📝 Answers</div>
          {exam.questions.map((q, i) => (
            <div key={q.id} style={{ marginBottom: 10, padding: '10px 14px', background: 'var(--surface)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Q{i + 1}: {q.text}</div>
              <div style={{ fontSize: 13, color: 'var(--text-3)' }}>Answer: <b style={{ color: 'var(--text)' }}>{viewAnswers.answers[q.id] || '(no answer)'}</b></div>
              {q.type === 'mcq' && <div style={{ fontSize: 12, color: viewAnswers.answers[q.id] === q.correct ? 'var(--success)' : 'var(--danger)' }}>
                {viewAnswers.answers[q.id] === q.correct ? '✅ Correct' : `❌ Correct: ${q.correct}`}
              </div>}
            </div>
          ))}
          <div className="grid-2 mt-4">
            <div className="input-wrap" style={{ margin: 0 }}>
              <label className="input-label">Score</label>
              <input className="input" type="number" value={gradeForm.score} onChange={e => setGradeForm(p => ({ ...p, score: e.target.value }))} />
            </div>
            <div className="input-wrap" style={{ margin: 0 }}>
              <label className="input-label">Feedback</label>
              <input className="input" value={gradeForm.feedback} onChange={e => setGradeForm(p => ({ ...p, feedback: e.target.value }))} placeholder="Optional feedback..." />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button className="btn btn-primary" onClick={() => handleGrade(viewAnswers.id)}>💾 Save Grade</button>
            <button className="btn btn-secondary" onClick={() => setViewAnswers(null)}>Close</button>
          </div>
        </div>
      )}
    </Modal>
  )
}

// ─── Main Exams Page ─────────────────────────────────────────
export default function ExamsPage() {
  const { currentUser, currentRole, exams, examResults, students } = useStore()
  const [tab, setTab] = useState(currentRole === 'teacher' ? 'manage' : 'available')
  const [showCreate, setShowCreate] = useState(false)
  const [takingExam, setTakingExam] = useState(null)
  const [viewResults, setViewResults] = useState(null)

  if (takingExam) return <ExamTakingPage exam={takingExam} onDone={() => setTakingExam(null)} />

  const myExams = currentRole === 'teacher'
    ? exams.filter(e => e.teacherId === currentUser.id)
    : exams.filter(e => e.batch === currentUser.batch)

  const completedIds = new Set(examResults.filter(r => r.studentId === currentUser.id).map(r => r.examId))
  const pendingExams = myExams.filter(e => !completedIds.has(e.id))
  const completedExams = myExams.filter(e => completedIds.has(e.id))

  const tabs = currentRole === 'teacher'
    ? [{ id: 'manage', icon: '📋', label: 'All Exams', count: myExams.length }]
    : [
        { id: 'available', icon: '📝', label: 'Available', count: pendingExams.length },
        { id: 'completed', icon: '✅', label: 'Completed', count: completedExams.length },
      ]

  return (
    <Layout pageTitle="Exams & Quizzes" pageSubtitle={currentRole === 'teacher' ? `${myExams.length} exams created` : `${pendingExams.length} pending`}
      actions={currentRole === 'teacher' && <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>+ Create Exam</button>}>

      <TabBar tabs={tabs} active={tab} onChange={setTab} />

      {/* Teacher: manage view */}
      {currentRole === 'teacher' && tab === 'manage' && (
        myExams.length === 0
          ? <EmptyState icon="📝" title="No exams yet" desc="Create your first exam to get started"
              action={<button className="btn btn-primary" onClick={() => setShowCreate(true)}>Create Exam</button>} />
          : <div className="grid-auto-md">
              {myExams.map(e => {
                const subs = examResults.filter(r => r.examId === e.id)
                const batchCount = students.filter(s => s.batch === e.batch).length
                const pct = batchCount ? Math.round(subs.length / batchCount * 100) : 0
                return (
                  <Card key={e.id} hover>
                    <div className="flex justify-between mb-3">
                      <Badge variant={e.status === 'active' ? 'success' : 'neutral'}>{e.status}</Badge>
                      <Badge variant="primary">Batch {e.batch}</Badge>
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{e.title}</h3>
                    <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 14, lineHeight: 1.7 }}>
                      📌 {e.questions.length} questions · ⏱ {e.duration} min<br />
                      📅 Due: {fmtDate(e.deadline)}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                      <span style={{ fontSize: 12, color: 'var(--text-3)', flex: 1 }}>{subs.length}/{batchCount} submitted</span>
                      <div style={{ width: 60, marginRight: 8 }}><div className="progress progress-h2"><div className="progress-bar" style={{ width: `${pct}%` }} /></div></div>
                      <button className="btn btn-secondary btn-sm" onClick={() => setViewResults(e)}>Results</button>
                    </div>
                  </Card>
                )
              })}
            </div>
      )}

      {/* Student: available */}
      {currentRole === 'student' && tab === 'available' && (
        pendingExams.length === 0
          ? <EmptyState icon="🎉" title="No pending exams!" desc="You're all caught up." />
          : <div className="grid-auto-md">
              {pendingExams.map(e => (
                <Card key={e.id} hover>
                  <Badge variant={e.status === 'active' ? 'success' : 'neutral'} className="mb-3">{e.status}</Badge>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{e.title}</h3>
                  <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 16, lineHeight: 1.7 }}>
                    📌 {e.questions.length} questions · ⏱ {e.duration} min · 📅 Due {fmtDate(e.deadline)}<br />
                    🎯 Total marks: {e.questions.reduce((s, q) => s + q.marks, 0)}
                  </div>
                  <button className="btn btn-primary" onClick={() => setTakingExam(e)}>Start Exam →</button>
                </Card>
              ))}
            </div>
      )}

      {/* Student: completed */}
      {currentRole === 'student' && tab === 'completed' && (
        completedExams.length === 0
          ? <EmptyState icon="📝" title="No completed exams yet" />
          : <div className="grid-auto-md">
              {completedExams.map(e => {
                const r = examResults.find(x => x.examId === e.id && x.studentId === currentUser.id)
                const pct = r ? Math.round(r.score / r.total * 100) : 0
                return (
                  <Card key={e.id}>
                    <Badge variant="success" className="mb-3">✅ Completed</Badge>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, marginBottom: 16 }}>{e.title}</h3>
                    <div style={{ fontSize: 48, fontWeight: 900, fontFamily: 'var(--font-display)', color: pct >= 75 ? 'var(--success)' : pct >= 50 ? 'var(--warning)' : 'var(--danger)', lineHeight: 1, marginBottom: 4 }}>{pct}%</div>
                    <div style={{ fontSize: 14, color: 'var(--text-3)', marginBottom: 10 }}>{r?.score}/{r?.total} marks · {fmtDateTime(r?.submittedAt)}</div>
                    {r?.feedback && <div style={{ fontSize: 13, color: 'var(--text-3)', padding: '8px 12px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--primary)', fontStyle: 'italic' }}>💬 {r.feedback}</div>}
                  </Card>
                )
              })}
            </div>
      )}

      {showCreate && <CreateExamModal onClose={() => setShowCreate(false)} />}
      {viewResults && <ExamResultsModal exam={viewResults} onClose={() => setViewResults(null)} />}
    </Layout>
  )
}
