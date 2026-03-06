import { useState, useEffect, useRef } from 'react'
import { clsx } from '../utils'

// ─── Modal ───────────────────────────────────────────────────
export function Modal({ open, onClose, title, icon, children, footer, size = '' }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null
  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${size}`} role="dialog" aria-modal="true">
        <div className="modal-header">
          {icon && <div className="modal-header-icon">{icon}</div>}
          <span className="modal-title">{title}</span>
          <button className="btn btn-icon btn-icon-sm" onClick={onClose} style={{ marginLeft: 'auto' }}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

// ─── Input ───────────────────────────────────────────────────
export function Input({ label, icon, className = '', wrapClass = '', ...props }) {
  return (
    <div className={`input-wrap ${wrapClass}`}>
      {label && <label className="input-label">{label}</label>}
      {icon
        ? <div className="input-icon-wrap"><span className="input-icon">{icon}</span><input className={`input ${className}`} {...props} /></div>
        : <input className={`input ${className}`} {...props} />}
    </div>
  )
}

export function Textarea({ label, className = '', ...props }) {
  return (
    <div className="input-wrap">
      {label && <label className="input-label">{label}</label>}
      <textarea className={`input ${className}`} {...props} />
    </div>
  )
}

export function Select({ label, options = [], className = '', ...props }) {
  return (
    <div className="input-wrap">
      {label && <label className="input-label">{label}</label>}
      <select className={`input ${className}`} {...props}>
        {options.map(opt =>
          typeof opt === 'string'
            ? <option key={opt} value={opt}>{opt}</option>
            : <option key={opt.value} value={opt.value}>{opt.label}</option>
        )}
      </select>
    </div>
  )
}

// ─── Avatar ──────────────────────────────────────────────────
export function Avatar({ initials, size = 'md', ring = false, style: s = {} }) {
  return (
    <div className={`avatar avatar-${size} ${ring ? 'avatar-ring' : ''}`} style={s}>
      {initials}
    </div>
  )
}

// ─── Badge ───────────────────────────────────────────────────
export function Badge({ children, variant = 'neutral', className = '' }) {
  return <span className={`badge badge-${variant} ${className}`}>{children}</span>
}

// ─── Progress Bar ────────────────────────────────────────────
export function ProgressBar({ value, height = 'h2', color }) {
  return (
    <div className={`progress progress-${height}`}>
      <div className="progress-bar" style={{ width: `${Math.min(100, value)}%`, background: color || undefined }} />
    </div>
  )
}

// ─── Stat Card ───────────────────────────────────────────────
export function StatCard({ icon, value, label, change, changeUp, color }) {
  return (
    <div className="stat-card">
      <div className="stat-card-icon">{icon}</div>
      <div className="stat-card-value" style={color ? { color } : {}}>{value}</div>
      <div className="stat-card-label">{label}</div>
      {change != null && (
        <span className={`stat-card-change ${changeUp ? 'stat-change-up' : 'stat-change-down'}`}>
          {changeUp ? '↑' : '↓'} {change}
        </span>
      )}
    </div>
  )
}

// ─── Section Header ──────────────────────────────────────────
export function SectionHeader({ title, action }) {
  return (
    <div className="section-header">
      <h3 className="section-title">{title}</h3>
      {action}
    </div>
  )
}

// ─── Empty State ─────────────────────────────────────────────
export function EmptyState({ icon = '📭', title = 'Nothing here yet', desc, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon}</span>
      <div className="empty-title">{title}</div>
      {desc && <p className="empty-desc">{desc}</p>}
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </div>
  )
}

// ─── Tab Bar ─────────────────────────────────────────────────
export function TabBar({ tabs, active, onChange }) {
  return (
    <div className="tab-bar mb-5">
      {tabs.map(t => (
        <button key={t.id} className={`tab-pill ${active === t.id ? 'active' : ''}`} onClick={() => onChange(t.id)}>
          {t.icon && `${t.icon} `}{t.label}
          {t.count != null && ` (${t.count})`}
        </button>
      ))}
    </div>
  )
}

// ─── Card ────────────────────────────────────────────────────
export function Card({ children, className = '', hover = false, style }) {
  return <div className={`card ${hover ? 'card-hover' : ''} ${className}`} style={style}>{children}</div>
}

// ─── Info Row ────────────────────────────────────────────────
export function InfoRow({ label, value }) {
  return (
    <div className="info-row">
      <span className="info-key">{label}</span>
      <span className="info-val">{value || '—'}</span>
    </div>
  )
}

// ─── Search Input ────────────────────────────────────────────
export function SearchInput({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <div className="input-icon-wrap" style={{ flex: 1 }}>
      <span className="input-icon">🔍</span>
      <input className={`input ${className}`} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  )
}

// ─── Confirm Dialog ──────────────────────────────────────────
export function ConfirmDialog({ open, title, message, onConfirm, onCancel, danger = true }) {
  return (
    <Modal open={open} onClose={onCancel} title={title} icon={danger ? '⚠️' : '❓'}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>Confirm</button>
        </>
      }>
      <p style={{ color: 'var(--text-3)', lineHeight: 1.7 }}>{message}</p>
    </Modal>
  )
}

// ─── Bar Chart (simple) ──────────────────────────────────────
export function BarChart({ data, height = 120 }) {
  if (!data?.length) return <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-4)', fontSize: 13 }}>No data</div>
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="bar-chart-wrap" style={{ height, alignItems: 'flex-end' }}>
      {data.map((d, i) => (
        <div key={i} className="bar-col" style={{ height: '100%', justifyContent: 'flex-end' }}>
          <span className="bar-val">{d.value}{d.unit || ''}</span>
          <div className="bar-fill" style={{ height: `${(d.value / max) * 85}%` }} title={`${d.label}: ${d.value}`} />
          <span className="bar-lbl">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Spinner ─────────────────────────────────────────────────
export function Spinner({ size = 24 }) {
  return <div style={{ width: size, height: size, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
}

// ─── Theme Switcher ──────────────────────────────────────────
const THEMES = {
  midnight: { label: 'Midnight', gradient: 'linear-gradient(135deg,#6366f1,#06b6d4)', text: '#f1f5f9' },
  aurora: { label: 'Aurora', gradient: 'linear-gradient(135deg,#8b5cf6,#34d399)', text: '#f9fafb' },
  solar: { label: 'Solar', gradient: 'linear-gradient(135deg,#d97706,#dc2626)', text: '#1c1917' },
  ocean: { label: 'Ocean', gradient: 'linear-gradient(135deg,#0284c7,#0891b2)', text: '#0c4a6e' },
  forest: { label: 'Forest', gradient: 'linear-gradient(135deg,#16a34a,#0d9488)', text: '#14532d' },
  rose: { label: 'Rose', gradient: 'linear-gradient(135deg,#e11d48,#db2777)', text: '#881337' },
}

export function ThemeSwitcher({ current, onChange, compact = false }) {
  return (
    <div style={{ display: 'flex', gap: compact ? 6 : 8, flexWrap: 'wrap', alignItems: 'center' }}>
      {Object.entries(THEMES).map(([key, t]) => (
        <button key={key} onClick={() => onChange(key)} title={t.label}
          className={`theme-swatch ${current === key ? 'active' : ''}`}
          style={{ background: t.gradient, width: compact ? 24 : 32, height: compact ? 24 : 32, fontSize: compact ? 12 : 14, border: 'none', cursor: 'pointer', borderRadius: '50%' }}
        />
      ))}
    </div>
  )
}

export { THEMES }
