import { format, formatDistanceToNow, isToday, isYesterday, parseISO } from 'date-fns'

export const fmtDate = (d) => {
  if (!d) return '—'
  try { return format(typeof d === 'string' ? parseISO(d) : d, 'dd MMM yyyy') }
  catch { return d }
}

export const fmtDateShort = (d) => {
  if (!d) return '—'
  try { return format(typeof d === 'string' ? parseISO(d) : d, 'dd MMM') }
  catch { return d }
}

export const fmtDateTime = (d) => {
  if (!d) return '—'
  try { return format(typeof d === 'string' ? parseISO(d) : d, 'dd MMM yyyy, hh:mm a') }
  catch { return d }
}

export const timeAgo = (d) => {
  if (!d) return ''
  try {
    const date = typeof d === 'string' ? parseISO(d) : d
    if (isToday(date)) return formatDistanceToNow(date, { addSuffix: true })
    if (isYesterday(date)) return 'Yesterday'
    return fmtDate(d)
  } catch { return d }
}

export const genId = () => Math.random().toString(36).slice(2, 11)

export const getInitials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

export const calcAttendancePct = (records, studentId) => {
  const mine = records.filter(r => r.studentId === studentId)
  if (!mine.length) return 0
  return Math.round(mine.filter(r => r.status === 'present').length / mine.length * 100)
}

export const calcAvgScore = (results, studentId) => {
  const mine = results.filter(r => r.studentId === studentId)
  if (!mine.length) return 0
  return Math.round(mine.reduce((s, r) => s + r.score / r.total * 100, 0) / mine.length)
}

export const getBatchRank = (students, results, studentId) => {
  const avgs = students.map(s => ({
    id: s.id,
    avg: (() => {
      const r = results.filter(x => x.studentId === s.id)
      return r.length ? r.reduce((s, x) => s + x.score / x.total * 100, 0) / r.length : 0
    })()
  })).sort((a, b) => b.avg - a.avg)
  const idx = avgs.findIndex(x => x.id === studentId)
  return idx === -1 ? null : idx + 1
}

export const fileIcon = (fileName) => {
  if (!fileName) return '📄'
  const ext = fileName.split('.').pop()?.toLowerCase()
  if (['pdf'].includes(ext)) return '📕'
  if (['doc','docx'].includes(ext)) return '📘'
  if (['xls','xlsx'].includes(ext)) return '📗'
  if (['ppt','pptx'].includes(ext)) return '📙'
  if (['jpg','jpeg','png','gif','webp'].includes(ext)) return '🖼️'
  if (['mp4','mov','avi'].includes(ext)) return '🎬'
  if (['zip','rar'].includes(ext)) return '📦'
  return '📎'
}

export const clsx = (...args) => args.filter(Boolean).join(' ')
