import { useState, useEffect } from 'react'
import { Eye, Star, Clock, Globe, Check, ExternalLink, Share2, Edit3, Zap, Rocket, Loader } from 'lucide-react'
import AppSidebar from '../components/layout/AppSidebar'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useIntegrations } from '../hooks/useIntegrations'
import { api } from '../lib/api'

const templates = ['Minimalist', 'Creative', 'Developer', 'Modern']
const INTEGRATION_DISPLAY = [
  { key: 'github',   name: 'GitHub' },
  { key: 'linkedin', name: 'LinkedIn' },
  { key: 'facebook', name: 'Facebook' },
]

const dashStyles = `
  .dash-root { background: var(--bg-primary); min-height: 100vh; display: flex; }
  .dash-main { flex: 1; margin-left: 220px; padding-top: 0; min-width: 0; }
  .dash-topbar { background: var(--bg-primary); border-bottom: 1px solid var(--border); padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; position: sticky; top: 0; z-index: 40; }
  .dash-body { padding: 28px 24px; display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
  .dash-col-left  { flex: 1 1 400px; min-width: 0; display: flex; flex-direction: column; gap: 20px; }
  .dash-col-right { flex: 0 1 300px; min-width: 260px; display: flex; flex-direction: column; gap: 20px; }
  .dash-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 24px; }
  .dash-card-title { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 16px; color: #fff; margin-bottom: 16px; }
  .dash-stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
  .dash-stat-card { background: var(--bg-primary); border: 1px solid var(--border); border-radius: 10px; padding: 16px; }
  .dash-action-row { display: flex; gap: 10px; flex-wrap: wrap; }
  .dash-integrations-row { display: flex; gap: 12px; flex-wrap: wrap; }
  .dash-int-chip { flex: 1 1 90px; background: var(--bg-primary); border-radius: 8px; padding: 12px 16px; display: flex; align-items: center; gap: 8px; }
  .dash-mobile-spacer { display: none; }

  @media (max-width: 768px) {
    .dash-main { margin-left: 0; }
    .dash-mobile-spacer { display: block; height: 52px; }
    .dash-topbar { padding: 12px 16px; top: 52px; }
    .dash-body { padding: 20px 16px; }
    .dash-col-right { flex: 1 1 100%; min-width: 0; }
    .dash-col-left { flex: 1 1 100%; }
  }
  @media (max-width: 480px) {
    .dash-stats-grid { grid-template-columns: 1fr 1fr; gap: 8px; }
    .dash-action-row { flex-direction: column; }
    .dash-action-row button, .dash-action-row a { justify-content: center; }
    .dash-card { padding: 18px; }
  }
`

