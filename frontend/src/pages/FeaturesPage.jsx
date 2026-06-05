import { useState } from 'react'
import { FileText, Sparkles, Globe, BarChart2, Link2, Code2 } from 'lucide-react'

const GithubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
  </svg>
)

const LinkedinIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
)
import PublicNavbar from '../components/layout/PublicNavbar'
import Footer from '../components/layout/Footer'
import Card from '../components/ui/Card'

const features = [
  { icon: FileText, title: 'CV Upload & Parse', desc: 'PDF, DOCX, TXT. AI extracts everything automatically and structures your data beautifully.' },
  { icon: GithubIcon, title: 'GitHub Integration', desc: 'OAuth connect. Automatically pulls your best repos, stars, commit graphs, and showcases your work.' },
  { icon: LinkedinIcon, title: 'LinkedIn Import', desc: 'Upload your data export. AI merges it seamlessly into your portfolio narrative.' },
  { icon: Sparkles, title: 'AI Content Writing', desc: 'Your raw data rewritten into recruiter-ready narratives. Bio, projects, skills — all polished.' },
  { icon: Globe, title: 'Live Portfolio URL', desc: 'name.portfolioai.app goes live in under 60 seconds. No setup. No hosting. Just share.' },
  { icon: BarChart2, title: 'Analytics Dashboard', desc: 'See who viewed your portfolio and which company they\'re from. Real-time insights.' },
]

const templateTabs = ['Developer', 'Designer', 'Marketer', 'Video Editor', 'Writer', 'Other']

const templatePreviews = {
  Developer: [
    { name: 'Terminal Dark', color: '#0a0a0a', accent: '#ccff00' },
    { name: 'Code Clean', color: '#0d1117', accent: '#58a6ff' },
    { name: 'Matrix', color: '#021b01', accent: '#00ff41' },
  ],
  Designer: [
    { name: 'Portfolio Grid', color: '#f8f8f8', accent: '#ff4081', dark: true },
    { name: 'Minimal White', color: '#ffffff', accent: '#000000', dark: true },
    { name: 'Colorful', color: '#1a0533', accent: '#e040fb' },
  ],
  Marketer: [
    { name: 'Growth', color: '#0a1628', accent: '#4d9eff' },
    { name: 'Bold Brand', color: '#1a0a00', accent: '#ff6b35' },
    { name: 'Clean Pro', color: '#111', accent: '#ccff00' },
  ],
}

export default function FeaturesPage() {
  const [activeTab, setActiveTab] = useState('Developer')

  const previews = templatePreviews[activeTab] || templatePreviews.Developer

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <PublicNavbar />
      <div style={{ paddingTop: 80 }}>

        {/* Hero */}
        <section style={{ padding: '60px 20px 48px' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <div style={{ color: 'var(--accent-hover)', fontSize: 12, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>01 — Platform Features</div>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 'clamp(36px, 5vw, 52px)', color: '#fff', marginBottom: 16, lineHeight: 1.1 }}>
              Everything You Need to<br />
              <span style={{ color: 'var(--accent)' }}>Land Your Dream Job.</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 16, maxWidth: 520 }}>
              One platform. Multiple integrations. AI that does the hard work.
            </p>
          </div>
        </section>

        {/* Features grid */}
        <section style={{ padding: '0 20px 64px' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: 20 }}>
            {features.map(f => {
              const Icon = f.icon
              return (
                <Card key={f.title} style={{ padding: 28 }}>
                  <div style={{ width: 40, height: 40, background: 'var(--bg-card-hover)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, border: '1px solid var(--border-accent)' }}>
                    <Icon size={18} color="var(--accent)" />
                  </div>
                  {/* <div style={{ height: 3, width: 32, background: 'var(--accent)', borderRadius: 2, marginBottom: 16 }} /> */}
                  <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17, color: '#fff', marginBottom: 10 }}>{f.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
                </Card>
              )
            })}
          </div>
        </section>

        {/* Templates section */}
        <section style={{ padding: '0 20px 80px' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <div style={{ color: 'var(--accent-hover)', fontSize: 12, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>02 — Supported Domains</div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 36, color: '#fff', marginBottom: 28 }}>Choose Your Style</h2>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32 }}>
              {templateTabs.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '8px 18px', borderRadius: 100, border: 'none', cursor: 'pointer',
                    fontSize: 13, fontWeight: 600, fontFamily: 'DM Sans, sans-serif',
                    background: activeTab === tab ? 'var(--accent)' : 'var(--bg-card)',
                    color: activeTab === tab ? '#000' : 'var(--text-secondary)',
                    border: activeTab === tab ? 'none' : '1px solid var(--border)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Template preview */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 24 }}>
              <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 16 }}>{activeTab} Template Preview</div>
              <div style={{ background: '#0a0a0a', borderRadius: 8, padding: 20, fontFamily: 'monospace', fontSize: 13, lineHeight: 1.8, color: '#888' }}>
                <span style={{ color: '#888' }}>export default </span>
                <span style={{ color: 'var(--accent)' }}>function</span>
                <span style={{ color: '#fff' }}> Portfolio() {'{'}</span><br />
                <span style={{ paddingLeft: 16, color: '#888' }}>return </span>
                <span style={{ color: 'var(--accent)' }}>&lt;Hero</span>
                <span style={{ color: '#4d9eff' }}> name</span>
                <span style={{ color: '#fff' }}>={'\'Ali\''}</span>
                <span style={{ color: '#4d9eff' }}> role</span>
                <span style={{ color: '#fff' }}>={'\'Full-Stack Dev\''}</span>
                <span style={{ color: 'var(--accent)' }}> /&gt;</span><br />
                <span style={{ paddingLeft: 16 }}>
                  <span style={{ color: 'var(--accent)' }}>&lt;Projects</span>
                  <span style={{ color: '#4d9eff' }}> data</span>
                  <span style={{ color: '#fff' }}>={'{githubRepos}'}</span>
                  <span style={{ color: 'var(--accent)' }}> /&gt;</span>
                </span><br />
                <span style={{ paddingLeft: 16 }}>
                  <span style={{ color: 'var(--accent)' }}>&lt;Skills</span>
                  <span style={{ color: '#4d9eff' }}> stack</span>
                  <span style={{ color: '#fff' }}>={"{'[\"React\",\"Python\",\"Node\"]'}"}</span>
                  <span style={{ color: 'var(--accent)' }}> /&gt;</span>
                </span><br />
                <span style={{ color: '#fff' }}>{'}'}</span>
                <span style={{ marginLeft: 8, fontSize: 11, color: 'var(--accent)' }}>← Live code-style template</span>
              </div>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  )
}
