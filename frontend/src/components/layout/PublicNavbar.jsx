import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

const navLinks = [
  { label: 'Features',    to: '/features' },
  { label: 'Pricing',     to: '/pricing' },
  { label: 'How It Works', to: '/how-it-works' },
]

const styles = `
  .pnav-wrap {
    background: var(--bg-primary);
    border-bottom: 1px solid var(--border);
    position: fixed; top: 0; left: 0; right: 0;
    z-index: 100; height: 64px;
  }
  .pnav-inner {
    max-width: 1280px; margin: 0 auto;
    padding: 0 24px; height: 100%;
    display: flex; align-items: center; justify-content: space-between;
  }
  .pnav-logo { display: flex; align-items: center; gap: 8px; text-decoration: none; }
  .pnav-logo-bar { width: 3px; height: 20px; background: var(--accent); border-radius: 2px; }
  .pnav-logo-text { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 17px; color: #fff; }
  .pnav-links { display: flex; align-items: center; gap: 28px; }
  .pnav-link { font-weight: 500; font-size: 14px; text-decoration: none; transition: color 0.2s; }
  .pnav-right { display: flex; align-items: center; gap: 10px; }
  .pnav-login { font-size: 13px; font-weight: 600; color: var(--text-secondary); text-decoration: none; padding: 8px 14px; transition: color 0.2s ease; }
  .pnav-login:hover { color: #fff; }
  .pnav-cta { font-size: 13px; padding: 9px 16px; }
  .pnav-hamburger { background: none; border: none; color: #fff; cursor: pointer; display: none; align-items: center; padding: 4px; }
  .pnav-mobile-menu {
    display: none; background: var(--bg-card);
    border-top: 1px solid var(--border);
    padding: 16px 20px; flex-direction: column; gap: 14px;
    position: absolute; top: 64px; left: 0; right: 0;
  }
  .pnav-mobile-menu.open { display: flex; }
  .pnav-mobile-link { font-weight: 500; font-size: 14px; text-decoration: none; transition: color 0.2s; }
  @media (max-width: 768px) {
    .pnav-links { display: none; }
    .pnav-login { display: none; }
    .pnav-cta { display: none; }
    .pnav-hamburger { display: flex; }
  }
  @media (min-width: 769px) {
    .pnav-mobile-menu { display: none !important; }
    .pnav-hamburger { display: none !important; }
  }
`

export default function PublicNavbar() {
  const location = useLocation()
  const [open, setOpen] = useState(false)

  return (
    <nav className="pnav-wrap">
      <style>{styles}</style>

      <div className="pnav-inner">
        <Link to="/" className="pnav-logo">
          <div className="pnav-logo-bar" />
          <span className="pnav-logo-text">PortfolioAI</span>
        </Link>

        <div className="pnav-links">
          {navLinks.map(link => {
            const active = location.pathname === link.to
            return (
              <Link key={link.to} to={link.to} className="pnav-link"
                style={{ color: active ? 'var(--accent)' : 'var(--text-secondary)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.color = active ? 'var(--accent)' : 'var(--text-secondary)'}
              >{link.label}</Link>
            )
          })}
        </div>

        <div className="pnav-right">
          <Link to="/login" className="pnav-login">Log In</Link>
          <Link to="/register" className="btn-primary pnav-cta">Get Started Free</Link>
          <button className="pnav-hamburger" onClick={() => setOpen(v => !v)} aria-label="Toggle menu">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <div className={`pnav-mobile-menu${open ? ' open' : ''}`}>
        {navLinks.map(link => {
          const active = location.pathname === link.to
          return (
            <Link key={link.to} to={link.to} className="pnav-mobile-link"
              style={{ color: active ? 'var(--accent)' : 'var(--text-secondary)' }}
              onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          )
        })}
        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '4px 0' }} />
        <Link to="/login" className="pnav-mobile-link" style={{ color: 'var(--text-secondary)' }} onClick={() => setOpen(false)}>Log In</Link>
        <Link to="/register" className="btn-primary" style={{ justifyContent: 'center' }} onClick={() => setOpen(false)}>Get Started Free</Link>
      </div>
    </nav>
  )
}