export default function DashboardPage() {
  const { user, profile } = useAuth()
  const { isConnected, getData } = useIntegrations()

  const [portfolio, setPortfolio] = useState(null)
  const [stats, setStats]         = useState(null)
  const [loading, setLoading]     = useState(true)
  const [deploying, setDeploying] = useState(false)
  const [deployMsg, setDeployMsg] = useState('')

  // Load real data from backend
  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const [portData, analytics] = await Promise.all([
          api.get('/api/portfolio/me').catch(() => null),
          api.get('/api/analytics/me').catch(() => null),
        ])
        if (!mounted) return
        if (portData) setPortfolio(portData.portfolio)
        if (analytics) setStats(analytics.stats)
      } catch (err) {
        console.error('Dashboard load error:', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [user])

  const handleDeploy = async () => {
    setDeploying(true)
    setDeployMsg('')
    try {
      const res = await api.post('/api/deploy')
      setDeployMsg(`✓ Deployed! ${res.url}`)
      setTimeout(() => setDeployMsg(''), 5000)
    } catch (err) {
      setDeployMsg(`✗ ${err.message}`)
      setTimeout(() => setDeployMsg(''), 5000)
    } finally {
      setDeploying(false)
    }
  }

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'User'
  const firstName   = displayName.split(' ')[0]
  const username    = profile?.username || 'user'
  const githubData  = getData('github')
  const skills = githubData?.repos
    ? [...new Set(githubData.repos.map(r => r.language).filter(Boolean))].slice(0, 6)
    : []

  const tips = [
    { text: 'Connect GitHub',  done: isConnected('github') },
    { text: 'Connect Facebook', done: isConnected('facebook') },
    { text: 'Upload LinkedIn data', done: isConnected('linkedin') },
    { text: 'Publish portfolio',    done: portfolio?.is_published || false },
  ]
  const tipsDone = tips.filter(t => t.done).length
  const tipsPct  = Math.round((tipsDone / tips.length) * 100)

  const isPublished = portfolio?.is_published || false

  return (
    <div className="dash-root">
      <style>{dashStyles}</style>
      <AppSidebar />

      <main className="dash-main">
        <div className="dash-mobile-spacer" />

        <div className="dash-topbar">
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>PortfolioAI</span> → Dashboard
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{
              background: isPublished ? 'rgba(204,255,0,0.12)' : 'rgba(255,255,255,0.05)',
              color: isPublished ? 'var(--accent)' : 'var(--text-muted)',
              border: `1px solid ${isPublished ? 'rgba(204,255,0,0.2)' : 'var(--border)'}`,
              borderRadius: 100, padding: '4px 12px', fontSize: 12, fontWeight: 600,
            }}>
              ● {isPublished ? 'Published' : 'Draft'}
            </span>
            <Link to="/pricing" className="btn-primary" style={{ fontSize: 12, padding: '8px 14px' }}>
              Upgrade to Pro
            </Link>
          </div>
        </div>

        <div className="dash-body">

          {/* LEFT */}
          <div className="dash-col-left">
            <div className="dash-card">
              <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 22, color: '#fff', lineHeight: 1.2, marginBottom: 4 }}>Dashboard</h1>
              <div style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 600, marginBottom: 20 }}>Welcome back, {firstName} 👋</div>

              {/* Stats — real */}
              <div className="dash-stats-grid">
                {[
                  { label: 'Total Views',      value: stats?.total ?? 0,    sub: 'All time',      icon: Eye },
                  { label: 'Unique Visitors',  value: stats?.unique ?? 0,   sub: 'By IP',         icon: Star },
                  { label: 'Profile Score',    value: `${tipsPct}%`,        sub: `${4 - tipsDone} left`, icon: Clock },
                  { label: 'Status',           value: isPublished ? 'Live' : 'Draft', sub: `${username}.portfolioai.app`, icon: Globe },
                ].map(s => {
                  const Icon = s.icon
                  return (
                    <div key={s.label} className="dash-stat-card">
                      <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Icon size={12} color="var(--accent)" /> {s.label}
                      </div>
                      <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17, color: '#fff' }}>
                        {loading ? '—' : s.value}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.sub}</div>
                    </div>
                  )
                })}
              </div>

              {/* Preview */}
              <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden', marginBottom: 16 }}>
                <div style={{ background: '#1a1a1a', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 6, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {['#ff5f57', '#febc2e', '#28c840'].map(c => <div key={c} style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />)}
                  </div>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 4 }}>{username}.portfolioai.app</span>
                </div>
                <div style={{ padding: '16px 20px' }}>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20, color: '#fff', marginBottom: 4 }}>{displayName}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 12 }}>
                    {githubData?.bio || profile?.bio || 'Add a bio in Settings'}
                  </div>
                  {skills.length > 0 ? (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                      {skills.map(s => (
                        <span key={s} style={{ background: 'rgba(204,255,0,0.1)', color: 'var(--accent)', borderRadius: 100, padding: '2px 8px', fontSize: 11, fontWeight: 600, border: '1px solid rgba(204,255,0,0.2)' }}>{s}</span>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: 12 }}>Connect GitHub to import skills</div>
                  )}
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {githubData?.repos?.length || 0} Projects • {skills.length} Skills
                  </div>
                </div>
              </div>

              {/* Actions */}
              {deployMsg && (
                <div style={{
                  background: deployMsg.startsWith('✓') ? 'rgba(204,255,0,0.08)' : 'rgba(255,68,68,0.08)',
                  color: deployMsg.startsWith('✓') ? 'var(--accent)' : 'var(--danger)',
                  border: `1px solid ${deployMsg.startsWith('✓') ? 'rgba(204,255,0,0.2)' : 'rgba(255,68,68,0.2)'}`,
                  borderRadius: 8, padding: '8px 12px', fontSize: 12, marginBottom: 10,
                  wordBreak: 'break-all',
                }}>
                  {deployMsg}
                </div>
              )}

              <div className="dash-action-row">
                <Link to="/portfolio-builder" className="btn-secondary" style={{ flex: 1, justifyContent: 'center', fontSize: 13, minWidth: 120 }}>
                  <Edit3 size={14} /> Edit Builder
                </Link>
                <button onClick={handleDeploy} disabled={deploying} className="btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: 13, minWidth: 120, opacity: deploying ? 0.7 : 1 }}>
                  {deploying
                    ? <><Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> Deploying</>
                    : <><Rocket size={14} /> {isPublished ? 'Re-deploy' : 'Deploy'}</>}
                </button>
                <button
                  className="btn-secondary"
                  style={{ flex: '0 0 auto', justifyContent: 'center', fontSize: 13, padding: '9px 14px' }}
                  onClick={() => navigator.clipboard?.writeText(`http://localhost:5173/portfolio/${username}`)}
                >
                  <Share2 size={14} />
                </button>
              </div>
            </div>

            {/* Templates */}
            <div className="dash-card">
              <div className="dash-card-title">Choose Template</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
                {templates.map(t => {
                  const active = portfolio?.template?.toLowerCase() === t.toLowerCase()
                  return (
                    <div key={t} style={{
                      border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                      background: active ? 'rgba(204,255,0,0.05)' : 'var(--bg-primary)',
                      borderRadius: 8, padding: '14px 16px', cursor: 'pointer',
                    }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: active ? 'var(--accent)' : '#fff' }}>{t}</div>
                      {active && <div style={{ fontSize: 10, color: 'var(--accent)', marginTop: 2 }}>Active</div>}
                    </div>
                  )
                })}
              </div>
              <Link to="/portfolio-builder" style={{ display: 'block', marginTop: 12, fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
                Customize in Builder →
              </Link>
            </div>

            {/* Integrations */}
            <div className="dash-card">
              <div className="dash-card-title">Connected Data Sources</div>
              <div className="dash-integrations-row">
                {INTEGRATION_DISPLAY.map(int => {
                  const connected = isConnected(int.key)
                  return (
                    <div key={int.key} className="dash-int-chip" style={{ border: `1px solid ${connected ? 'rgba(204,255,0,0.3)' : 'var(--border)'}` }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: connected ? 'var(--accent)' : 'var(--text-muted)', flexShrink: 0 }} />
                      <span style={{ fontSize: 13, fontWeight: 600, color: connected ? '#fff' : 'var(--text-muted)' }}>{int.name}</span>
                    </div>
                  )
                })}
              </div>
              <Link to="/data-sources" style={{ display: 'block', marginTop: 12, fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
                Manage Data Sources →
              </Link>
            </div>
          </div>

          {/* RIGHT */}
          <div className="dash-col-right">
            <div className="dash-card">
              <div className="dash-card-title" style={{ marginBottom: 4 }}>Personalization Tips</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 12 }}>{tipsDone}/{tips.length} Complete</div>
              <div className="progress-bar" style={{ marginBottom: 18 }}>
                <div className="progress-bar-fill" style={{ width: `${tipsPct}%` }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {tips.map(tip => (
                  <div key={tip.text} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{
                      width: 18, height: 18, borderRadius: '50%',
                      border: tip.done ? 'none' : '1px solid var(--border-accent)',
                      background: tip.done ? 'var(--accent)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, marginTop: 1,
                    }}>
                      {tip.done && <Check size={10} color="#000" />}
                    </div>
                    <span style={{ fontSize: 13, lineHeight: 1.4, color: tip.done ? 'var(--text-secondary)' : '#fff', textDecoration: tip.done ? 'line-through' : 'none' }}>{tip.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="dash-card">
              <div className="dash-card-title">Quick Stats</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <Row icon={Eye} label="Total Views" value={loading ? '—' : (stats?.total ?? 0)} />
                <Row icon={Zap} label="Profile completion" value={`${tipsPct}%`} />
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 6 }}>Portfolio URL</div>
                  <Link to={`/portfolio/${username}`} style={{ color: 'var(--accent)', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, wordBreak: 'break-all' }}>
                    portfolioai.app/{username} <ExternalLink size={12} />
                  </Link>
                </div>
              </div>
            </div>

            <div className="dash-card">
              <div className="dash-card-title">Recent Activity</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  isConnected('github')   && 'GitHub sync complete',
                  isConnected('linkedin') && 'LinkedIn data imported',
                  isConnected('facebook') && 'Facebook connected',
                  isPublished             && 'Portfolio published',
                ].filter(Boolean).map(a => (
                  <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />
                    {a}
                  </div>
                ))}
                {!isConnected('github') && !isConnected('linkedin') && !isConnected('facebook') && !isPublished && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>No activity yet — start by connecting data sources.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

function Row({ icon: Icon, label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 13 }}>
        <Icon size={14} color="var(--accent)" /> {label}
      </div>
      <span style={{ fontWeight: 700, color: '#fff', fontSize: 15 }}>{value}</span>
    </div>
  )
}
