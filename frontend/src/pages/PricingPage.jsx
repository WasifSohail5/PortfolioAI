import { useState } from 'react'
import { Check, Building2 } from 'lucide-react'
import PublicNavbar from '../components/layout/PublicNavbar'
import Footer from '../components/layout/Footer'
import Toggle from '../components/ui/Toggle'
import { Link } from 'react-router-dom'

const plans = [
  {
    name: 'Free',
    monthly: '$0',
    annual: '$0',
    desc: 'Great for getting started',
    features: ['1 Portfolio', '3 Templates', 'Custom URL', 'Community Support', 'Basic AI Generation'],
    cta: 'Choose Plan →',
    featured: false,
  },
  {
    name: 'Student Pro',
    monthly: '$4.99',
    annual: '$2.99',
    desc: 'Most popular for job seekers',
    features: ['Everything in Free', 'Custom Domain', '20+ Themes', 'Analytics Dashboard', 'PDF Export', 'Priority AI Generation', 'Priority Support'],
    cta: 'Get Started — It\'s Free →',
    featured: true,
  },
  {
    name: 'Student Plus',
    monthly: '$9.99',
    annual: '$5.99',
    desc: 'Full-power career toolkit',
    features: ['Everything in Pro', 'Private GitHub Repos', 'Recruiter Visibility', 'Video Portfolio', 'AI Career Coach', 'API Access'],
    cta: 'Choose Plan →',
    featured: false,
  },
]

export default function PricingPage() {
  const [billing, setBilling] = useState('monthly')

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <PublicNavbar />
      <div style={{ paddingTop: 80 }}>

        {/* Hero */}
        <section style={{ padding: '60px 20px 48px', textAlign: '' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <div style={{ color: 'var(--accent-hover)', fontSize: 12, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>04 — Pricing</div>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 'clamp(36px, 5vw, 52px)', color: '#fff', lineHeight: 1.1, marginBottom: 24 }}>
              Simple Pricing.<br />
              <span style={{ color: 'var(--accent)' }}>Student-Friendly.</span>
            </h1>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <Toggle
                options={[{ value: 'monthly', label: 'Monthly' }, { value: 'annual', label: 'Annual (Save 40%)' }]}
                value={billing}
                onChange={setBilling}
              />
            </div>
            {billing === 'annual' && (
              <div style={{ marginTop: 8 , textAlign: 'center'}}>
                <span style={{ background: 'rgba(204,255,0,0.12)', color: 'var(--accent)', border: '1px solid rgba(204,255,0,0.3)', borderRadius: 100, padding: '3px 12px', fontSize: 11, fontWeight: 700 }}>
                  MOST POPULAR — Save 40%
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Pricing cards */}
        <section style={{ padding: '0 20px 64px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20, alignItems: 'start' }}>
            {plans.map(plan => (
              <div
                key={plan.name}
                style={{
                  background: 'var(--bg-card)',
                  border: plan.featured ? '2px solid var(--accent)' : '1px solid var(--border)',
                  borderRadius: 14,
                  padding: 28,
                  transform: plan.featured ? 'scale(1.03)' : 'scale(1)',
                  position: 'relative',
                  transition: 'transform 0.2s ease',
                }}
              >
                {plan.featured && (
                  <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', background: 'var(--accent)', color: '#000', fontSize: 11, fontWeight: 800, padding: '4px 16px', borderRadius: 100, whiteSpace: 'nowrap' }}>
                    MOST POPULAR
                  </div>
                )}

                <div style={{ marginBottom: 4, fontSize: 18, fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff' }}>{plan.name}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 20 }}>{plan.desc}</div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 24 }}>
                  <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 44, color: plan.featured ? 'var(--accent)' : '#fff' }}>
                    {billing === 'annual' ? plan.annual : plan.monthly}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>/month</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
                  {plan.features.map(f => (
                    <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'var(--text-secondary)' }}>
                      <Check size={15} color="var(--accent)" style={{ flexShrink: 0 }} />
                      {f}
                    </div>
                  ))}
                </div>

                <Link
                  to="/dashboard"
                  style={{
                    display: 'block', textAlign: 'center', padding: '12px 20px', borderRadius: 50, fontSize: 14, fontWeight: 700, fontFamily: 'DM Sans, sans-serif', cursor: 'pointer', transition: 'all 0.2s ease',
                    background: plan.featured ? 'var(--accent)' : 'transparent',
                    color: plan.featured ? '#000' : '#fff',
                    border: plan.featured ? 'none' : '1px solid var(--border-accent)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = plan.featured ? 'var(--accent-hover)' : 'rgba(204,255,0,0.05)'; if (!plan.featured) e.currentTarget.style.borderColor = 'var(--accent)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = plan.featured ? 'var(--accent)' : 'transparent'; if (!plan.featured) e.currentTarget.style.borderColor = 'var(--border-accent)' }}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Enterprise banner */}
        <section style={{ padding: '0 10px 80px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-accent)', borderRadius: 12, padding: '10px 32px', display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                <Building2 size={24} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 18, color: '#fff', marginBottom: 4 }}>
                    University / Institutional Plan — $299/month
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                    Unlimited students • Career office dashboard • Branded URL • API access • Dedicated support
                  </div>
                </div>
              </div>
              <Link to="/dashboard" className="btn-secondary" style={{ whiteSpace: 'nowrap', fontSize: 13 }}>
                Contact Sales →
              </Link>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  )
}
