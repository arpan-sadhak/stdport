import { useState } from 'react'
import Layout from '../components/Layout'
import { useStore, genId } from '../store'
import { Modal, Card, Badge, Avatar, EmptyState, TabBar, SectionHeader, ProgressBar, InfoRow } from '../components/UI'
import { fmtDate, fmtDateTime, timeAgo, fileIcon, getBatchRank, calcAvgScore } from '../utils'
import toast from 'react-hot-toast'
import { BarChart, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Bar, Line, CartesianGrid } from 'recharts'

// =====================================================================
// NOTES & FILES
// =====================================================================
export function NotesPage() {
  const { currentUser, currentRole, notes, teachers, addItem } = useStore()
  const [batchFilter, setBatchFilter] = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', batch: currentRole === 'teacher' ? (currentUser.batches[0] || '') : currentUser.batch, fileName: '' })
  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const visibleNotes = currentRole === 'teacher'
    ? notes.filter(n => currentUser.batches.includes(n.batch))
    : notes.filter(n => n.batch === currentUser.batch)

  const filtered = batchFilter === 'all' ? visibleNotes : visibleNotes.filter(n => n.batch === batchFilter)

  const batches = currentRole === 'teacher' ? currentUser.batches : [currentUser.batch]

  const handleAdd = () => {
    if (!form.title.trim() || !form.content.trim()) { toast.error('Title and content required'); return }
    addItem('notes', { id: genId(), ...form, teacherId: currentUser.id, date: new Date().toISOString().split('T')[0] })
    toast.success('Note posted!')
    setShowAdd(false)
    setForm({ title: '', content: '', batch: currentUser.batches?.[0] || currentUser.batch, fileName: '' })
  }

  return (
    <Layout pageTitle="Notes & Files" pageSubtitle={`${filtered.length} notes`}
      actions={currentRole === 'teacher' && <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>+ Post Note</button>}>

      {/* Batch filter pills */}
      <div className="tab-bar mb-5">
        <button className={`tab-pill ${batchFilter === 'all' ? 'active' : ''}`} onClick={() => setBatchFilter('all')}>All</button>
        {batches.map(b => <button key={b} className={`tab-pill ${batchFilter === b ? 'active' : ''}`} onClick={() => setBatchFilter(b)}>Batch {b}</button>)}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="📄" title="No notes yet"
          action={currentRole === 'teacher' && <button className="btn btn-primary" onClick={() => setShowAdd(true)}>Post First Note</button>} />
      ) : (
        <div className="grid-auto-md">
          {filtered.map(n => {
            const teacher = teachers.find(t => t.id === n.teacherId)
            return (
              <Card key={n.id} hover>
                <div className="flex justify-between items-start mb-3">
                  <Badge variant="primary">Batch {n.batch}</Badge>
                  <span style={{ fontSize: 11, color: 'var(--text-4)' }}>{fmtDate(n.date)}</span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>📄 {n.title}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-3)', lineHeight: 1.7, whiteSpace: 'pre-line', marginBottom: 14, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical' }}>{n.content}</p>
                {n.fileName && (
                  <div className="flex items-center gap-2" style={{ padding: '8px 12px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', marginBottom: 12, cursor: 'pointer' }}>
                    <span>{fileIcon(n.fileName)}</span>
                    <span style={{ fontSize: 13, color: 'var(--primary-light)', fontWeight: 500 }}>{n.fileName}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-4)' }}>↓ Download</span>
                  </div>
                )}
                {teacher && (
                  <div className="flex items-center gap-2" style={{ paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                    <Avatar initials={teacher.avatar} size="xs" />
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{teacher.name} · {teacher.subject}</span>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Post Note / Share File" icon="📄"
        footer={<><button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button><button className="btn btn-primary" onClick={handleAdd}>Post Note</button></>}>
        <div className="input-wrap"><label className="input-label">Title</label><input className="input" value={form.title} onChange={f('title')} placeholder="Note title..." /></div>
        <div className="input-wrap"><label className="input-label">Content</label><textarea className="input" rows={6} value={form.content} onChange={f('content')} placeholder="Write your note here..." /></div>
        {currentRole === 'teacher' && (
          <div className="input-wrap">
            <label className="input-label">Batch</label>
            <select className="input" value={form.batch} onChange={f('batch')}>
              {currentUser.batches.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
        )}
        <div className="input-wrap"><label className="input-label">Attached File Name (optional)</label><input className="input" value={form.fileName} onChange={f('fileName')} placeholder="e.g. chapter5_notes.pdf" /></div>
      </Modal>
    </Layout>
  )
}

// =====================================================================
// ASSIGNMENTS
// =====================================================================
export function AssignmentsPage() {
  const { currentUser, currentRole, assignments, assignmentSubmissions, students, teachers, addItem } = useStore()
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', batch: currentRole === 'teacher' ? (currentUser.batches[0] || '') : '', deadline: '', maxMarks: 20 })
  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const myAssignments = currentRole === 'teacher'
    ? assignments.filter(a => a.teacherId === currentUser.id)
    : assignments.filter(a => a.batch === currentUser.batch)

  const handleCreate = () => {
    if (!form.title) { toast.error('Title required'); return }
    addItem('assignments', { id: genId(), ...form, maxMarks: Number(form.maxMarks), teacherId: currentUser.id, createdAt: new Date().toISOString().split('T')[0] })
    toast.success('Assignment created!'); setShowAdd(false)
    setForm({ title: '', description: '', batch: currentUser.batches?.[0] || '', deadline: '', maxMarks: 20 })
  }

  const handleSubmit = (assignmentId) => {
    addItem('assignmentSubmissions', { id: genId(), assignmentId, studentId: currentUser.id, submittedAt: new Date().toISOString(), fileName: 'submission.pdf' })
    toast.success('Assignment submitted!')
  }

  return (
    <Layout pageTitle="Assignments" pageSubtitle={`${myAssignments.length} assignments`}
      actions={currentRole === 'teacher' && <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>+ Create</button>}>

      {myAssignments.length === 0
        ? <EmptyState icon="📚" title="No assignments yet"
            action={currentRole === 'teacher' && <button className="btn btn-primary" onClick={() => setShowAdd(true)}>Create Assignment</button>} />
        : <div className="grid-auto-md">
            {myAssignments.map(a => {
              const subs = assignmentSubmissions.filter(s => s.assignmentId === a.id)
              const mySub = currentRole === 'student' && subs.find(s => s.studentId === currentUser.id)
              const batchCount = students.filter(s => s.batch === a.batch).length
              const teacher = teachers.find(t => t.id === a.teacherId)
              const isOverdue = a.deadline && new Date(a.deadline) < new Date()
              return (
                <Card key={a.id} hover>
                  <div className="flex justify-between mb-3">
                    <Badge variant="primary">Batch {a.batch}</Badge>
                    <Badge variant={isOverdue ? 'danger' : 'success'}>{isOverdue ? 'Overdue' : 'Active'}</Badge>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 8 }}>📚 {a.title}</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-3)', lineHeight: 1.7, marginBottom: 14 }}>{a.description}</p>
                  <div className="flex gap-3 mb-4" style={{ fontSize: 12, color: 'var(--text-3)' }}>
                    <span>🗓 {fmtDate(a.deadline)}</span>
                    <span>⭐ {a.maxMarks} marks</span>
                  </div>
                  {currentRole === 'teacher' ? (
                    <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                      <div className="flex justify-between items-center mb-2">
                        <span style={{ fontSize: 13, color: 'var(--text-3)' }}>{subs.length}/{batchCount} submitted</span>
                        <span style={{ fontSize: 12, fontWeight: 700 }}>{batchCount ? Math.round(subs.length / batchCount * 100) : 0}%</span>
                      </div>
                      <ProgressBar value={batchCount ? (subs.length / batchCount) * 100 : 0} height="h2" />
                    </div>
                  ) : (
                    <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                      {mySub ? (
                        <div>
                          <Badge variant="success">✅ Submitted</Badge>
                          {mySub.marks != null && <span style={{ marginLeft: 10, fontWeight: 700 }}>{mySub.marks}/{a.maxMarks}</span>}
                          {mySub.feedback && <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 6, fontStyle: 'italic' }}>💬 {mySub.feedback}</p>}
                        </div>
                      ) : (
                        <button className="btn btn-primary btn-sm" onClick={() => handleSubmit(a.id)}>Submit Assignment</button>
                      )}
                    </div>
                  )}
                  {teacher && <div style={{ fontSize: 12, color: 'var(--text-4)', marginTop: 10 }}>👨‍🏫 {teacher.name}</div>}
                </Card>
              )
            })}
          </div>
      }

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Create Assignment" icon="📚"
        footer={<><button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button><button className="btn btn-primary" onClick={handleCreate}>Create</button></>}>
        <div className="input-wrap"><label className="input-label">Title</label><input className="input" value={form.title} onChange={f('title')} placeholder="Assignment title..." /></div>
        <div className="input-wrap"><label className="input-label">Description</label><textarea className="input" rows={3} value={form.description} onChange={f('description')} placeholder="Details, instructions..." /></div>
        <div className="grid-2">
          <div className="input-wrap"><label className="input-label">Batch</label><select className="input" value={form.batch} onChange={f('batch')}>{currentUser.batches?.map(b => <option key={b} value={b}>{b}</option>)}</select></div>
          <div className="input-wrap"><label className="input-label">Deadline</label><input className="input" type="date" value={form.deadline} onChange={f('deadline')} /></div>
          <div className="input-wrap"><label className="input-label">Max Marks</label><input className="input" type="number" value={form.maxMarks} onChange={f('maxMarks')} /></div>
        </div>
      </Modal>
    </Layout>
  )
}

