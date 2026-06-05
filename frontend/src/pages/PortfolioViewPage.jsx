import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Mail, Send, X, Menu } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useIntegrations } from '../hooks/useIntegrations'
import { api } from '../lib/api'

const GithubIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
  </svg>
)

const sections = ['About', 'Skills', 'Projects', 'Experience', 'Contact']

// Detect source from referrer
function detectSource() {
  const ref = document.referrer.toLowerCase()
  if (!ref) return 'Direct'
  if (ref.includes('linkedin'))   return 'LinkedIn'
  if (ref.includes('github'))     return 'GitHub'
  if (ref.includes('twitter') || ref.includes('x.com')) return 'Twitter'
  if (ref.includes('google') || ref.includes('bing'))   return 'Search'
  return 'Direct'
}

export default function PortfolioViewPage() {
  const { username }      = useParams()
  const { user, profile } = useAuth()
  const { getData }       = useIntegrations()

  const [portfolioData, setPortfolioData] = useState(null)
  const [loading, setLoading]   = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [activeSection, setActiveSection] = useState('About')
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMsg, setChatMsg]   = useState('')
  const [messages, setMessages] = useState([])
  const [menuOpen, setMenuOpen] = useState(false)

  const isOwnPortfolio = user && (username === 'me' || username === profile?.username)

  // Load portfolio
  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)

      if (isOwnPortfolio) {
        // Show own — use auth + integrations
        if (mounted) {
          setPortfolioData({
            profile,
            portfolio: null,
          })
          setMessages([{ from: 'ai', text: `Hi! Ask me anything about ${profile?.full_name || 'this developer'}.` }])
          setLoading(false)
        }
        return
      }

      // Fetch public portfolio from backend
      try {
        const data = await api.getPublic(`/api/portfolio/public/${username}`)
        if (!mounted) return
        setPortfolioData(data)
        setMessages([{ from: 'ai', text: `Hi! Ask me anything about ${data.profile?.full_name || username}.` }])

        // Track view (don't block on this)
        api.postPublic('/api/analytics/track', { username, source: detectSource() }).catch(() => {})
      } catch {
        if (mounted) setNotFound(true)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [username, isOwnPortfolio, profile])

  // Data sources
  const githubData   = isOwnPortfolio ? getData('github')   : null
  const linkedinData = isOwnPortfolio ? getData('linkedin')  : null
  const facebookData = isOwnPortfolio ? getData('facebook')  : null

  const p = portfolioData?.profile
  const aiContent = portfolioData?.portfolio?.ai_content || {}

  const displayName = p?.full_name || username || ''
  const bio         = aiContent.about || githubData?.bio || p?.bio || ''
  const avatar      = githubData?.avatar || facebookData?.picture || null
  const heroTitle   = aiContent.hero_title || displayName
  const heroSubtitle = aiContent.hero_subtitle || bio

  const skills = aiContent.skills?.length
    ? aiContent.skills
    : githubData?.repos
    ? [...new Set(githubData.repos.map(r => r.language).filter(Boolean))]
    : []

  const projects = aiContent.projects?.length
    ? aiContent.projects
    : githubData?.repos
    ? githubData.repos.filter(r => r.description).slice(0, 4).map(r => ({
        name: r.name, description: r.description,
        tech: r.language ? [r.language] : [], url: r.url, stars: r.stars,
      }))
    : []

  const experience = (() => {
    if (!linkedinData) return []
    const posKey = Object.keys(linkedinData).find(k => k.toLowerCase().includes('position'))
    if (!posKey) return []
    return linkedinData[posKey].slice(0, 3).map(p => ({
      role:    p['Title'] || p['Position Title'] || '',
      company: p['Company Name'] || p['Company'] || '',
      period:  `${p['Started On'] || ''} – ${p['Finished On'] || 'Present'}`,
      desc:    p['Description'] || '',
    })).filter(e => e.role)
  })()

  const sendMsg = () => {
    if (!chatMsg.trim()) return
    const userMsg = chatMsg
    setMessages(prev => [...prev, { from: 'user', text: userMsg }])
    setChatMsg('')
    setTimeout(() => {
      setMessages(prev => [...prev, {
        from: 'ai',
        text: aiContent.contact_message || `${displayName} works on projects like ${projects.map(p => p.name).slice(0, 2).join(' and ') || 'various tech projects'}. For details, scroll through the sections or reach out directly.`,
      }])
    }, 600)
  }

  if (loading) return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid var(--border)', borderTop: '3px solid var(--accent)', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  if (notFound) return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, padding: 24 }}>
      <div style={{ fontSize: 48 }}>🔍</div>
      <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 28, color: '#fff' }}>Portfolio not found</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
        <span style={{ color: 'var(--accent)' }}>@{username}</span> ka portfolio published nahi hai ya exist nahi karta.
      </p>
      <Link to="/" className="btn-primary" style={{ marginTop: 8 }}>Back to Home</Link>
    </div>
  )

  const hasData = displayName || bio || skills.length || projects.length

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', display: 'flex', position: 'relative' }}>

      <button onClick={() => setMenuOpen(!menuOpen)} style={{
        position: 'fixed', top: 16, left: 16, zIndex: 200,
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 8, padding: 8, cursor: 'pointer', color: '#fff', display: 'none', alignItems: 'center',
      }} className="portfolio-menu-btn">
        {menuOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      <aside className={`portfolio-sidebar${menuOpen ? ' open' : ''}`} style={{
        width: 240, background: 'var(--bg-card)', borderRight: '1px solid var(--border)',
        position: 'fixed', top: 0, left: 0, height: '100vh',
        display: 'flex', flexDirection: 'column', zIndex: 100,
        transition: 'transform 0.25s ease',
      }}>

        <div style={{ padding: '28px 20px', borderBottom: '1px solid var(--border)', textAlign: 'center' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%', margin: '0 auto 12px',
            background: avatar ? `url(${avatar}) center/cover` : 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, fontWeight: 800, color: '#000', border: '3px solid var(--border)',
          }}>
            {!avatar && (displayName[0]?.toUpperCase() || '?')}
          </div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 16, color: '#fff', marginBottom: 4 }}>
            {displayName || 'Developer'}
          </div>
          {bio && <div style={{ color: 'var(--text-muted)', fontSize: 12, lineHeight: 1.5 }}>{bio.slice(0, 80)}{bio.length > 80 ? '...' : ''}</div>}
          {githubData?.username && (
            <a href={`https://github.com/${githubData.username}`} target="_blank" rel="noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 10, color: 'var(--text-muted)', fontSize: 12 }}>
              <GithubIcon size={12} /> @{githubData.username}
            </a>
          )}
        </div>

        <nav style={{ padding: '16px 12px', flex: 1 }}>
          {sections.map(s => (
            <a key={s} href={`#${s.toLowerCase()}`} onClick={() => { setActiveSection(s); setMenuOpen(false) }}
              style={{
                display: 'block', padding: '10px 14px', borderRadius: 8, marginBottom: 4,
                fontSize: 14, fontWeight: activeSection === s ? 600 : 400,
                color: activeSection === s ? '#000' : 'var(--text-secondary)',
                background: activeSection === s ? 'var(--accent)' : 'transparent',
                textDecoration: 'none', transition: 'all 0.2s ease',
              }}>{s}</a>
          ))}
        </nav>

        {isOwnPortfolio && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
            <Link to="/portfolio-builder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 12px', background: 'rgba(204,255,0,0.1)', border: '1px solid rgba(204,255,0,0.3)', borderRadius: 8, color: 'var(--accent)', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
              ✏️ Edit Portfolio
            </Link>
          </div>
        )}
      </aside>

      {menuOpen && <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }} />}

      <main className="portfolio-main" style={{ flex: 1, marginLeft: 240, padding: '40px 48px', maxWidth: 900 }}>

        {!hasData && isOwnPortfolio && (
          <div style={{ background: 'var(--bg-card)', border: '1px dashed var(--border-accent)', borderRadius: 14, padding: '32px 28px', marginBottom: 32, textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🚧</div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20, color: '#fff', marginBottom: 8 }}>Your portfolio is empty</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>Connect data sources aur AI se generate karo.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/data-sources" className="btn-primary" style={{ fontSize: 13 }}>Connect Data</Link>
              <Link to="/portfolio-builder" className="btn-secondary" style={{ fontSize: 13 }}>Open Builder</Link>
            </div>
          </div>
        )}

        <section id="about" style={{ marginBottom: 48 }}>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 28, color: '#fff', marginBottom: 8 }}>{heroTitle}</h2>
          {heroSubtitle && <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.8, marginBottom: 16, maxWidth: 600 }}>{heroSubtitle}</p>}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a href={`mailto:${user?.email || ''}`} className="btn-primary" style={{ fontSize: 13 }}><Mail size={14} /> Contact</a>
            {githubData?.username && <a href={`https://github.com/${githubData.username}`} target="_blank" rel="noreferrer" className="btn-secondary" style={{ fontSize: 13 }}><GithubIcon size={14} /> GitHub</a>}
          </div>
        </section>

        <section id="skills" style={{ marginBottom: 48 }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, color: '#fff', marginBottom: 16 }}>Skills</h3>
          {aiContent.skills_summary && <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>{aiContent.skills_summary}</p>}
          {skills.length > 0 ? (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {skills.map(s => (
                <span key={s} style={{ background: 'rgba(204,255,0,0.1)', color: 'var(--accent)', border: '1px solid rgba(204,255,0,0.25)', borderRadius: 100, padding: '5px 14px', fontSize: 13, fontWeight: 600 }}>{s}</span>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: 14, fontStyle: 'italic' }}>
              {isOwnPortfolio ? 'Connect GitHub to import skills.' : 'No skills listed.'}
            </p>
          )}
        </section>

        <section id="projects" style={{ marginBottom: 48 }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, color: '#fff', marginBottom: 16 }}>Projects</h3>
          {projects.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
              {projects.map(p => (
                <div key={p.name} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15, color: '#fff' }}>{p.name}</div>
                    {p.stars > 0 && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>⭐ {p.stars}</span>}
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6, marginBottom: 12 }}>{p.description || p.desc}</p>
                  {p.highlight && <div style={{ color: 'var(--accent)', fontSize: 12, fontWeight: 600, marginBottom: 10 }}>🏆 {p.highlight}</div>}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                    {(p.tech || []).map(t => (
                      <span key={t} style={{ background: 'var(--bg-primary)', color: 'var(--text-muted)', borderRadius: 100, padding: '2px 8px', fontSize: 11, border: '1px solid var(--border)' }}>{t}</span>
                    ))}
                  </div>
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--accent)', fontSize: 12, fontWeight: 600 }}>
                      <GithubIcon size={12} /> View on GitHub
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: 14, fontStyle: 'italic' }}>
              {isOwnPortfolio ? 'Connect GitHub to import projects.' : 'No projects listed.'}
            </p>
          )}
        </section>

        <section id="experience" style={{ marginBottom: 48 }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, color: '#fff', marginBottom: 16 }}>Experience</h3>
          {experience.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {experience.map((e, i) => (
                <div key={i} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 20, borderLeft: '3px solid var(--accent)' }}>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: '#fff', marginBottom: 4 }}>{e.role}</div>
                  <div style={{ color: 'var(--accent)', fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{e.company}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: e.desc ? 10 : 0 }}>{e.period}</div>
                  {e.desc && <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6 }}>{e.desc}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: 14, fontStyle: 'italic' }}>
              {isOwnPortfolio ? 'Upload LinkedIn data to show experience.' : 'No experience listed.'}
            </p>
          )}
        </section>

        <section id="contact" style={{ marginBottom: 64 }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, color: '#fff', marginBottom: 16 }}>Contact</h3>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 24 }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>
              {aiContent.contact_message || 'Interested in working together? Get in touch.'}
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a href={`mailto:${user?.email || ''}`} className="btn-primary" style={{ fontSize: 13 }}><Mail size={14} /> Send Email</a>
              {githubData?.username && <a href={`https://github.com/${githubData.username}`} target="_blank" rel="noreferrer" className="btn-secondary" style={{ fontSize: 13 }}><GithubIcon size={14} /> GitHub</a>}
            </div>
          </div>
        </section>
      </main>

      {/* Chat widget */}
      <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 200 }}>
        {chatOpen && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, width: 300, marginBottom: 12, overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
            <div style={{ background: 'var(--bg-primary)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#fff' }}>Ask about {displayName?.split(' ')[0] || 'me'}</div>
              <button onClick={() => setChatOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}><X size={16} /></button>
            </div>
            <div style={{ padding: 14, maxHeight: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {messages.map((m, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: m.from === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{ background: m.from === 'user' ? 'var(--accent)' : 'var(--bg-primary)', color: m.from === 'user' ? '#000' : 'var(--text-secondary)', borderRadius: 10, padding: '8px 12px', fontSize: 12, maxWidth: '85%', lineHeight: 1.5 }}>{m.text}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: '10px 14px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
              <input value={chatMsg} onChange={e => setChatMsg(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMsg()} placeholder="Ask a question..." style={{ flex: 1, fontSize: 12, padding: '8px 10px' }} />
              <button onClick={sendMsg} style={{ background: 'var(--accent)', border: 'none', borderRadius: 8, padding: '8px 10px', cursor: 'pointer', display: 'flex' }}>
                <Send size={13} color="#000" />
              </button>
            </div>
          </div>
        )}
        <button onClick={() => setChatOpen(v => !v)} style={{ background: 'var(--accent)', border: 'none', borderRadius: '50%', width: 48, height: 48, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(204,255,0,0.4)', float: 'right' }}>
          {chatOpen ? <X size={20} color="#000" /> : <span style={{ fontSize: 20 }}>💬</span>}
        </button>
      </div>

      <style>{`
        .portfolio-main { margin-left: 240px; }
        .portfolio-menu-btn { display: none; }
        @media (max-width: 768px) {
          .portfolio-sidebar { transform: translateX(-100%); }
          .portfolio-sidebar.open { transform: translateX(0); }
          .portfolio-main { margin-left: 0; padding: 20px 16px; }
          .portfolio-menu-btn { display: flex !important; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
