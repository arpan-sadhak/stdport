import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

// ─── Helpers ────────────────────────────────────────────────
export const genId = () => Math.random().toString(36).slice(2, 11)
export const today = () => new Date().toISOString().split('T')[0]

// ─── Seed Data ──────────────────────────────────────────────
const SEED = {
  teachers: [
    { id: 't1', username: 'mr.sharma', password: 'teach123', name: 'Rajesh Sharma', subject: 'Mathematics', avatar: 'RS', phone: '9876543210', email: 'r.sharma@school.edu', batches: ['10A','11B'], bio: 'Passionate math educator with 12 years of experience.', joinDate: '2012-06-01' },
    { id: 't2', username: 'ms.priya', password: 'teach456', name: 'Priya Nair', subject: 'Science', avatar: 'PN', phone: '9876543211', email: 'p.nair@school.edu', batches: ['10A','9B'], bio: 'Science teacher and lab enthusiast.', joinDate: '2015-06-01' },
    { id: 't3', username: 'mr.khan', password: 'teach789', name: 'Arif Khan', subject: 'English', avatar: 'AK', phone: '9876543212', email: 'a.khan@school.edu', batches: ['12C','11B'], bio: 'Literature lover and debate coach.', joinDate: '2018-06-01' },
  ],
  students: [
    { id: 's1', username: 'arjun.k', password: 'stud123', name: 'Arjun Kumar', roll: '10A-001', batch: '10A', phone: '9812345671', email: 'arjun@mail.com', avatar: 'AK', dob: '2008-05-15', guardian: 'Ramesh Kumar', guardianPhone: '9812345670', address: '12 Rose Lane, Delhi', joinDate: '2023-06-01', bio: 'Math olympiad winner, love coding 💻' },
    { id: 's2', username: 'sneha.p', password: 'stud456', name: 'Sneha Patel', roll: '10A-002', batch: '10A', phone: '9812345672', email: 'sneha@mail.com', avatar: 'SP', dob: '2008-07-20', guardian: 'Suresh Patel', guardianPhone: '9812345673', address: '47 Park Ave, Mumbai', joinDate: '2023-06-01', bio: 'Artist 🎨 and science nerd' },
    { id: 's3', username: 'rahul.m', password: 'stud789', name: 'Rahul Mehta', roll: '10A-003', batch: '10A', phone: '9812345674', email: 'rahul@mail.com', avatar: 'RM', dob: '2008-03-10', guardian: 'Vijay Mehta', guardianPhone: '9812345675', address: '8 Lake Rd, Pune', joinDate: '2023-06-01', bio: 'Football ⚽ and Physics' },
    { id: 's4', username: 'meera.j', password: 'stud321', name: 'Meera Joshi', roll: '10A-004', batch: '10A', phone: '9812345676', email: 'meera@mail.com', avatar: 'MJ', dob: '2008-09-02', guardian: 'Dinesh Joshi', guardianPhone: '9812345677', address: '33 Temple St, Ahmedabad', joinDate: '2023-06-01', bio: 'Book reader 📚 and quiz champion' },
    { id: 's5', username: 'ananya.s', password: 'stud654', name: 'Ananya Singh', roll: '11B-001', batch: '11B', phone: '9812345678', email: 'ananya@mail.com', avatar: 'AS', dob: '2007-11-25', guardian: 'Mohan Singh', guardianPhone: '9812345679', address: '5 Hill Rd, Bangalore', joinDate: '2022-06-01', bio: 'Debater 🎤 and writer' },
    { id: 's6', username: 'dev.r', password: 'stud987', name: 'Dev Rao', roll: '11B-002', batch: '11B', phone: '9812345680', email: 'dev@mail.com', avatar: 'DR', dob: '2007-09-05', guardian: 'Sunil Rao', guardianPhone: '9812345681', address: '21 River Rd, Chennai', joinDate: '2022-06-01', bio: 'Chess ♟️ champion, astronomy fan' },
    { id: 's7', username: 'zara.k', password: 'stud112', name: 'Zara Khan', roll: '11B-003', batch: '11B', phone: '9812345682', email: 'zara@mail.com', avatar: 'ZK', dob: '2007-04-17', guardian: 'Imran Khan', guardianPhone: '9812345683', address: '60 Garden Lane, Hyderabad', joinDate: '2022-06-01', bio: 'Dance 💃 and biology' },
    { id: 's8', username: 'kiran.v', password: 'stud223', name: 'Kiran Verma', roll: '12C-001', batch: '12C', phone: '9812345684', email: 'kiran@mail.com', avatar: 'KV', dob: '2006-01-30', guardian: 'Ravi Verma', guardianPhone: '9812345685', address: '14 Oak St, Jaipur', joinDate: '2021-06-01', bio: 'Aspiring engineer 🚀' },
  ],
  attendance: [
    // 10A – last 10 days, mixed
    ...['2024-01-15','2024-01-16','2024-01-17','2024-01-18','2024-01-19'].flatMap(date =>
      ['s1','s2','s3','s4'].map((sid, i) => ({
        id: genId(), studentId: sid, date, status: ['present','present','absent','late'][i % 4 === 3 && date === '2024-01-18' ? 3 : i > 1 && date === '2024-01-17' ? 0 : i], batch: '10A', markedBy: 't1'
      }))
    ),
    { id: 'a-extra-1', studentId: 's1', date: '2024-01-20', status: 'present', batch: '10A', markedBy: 't1' },
    { id: 'a-extra-2', studentId: 's2', date: '2024-01-20', status: 'absent', batch: '10A', markedBy: 't1' },
    { id: 'a-extra-3', studentId: 's3', date: '2024-01-20', status: 'present', batch: '10A', markedBy: 't1' },
    { id: 'a-extra-4', studentId: 's4', date: '2024-01-20', status: 'present', batch: '10A', markedBy: 't1' },
  ],
  exams: [
    {
      id: 'e1', title: 'Mid-Term Mathematics', batch: '10A', teacherId: 't1',
      createdAt: '2024-01-10', deadline: '2024-02-20T23:59', duration: 60, status: 'active',
      questions: [
        { id: 'q1', type: 'mcq', text: 'Solve: 2x + 6 = 14. What is x?', options: ['2','3','4','5'], correct: '4', marks: 2 },
        { id: 'q2', type: 'mcq', text: 'Which number is a perfect square?', options: ['15','25','35','45'], correct: '25', marks: 2 },
        { id: 'q3', type: 'mcq', text: 'The product of roots of ax² + bx + c = 0 is:', options: ['b/a','-b/a','c/a','-c/a'], correct: 'c/a', marks: 2 },
        { id: 'q4', type: 'short', text: 'Solve: x² − 5x + 6 = 0. Write both values of x.', marks: 5 },
        { id: 'q5', type: 'short', text: 'Find the discriminant of 3x² − 2x + 1 = 0 and state the nature of roots.', marks: 4 },
      ]
    },
    {
      id: 'e2', title: 'Science Quiz – Chapter 3', batch: '10A', teacherId: 't2',
      createdAt: '2024-01-12', deadline: '2024-02-22T23:59', duration: 30, status: 'active',
      questions: [
        { id: 'q6', type: 'mcq', text: 'The basic unit of life is:', options: ['Tissue','Cell','Organ','Molecule'], correct: 'Cell', marks: 1 },
        { id: 'q7', type: 'mcq', text: 'Photosynthesis occurs in:', options: ['Mitochondria','Nucleus','Chloroplast','Ribosome'], correct: 'Chloroplast', marks: 1 },
        { id: 'q8', type: 'mcq', text: 'Which gas is produced during photosynthesis?', options: ['CO₂','N₂','O₂','H₂'], correct: 'O₂', marks: 1 },
        { id: 'q9', type: 'short', text: 'Define osmosis in your own words and give one real-life example.', marks: 4 },
      ]
    },
    {
      id: 'e3', title: 'English Literature – Poetry', batch: '11B', teacherId: 't3',
      createdAt: '2024-01-14', deadline: '2024-02-25T23:59', duration: 45, status: 'active',
      questions: [
        { id: 'q10', type: 'mcq', text: 'Who wrote "The Road Not Taken"?', options: ['Walt Whitman','Robert Frost','Langston Hughes','Emily Dickinson'], correct: 'Robert Frost', marks: 1 },
        { id: 'q11', type: 'short', text: 'What is the central theme of "The Road Not Taken"? (3-4 sentences)', marks: 5 },
      ]
    },
  ],
  examResults: [
    { id: 'r1', examId: 'e1', studentId: 's1', answers: { q1:'4', q2:'25', q3:'c/a', q4:'x=2, x=3', q5:'D=-8, no real roots' }, score: 13, total: 15, submittedAt: '2024-01-19T10:30', graded: true, feedback: 'Excellent! Minor error in Q5.' },
    { id: 'r2', examId: 'e1', studentId: 's2', answers: { q1:'3', q2:'25', q3:'c/a', q4:'x=2, x=3', q5:'' }, score: 9, total: 15, submittedAt: '2024-01-19T11:15', graded: true, feedback: 'Good effort. Complete Q5 next time.' },
    { id: 'r3', examId: 'e1', studentId: 's3', answers: { q1:'4', q2:'25', q3:'-b/a', q4:'x=2 only', q5:'D=-8' }, score: 8, total: 15, submittedAt: '2024-01-19T12:00', graded: true, feedback: 'Review quadratics.' },
    { id: 'r4', examId: 'e2', studentId: 's1', answers: { q6:'Cell', q7:'Chloroplast', q8:'O₂', q9:'Osmosis is movement of water...' }, score: 6, total: 7, submittedAt: '2024-01-21T09:45', graded: true, feedback: 'Great!' },
    { id: 'r5', examId: 'e2', studentId: 's2', answers: { q6:'Cell', q7:'Chloroplast', q8:'CO₂', q9:'...' }, score: 5, total: 7, submittedAt: '2024-01-21T10:00', graded: true, feedback: 'Q8 wrong. Review photosynthesis.' },
  ],
  assignments: [
    { id: 'as1', title: 'Algebra Practice Set', description: 'Complete problems 1–20 from Exercise 5B. Show all working steps.', teacherId: 't1', batch: '10A', deadline: '2024-02-25', createdAt: '2024-01-18', maxMarks: 20 },
    { id: 'as2', title: 'Science Lab Report', description: 'Submit detailed lab report for the titration experiment (Jan 16). Include: aim, materials, method, observations, conclusion.', teacherId: 't2', batch: '10A', deadline: '2024-02-28', createdAt: '2024-01-18', maxMarks: 30 },
    { id: 'as3', title: 'Essay: Technology & Society', description: 'Write a 500-word essay discussing the impact of social media on teenage mental health. Include references.', teacherId: 't3', batch: '11B', deadline: '2024-03-01', createdAt: '2024-01-20', maxMarks: 25 },
  ],
  assignmentSubmissions: [
    { id: 'sub1', assignmentId: 'as1', studentId: 's1', submittedAt: '2024-01-23', marks: 18, feedback: 'Excellent! Minor errors in Q15–16.', fileName: 'arjun_algebra.pdf' },
    { id: 'sub2', assignmentId: 'as1', studentId: 's2', submittedAt: '2024-01-24', marks: 15, feedback: 'Good. Show steps clearly.', fileName: 'sneha_algebra.pdf' },
  ],
  notes: [
    { id: 'n1', title: 'Chapter 5 – Quadratic Equations', content: 'Key concepts:\n• Standard form: ax² + bx + c = 0\n• Discriminant D = b² − 4ac\n• If D > 0: two real distinct roots\n• If D = 0: two equal real roots\n• If D < 0: no real roots\n\nFormulas:\n• Sum of roots = -b/a\n• Product of roots = c/a\n\nPractice: Page 89, Exercise 5B', teacherId: 't1', batch: '10A', date: '2024-01-15', fileName: null, fileType: null },
    { id: 'n2', title: 'Lab Safety & Titration Guide', content: 'Safety Rules:\n1. Always wear goggles\n2. No eating/drinking in lab\n3. Report accidents immediately\n4. Know location of fire extinguisher\n\nTitration Steps:\n1. Rinse burette with standard solution\n2. Fill burette, remove air bubbles\n3. Take initial reading\n4. Add indicator to conical flask\n5. Titrate until endpoint', teacherId: 't2', batch: '10A', date: '2024-01-16', fileName: 'titration_procedure.pdf', fileType: 'pdf' },
    { id: 'n3', title: 'Essay Writing Framework', content: 'Structure:\n• Introduction (hook + thesis)\n• Body Para 1: Point + Evidence + Analysis\n• Body Para 2: Point + Evidence + Analysis\n• Body Para 3: Counter-argument + Rebuttal\n• Conclusion: Restate thesis + broader implication', teacherId: 't3', batch: '11B', date: '2024-01-17', fileName: 'essay_guide.docx', fileType: 'doc' },
    { id: 'n4', title: 'Revision Schedule – Finals', content: 'Week 1: Chapters 1-3 (Algebra basics)\nWeek 2: Chapters 4-6 (Quadratics, Polynomials)\nWeek 3: Mock test + revision\nWeek 4: Full syllabus revision', teacherId: 't1', batch: '10A', date: '2024-01-20', fileName: null, fileType: null },
  ],
  posts: [
    { id: 'p1', authorId: 's1', authorType: 'student', content: '🏆 Just won the District Mathematics Olympiad! Ranked 1st among 200+ participants. Couldn\'t have done it without Mr. Sharma\'s guidance and practice sets. Hard work really does pay off! 💪', type: 'achievement', likes: ['s2','s3','t1','s4','s5','t2'], comments: [{ id: 'c1', authorId: 't1', authorType: 'teacher', text: 'Congratulations Arjun! This is a proud moment for all of us. Keep it up! 🎉', createdAt: '2024-01-16T10:00:00' },{ id: 'c2', authorId: 's2', authorType: 'student', text: 'You\'re an inspiration! 🙌', createdAt: '2024-01-16T10:30:00' }], createdAt: '2024-01-16T09:00:00' },
    { id: 'p2', authorId: 's2', authorType: 'student', content: '❓ Can anyone explain displacement reactions clearly? I understand the concept but I\'m confused about WHY a more reactive metal displaces a less reactive one at the atomic level. Any help appreciated!', type: 'question', likes: ['s3','t2','s1'], comments: [{ id: 'c3', authorId: 't2', authorType: 'teacher', text: 'Great question Sneha! It\'s about thermodynamic stability. The more reactive metal has a higher tendency to lose electrons, forming a more stable ionic compound. Come to my office hours on Thursday and we\'ll work through examples!', createdAt: '2024-01-17T11:00:00' }], createdAt: '2024-01-17T09:00:00' },
    { id: 'p3', authorId: 's5', authorType: 'student', content: '🥇 Won the Inter-School Debate Competition representing Batch 11B! The motion was "AI will do more harm than good to society." I argued against. What an experience — 12 schools participated!', type: 'achievement', likes: ['s1','s2','s3','t1','t2','s6','s7','s4'], comments: [{ id: 'c4', authorId: 's6', authorType: 'student', text: 'LEGEND! You were incredible on stage!', createdAt: '2024-01-18T10:00:00' },{ id: 'c5', authorId: 't3', authorType: 'teacher', text: 'So proud of you Ananya! Your preparation really showed. 👏', createdAt: '2024-01-18T11:00:00' }], createdAt: '2024-01-18T08:00:00' },
    { id: 'p4', authorId: 's6', authorType: 'student', content: '♟️ Reached 1800 ELO on Chess.com! Been grinding for 6 months. Next goal: 2000. Anyone else play chess here? Let\'s have a friendly match!', type: 'achievement', likes: ['s5','t1','s1'], comments: [{ id: 'c6', authorId: 't1', authorType: 'teacher', text: 'Impressive! Chess is great for logical thinking — same skills you need for mathematics! 🧠', createdAt: '2024-01-19T09:00:00' }], createdAt: '2024-01-19T08:00:00' },
    { id: 'p5', authorId: 's3', authorType: 'student', content: '❓ For the science assignment, does the lab report need a hypothesis section or just aim? The instructions say "aim" but I remember in class Ms. Priya mentioned hypothesis too. Clarification needed please!', type: 'question', likes: ['s2','s4'], comments: [{ id: 'c7', authorId: 't2', authorType: 'teacher', text: 'Both! Include aim AND hypothesis. I\'ll update the assignment description. Thanks for flagging this Rahul!', createdAt: '2024-01-20T10:00:00' }], createdAt: '2024-01-20T09:00:00' },
  ],
}

