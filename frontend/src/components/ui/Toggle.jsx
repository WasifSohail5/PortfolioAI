export default function Toggle({ options, value, onChange }) {
  return (
    <div style={{ display: 'inline-flex', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 100, padding: 4, gap: 4 }}>
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          style={{
            padding: '6px 20px',
            borderRadius: 100,
            border: 'none',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 600,
            fontFamily: 'DM Sans, sans-serif',
            background: value === opt.value ? 'var(--accent)' : 'transparent',
            color: value === opt.value ? '#000' : 'var(--text-secondary)',
            transition: 'all 0.2s ease',
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
