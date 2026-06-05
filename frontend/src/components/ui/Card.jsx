export default function Card({ children, featured = false, style = {}, className = '' }) {
  return (
    <div
      className={className}
      style={{
        background: 'var(--bg-card)',
        border: featured ? '2px solid var(--accent)' : '1px solid var(--border)',
        borderRadius: 0,
        borderTop: "6px solid var(--accent)",
        padding: 24,
        transition: 'border-color 0.2s ease',
        ...style,
      }}
    >
      {children}
    </div>
  )
}