// Normalize attendance statuses in seed
SEED.attendance = SEED.attendance.map(a => ({
  ...a,
  status: a.status === 0 ? 'present' : a.status === 1 ? 'present' : a.status === 2 ? 'absent' : a.status === 3 ? 'late' : (a.status || 'present')
}))

// ─── Store ───────────────────────────────────────────────────
export const useStore = create(
  immer((set, get) => ({
    // Auth
    currentUser: null,
    currentRole: null, // 'teacher' | 'student'

    // Data
    ...SEED,

    // Theme
    theme: 'midnight',
    setTheme: (t) => set(s => { s.theme = t }),

    // Auth actions
    login: (user, role) => set(s => { s.currentUser = user; s.currentRole = role;}),
    logout: () => set(s => { s.currentUser = null; s.currentRole = null; localStorage.clear() }),

    // Generic CRUD
    addItem: (key, item) => set(s => { s[key].push(item) }),

    removeItem: (key, id) => set(s => { s[key] = s[key].filter(x => x.id !== id) }),

    updateItem: (key, id, changes) => set(s => {
      const idx = s[key].findIndex(x => x.id === id)
      if (idx !== -1) Object.assign(s[key][idx], changes)
    }),

    setItems: (key, items) => set(s => { s[key] = items }),

    // Specific helpers
    togglePostLike: (postId, userId) => set(s => {
      const post = s.posts.find(p => p.id === postId)
      if (!post) return
      const idx = post.likes.indexOf(userId)
      if (idx === -1) post.likes.push(userId)
      else post.likes.splice(idx, 1)
    }),

    addComment: (postId, comment) => set(s => {
      const post = s.posts.find(p => p.id === postId)
      if (post) post.comments.push(comment)
    }),

    saveAttendance: (records, date, batch) => set(s => {
      s.attendance = s.attendance.filter(a => !(a.date === date && a.batch === batch))
      records.forEach(r => s.attendance.push(r))
    }),

    // Sync current user after profile edit
    syncCurrentUser: () => set(s => {
      if (!s.currentUser) return
      const key = s.currentRole === 'teacher' ? 'teachers' : 'students'
      const updated = s[key].find(u => u.id === s.currentUser.id)
      if (updated) s.currentUser = { ...updated }
    }),
  }))
)
