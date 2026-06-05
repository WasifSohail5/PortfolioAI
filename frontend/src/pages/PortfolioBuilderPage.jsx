import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Zap, Eye, Palette, Layout, Layers, Monitor, ExternalLink, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useIntegrations } from '../hooks/useIntegrations'
import { supabase } from '../lib/supabase'
import AppSidebar from '../components/layout/AppSidebar'

const BACKEND    = 'http://localhost:8000'
const TEMPLATES  = [
  { id: 'minimalist', label: 'Minimalist', desc: 'Clean, white-space focused' },
  { id: 'developer',  label: 'Developer',  desc: 'Terminal / dark code aesthetic' },
  { id: 'creative',   label: 'Creative',   desc: 'Bold layouts, big typography' },
  { id: 'modern',     label: 'Modern',     desc: 'Gradient accents, glassmorphism' },
]
const ACCENTS    = ['#ccff00','#4d9eff','#8b5cf6','#ff6b35','#f472b6']
const ANIM_TYPES = ['Floating 3D', 'Particles', 'Grid Lines', 'Gradient Blob']
const SECTIONS   = ['Hero', 'Skills', 'Projects', 'Experience', 'Contact']

// ── Live preview ───────────────────────────────────────────────────
function LivePreview({ options, userData }) {
  const { template, accent, animations, animType, sections, font } = options
  const name   = userData.name   || 'Your Name'
  const bio    = userData.bio    || 'Full-Stack Developer'
  const skills = userData.skills.length ? userData.skills : ['React', 'Python', 'Node.js']
  const repos  = userData.repos.slice(0, 3)
  const bg     = template === 'minimalist' ? '#f8f8f8' : '#0a0a0a'
  const text   = template === 'minimalist' ? '#111' : '#fff'
  const card   = template === 'minimalist' ? '#fff' : '#111'
  const border = template === 'minimalist' ? '#e5e5e5' : '#2a2a2a'
  const ff     = font === 'mono' ? 'monospace' : font === 'serif' ? 'Georgia, serif' : 'DM Sans, sans-serif'

  return (
    <div style={{ background: bg, height: '100%', overflowY: 'auto', fontFamily: ff, fontSize: 12, position: 'relative' }}>
      {animations && animType === 'Grid Lines' && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: `linear-gradient(${accent}20 1px, transparent 1px), linear-gradient(90deg, ${accent}20 1px, transparent 1px)`, backgroundSize: '20px 20px', opacity: 0.4 }} />
      )}
      {animations && animType === 'Gradient Blob' && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: `radial-gradient(circle at 30% 30%, ${accent}25, transparent 60%)` }} />
      )}
      {animations && animType === 'Particles' && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {[...Array(14)].map((_, i) => <div key={i} style={{ position: 'absolute', width: 3, height: 3, borderRadius: '50%', background: accent, left: `${(i * 37 + 10) % 90}%`, top: `${(i * 23 + 5) % 80}%`, opacity: 0.5 }} />)}
        </div>
      )}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ padding: '8px 14px', borderBottom: `1px solid ${border}`, background: card, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 800, fontSize: 11, color: accent, fontFamily: 'Syne, sans-serif' }}>{name.split(' ')[0]}</span>
          <div style={{ display: 'flex', gap: 10 }}>
            {sections.filter(s => s !== 'Hero').map(s => <span key={s} style={{ fontSize: 9, color: text, opacity: 0.5 }}>{s}</span>)}
          </div>
        </div>
        {sections.includes('Hero') && (
          <div style={{ padding: '22px 14px 14px', textAlign: template === 'minimalist' ? 'left' : 'center' }}>
            {animations && animType === 'Floating 3D' && <div style={{ width: 36, height: 36, borderRadius: '50%', border: `2px solid ${accent}`, margin: template === 'minimalist' ? '0 0 10px' : '0 auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>👤</div>}
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 17, color: text, margin: '0 0 4px' }}>{name}</h1>
            <p style={{ fontSize: 10, color: accent, fontWeight: 600, margin: '0 0 8px' }}>{bio}</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: template === 'minimalist' ? 'flex-start' : 'center' }}>
              <span style={{ background: accent, color: '#000', borderRadius: 100, padding: '2px 8px', fontSize: 9, fontWeight: 700 }}>Hire Me</span>
              <span style={{ border: `1px solid ${border}`, color: text, borderRadius: 100, padding: '2px 8px', fontSize: 9 }}>View Work</span>
            </div>
          </div>
        )}
        {sections.includes('Skills') && (
          <div style={{ padding: '10px 14px', borderTop: `1px solid ${border}` }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: text, marginBottom: 6, fontFamily: 'Syne, sans-serif' }}>Skills</div>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {skills.slice(0, 6).map(s => <span key={s} style={{ background: `${accent}18`, color: accent, borderRadius: 4, padding: '2px 6px', fontSize: 9, border: `1px solid ${accent}30` }}>{s}</span>)}
            </div>
          </div>
        )}
        {sections.includes('Projects') && repos.length > 0 && (
          <div style={{ padding: '10px 14px', borderTop: `1px solid ${border}` }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: text, marginBottom: 6, fontFamily: 'Syne, sans-serif' }}>Projects</div>
            {repos.map(r => <div key={r.name} style={{ background: card, border: `1px solid ${border}`, borderRadius: 5, padding: '5px 8px', marginBottom: 4 }}><div style={{ fontSize: 10, fontWeight: 600, color: text }}>{r.name}</div></div>)}
          </div>
        )}
        {sections.includes('Contact') && (
          <div style={{ padding: '10px 14px', borderTop: `1px solid ${border}`, textAlign: 'center' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: text, marginBottom: 5, fontFamily: 'Syne, sans-serif' }}>Contact</div>
            <span style={{ background: accent, color: '#000', borderRadius: 5, padding: '4px 12px', fontSize: 9, fontWeight: 700 }}>Get In Touch</span>
          </div>
        )}
      </div>
    </div>
  )
}

