import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer style={{ background: 'var(--bg-primary)', borderTop: '1px solid var(--border)', padding: '40px 20px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: 32, justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>


          
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 18, marginBottom: 8 }}>PortfolioAI</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: 13, maxWidth: 240 }}>
            AI-powered portfolio generator for students and developers.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
          <div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: 13, marginBottom: 12 }}>Product</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[['Features', '/features'], ['Pricing', '/pricing'], ['How It Works', '/how-it-works']].map(([label, to]) => (
                <Link key={to} to={to} style={{ color: 'var(--text-secondary)', fontSize: 13 }}
                  onMouseEnter={e => e.target.style.color = 'var(--accent)'}
                  onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: 13, marginBottom: 12 }}>Company</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[['About', '/'], ['Blog', '/'], ['Contact', '/']].map(([label, to]) => (
                <Link key={label} to={to} style={{ color: 'var(--text-secondary)', fontSize: 13 }}
                  onMouseEnter={e => e.target.style.color = 'var(--accent)'}
                  onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div style={{ maxWidth: 1280, margin: '32px auto 0', paddingTop: 24, borderTop: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: 12, textAlign: 'center' }}>
        © 2025 PortfolioAI. All rights reserved. Built for students, by developers.
      </div>
    </footer>
  )
}
