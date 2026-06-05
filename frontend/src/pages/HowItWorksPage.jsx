import { Upload, Link2, Sparkles, Share2, Clock, ArrowRight } from 'lucide-react'
import PublicNavbar from '../components/layout/PublicNavbar'
import Footer from '../components/layout/Footer'
import { Link } from 'react-router-dom'

const steps = [
  {
    num: '01',
    icon: Upload,
    title: 'Upload Your CV',
    desc: 'Drag & drop your PDF, DOCX, or paste plain text. Takes 10 seconds.',
    visual: (
      <div style={{ border: '2px dashed var(--border-accent)', borderRadius: 10, padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
        <Upload size={28} style={{ margin: '0 auto 10px', display: 'block', color: 'var(--accent)' }} />
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Drop file here</div>
        <div style={{ fontSize: 11, marginTop: 4, color: 'var(--text-muted)' }}>PDF, DOCX, TXT</div>
      </div>
    ),
  },
  {
    num: '02',
    icon: Link2,
    title: 'Connect Accounts',
    desc: 'One-click GitHub OAuth. LinkedIn data import. Facebook profile.',
    visual: (
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button style={{ flex: 1, minWidth: 100, background: '#1a1a1a', border: '1px solid var(--border-accent)', borderRadius: 8, padding: '12px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontSize: 13, fontWeight: 600, fontFamily: 'DM Sans, sans-serif' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
          GitHub
        </button>
        <button style={{ flex: 1, minWidth: 100, background: '#0a66c2', border: 'none', borderRadius: 8, padding: '12px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontSize: 13, fontWeight: 600, fontFamily: 'DM Sans, sans-serif' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
          LinkedIn
        </button>
        <button style={{ flex: 1, minWidth: 100, background: '#1877f2', border: 'none', borderRadius: 8, padding: '12px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontSize: 13, fontWeight: 600, fontFamily: 'DM Sans, sans-serif' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
          Facebook
        </button>
      </div>
    ),
  },
  {
    num: '03',
    icon: Sparkles,
    title: 'AI Generates',
    desc: 'Claude AI parses your data, writes your story, designs your portfolio.',
    visual: (
      <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 10, padding:20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>Generating...</span>
          <span style={{ color: 'var(--accent)', fontSize: 13, fontWeight: 700 }}>68%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: '68%' }} />
        </div>
        <div style={{ marginTop: 10, fontSize: 11, color: 'var(--text-muted)' }}>AI analyzing your experience data...</div>
      </div>
    ),
  },
  {
    num: '04',
    icon: Share2,
    title: 'Publish & Share',
    desc: 'Your live URL is ready. Share it anywhere. Update anytime.',
    visual: (
      <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 10, padding: 16, display: 'flex', gap: 10, alignItems: 'center' }}>
        <input readOnly value="ali.portfolioai.app" style={{ flex: 1, background: 'var(--bg-input)', color: 'var(--accent)', fontWeight: 600 }} />
        <Link to="/portfolio/ali-hassan" className="btn-primary" style={{ whiteSpace: 'nowrap', fontSize: 13, padding: '10px 16px' }}>
          Go Live →
        </Link>
      </div>
    ),
  },
]

export default function HowItWorksPage() {
  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <PublicNavbar />
      <div style={{ paddingTop: 80 }}>

        {/* Hero */}
        <section style={{ padding: '60px 20px 48px' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>03 — Process</div>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 'clamp(36px, 5vw, 52px)', color: '#fff', lineHeight: 1.1 }}>
              From CV to Live Portfolio<br />
              <span style={{ color: 'var(--accent)' }}>in 4 Simple Steps.</span>
            </h1>
          </div>
        </section>

        {/* Steps */}
        <section style={{ padding: '0 20px 0' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 0 }}>
            {steps.map((step, i) => {
              const Icon = step.icon
              return (
                <div key={step.num} style={{ display: 'flex', gap: 40, flexWrap: 'wrap', alignItems: 'flex-start', padding: '40px 0', borderBottom: i < steps.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  {/* Step indicator */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 60 }}>
                    <div style={{ width: 52, height: 52, borderRadius: '50%', border: i === 0 ? '2px solid var(--accent)' : '2px solid var(--border-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: i === 0 ? 'rgba(204,255,0,0.1)' : 'transparent' }}>
                      <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 16, color: i === 0 ? 'var(--accent)' : 'var(--text-secondary)' }}>{step.num}</span>
                    </div>
                    {i < steps.length - 1 && (
                      <div style={{ width: 2, height: 60, background: 'linear-gradient(to bottom, var(--accent), var(--border))', marginTop: 8, opacity: 0.5 }} />
                    )}
                  </div>

                  {/* Content */}
                  <div style={{ flex: '1 1 300px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                      {/* <Icon size={20} color="var(--accent)" /> */}
                      <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 22, color: '#fff' }}>{step.title}</h2>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, maxWidth: 420 }}>{step.desc}</p>
                  </div>

                  {/* Visual */}
                  <div style={{ flex: '1 1 300px', maxWidth: 380 }}>
                    {step.visual}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Bottom banner */}
        <section style={{ padding: '20px 20px 80px' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <div style={{ background: '#ccff0040', borderRadius: 12, padding: '10px 32px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <Clock size={20} color="#000" />
              <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 16, color: '#000' }}>
                Average time from signup to published portfolio: 4 minutes 32 seconds
              </span>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  )
}