// =====================================================================
// RESULTS (Student)
// =====================================================================
export function ResultsPage() {
  const { currentUser, students, exams, examResults } = useStore()
  const batchStudents = students.filter(s => s.batch === currentUser.batch)
  const myResults = examResults.filter(r => r.studentId === currentUser.id)
  const avgScore = calcAvgScore(examResults, currentUser.id)
  const rank = getBatchRank(batchStudents, examResults, currentUser.id)

  // Leaderboard
  const leaderboard = batchStudents.map(s => ({
    student: s,
    avg: (() => {
      const r = examResults.filter(x => x.studentId === s.id)
      return r.length ? Math.round(r.reduce((sum, x) => sum + x.score / x.total * 100, 0) / r.length) : 0
    })()
  })).sort((a, b) => b.avg - a.avg)

  // Chart data
  const chartData = myResults.map(r => {
    const exam = exams.find(e => e.id === r.examId)
    return { name: exam?.title?.split(' ')[0] || 'Exam', score: Math.round(r.score / r.total * 100) }
  })

  return (
    <Layout pageTitle="Results & Rankings" pageSubtitle={`Batch ${currentUser.batch} · Rank #${rank || '—'}`}>
      <div className="stats-grid mb-6">
        <div className="stat-card">
          <div className="stat-card-icon">🏆</div>
          <div className="stat-card-value" style={{ color: 'var(--warning)' }}>#{rank || '—'}</div>
          <div className="stat-card-label">Batch Rank</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">📊</div>
          <div className="stat-card-value">{avgScore}%</div>
          <div className="stat-card-label">Average Score</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">📝</div>
          <div className="stat-card-value">{myResults.length}</div>
          <div className="stat-card-label">Exams Taken</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">👥</div>
          <div className="stat-card-value">{batchStudents.length}</div>
          <div className="stat-card-label">Batchmates</div>
        </div>
      </div>

      <div className="grid-2 mb-6">
        {/* Score chart */}
        <Card>
          <SectionHeader title="📈 Score Trend" />
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }} />
                <Bar dataKey="score" fill="url(#scoreGrad)" radius={[4, 4, 0, 0]} />
                <defs><linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" /><stop offset="100%" stopColor="var(--accent)" /></linearGradient></defs>
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--text-3)', fontSize: 13 }}>No exam results yet</p>}
        </Card>

        {/* Leaderboard */}
        <Card>
          <SectionHeader title="🏆 Batch Leaderboard" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {leaderboard.slice(0, 8).map(({ student, avg }, i) => (
              <div key={student.id}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: student.id === currentUser.id ? 'rgba(99,102,241,0.08)' : 'transparent', border: student.id === currentUser.id ? '1px solid var(--primary)' : '1px solid transparent', transition: 'var(--transition)' }}>
                <span style={{ width: 24, fontWeight: 900, fontFamily: 'var(--font-display)', fontSize: 16, textAlign: 'center' }}
                  className={i === 0 ? 'rank-1' : i === 1 ? 'rank-2' : i === 2 ? 'rank-3' : ''}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                </span>
                <Avatar initials={student.avatar} size="xs" />
                <span style={{ flex: 1, fontSize: 13, fontWeight: student.id === currentUser.id ? 700 : 500 }}>
                  {student.name}{student.id === currentUser.id ? ' 👈' : ''}
                </span>
                <span style={{ fontWeight: 700, fontSize: 13, color: avg >= 75 ? 'var(--success)' : avg >= 50 ? 'var(--warning)' : 'var(--danger)' }}>{avg}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Detailed results */}
      <Card>
        <SectionHeader title="📋 My Results" />
        {myResults.length === 0 ? <p style={{ color: 'var(--text-3)', fontSize: 14 }}>No results yet</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Exam</th><th>Score</th><th>Percentage</th><th>Batch Rank</th><th>Feedback</th></tr></thead>
              <tbody>
                {myResults.map(r => {
                  const exam = exams.find(e => e.id === r.examId)
                  const pct = Math.round(r.score / r.total * 100)
                  // Calc rank for this exam
                  const allForExam = examResults.filter(x => x.examId === r.examId).sort((a, b) => b.score - a.score)
                  const examRank = allForExam.findIndex(x => x.studentId === currentUser.id) + 1
                  return (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600, fontSize: 14 }}>{exam?.title || '—'}</td>
                      <td><b>{r.score}</b>/{r.total}</td>
                      <td><Badge variant={pct >= 75 ? 'success' : pct >= 50 ? 'warning' : 'danger'}>{pct}%</Badge></td>
                      <td><span style={{ fontWeight: 700 }}>#{examRank || '—'}</span></td>
                      <td style={{ fontSize: 12, color: 'var(--text-3)', maxWidth: 200 }}>{r.feedback || '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </Layout>
  )
}

// =====================================================================
// COMMUNITY FEED
// =====================================================================
export function FeedPage() {
  const { currentUser, currentRole, posts, teachers, students, togglePostLike, addComment, addItem } = useStore()
  const [showCreate, setShowCreate] = useState(false)
  const [newPost, setNewPost] = useState({ content: '', type: 'post' })
  const [commentText, setCommentText] = useState({})
  const [viewProfile, setViewProfile] = useState(null)
  const [expandComments, setExpandComments] = useState({})

  const getAuthor = (id, type) => type === 'teacher' ? teachers.find(t => t.id === id) : students.find(s => s.id === id)

  const sortedPosts = [...posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  const handlePost = () => {
    if (!newPost.content.trim()) { toast.error('Write something first!'); return }
    addItem('posts', { id: genId(), authorId: currentUser.id, authorType: currentRole, content: newPost.content, type: newPost.type, likes: [], comments: [], createdAt: new Date().toISOString() })
    setNewPost({ content: '', type: 'post' })
    setShowCreate(false)
    toast.success('Posted!')
  }

  const handleComment = (postId) => {
    const text = commentText[postId]?.trim()
    if (!text) return
    addComment(postId, { id: genId(), authorId: currentUser.id, authorType: currentRole, text, createdAt: new Date().toISOString() })
    setCommentText(p => ({ ...p, [postId]: '' }))
  }

  const typeConfig = { post: { icon: '💬', label: 'Post', color: 'neutral' }, achievement: { icon: '🏆', label: 'Achievement', color: 'warning' }, question: { icon: '❓', label: 'Question', color: 'primary' } }

  return (
    <Layout pageTitle="Community Feed 🌐" pageSubtitle="Share achievements & ask questions"
      actions={<button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>+ Post</button>}>

      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        {/* Create post prompt */}
        <div className="post-card mb-5" style={{ cursor: 'pointer' }} onClick={() => setShowCreate(true)}>
          <div className="flex items-center gap-3">
            <Avatar initials={currentUser.avatar} size="md" />
            <div style={{ flex: 1, padding: '10px 14px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', color: 'var(--text-4)', fontSize: 14 }}>
              What's on your mind, {currentUser.name.split(' ')[0]}?
            </div>
            <button className="btn btn-primary btn-sm">Post</button>
          </div>
          <div className="flex gap-2 mt-3">
            {Object.entries(typeConfig).map(([type, cfg]) => (
              <button key={type} className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); setNewPost({ content: '', type }); setShowCreate(true) }}>
                {cfg.icon} {cfg.label}
              </button>
            ))}
          </div>
        </div>

        {sortedPosts.map(post => {
          const author = getAuthor(post.authorId, post.authorType)
          if (!author) return null
          const isLiked = post.likes.includes(currentUser.id)
          const cfg = typeConfig[post.type] || typeConfig.post
          const showAllComments = expandComments[post.id]
          const visibleComments = showAllComments ? post.comments : post.comments.slice(-2)

          return (
            <div key={post.id} className="post-card">
              {/* Author */}
              <div className="flex items-center gap-3 mb-3">
                <div style={{ cursor: 'pointer' }} onClick={() => setViewProfile({ person: author, type: post.authorType })}>
                  <Avatar initials={author.avatar} size="md" />
                </div>
                <div style={{ flex: 1 }}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span style={{ fontWeight: 700, cursor: 'pointer' }} onClick={() => setViewProfile({ person: author, type: post.authorType })}>{author.name}</span>
                    {post.authorType === 'teacher' && <Badge variant="primary">👨‍🏫 Teacher</Badge>}
                    <Badge variant={cfg.color}>{cfg.icon} {cfg.label}</Badge>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-4)' }}>@{author.username} · {timeAgo(post.createdAt)}</div>
                </div>
              </div>

              {/* Content */}
              <p style={{ fontSize: 15, lineHeight: 1.75, marginBottom: 14, whiteSpace: 'pre-wrap' }}>{post.content}</p>

              {/* Actions */}
              <div className="flex gap-2 mb-3" style={{ paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                <button className={`post-action-btn ${isLiked ? 'liked' : ''}`} onClick={() => togglePostLike(post.id, currentUser.id)}>
                  {isLiked ? '❤️' : '🤍'} {post.likes.length}
                </button>
                <button className="post-action-btn" onClick={() => setExpandComments(p => ({ ...p, [post.id]: !p[post.id] }))}>
                  💬 {post.comments.length}
                </button>
              </div>

              {/* Comments */}
              {post.comments.length > 2 && !showAllComments && (
                <button style={{ fontSize: 12, color: 'var(--primary-light)', background: 'none', border: 'none', cursor: 'pointer', marginBottom: 8 }}
                  onClick={() => setExpandComments(p => ({ ...p, [post.id]: true }))}>
                  View all {post.comments.length} comments
                </button>
              )}
              {visibleComments.map(c => {
                const cAuthor = getAuthor(c.authorId, c.authorType)
                return cAuthor ? (
                  <div key={c.id} className="comment">
                    <Avatar initials={cAuthor.avatar} size="xs" style={{ cursor: 'pointer' }} onClick={() => setViewProfile({ person: cAuthor, type: c.authorType })} />
                    <div className="comment-bubble">
                      <div className="flex items-center gap-2 mb-1">
                        <span style={{ fontWeight: 700, fontSize: 12, cursor: 'pointer' }} onClick={() => setViewProfile({ person: cAuthor, type: c.authorType })}>{cAuthor.name}</span>
                        {c.authorType === 'teacher' && <Badge variant="primary" className="text-xs" style={{ fontSize: 9, padding: '1px 5px' }}>T</Badge>}
                        <span style={{ fontSize: 11, color: 'var(--text-4)' }}>{timeAgo(c.createdAt)}</span>
                      </div>
                      <p style={{ fontSize: 13, lineHeight: 1.5 }}>{c.text}</p>
                    </div>
                  </div>
                ) : null
              })}

              {/* Comment input */}
              <div className="flex gap-2 mt-3">
                <Avatar initials={currentUser.avatar} size="xs" />
                <input className="input" placeholder="Write a comment..." style={{ flex: 1 }}
                  value={commentText[post.id] || ''}
                  onChange={e => setCommentText(p => ({ ...p, [post.id]: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleComment(post.id)} />
                <button className="btn btn-primary btn-sm" onClick={() => handleComment(post.id)}>→</button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Create post modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Post" icon="✍️"
        footer={<><button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button><button className="btn btn-primary" onClick={handlePost}>Post 🚀</button></>}>
        <div className="input-wrap">
          <label className="input-label">Post Type</label>
          <div className="flex gap-2 flex-wrap">
            {Object.entries(typeConfig).map(([type, cfg]) => (
              <button key={type} className={`btn btn-sm ${newPost.type === type ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setNewPost(p => ({ ...p, type }))}>
                {cfg.icon} {cfg.label}
              </button>
            ))}
          </div>
        </div>
        <div className="input-wrap">
          <label className="input-label">Content</label>
          <textarea className="input" rows={5} placeholder={newPost.type === 'achievement' ? "Share your achievement! 🏆" : newPost.type === 'question' ? "What do you want to know? ❓" : "What's on your mind?"}
            value={newPost.content} onChange={e => setNewPost(p => ({ ...p, content: e.target.value }))} />
        </div>
      </Modal>

      {/* View profile modal */}
      {viewProfile && (
        <Modal open title="Profile" icon="👤" onClose={() => setViewProfile(null)} size="modal-lg">
          <ProfileView person={viewProfile.person} type={viewProfile.type} />
        </Modal>
      )}
    </Layout>
  )
}

function ProfileView({ person, type }) {
  const { posts, examResults, exams, attendance } = useStore()
  const myPosts = posts.filter(p => p.authorId === person.id)
  const achievements = myPosts.filter(p => p.type === 'achievement')
  const totalLikes = myPosts.reduce((s, p) => s + p.likes.length, 0)

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <Avatar initials={person.avatar} size="2xl" style={{ margin: '0 auto 12px' }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, marginBottom: 4 }}>{person.name}</h2>
        <p style={{ color: 'var(--text-3)', marginBottom: 6 }}>@{person.username}</p>
        {type === 'student' && <div className="flex justify-center gap-2"><Badge variant="primary">Batch {person.batch}</Badge><Badge variant="neutral">{person.roll}</Badge></div>}
        {type === 'teacher' && <Badge variant="primary">👨‍🏫 {person.subject}</Badge>}
        {person.bio && <p style={{ marginTop: 10, color: 'var(--text-3)', fontStyle: 'italic', fontSize: 14 }}>"{person.bio}"</p>}
      </div>
      <div className="grid-3 mb-5">
        {[['📝', myPosts.length, 'Posts'], ['❤️', totalLikes, 'Likes'], ['🏆', achievements.length, 'Achievements']].map(([icon, val, label]) => (
          <div key={label} style={{ textAlign: 'center', padding: 12, background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)' }}>
            <div>{icon}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24 }}>{val}</div>
            <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{label}</div>
          </div>
        ))}
      </div>
      {achievements.length > 0 && (
        <div>
          <h4 style={{ fontWeight: 700, marginBottom: 10 }}>🏆 Achievements</h4>
          {achievements.map(p => (
            <div key={p.id} style={{ padding: '10px 14px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', marginBottom: 8, borderLeft: '3px solid var(--warning)' }}>
              <p style={{ fontSize: 13, lineHeight: 1.6 }}>{p.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// =====================================================================
// PROFILE
// =====================================================================
export function ProfilePage() {
  const { currentUser, currentRole, updateItem, syncCurrentUser, attendance, examResults, posts } = useStore()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ ...currentUser })
  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const myPosts = posts.filter(p => p.authorId === currentUser.id)
  const totalLikes = myPosts.reduce((s, p) => s + p.likes.length, 0)
  const myAtt = attendance.filter(a => a.studentId === currentUser.id)
  const attPct = myAtt.length ? Math.round(myAtt.filter(a => a.status === 'present').length / myAtt.length * 100) : 0

  const handleSave = () => {
    const key = currentRole === 'teacher' ? 'teachers' : 'students'
    updateItem(key, currentUser.id, form)
    syncCurrentUser()
    setEditing(false)
    toast.success('Profile updated!')
  }

  return (
    <Layout pageTitle="My Profile" pageSubtitle={`@${currentUser.username}`}
      actions={<button className="btn btn-secondary btn-sm" onClick={() => { setEditing(v => !v); setForm({ ...currentUser }) }}>{editing ? '✕ Cancel' : '✏️ Edit'}</button>}>

      <div className="profile-card mb-5">
        <div className="profile-cover" />
        <div className="profile-body">
          <div className="flex items-end justify-between mb-4">
            <Avatar initials={currentUser.avatar} size="2xl" ring />
            {currentRole === 'teacher' && <Badge variant="primary">👨‍🏫 {currentUser.subject}</Badge>}
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, marginBottom: 4 }}>{currentUser.name}</h1>
          <p style={{ color: 'var(--text-3)', marginBottom: 8 }}>@{currentUser.username}</p>
          {currentRole === 'student' && (
            <div className="flex gap-2 mb-3">
              <span className="chip chip-primary">Batch {currentUser.batch}</span>
              <span className="chip">{currentUser.roll}</span>
            </div>
          )}
          {currentUser.bio && <p style={{ color: 'var(--text-3)', fontStyle: 'italic', fontSize: 14 }}>"{currentUser.bio}"</p>}
        </div>
      </div>

      {!editing ? (
        <>
          <div className="stats-grid mb-5">
            <div className="stat-card"><div className="stat-card-icon">📝</div><div className="stat-card-value">{myPosts.length}</div><div className="stat-card-label">Posts</div></div>
            <div className="stat-card"><div className="stat-card-icon">❤️</div><div className="stat-card-value">{totalLikes}</div><div className="stat-card-label">Total Likes</div></div>
            {currentRole === 'student' && <div className="stat-card"><div className="stat-card-icon">📋</div><div className="stat-card-value" style={{ color: attPct >= 75 ? 'var(--success)' : 'var(--danger)' }}>{attPct}%</div><div className="stat-card-label">Attendance</div></div>}
          </div>
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16 }}>Personal Information</h3>
            <div className="grid-2">
              <InfoRow label="📞 Phone" value={currentUser.phone} />
              <InfoRow label="📧 Email" value={currentUser.email} />
              {currentRole === 'student' && <><InfoRow label="🎂 Date of Birth" value={fmtDate(currentUser.dob)} /><InfoRow label="👨‍👩‍👦 Guardian" value={`${currentUser.guardian} (${currentUser.guardianPhone})`} /></>}
              {currentRole === 'teacher' && <InfoRow label="📚 Subject" value={currentUser.subject} />}
              <InfoRow label="📅 Joined" value={fmtDate(currentUser.joinDate)} />
              {currentRole === 'student' && <InfoRow label="🏠 Address" value={currentUser.address} />}
            </div>
          </Card>
        </>
      ) : (
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16 }}>Edit Profile</h3>
          <div className="grid-2">
            {[['name','Full Name'], ['phone','Phone'], ['email','Email']].map(([k, l]) => (
              <div key={k} className="input-wrap"><label className="input-label">{l}</label><input className="input" value={form[k] || ''} onChange={f(k)} /></div>
            ))}
            <div className="input-wrap" style={{ gridColumn: 'span 2' }}>
              <label className="input-label">Bio</label>
              <input className="input" value={form.bio || ''} onChange={f('bio')} placeholder="Short bio..." />
            </div>
            {currentRole === 'student' && (
              <div className="input-wrap" style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Address</label>
                <input className="input" value={form.address || ''} onChange={f('address')} />
              </div>
            )}
          </div>
          <button className="btn btn-primary" onClick={handleSave}>💾 Save Changes</button>
        </Card>
      )}
    </Layout>
  )
}

// =====================================================================
// SETTINGS
// =====================================================================
export function SettingsPage() {
  const { theme, setTheme } = useStore()
  const themes = [
    { key: 'midnight', name: 'Midnight', icon: '🌙', desc: 'Dark blue, indigo & cyan' },
    { key: 'aurora', name: 'Aurora', icon: '🌌', desc: 'Deep space, purple & green' },
    { key: 'solar', name: 'Solar', icon: '☀️', desc: 'Warm amber & red tones' },
    { key: 'ocean', name: 'Ocean', icon: '🌊', desc: 'Fresh sky blues' },
    { key: 'forest', name: 'Forest', icon: '🌿', desc: 'Calming greens & teal' },
    { key: 'rose', name: 'Rose', icon: '🌸', desc: 'Soft rose & pink' },
  ]

  return (
    <Layout pageTitle="Settings" pageSubtitle="Customize your EduPortal experience">
      <div style={{ maxWidth: 600 }}>
        <Card className="mb-5">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 20 }}>🎨 Theme</h3>
          <div className="grid-2">
            {themes.map(t => (
              <button key={t.key} onClick={() => setTheme(t.key)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 'var(--radius)', border: `2px solid ${theme === t.key ? 'var(--primary)' : 'var(--border)'}`, background: theme === t.key ? 'rgba(99,102,241,0.08)' : 'var(--surface-2)', cursor: 'pointer', transition: 'var(--transition)', textAlign: 'left', fontFamily: 'var(--font)' }}>
                <span style={{ fontSize: 28 }}>{t.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{t.desc}</div>
                </div>
                {theme === t.key && <span style={{ marginLeft: 'auto', color: 'var(--primary-light)' }}>✓</span>}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16 }}>ℹ️ About EduPortal</h3>
          <div className="flex flex-col gap-2" style={{ fontSize: 14, color: 'var(--text-3)' }}>
            <p>🎓 <b style={{ color: 'var(--text)' }}>EduPortal v1.0</b> — Smart School Management System</p>
            <p>📱 Progressive Web App (PWA) — installable on any device</p>
            <p>🔒 Exam anti-copy protection built-in</p>
            <p>🌐 Works offline after first load</p>
          </div>
        </Card>
      </div>
    </Layout>
  )
}
