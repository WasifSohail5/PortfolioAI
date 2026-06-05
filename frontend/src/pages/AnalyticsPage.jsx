import { useState, useEffect } from 'react'
import { Eye, Users, Globe, TrendingUp, BarChart2 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import AppSidebar from '../components/layout/AppSidebar'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--accent)', borderRadius: 8, padding: '10px 14px' }}>
        <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 4 }}>{payload[0].payload.day}</div>
        <div style={{ color: 'var(--accent)', fontWeight: 700, fontSize: 16, fontFamily: 'Syne, sans-serif' }}>{payload[0].value} views</div>
      </div>
    )
  }
  return null
}

function EmptyState({ icon: Icon, message }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 160, gap: 12 }}>
      <Icon size={28} color="var(--text-muted)" strokeWidth={1.5} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{message}</p>
    </div>
  )
}

export default function AnalyticsPage() {
  const { user, profile } = useAuth()
  const [views, setViews]     = useState([])
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    let mounted = true
    async function load() {
      try {
        const data = await api.get('/api/analytics/me')
        if (!mounted) return
        setViews(data.views || [])
        setStats(data.stats || null)
      } catch (err) {
        console.error('Analytics load error:', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [user])

  // Process views into daily chart data (last 30 days)
  const viewsByDay = (() => {
    const map = {}
    views.forEach(v => {
      const day = new Date(v.viewed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      map[day] = (map[day] || 0) + 1
    })
    const result = []
    for (let i = 29; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      result.push({ day: label, views: map[label] || 0 })
    }
    return result
  })()

  const totalViews = stats?.total ?? 0
  const sources    = stats?.sources ?? []
  const countries  = stats?.countries ?? []
  const username   = profile?.username || ''

  const sourceColors = { 'Direct': '#ccff00', 'LinkedIn': '#0a66c2', 'GitHub': '#fff', 'Search': '#888', 'Twitter': '#1da1f2' }
  const totalForPct = sources.reduce((sum, s) => sum + s.count, 0) || 1
  const countryTotal = countries.reduce((sum, c) => sum + c.count, 0) || 1

  const statCards = [
    { label: 'Total Views',     value: totalViews,    sub: 'All time',    icon: Eye,   color: 'var(--accent)' },
    { label: 'Unique Visitors', value: stats?.unique ?? 0, sub: 'By IP', icon: Users, color: '#4d9eff' },
    { label: 'Countries',       value: countries.length,   sub: 'Locations', icon: Globe, color: '#8b5cf6' },
    { label: 'Sources',         value: sources.length,     sub: 'Channels',  icon: TrendingUp, color: '#ff8c42' },
  ]

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', display: 'flex' }}>
      <AppSidebar />

      <main className="analytics-main" style={{ flex: 1 }}>
        <div className="analytics-mobile-spacer" />

        <div style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, position: 'sticky', top: 0, zIndex: 10 }}>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 4 }}>
              <span style={{ color: 'var(--accent)', fontWeight: 600 }}>PortfolioAI</span> → Analytics
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 13, fontWeight: 500 }}>
              {username ? `${username}.portfolioai.app` : 'Set username in Settings'}
            </div>
          </div>
        </div>

        <div style={{ padding: '24px' }} className="analytics-content">

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
            {statCards.map(s => {
              const Icon = s.icon
              return (
                <div key={s.label} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 22 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: 13, fontWeight: 500 }}>{s.label}</span>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={18} color={s.color} />
                    </div>
                  </div>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 28, color: '#fff', marginBottom: 6 }}>
                    {loading ? '—' : s.value}
                  </div>
                  <div style={{ color: s.color, fontSize: 12, fontWeight: 600 }}>{s.sub}</div>
                </div>
              )
            })}
          </div>

          {/* Views chart */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 26, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17, color: '#fff', marginBottom: 4 }}>Portfolio Views</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Last 30 days</div>
              </div>
              {totalViews > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent)', fontSize: 13, fontWeight: 600, background: 'rgba(204,255,0,0.1)', padding: '6px 12px', borderRadius: 8 }}>
                  <TrendingUp size={14} /> {totalViews} total
                </div>
              )}
            </div>

            {loading
              ? <EmptyState icon={BarChart2} message="Loading analytics..." />
              : totalViews === 0
              ? <EmptyState icon={Eye} message={`Abhi koi views nahi.\nApna portfolio share karo!\n${username ? `portfolioai.app/${username}` : ''}`} />
              : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={viewsByDay} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: '#666', fontSize: 10 }} tickLine={false} axisLine={false} interval={6} />
                    <YAxis tick={{ fill: '#666', fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(204,255,0,0.05)' }} />
                    <Bar dataKey="views" fill="var(--accent)" radius={[6, 6, 0, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              )}
          </div>

          {/* Sources + Countries */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }} className="analytics-row-2">

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 26 }}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17, color: '#fff', marginBottom: 4 }}>Traffic Sources</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 20 }}>Where visitors come from</div>
              {loading || sources.length === 0
                ? <EmptyState icon={Globe} message="No traffic data yet." />
                : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {sources.map(s => {
                      const pct = Math.round((s.count / totalForPct) * 100)
                      const color = sourceColors[s.name] || '#888'
                      return (
                        <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span style={{ minWidth: 100, fontSize: 14, color: '#fff', fontWeight: 500 }}>{s.name}</span>
                          <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 999, transition: '0.5s ease' }} />
                          </div>
                          <span style={{ minWidth: 40, textAlign: 'right', fontSize: 13, fontWeight: 700, color }}>{pct}%</span>
                        </div>
                      )
                    })}
                  </div>
                )}
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 26 }}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17, color: '#fff', marginBottom: 4 }}>Views by Country</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 20 }}>Geographic breakdown</div>
              {loading || countries.length === 0
                ? <EmptyState icon={Globe} message="No location data yet." />
                : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {countries.slice(0, 5).map(c => {
                      const pct = Math.round((c.count / countryTotal) * 100)
                      return (
                        <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span style={{ minWidth: 110, fontSize: 14, color: '#fff', fontWeight: 500 }}>{c.name}</span>
                          <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: 'var(--accent)', borderRadius: 999 }} />
                          </div>
                          <span style={{ minWidth: 40, textAlign: 'right', fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>{pct}%</span>
                        </div>
                      )
                    })}
                  </div>
                )}
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .analytics-main { margin-left: 220px; }
        @media (max-width: 768px) {
          .analytics-main { margin-left: 0; }
          .analytics-mobile-spacer { height: 52px !important; }
          .analytics-content { padding: 16px !important; }
        }
        @media (max-width: 900px) { .analytics-row-2 { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  )
}
