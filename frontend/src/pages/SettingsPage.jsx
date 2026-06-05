import { useState, useEffect } from 'react'
import { Save, Bell, Shield, User, Check, AlertCircle, Loader } from 'lucide-react'
import AppSidebar from '../components/layout/AppSidebar'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const cardStyle = { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24, marginBottom: 20 }
const cardHeader = { display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 16, color: '#fff', marginBottom: 20 }

export default function SettingsPage() {
  const { user, profile, refreshProfile } = useAuth()

  const [form, setForm] = useState({ full_name: '', username: '', bio: '' })
  const [notifications, setNotifications] = useState(true)
  const [loading, setLoading]   = useState(false)
  const [success, setSuccess]   = useState(false)
  const [error, setError]       = useState('')
  const [usernameError, setUsernameError] = useState('')

  // Load real profile data
  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        username:  profile.username  || '',
        bio:       profile.bio       || '',
      })
    }
  }, [profile])

  const validateUsername = (val) => {
    if (!/^[a-z0-9_-]+$/.test(val)) return 'Only lowercase letters, numbers, - and _ allowed'
    if (val.length < 3)             return 'Minimum 3 characters'
    if (val.length > 30)            return 'Maximum 30 characters'
    return ''
  }

  const handleUsernameChange = (val) => {
    const clean = val.toLowerCase().replace(/[^a-z0-9_-]/g, '')
    setForm(f => ({ ...f, username: clean }))
    setUsernameError(validateUsername(clean))
  }

  const handleSave = async () => {
    if (usernameError) return
    setLoading(true)
    setError('')
    setSuccess(false)

    // Check if username is taken by someone else
    if (form.username !== profile?.username) {
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', form.username)
        .neq('id', user.id)
        .single()

      if (existing) {
        setError('Yeh username already taken hai.')
        setLoading(false)
        return
      }
    }

    const { error: err } = await supabase
      .from('profiles')
      .update({
        full_name: form.full_name,
        username:  form.username,
        bio:       form.bio,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    if (err) {
      setError(err.message)
    } else {
      setSuccess(true)
      refreshProfile()
      setTimeout(() => setSuccess(false), 3000)
    }
    setLoading(false)
  }

  const initials = profile?.full_name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?'

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', display: 'flex' }}>
      <AppSidebar />

      <main className="settings-main" style={{ flex: 1 }}>
        <div className="settings-mobile-spacer" />

        {/* Topbar */}
        <div style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 40 }}>
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>PortfolioAI</span> → Settings
          </div>
        </div>

        <div style={{ padding: '28px 24px', maxWidth: 620 }}>
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, color: '#fff' }}>Settings</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 6 }}>Manage your account and preferences.</div>
          </div>

          {/* Feedback */}
          {error && (
            <div style={{ background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--danger)', fontSize: 13 }}>
              <AlertCircle size={14} /> {error}
            </div>
          )}
          {success && (
            <div style={{ background: 'rgba(204,255,0,0.08)', border: '1px solid rgba(204,255,0,0.3)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent)', fontSize: 13 }}>
              <Check size={14} /> Settings saved!
            </div>
          )}

          {/* Profile */}
          <div style={cardStyle}>
            <div style={cardHeader}>
              <User size={18} color="var(--accent)" /> Profile Information
            </div>

            {/* Avatar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, padding: '14px 16px', background: 'var(--bg-primary)', borderRadius: 10, border: '1px solid var(--border)' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: 800, fontSize: 16, flexShrink: 0 }}>
                {initials}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#fff' }}>{profile?.full_name || 'Your Name'}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user?.email}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Full Name</label>
                <input
                  value={form.full_name}
                  onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                  placeholder="Ali Hassan"
                />
              </div>

              <div>
                <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Username
                  <span style={{ color: 'var(--text-muted)', fontWeight: 400, marginLeft: 6 }}>portfolioai.app/</span>
                </label>
                <input
                  value={form.username}
                  onChange={e => handleUsernameChange(e.target.value)}
                  placeholder="ali-hassan"
                  style={{ borderColor: usernameError ? 'var(--danger)' : undefined }}
                />
                {usernameError && <div style={{ color: 'var(--danger)', fontSize: 11, marginTop: 4 }}>{usernameError}</div>}
                {!usernameError && form.username && (
                  <div style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 4 }}>
                    portfolioai.app/<span style={{ color: 'var(--accent)' }}>{form.username}</span>
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Bio</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                  placeholder="Full-Stack Developer passionate about building products..."
                  rows={3}
                  style={{ width: '100%', padding: '12px 14px', background: 'var(--bg-primary)', border: '1px solid var(--border-accent)', borderRadius: 8, color: '#fff', fontSize: 14, outline: 'none', resize: 'vertical', fontFamily: 'DM Sans, sans-serif', lineHeight: 1.6, boxSizing: 'border-box' }}
                  onFocus={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.currentTarget.style.borderColor = 'var(--border-accent)'}
                />
              </div>

              <div>
                <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Email</label>
                <input value={user?.email || ''} disabled style={{ opacity: 0.5, cursor: 'not-allowed' }} />
                <div style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 4 }}>Email change is not supported yet.</div>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div style={cardStyle}>
            <div style={cardHeader}>
              <Bell size={18} color="#4d9eff" /> Preferences
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, color: 'var(--text-secondary)' }}>
              <div>
                <div style={{ color: '#fff', fontWeight: 500 }}>Email Notifications</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Portfolio views and activity alerts</div>
              </div>
              <div onClick={() => setNotifications(v => !v)} style={{
                width: 44, height: 24, borderRadius: 99, position: 'relative', cursor: 'pointer',
                background: notifications ? 'var(--accent)' : 'var(--border)', transition: 'background 0.2s',
              }}>
                <div style={{ position: 'absolute', top: 3, left: notifications ? 22 : 3, width: 18, height: 18, borderRadius: '50%', background: notifications ? '#000' : '#888', transition: 'left 0.2s' }} />
              </div>
            </div>
          </div>

          {/* Account */}
          <div style={cardStyle}>
            <div style={cardHeader}>
              <Shield size={18} color="#8b5cf6" /> Account
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 14, color: '#fff', fontWeight: 500 }}>Current Plan</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, textTransform: 'capitalize' }}>{profile?.plan || 'Free'} — limited features</div>
              </div>
              <a href="/pricing" style={{ background: 'var(--accent)', color: '#000', borderRadius: 8, padding: '8px 14px', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
                Upgrade
              </a>
            </div>
          </div>

          {/* Save button */}
          <button
            onClick={handleSave}
            disabled={loading || !!usernameError}
            style={{
              background: 'var(--accent)', color: '#000', padding: '12px 24px', borderRadius: 10,
              border: 'none', fontWeight: 700, fontSize: 14, marginTop: 8,
              display: 'flex', alignItems: 'center', gap: 8, cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading || usernameError ? 0.7 : 1, fontFamily: 'DM Sans, sans-serif',
            }}
          >
            {loading
              ? <><Loader size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> Saving...</>
              : success
              ? <><Check size={16} /> Saved!</>
              : <><Save size={16} /> Save Changes</>}
          </button>
        </div>
      </main>

      <style>{`
        .settings-main { margin-left: 220px; }
        .settings-mobile-spacer { display: none; }
        @media (max-width: 768px) {
          .settings-main { margin-left: 0; }
          .settings-mobile-spacer { display: block; height: 52px; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
