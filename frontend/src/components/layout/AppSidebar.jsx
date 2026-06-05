import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Settings, Database, BarChart2, Menu, X, LogOut, Wrench } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { label: 'Dashboard',    icon: LayoutDashboard, to: '/dashboard' },
  { label: 'Builder',      icon: Wrench,           to: '/portfolio-builder' },
  { label: 'Data Sources', icon: Database,         to: '/data-sources' },
  { label: 'Analytics',   icon: BarChart2,        to: '/analytics' },
  { label: 'Settings',    icon: Settings,         to: '/settings' },
]

const sidebarStyles = `
  .sidebar-desktop {
    width: 220px; background: var(--bg-primary);
    border-right: 1px solid var(--border);
    height: 100vh; position: fixed; top: 0; left: 0;
    display: flex; flex-direction: column; z-index: 50;
  }
  .sidebar-mobile-topbar {
    display: none; background: var(--bg-primary);
    border-bottom: 1px solid var(--border);
    padding: 0 16px; height: 52px;
    align-items: center; justify-content: space-between;
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
  }
  .sidebar-drawer {
    display: none; position: fixed;
    top: 52px; left: 0; bottom: 0; width: 220px;
    background: var(--bg-primary);
    border-right: 1px solid var(--border);
    z-index: 99; flex-direction: column;
    animation: slideIn 0.2s ease;
  }
  .sidebar-overlay {
    display: none; position: fixed; inset: 0;
    background: rgba(0,0,0,0.5); z-index: 98; top: 52px;
  }
  @keyframes slideIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }
  @media (max-width: 768px) {
    .sidebar-desktop { display: none !important; }
    .sidebar-mobile-topbar { display: flex; }
    .sidebar-drawer.open { display: flex; }
    .sidebar-overlay.open { display: block; }
  }
  @media (min-width: 769px) {
    .sidebar-mobile-topbar { display: none !important; }
    .sidebar-drawer { display: none !important; }
    .sidebar-overlay { display: none !important; }
  }
`

function SidebarContent({ onClose }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, profile, signOut } = useAuth()

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const name     = profile?.full_name || user?.email?.split('@')[0] || 'User'
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* Logo */}
      <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border)' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }} onClick={onClose}>
          <div className="pulse-green" />
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 16, color: '#fff' }}>PortfolioAI</span>
        </Link>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
        {navItems.map(item => {
          const active = location.pathname === item.to
          const Icon   = item.icon
          return (
            <Link key={item.label} to={item.to} onClick={onClose} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 8,
              color:      active ? '#fff' : 'var(--text-secondary)',
              background: active ? 'var(--bg-card-hover)' : 'transparent',
              borderLeft: active ? '3px solid var(--accent)' : '3px solid transparent',
              fontWeight: active ? 600 : 400, fontSize: 14,
              transition: 'all 0.2s ease', textDecoration: 'none',
            }}
            onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'var(--bg-card)'; e.currentTarget.style.color = '#fff' } }}
            onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)' } }}
            >
              <Icon size={17} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User + Logout */}
      <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', marginBottom: 4 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: 700, fontSize: 13, flexShrink: 0 }}>
            {initials}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
            <div style={{ fontSize: 11, color: 'var(--accent)', textTransform: 'capitalize' }}>{profile?.plan || 'Free'} Plan</div>
          </div>
        </div>
        <button onClick={handleLogout} style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 10,
          padding: '9px 12px', borderRadius: 8, border: 'none',
          background: 'transparent', color: 'var(--text-muted)',
          fontSize: 13, cursor: 'pointer', transition: 'all 0.2s ease',
          fontFamily: 'DM Sans, sans-serif',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,68,68,0.08)'; e.currentTarget.style.color = 'var(--danger)' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)' }}
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  )
}

export default function AppSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handler = () => { if (window.innerWidth > 768) setMobileOpen(false) }
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const close = () => setMobileOpen(false)

  return (
    <>
      <style>{sidebarStyles}</style>
      <aside className="sidebar-desktop"><SidebarContent onClose={() => {}} /></aside>
      <div className="sidebar-mobile-topbar">
        <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 16, color: '#fff' }}>PortfolioAI</span>
        <button onClick={() => setMobileOpen(v => !v)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', padding: 4 }}>
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <div className={`sidebar-overlay${mobileOpen ? ' open' : ''}`} onClick={close} />
      <div className={`sidebar-drawer${mobileOpen ? ' open' : ''}`}><SidebarContent onClose={close} /></div>
    </>
  )
}
