'use client'
import { useState, useEffect } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { formatViews, getTierLabel } from '@/lib/utils'
import { ReputationTier } from '@/types'
import { TrendingUp, Zap, Eye, CheckSquare, BarChart2 } from 'lucide-react'

interface Summary {
  lp_balance: number; lp_earned_total: number; reputation_tier: ReputationTier
  streak_days: number; total_views: number; total_clips: number
  active_clips: number; reviews_completed: number; reviews_pending: number
  queue_position: number | null
}

const TT = { backgroundColor:'#111120', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'10px', color:'#EEEDF8', fontSize:'11px', padding:'8px 12px' }

export default function AnalyticsPage() {
  const [data, setData] = useState<{ summary: Summary; lp_transactions: { amount:number; created_at:string }[]; clips: { platform:string; total_views:number }[] } | null>(null)
  const [range, setRange] = useState<'7d'|'30d'|'90d'>('7d')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/analytics?range=${range}`).then(r => r.json()).then(j => { if (j.data) setData(j.data) }).finally(() => setLoading(false))
  }, [range])

  const lpChart = (() => {
    if (!data) return []
    const days = range === '90d' ? 90 : range === '30d' ? 30 : 7
    const buckets: Record<string, { date:string; earned:number; spent:number }> = {}
    for (let i = days-1; i >= 0; i--) {
      const d = new Date(Date.now() - i*86400000)
      const key = d.toLocaleDateString('en-US', { month:'short', day:'numeric' })
      buckets[key] = { date: key, earned: 0, spent: 0 }
    }
    data.lp_transactions.forEach(tx => {
      const key = new Date(tx.created_at).toLocaleDateString('en-US', { month:'short', day:'numeric' })
      if (buckets[key]) { if (tx.amount > 0) buckets[key].earned += tx.amount; else buckets[key].spent += Math.abs(tx.amount) }
    })
    return Object.values(buckets)
  })()

  const platformChart = (() => {
    if (!data) return []
    const c: Record<string, number> = {}
    data.clips.forEach(cl => { c[cl.platform] = (c[cl.platform] ?? 0) + cl.total_views })
    return Object.entries(c).map(([name, views]) => ({ name, views }))
  })()

  const s = data?.summary

  const TIERS: Record<ReputationTier, { next: ReputationTier|null; threshold: number; nextThreshold: number }> = {
    bronze:  { next:'silver',  threshold:0,    nextThreshold:101 },
    silver:  { next:'gold',    threshold:101,  nextThreshold:501 },
    gold:    { next:'diamond', threshold:501,  nextThreshold:1501 },
    diamond: { next:null,      threshold:1501, nextThreshold:1501 },
  }

  return (
    <div className="w-full p-7">
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">Analytics</h1>
          <p className="text-[#9896B8] text-sm mt-1">Your growth and LP activity.</p>
        </div>
        <div className="flex gap-1 bg-[#111120] border border-[rgba(255,255,255,0.07)] rounded-xl p-1">
          {(['7d','30d','90d'] as const).map(r => (
            <button key={r} onClick={() => setRange(r)}
              className={['px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer', range === r ? 'bg-[#7C3AED] text-white' : 'text-[#5C5A78] hover:text-[#9896B8]'].join(' ')}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { label:'LP Balance',      value:`${s?.lp_balance ?? 0} LP`,               icon:Zap,          color:'text-[#A78BFA]' },
          { label:'Total LP Earned', value:`${s?.lp_earned_total ?? 0} LP`,           icon:TrendingUp,   color:'text-emerald-400' },
          { label:'Total Views',     value:formatViews(s?.total_views ?? 0),          icon:Eye,          color:'text-[#EEEDF8]' },
          { label:'Reviews Done',    value:String(s?.reviews_completed ?? 0),         icon:CheckSquare,  color:'text-blue-400' },
        ].map(m => (
          <div key={m.label} className="bg-[#0D0D18] border border-[rgba(255,255,255,0.055)] rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] text-[#5C5A78] uppercase tracking-wider font-medium">{m.label}</p>
              <m.icon className={`h-3.5 w-3.5 ${m.color} opacity-50`} />
            </div>
            <p className={`text-xl font-bold ${m.color}`}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Tier + streak row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        {/* Tier progress */}
        <div className="lg:col-span-2 bg-[#0D0D18] border border-[rgba(255,255,255,0.055)] rounded-2xl p-5">
          <p className="text-xs text-[#5C5A78] uppercase tracking-wider font-medium mb-3">Reputation Tier</p>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[rgba(124,58,237,0.12)] border border-[rgba(124,58,237,0.2)] flex items-center justify-center">
              <BarChart2 className="h-5 w-5 text-[#A78BFA]" />
            </div>
            <div>
              <p className="font-semibold text-sm">{getTierLabel(s?.reputation_tier ?? 'bronze')}</p>
              <p className="text-xs text-[#5C5A78]">{s?.lp_earned_total ?? 0} LP earned total</p>
            </div>
          </div>
          {s && (() => {
            const info = TIERS[s.reputation_tier]
            if (!info.next) return <p className="text-xs text-[#67E8F9]">Maximum tier reached</p>
            const pct = Math.min(100, Math.round(((s.lp_earned_total - info.threshold) / (info.nextThreshold - info.threshold)) * 100))
            return (
              <>
                <div className="flex justify-between text-[11px] text-[#5C5A78] mb-1.5">
                  <span>Progress to {info.next}</span><span>{s.lp_earned_total} / {info.nextThreshold} LP</span>
                </div>
                <div className="h-1.5 bg-[#17172A] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] rounded-full transition-all" style={{ width:`${pct}%` }} />
                </div>
              </>
            )
          })()}
        </div>

        {/* Streak */}
        <div className="bg-[#0D0D18] border border-[rgba(255,255,255,0.055)] rounded-2xl p-5">
          <p className="text-xs text-[#5C5A78] uppercase tracking-wider font-medium mb-3">Daily Streak</p>
          <div className="flex items-baseline gap-1.5 mb-1">
            <span className="text-4xl font-bold">{s?.streak_days ?? 0}</span>
            <span className="text-[#5C5A78] text-sm">days</span>
          </div>
          <p className="text-xs text-[#5C5A78] mb-3">{(s?.streak_days ?? 0) >= 7 ? 'Amazing — keep it up for bonus LP' : 'Review clips daily to build your streak'}</p>
          <div className="flex gap-1">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className={['flex-1 h-1.5 rounded-full', i < (s?.streak_days ?? 0) % 7 ? 'bg-[#7C3AED]' : 'bg-[#17172A]'].join(' ')} />
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16"><div className="w-6 h-6 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <>
          {/* LP chart */}
          <div className="bg-[#0D0D18] border border-[rgba(255,255,255,0.055)] rounded-2xl p-5 mb-4">
            <h2 className="text-sm font-semibold mb-5">LP Activity — Earned vs Spent</h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={lpChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fill:'#5C5A78', fontSize:10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:'#5C5A78', fontSize:10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} />
                <Legend wrapperStyle={{ fontSize:11, color:'#9896B8' }} />
                <Line type="monotone" dataKey="earned" stroke="#10B981" strokeWidth={2} dot={false} name="LP Earned" />
                <Line type="monotone" dataKey="spent"  stroke="#7C3AED" strokeWidth={2} dot={false} name="LP Spent" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Platform breakdown */}
          {platformChart.length > 0 && (
            <div className="bg-[#0D0D18] border border-[rgba(255,255,255,0.055)] rounded-2xl p-5">
              <h2 className="text-sm font-semibold mb-5">Views by Platform</h2>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={platformChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="name" tick={{ fill:'#5C5A78', fontSize:10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill:'#5C5A78', fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={v => formatViews(Number(v))} />
                  <Tooltip contentStyle={TT} formatter={v => [formatViews(Number(v)), 'Views']} />
                  <Bar dataKey="views" fill="#7C3AED" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  )
}
