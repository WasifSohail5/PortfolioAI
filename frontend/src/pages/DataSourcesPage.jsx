import { useState, useEffect, useRef } from 'react'
import { CheckCircle, XCircle, Upload, Loader, X, RefreshCw } from 'lucide-react'
import AppSidebar from '../components/layout/AppSidebar'
import { useIntegrations } from '../hooks/useIntegrations'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'

const BACKEND = 'http://localhost:8000'

const GithubIcon  = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
const LinkedinIcon = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
const FacebookIcon = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>

function Toast({ message, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t) }, [onClose])
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 999, background: type === 'success' ? 'rgba(204,255,0,0.15)' : 'rgba(255,68,68,0.15)', border: `1px solid ${type === 'success' ? 'rgba(204,255,0,0.4)' : 'rgba(255,68,68,0.4)'}`, borderRadius: 10, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
      {type === 'success' ? <CheckCircle size={15} color="var(--accent)" /> : <XCircle size={15} color="var(--danger)" />}
      <span style={{ fontSize: 13, color: '#fff', fontWeight: 500 }}>{message}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginLeft: 4 }}><X size={13} /></button>
    </div>
  )
}

export default function DataSourcesPage() {
  const { user }                                   = useAuth()
  const { connect, disconnect, isConnected, getData } = useIntegrations()
  const navigate                                   = useNavigate()
  const [toast, setToast]                          = useState(null)
  const [cvFile, setCvFile]                        = useState(null)
  const [cvUploading, setCvUploading]              = useState(false)
  const [cvDone, setCvDone]                        = useState(false)
  const [liUploading, setLiUploading]              = useState(false)
  const [dragOver, setDragOver]                    = useState(false)
  const cvRef                                      = useRef(null)
  const liRef                                      = useRef(null)

  // Handle OAuth callback + onboarding return
  useEffect(() => {
    const params      = new URLSearchParams(window.location.search)
    const integration = params.get('integration')
    const status      = params.get('status')
    const dataParam   = params.get('data')

    if (integration && status === 'success' && dataParam) {
      try {
        const decoded = JSON.parse(atob(dataParam))
        connect(integration, decoded)
        setToast({ message: `${integration.charAt(0).toUpperCase() + integration.slice(1)} connected!`, type: 'success' })
      } catch {
        setToast({ message: `Failed to parse data`, type: 'error' })
      }
    } else if (integration && status === 'error') {
      setToast({ message: `Failed to connect ${integration}.`, type: 'error' })
    }
    window.history.replaceState({}, '', '/data-sources')

    // ── Key fix: if user came from onboarding OAuth, send them back ──
    const resumeStep = localStorage.getItem('onboarding_resume_step')
    if (resumeStep && integration) {
      // Small delay so toast shows before redirect
      setTimeout(() => navigate('/onboarding'), 1200)
    }
  }, [connect, navigate])

  const handleCvUpload = async (file) => {
    if (!file) return
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['pdf', 'docx'].includes(ext)) { setToast({ message: 'Sirf PDF ya DOCX.', type: 'error' }); return }
    setCvFile(file); setCvUploading(true)
    try {
      const form = new FormData(); form.append('file', file)
      const res  = await fetch(`${BACKEND}/api/cv/upload`, { method: 'POST', body: form })
      const data = await res.json()
      if (res.ok) {
        await supabase.from('portfolios').update({ raw_cv_data: data }).eq('user_id', user.id)
        setCvDone(true); setToast({ message: 'CV uploaded!', type: 'success' })
      } else { setToast({ message: data.detail || 'Upload failed.', type: 'error' }) }
    } catch { setToast({ message: 'Backend se connect nahi ho saka.', type: 'error' }) }
    finally { setCvUploading(false) }
  }

  const handleLinkedIn = async (e) => {
    const file = e.target.files?.[0]; if (!file) return
    setLiUploading(true)
    try {
      const form = new FormData(); form.append('file', file)
      const res = await fetch(`${BACKEND}/api/integrations/linkedin/upload`, { method: 'POST', body: form })
      if (!res.ok) throw new Error('failed')
      const result = await res.json()
      connect('linkedin', result.data)
      setToast({ message: 'LinkedIn data imported!', type: 'success' })
    } catch { setToast({ message: 'LinkedIn upload failed.', type: 'error' }) }
    finally { setLiUploading(false); if (liRef.current) liRef.current.value = '' }
  }

  const connectedCount = ['github', 'linkedin', 'facebook'].filter(k => isConnected(k)).length + (cvDone ? 1 : 0)

  const cardStyle = (key) => ({
    background: 'var(--bg-card)',
    border: `1px solid ${isConnected(key) || (key === 'cv' && cvDone) ? 'rgba(204,255,0,0.35)' : 'var(--border)'}`,
    borderRadius: 14, padding: 24,
  })

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', display: 'flex' }}>
      <AppSidebar />
      <main className="ds-main">
        <div className="ds-mobile-spacer" />

        <div style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 40 }}>
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}><span style={{ color: 'var(--accent)', fontWeight: 600 }}>PortfolioAI</span> → Data Sources</div>
          {connectedCount > 0 && <span style={{ background: 'rgba(204,255,0,0.1)', color: 'var(--accent)', border: '1px solid rgba(204,255,0,0.2)', borderRadius: 100, padding: '4px 12px', fontSize: 12, fontWeight: 600 }}>● {connectedCount}/4 connected</span>}
        </div>

        <div style={{ padding: '28px 24px', maxWidth: 800 }}>
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, color: '#fff' }}>Data Sources</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 6 }}>Kabhi bhi apna data update ya re-connect kar sakte hain.</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* CV */}
            <div style={cardStyle('cv')}>
              <SourceHeader icon="📄" name="CV / Resume" connected={cvDone} connectedLabel="Uploaded" notConnectedLabel="Not uploaded" />
              {cvDone ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{cvFile?.name || 'CV uploaded'}</span>
                  <button onClick={() => { setCvDone(false); setCvFile(null); setTimeout(() => cvRef.current?.click(), 100) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <RefreshCw size={12} /> Update
                  </button>
                </div>
              ) : (
                <div onDrop={e => { e.preventDefault(); setDragOver(false); handleCvUpload(e.dataTransfer.files[0]) }} onDragOver={e => { e.preventDefault(); setDragOver(true) }} onDragLeave={() => setDragOver(false)} onClick={() => cvRef.current?.click()}
                  style={{ border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border-accent)'}`, borderRadius: 10, padding: 24, textAlign: 'center', cursor: 'pointer', background: dragOver ? 'rgba(204,255,0,0.04)' : 'var(--bg-primary)', transition: 'all 0.2s' }}>
                  <input ref={cvRef} type="file" accept=".pdf,.docx" style={{ display: 'none' }} onChange={e => handleCvUpload(e.target.files[0])} />
                  {cvUploading
                    ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, color: 'var(--accent)', fontSize: 13 }}><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Uploading...</div>
                    : <><Upload size={20} color="var(--accent)" style={{ marginBottom: 8 }} /><div style={{ fontSize: 13, color: '#fff', fontWeight: 600 }}>PDF ya DOCX drop karo</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ya click karo to browse</div></>}
                </div>
              )}
            </div>

            {/* GitHub */}
            <div style={cardStyle('github')}>
              <SourceHeader icon={<GithubIcon />} name="GitHub" connected={isConnected('github')} connectedLabel={`@${getData('github')?.username || 'Connected'}`} notConnectedLabel="Not connected" />
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={() => window.location.href = `${BACKEND}/api/auth/github/login`} style={{ background: isConnected('github') ? 'var(--bg-primary)' : '#fff', color: '#000', border: isConnected('github') ? '1px solid var(--border)' : 'none', borderRadius: 8, padding: '9px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {isConnected('github') ? <><RefreshCw size={13} /> Re-sync</> : <><GithubIcon size={14} /> Connect GitHub</>}
                </button>
                {isConnected('github') && <button onClick={() => disconnect('github')} style={{ background: 'transparent', border: '1px solid rgba(255,68,68,0.3)', borderRadius: 8, padding: '9px 16px', fontSize: 13, fontWeight: 600, color: 'var(--danger)', cursor: 'pointer' }}>Disconnect</button>}
              </div>
            </div>

            {/* LinkedIn */}
            <div style={cardStyle('linkedin')}>
              <SourceHeader icon={<LinkedinIcon />} name="LinkedIn" connected={isConnected('linkedin')} connectedLabel="Data imported" notConnectedLabel="Not connected" />
              <input ref={liRef} type="file" accept=".zip" style={{ display: 'none' }} onChange={handleLinkedIn} />
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={() => liRef.current?.click()} style={{ background: isConnected('linkedin') ? 'var(--bg-primary)' : '#0a66c2', color: '#fff', border: isConnected('linkedin') ? '1px solid var(--border)' : 'none', borderRadius: 8, padding: '9px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {liUploading ? <><Loader size={13} style={{ animation: 'spin 1s linear infinite' }} /> Uploading...</> : isConnected('linkedin') ? <><RefreshCw size={13} /> Update ZIP</> : <><Upload size={13} /> Upload ZIP</>}
                </button>
                {isConnected('linkedin') && <button onClick={() => disconnect('linkedin')} style={{ background: 'transparent', border: '1px solid rgba(255,68,68,0.3)', borderRadius: 8, padding: '9px 16px', fontSize: 13, fontWeight: 600, color: 'var(--danger)', cursor: 'pointer' }}>Disconnect</button>}
              </div>
            </div>

            {/* Facebook */}
            <div style={cardStyle('facebook')}>
              <SourceHeader icon={<FacebookIcon />} name="Facebook" connected={isConnected('facebook')} connectedLabel={getData('facebook')?.name || 'Connected'} notConnectedLabel="Not connected" />
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={() => window.location.href = `${BACKEND}/api/auth/facebook/login`} style={{ background: isConnected('facebook') ? 'var(--bg-primary)' : '#1877f2', color: '#fff', border: isConnected('facebook') ? '1px solid var(--border)' : 'none', borderRadius: 8, padding: '9px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {isConnected('facebook') ? <><RefreshCw size={13} /> Re-connect</> : <><FacebookIcon size={13} /> Connect Facebook</>}
                </button>
                {isConnected('facebook') && <button onClick={() => disconnect('facebook')} style={{ background: 'transparent', border: '1px solid rgba(255,68,68,0.3)', borderRadius: 8, padding: '9px 16px', fontSize: 13, fontWeight: 600, color: 'var(--danger)', cursor: 'pointer' }}>Disconnect</button>}
              </div>
            </div>
          </div>
        </div>
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <style>{`
        .ds-main { flex: 1; margin-left: 220px; }
        .ds-mobile-spacer { display: none; }
        @media (max-width: 768px) { .ds-main { margin-left: 0; } .ds-mobile-spacer { display: block; height: 52px; } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

function SourceHeader({ icon, name, connected, connectedLabel, notConnectedLabel }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: typeof icon === 'string' ? 20 : undefined }}>
          {icon}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, color: '#fff' }}>{name}</div>
          <div style={{ fontSize: 11, color: connected ? 'var(--accent)' : 'var(--text-muted)', fontWeight: 600 }}>
            {connected ? `● ${connectedLabel}` : `○ ${notConnectedLabel}`}
          </div>
        </div>
      </div>
      {connected && <CheckCircle size={20} color="var(--accent)" />}
    </div>
  )
}
