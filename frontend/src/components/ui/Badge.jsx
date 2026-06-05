export default function Badge({ children, variant = 'green', style = {} }) {
  const variants = {
    green: { background: 'rgba(204,255,0,0.12)', color: 'var(--accent)', border: '1px solid rgba(204,255,0,0.3)' },
    dark: { background: 'var(--bg-card-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border)' },
    purple: { background: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.3)' },
    red: { background: 'rgba(255,68,68,0.12)', color: 'var(--danger)', border: '1px solid rgba(255,68,68,0.3)' },
  }
  return (
    <span style={{ borderRadius: 100, padding: '3px 10px', fontSize: 11, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4, ...variants[variant], ...style }}>
      {children}
    </span>
  )
}
