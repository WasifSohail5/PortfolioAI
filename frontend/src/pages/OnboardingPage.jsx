import { useState, useRef, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Upload, Check, Loader, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useIntegrations } from '../hooks/useIntegrations'
import { supabase } from '../lib/supabase'

const BACKEND = 'http://localhost:8000'

const GithubIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
  </svg>
)
const LinkedinIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
)
const FacebookIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
)

const STEPS = [
  { id: 'welcome',  label: 'Welcome'  },
  { id: 'cv',       label: 'CV'       },
  { id: 'github',   label: 'GitHub'   },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'facebook', label: 'Facebook' },
]

export default function OnboardingPage() {
  const { user, profile }              = useAuth()
  const { connect, isConnected }       = useIntegrations()
  const navigate                       = useNavigate()
  const [params]                       = useSearchParams()

  const [step, setStep]                = useState(0)
  const [cvFile, setCvFile]            = useState(null)
  const [cvUploading, setCvUploading]  = useState(false)
  const [cvDone, setCvDone]            = useState(false)
  const [cvError, setCvError]          = useState('')
  const [dragOver, setDragOver]        = useState(false)
  const fileRef                        = useRef(null)
  const liRef                          = useRef(null)
  const [liUploading, setLiUploading]  = useState(false)

  const firstName = profile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'there'

  // ── Resume step after OAuth redirect ──────────────────────────────
  useEffect(() => {
    // Check if returning from OAuth (via data-sources callback)
    const resumeStep = localStorage.getItem('onboarding_resume_step')
    if (resumeStep) {
      setStep(parseInt(resumeStep))
      localStorage.removeItem('onboarding_resume_step')
    }

    // Check if URL has oauth result (backup — if backend redirected here directly)
    const integration = params.get('integration')
    const status      = params.get('status')
    const dataParam   = params.get('data')
    if (integration && status === 'success' && dataParam) {
      try {
        const decoded = JSON.parse(atob(dataParam))
        connect(integration, decoded)
      } catch {}
      window.history.replaceState({}, '', '/onboarding')
    }
  }, [params, connect])

  // ── CV upload ──────────────────────────────────────────────────────
  const handleCvUpload = async (file) => {
    if (!file) return
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['pdf', 'docx'].includes(ext)) { setCvError('Sirf PDF ya DOCX.'); return }
    setCvFile(file); setCvError(''); setCvUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const res  = await fetch(`${BACKEND}/api/cv/upload`, { method: 'POST', body: form })
      const data = await res.json()
      if (res.ok) {
        await supabase.from('portfolios').update({ raw_cv_data: data }).eq('user_id', user.id)
        setCvDone(true)
      } else { setCvError(data.detail || 'Upload failed.') }
    } catch { setCvError('Backend se connect nahi ho saka.') }
    finally { setCvUploading(false) }
  }

  // ── LinkedIn upload ────────────────────────────────────────────────
  const handleLinkedIn = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLiUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch(`${BACKEND}/api/integrations/linkedin/upload`, { method: 'POST', body: form })
      if (!res.ok) throw new Error('failed')
      const result = await res.json()
      connect('linkedin', result.data)
    } catch {}
    finally { setLiUploading(false); if (liRef.current) liRef.current.value = '' }
  }

  // ── OAuth redirect — save current step first ───────────────────────
  const goOAuth = (url, currentStep) => {
    localStorage.setItem('onboarding_resume_step', String(currentStep))
    window.location.href = url
  }

  // ── Complete onboarding ────────────────────────────────────────────
  const handleFinish = () => {
    if (user) localStorage.setItem(`onboarding_done_${user.id}`, 'true')
    navigate('/portfolio-builder')
  }

  const isLastStep = step === STEPS.length - 1

  // ── Step content ───────────────────────────────────────────────────
  const renderStep = () => {
    switch (step) {

      case 0:
        return (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🚀</div>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 26, color: '#fff', marginBottom: 10 }}>
              Welcome, {firstName}!
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.8, marginBottom: 28 }}>
              AI-powered portfolio banane mein <strong style={{ color: '#fff' }}>3 minutes</strong> lagenge.
              In sources se data lenge:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left' }}>
              {[
                { icon: '📄', label: 'CV / Resume',  sub: 'Experience, skills, education' },
                { icon: '🐙', label: 'GitHub',        sub: 'Projects, languages, repos' },
                { icon: '💼', label: 'LinkedIn',      sub: 'Work history, connections' },
                { icon: '👤', label: 'Facebook',      sub: 'Profile photo, basic info' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 10 }}>
                  <span style={{ fontSize: 20 }}>{item.icon}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{item.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )

      case 1:
        return (
          <div>
            <StepHeader icon="📄" title="Upload your CV" sub="PDF ya DOCX — AI data automatically extract karega" />
            {!cvDone ? (
              <>
                <div
                  onDrop={e => { e.preventDefault(); setDragOver(false); handleCvUpload(e.dataTransfer.files[0]) }}
                  onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onClick={() => fileRef.current?.click()}
                  style={{ border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border-accent)'}`, borderRadius: 12, padding: '36px 24px', textAlign: 'center', cursor: 'pointer', background: dragOver ? 'rgba(204,255,0,0.04)' : 'var(--bg-primary)', transition: 'all 0.2s ease' }}
                >
                  <input ref={fileRef} type="file" accept=".pdf,.docx" style={{ display: 'none' }} onChange={e => handleCvUpload(e.target.files[0])} />
                  {cvUploading
                    ? <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}><Loader size={28} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} /><span style={{ color: 'var(--accent)', fontSize: 14, fontWeight: 600 }}>Uploading...</span></div>
                    : <><Upload size={28} color="var(--accent)" style={{ marginBottom: 10 }} /><div style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 4 }}>PDF ya DOCX drop karo</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ya click karo to browse • Max 10MB</div></>}
                </div>
                {cvError && <div style={{ marginTop: 8, color: 'var(--danger)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}><X size={12} />{cvError}</div>}
              </>
            ) : (
              <DoneBox label={cvFile?.name} sub="CV uploaded!" onUndo={() => { setCvDone(false); setCvFile(null) }} />
            )}
          </div>
        )

      case 2:
        return (
          <div>
            <StepHeader icon={<GithubIcon />} title="Connect GitHub" sub="Repos, languages, projects auto-import honge" />
            {isConnected('github') ? (
              <DoneBox label="GitHub Connected!" sub="Repos successfully imported" />
            ) : (
              <OAuthBox
                description="GitHub connect karne se aapke public repos, languages, aur project descriptions automatically portfolio mein aa jayenge."
                buttonLabel="Connect GitHub"
                buttonStyle={{ background: '#fff', color: '#000' }}
                icon={<GithubIcon />}
                onClick={() => goOAuth(`${BACKEND}/api/auth/github/login`, 2)}
              />
            )}
          </div>
        )

      case 3:
        return (
          <div>
            <StepHeader icon={<LinkedinIcon />} title="Upload LinkedIn Data" sub="ZIP file export karo aur yahan upload karo" />
            {isConnected('linkedin') ? (
              <DoneBox label="LinkedIn Data Imported!" sub="Experience & education added" />
            ) : (
              <div>
                <input ref={liRef} type="file" accept=".zip" style={{ display: 'none' }} onChange={handleLinkedIn} />
                <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, textAlign: 'center' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20, lineHeight: 1.7 }}>
                    LinkedIn se data export karo aur ZIP yahan upload karo.
                  </p>
                  <button onClick={() => liRef.current?.click()} style={{ background: '#0a66c2', color: '#fff', border: 'none', borderRadius: 8, padding: '11px 22px', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    {liUploading ? <><Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> Uploading...</> : <><Upload size={14} /> Upload ZIP</>}
                  </button>
                </div>
                <div style={{ marginTop: 12, background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', marginBottom: 6 }}>ZIP kaise nikalen?</div>
                  <ol style={{ color: 'var(--text-muted)', fontSize: 11, lineHeight: 2, paddingLeft: 16, margin: 0 }}>
                    <li>LinkedIn → Settings & Privacy</li>
                    <li>Data Privacy → Get a copy of your data</li>
                    <li>Profile select → Download link email pe aayega</li>
                    <li>Woh ZIP yahan upload karo</li>
                  </ol>
                </div>
              </div>
            )}
          </div>
        )

      case 4:
        return (
          <div>
            <StepHeader icon={<FacebookIcon />} title="Connect Facebook" sub="Profile photo aur basic info import hoga" />
            {isConnected('facebook') ? (
              <DoneBox label="Facebook Connected!" sub="Profile info imported" />
            ) : (
              <OAuthBox
                description="Facebook se profile photo aur basic information import hogi jo portfolio mein use hogi."
                buttonLabel="Connect Facebook"
                buttonStyle={{ background: '#1877f2', color: '#fff' }}
                icon={<FacebookIcon />}
                onClick={() => goOAuth(`${BACKEND}/api/auth/facebook/login`, 4)}
              />
            )}
          </div>
        )

      default: return null
    }
  }

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 520 }}>

        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 22, color: '#fff' }}>
            <span style={{ color: 'var(--accent)' }}>Portfolio</span>AI
          </span>
        </div>

        {/* Progress */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 28 }}>
          {STEPS.map((s, i) => (
            <div key={s.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
              <div style={{ width: '100%', height: 3, borderRadius: 99, background: i <= step ? 'var(--accent)' : 'var(--border)', transition: 'background 0.3s ease' }} />
              <span style={{ fontSize: 10, color: i === step ? 'var(--accent)' : 'var(--text-muted)', fontWeight: i === step ? 700 : 400 }}>{s.label}</span>
            </div>
          ))}
        </div>

        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: '32px 28px' }}>
          {renderStep()}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, gap: 10 }}>
            {step > 0
              ? <button onClick={() => setStep(s => s - 1)} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 18px', fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>Back</button>
              : <div />}

            <div style={{ display: 'flex', gap: 10 }}>
              {step > 0 && !isLastStep && (
                <button onClick={() => setStep(s => s + 1)} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 18px', fontSize: 13, color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
                  Skip
                </button>
              )}
              {!isLastStep
                ? <button onClick={() => setStep(s => s + 1)} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {step === 0 ? 'Get Started' : 'Next'} <ArrowRight size={15} />
                  </button>
                : <button onClick={handleFinish} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    Go to Builder <ArrowRight size={15} />
                  </button>}
            </div>
          </div>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12, marginTop: 16 }}>
          Step {step + 1} of {STEPS.length}
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

// ── Small reusable components ──────────────────────────────────────
function StepHeader({ icon, title, sub }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(204,255,0,0.1)', border: '1px solid rgba(204,255,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: typeof icon === 'string' ? 20 : undefined }}>
        {icon}
      </div>
      <div>
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20, color: '#fff', margin: 0 }}>{title}</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 12, margin: 0 }}>{sub}</p>
      </div>
    </div>
  )
}

function DoneBox({ label, sub, onUndo }) {
  return (
    <div style={{ background: 'rgba(204,255,0,0.08)', border: '1px solid rgba(204,255,0,0.3)', borderRadius: 12, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Check size={18} color="#000" />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--accent)' }}>{sub}</div>
      </div>
      {onUndo && (
        <button onClick={onUndo} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
          <X size={16} />
        </button>
      )}
    </div>
  )
}

function OAuthBox({ description, buttonLabel, buttonStyle, icon, onClick }) {
  return (
    <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 12, padding: '24px', textAlign: 'center' }}>
      <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20, lineHeight: 1.7 }}>{description}</p>
      <button onClick={onClick} style={{ ...buttonStyle, border: 'none', borderRadius: 8, padding: '11px 22px', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        {icon} {buttonLabel}
      </button>
    </div>
  )
}