const OptionSection = ({ title, icon: Icon, children }) => (
  <div style={{ borderBottom: '1px solid var(--border)', padding: '16px 0' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12, color: 'var(--text-muted)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
      <Icon size={12} /> {title}
    </div>
    {children}
  </div>
)

export default function PortfolioBuilderPage() {
  const { user, profile } = useAuth()
  const { getData }       = useIntegrations()
  const navigate          = useNavigate()
  const githubData        = getData('github')

  const [options, setOptions] = useState({
    template: 'minimalist', accent: '#ccff00', animations: false,
    animType: 'Particles', sections: [...SECTIONS], font: 'sans',
  })
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated]   = useState(false)
  const [saved, setSaved]           = useState(false)
  const [error, setError]           = useState('')

  const userData = useMemo(() => ({
    name:   profile?.full_name || user?.email?.split('@')[0] || '',
    bio:    githubData?.bio || profile?.bio || '',
    skills: githubData?.repos ? [...new Set(githubData.repos.map(r => r.language).filter(Boolean))] : [],
    repos:  githubData?.repos || [],
  }), [profile, user, githubData])

  const set = (k, v) => setOptions(o => ({ ...o, [k]: v }))
  const toggleSection = (s) => set('sections', options.sections.includes(s) ? options.sections.filter(x => x !== s) : [...options.sections, s])

  // ── Generate Portfolio ─────────────────────────────────────────────
  const handleGenerate = async () => {
    setGenerating(true)
    setError('')
    try {
      const res = await fetch(`${BACKEND}/api/portfolio/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_data:    userData,
          builder_opts: options,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Generation failed')

      // Save to Supabase
      await supabase.from('portfolios').update({
        template:  options.template,
        ai_content: { ...data, builderOptions: options },
        is_published: true,
        updated_at: new Date().toISOString(),
      }).eq('user_id', user?.id)

      setGenerated(true)
      setTimeout(() => navigate(`/portfolio/${profile?.username || 'me'}`), 1200)
    } catch (err) {
      setError(err.message)
    } finally {
      setGenerating(false)
    }
  }

  // Save without generating
  const handleSave = async () => {
    await supabase.from('portfolios').update({ template: options.template, ai_content: { builderOptions: options }, updated_at: new Date().toISOString() }).eq('user_id', user?.id)
    setSaved(true); setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', display: 'flex' }}>
      <AppSidebar />

      <main style={{ flex: 1, marginLeft: 220, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }} className="builder-main">

        {/* Topbar */}
        <div style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: 13, fontWeight: 500, textDecoration: 'none' }}>
              <ArrowLeft size={14} /> Dashboard
            </Link>
            <span style={{ color: 'var(--border)' }}>|</span>
            <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#fff' }}>Portfolio Builder</span>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {/* Save draft */}
            <button onClick={handleSave} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 14px', fontSize: 12, color: saved ? 'var(--accent)' : 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              {saved ? <><Check size={13} /> Saved</> : 'Save Draft'}
            </button>
            {/* View portfolio */}
            {generated && (
              <Link to={`/portfolio/${profile?.username || 'me'}`} style={{ background: 'none', border: '1px solid var(--accent)', borderRadius: 8, padding: '8px 14px', fontSize: 12, color: 'var(--accent)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ExternalLink size={13} /> View Portfolio
              </Link>
            )}
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

          {/* ── Options panel ── */}
          <div style={{ width: 280, borderRight: '1px solid var(--border)', overflowY: 'auto', padding: '0 18px', flexShrink: 0 }}>

            <OptionSection title="Template" icon={Layout}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {TEMPLATES.map(t => (
                  <div key={t.id} onClick={() => set('template', t.id)} style={{ border: `1px solid ${options.template === t.id ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 8, padding: '9px 10px', cursor: 'pointer', background: options.template === t.id ? 'rgba(204,255,0,0.06)' : 'var(--bg-primary)', transition: 'all 0.15s' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: options.template === t.id ? 'var(--accent)' : '#fff' }}>{t.label}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{t.desc}</div>
                  </div>
                ))}
              </div>
            </OptionSection>

            <OptionSection title="Accent Color" icon={Palette}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {ACCENTS.map(a => (
                  <div key={a} onClick={() => set('accent', a)} style={{ width: 26, height: 26, borderRadius: '50%', background: a, cursor: 'pointer', border: options.accent === a ? '3px solid #fff' : '3px solid transparent', boxShadow: options.accent === a ? `0 0 0 2px ${a}` : 'none', transition: 'all 0.15s' }} />
                ))}
                <div style={{ position: 'relative', width: 26, height: 26 }}>
                  <input type="color" value={options.accent} onChange={e => set('accent', e.target.value)} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }} />
                  <div style={{ width: 26, height: 26, borderRadius: '50%', border: '2px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: 'var(--text-muted)', cursor: 'pointer' }}>+</div>
                </div>
              </div>
            </OptionSection>

            <OptionSection title="3D Animations" icon={Layers}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: options.animations ? 12 : 0 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Enable animations</span>
                <Toggle value={options.animations} onChange={v => set('animations', v)} />
              </div>
              {options.animations && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {ANIM_TYPES.map(a => (
                    <div key={a} onClick={() => set('animType', a)} style={{ padding: '7px 10px', borderRadius: 7, cursor: 'pointer', fontSize: 12, border: `1px solid ${options.animType === a ? 'var(--accent)' : 'var(--border)'}`, color: options.animType === a ? 'var(--accent)' : 'var(--text-secondary)', background: options.animType === a ? 'rgba(204,255,0,0.06)' : 'var(--bg-primary)' }}>{a}</div>
                  ))}
                </div>
              )}
            </OptionSection>

            <OptionSection title="Sections" icon={Eye}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {SECTIONS.map(s => (
                  <div key={s} onClick={() => s !== 'Hero' && toggleSection(s)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)', cursor: s === 'Hero' ? 'default' : 'pointer' }}>
                    <span>{s}{s === 'Hero' && <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 4 }}>(always on)</span>}</span>
                    <Toggle value={options.sections.includes(s)} onChange={() => s !== 'Hero' && toggleSection(s)} disabled={s === 'Hero'} />
                  </div>
                ))}
              </div>
            </OptionSection>

            <OptionSection title="Font Style" icon={Monitor}>
              <div style={{ display: 'flex', gap: 6 }}>
                {[{ id: 'sans', label: 'Sans' }, { id: 'mono', label: 'Mono' }, { id: 'serif', label: 'Serif' }].map(f => (
                  <div key={f.id} onClick={() => set('font', f.id)} style={{ flex: 1, padding: '7px', textAlign: 'center', borderRadius: 7, cursor: 'pointer', fontSize: 12, border: `1px solid ${options.font === f.id ? 'var(--accent)' : 'var(--border)'}`, color: options.font === f.id ? 'var(--accent)' : 'var(--text-secondary)', background: options.font === f.id ? 'rgba(204,255,0,0.06)' : 'var(--bg-primary)' }}>{f.label}</div>
                ))}
              </div>
            </OptionSection>

            {/* ── GENERATE BUTTON ── */}
            <div style={{ padding: '20px 0 24px' }}>
              {error && <div style={{ background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)', borderRadius: 8, padding: '8px 12px', marginBottom: 12, color: 'var(--danger)', fontSize: 12 }}>{error}</div>}
              <button
                onClick={handleGenerate}
                disabled={generating || generated}
                style={{
                  width: '100%', background: generated ? 'rgba(204,255,0,0.15)' : 'var(--accent)',
                  color: generated ? 'var(--accent)' : '#000',
                  border: generated ? '1px solid rgba(204,255,0,0.4)' : 'none',
                  borderRadius: 10, padding: '13px 20px',
                  fontSize: 14, fontWeight: 800, cursor: generating ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  fontFamily: 'Syne, sans-serif',
                  transition: 'all 0.2s ease',
                  opacity: generating ? 0.8 : 1,
                }}
              >
                {generating ? (
                  <><div style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid #000', borderTop: '2px solid transparent', animation: 'spin 0.7s linear infinite' }} /> Generating...</>
                ) : generated ? (
                  <><Check size={16} /> Portfolio Ready! Redirecting...</>
                ) : (
                  <><Zap size={16} /> Generate with AI</>
                )}
              </button>
              <p style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', marginTop: 8, lineHeight: 1.5 }}>
                AI aapka data use karke portfolio generate karega
              </p>
            </div>
          </div>

          {/* ── Preview panel ── */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Monitor size={12} color="var(--text-muted)" />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>Live Preview</span>
              <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 'auto', opacity: 0.5 }}>Options change karo — preview turant update hoti hai</span>
            </div>
            <div style={{ flex: 1, overflow: 'hidden', margin: 16, border: '1px solid var(--border)', borderRadius: 12, boxShadow: '0 4px 24px rgba(0,0,0,0.4)' }}>
              <LivePreview options={options} userData={userData} />
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .builder-main { margin-left: 220px; }
        @media (max-width: 768px) { .builder-main { margin-left: 0; } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

function Toggle({ value, onChange, disabled }) {
  return (
    <div onClick={() => !disabled && onChange(!value)} style={{ width: 38, height: 20, borderRadius: 99, position: 'relative', cursor: disabled ? 'default' : 'pointer', background: value ? 'var(--accent)' : 'var(--border)', transition: 'background 0.2s', opacity: disabled ? 0.4 : 1, flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: 2, left: value ? 19 : 2, width: 16, height: 16, borderRadius: '50%', background: value ? '#000' : '#888', transition: 'left 0.2s' }} />
    </div>
  )
}
