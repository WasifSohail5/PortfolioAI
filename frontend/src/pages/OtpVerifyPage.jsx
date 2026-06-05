import { useState, useRef, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { AlertCircle, Mail, RefreshCw } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function OtpVerifyPage() {
  const { verifyOtp, signUp }    = useAuth()
  const navigate                 = useNavigate()
  const [params]                 = useSearchParams()
  const email                    = params.get('email') || ''

  const [digits, setDigits]       = useState(['', '', '', '', '', ''])
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')
  const [resending, setResending] = useState(false)
  const [resent, setResent]       = useState(false)
  const [countdown, setCountdown] = useState(0)

  const inputRefs = useRef([])

  // Countdown timer resend ke baad
  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  const handleDigit = (i, val) => {
    // Sirf numbers accept karo
    if (!/^\d*$/.test(val)) return

    const updated = [...digits]
    updated[i] = val.slice(-1)
    setDigits(updated)

    // Auto-focus next
    if (val && i < 5) inputRefs.current[i + 1]?.focus()

    // Agar sare fill ho gaye — auto submit
    const code = updated.join('')
    if (code.length === 6) handleVerify(code)
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      inputRefs.current[i - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      setDigits(pasted.split(''))
      handleVerify(pasted)
    }
  }

  const handleVerify = async (code) => {
    if (code.length < 6) return
    setError('')
    setLoading(true)

    const { error: err } = await verifyOtp(email, code)

    if (err) {
      setError('OTP galat hai ya expire ho gaya. Dobara try karo.')
      setDigits(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } else {
      navigate('/onboarding')
    }
    setLoading(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    handleVerify(digits.join(''))
  }

  const handleResend = async () => {
    if (countdown > 0) return
    setResending(true)
    setError('')
    // Resend by calling signUp again — Supabase resends OTP
    await signUp(email, '', '') // just to trigger resend
    setResending(false)
    setResent(true)
    setCountdown(60)
    setTimeout(() => setResent(false), 3000)
  }

  return (
    <div style={{
      background: 'var(--bg-primary)', minHeight: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>

        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <Link to="/" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 24, color: '#fff', display: 'inline-flex', alignItems: 'center' }}>
            <span style={{ color: 'var(--accent)' }}>Portfolio</span>AI
          </Link>
        </div>

        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 16, padding: '36px 32px', textAlign: 'center',
        }}>
          {/* Email icon */}
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'rgba(204,255,0,0.1)', border: '1px solid rgba(204,255,0,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
          }}>
            <Mail size={24} color="var(--accent)" />
          </div>

          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 24, color: '#fff', marginBottom: 8 }}>
            Check your email
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 6 }}>
            6-digit code bheja hai:
          </p>
          <p style={{ color: 'var(--accent)', fontSize: 14, fontWeight: 600, marginBottom: 28 }}>
            {email}
          </p>

          {error && (
            <div style={{
              background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)',
              borderRadius: 8, padding: '10px 14px', marginBottom: 20,
              display: 'flex', alignItems: 'center', gap: 8, color: 'var(--danger)', fontSize: 13,
            }}>
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* 6 OTP boxes */}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 24 }}>
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={el => inputRefs.current[i] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={d}
                  onChange={e => handleDigit(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  onPaste={i === 0 ? handlePaste : undefined}
                  style={{
                    width: 48, height: 56, textAlign: 'center',
                    fontSize: 22, fontWeight: 700, fontFamily: 'Syne, sans-serif',
                    background: 'var(--bg-primary)',
                    border: `1px solid ${d ? 'var(--accent)' : 'var(--border-accent)'}`,
                    borderRadius: 10, color: '#fff', outline: 'none',
                    transition: 'border-color 0.2s',
                    padding: 0,
                  }}
                  autoFocus={i === 0}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || digits.join('').length < 6}
              className="btn-primary"
              style={{
                width: '100%', justifyContent: 'center',
                opacity: (loading || digits.join('').length < 6) ? 0.6 : 1,
              }}
            >
              {loading ? (
                <>
                  <div style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid #000', borderTop: '2px solid transparent', animation: 'spin 0.7s linear infinite' }} />
                  Verifying...
                </>
              ) : 'Verify Email'}
            </button>
          </form>

          {/* Resend */}
          <div style={{ marginTop: 20, fontSize: 13, color: 'var(--text-muted)' }}>
            Code nahi mila?{' '}
            {countdown > 0 ? (
              <span style={{ color: 'var(--text-muted)' }}>Resend in {countdown}s</span>
            ) : (
              <button
                onClick={handleResend}
                disabled={resending}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: resent ? 'var(--accent)' : 'var(--accent)',
                  fontWeight: 600, fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 4,
                }}
              >
                {resending
                  ? <><RefreshCw size={12} style={{ animation: 'spin 1s linear infinite' }} /> Sending...</>
                  : resent ? '✓ Code sent!' : 'Resend code'}
              </button>
            )}
          </div>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 14, marginTop: 20 }}>
          <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>← Back to login</Link>
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
