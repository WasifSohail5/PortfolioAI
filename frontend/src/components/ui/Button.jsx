export default function Button({ variant = 'primary', children, onClick, style = {}, disabled = false, fullWidth = false }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderRadius: 8, padding: '10px 20px', fontSize: 14, fontWeight: 700,
    fontFamily: 'DM Sans, sans-serif', cursor: disabled ? 'not-allowed' : 'pointer',
    border: 'none', transition: 'all 0.2s ease', width: fullWidth ? '100%' : 'auto',
    opacity: disabled ? 0.4 : 1,
  }
  const variants = {
    primary: { background: 'var(--accent)', color: '#000' },
    secondary: { background: 'transparent', color: '#fff', border: '1px solid var(--border-accent)' },
    danger: { background: 'var(--danger)', color: '#fff' },
    ghost: { background: 'transparent', color: 'var(--text-secondary)', border: 'none' },
  }
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant], ...style }}
      onMouseEnter={e => { if (!disabled) { if (variant === 'primary') e.currentTarget.style.background = 'var(--accent-hover)'; else if (variant === 'secondary') { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'rgba(204,255,0,0.05)' } } }}
      onMouseLeave={e => { if (!disabled) { if (variant === 'primary') e.currentTarget.style.background = 'var(--accent)'; else if (variant === 'secondary') { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.background = 'transparent' } } }}>
      {children}
    </button>
  )
}
