'use client'
import { useState, useEffect } from 'react'
import { getTierLabel } from '@/lib/utils'
import { ReputationTier } from '@/types'
import { Trophy, Zap, Eye, Flame, Star } from 'lucide-react'

type LBType = 'lp_balance'|'reviews'|'views'|'streak'
interface Entry { rank:number; user_id:string; username:string; display_name:string; reputation_tier:ReputationTier; value:number }

const BOARDS = [
  { value:'lp_balance' as LBType, label:'LP Balance',    icon:Zap,    unit:'LP' },
  { value:'reviews'    as LBType, label:'Top Reviewers', icon:Star,   unit:'reviews' },
  { value:'views'      as LBType, label:'Most Views',    icon:Eye,    unit:'views' },
  { value:'streak'     as LBType, label:'Streak',        icon:Flame,  unit:'days' },
]

const RANK_COLORS = ['text-[#EAB308]','text-[#94A3B8]','text-[#B45309]']
const RANK_BG     = ['bg-[rgba(234,179,8,0.1)]','bg-[rgba(148,163,184,0.1)]','bg-[rgba(180,83,9,0.1)]']

export default function LeaderboardPage() {
  const [type, setType] = useState<LBType>('lp_balance')
  const [entries, setEntries] = useState<Entry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/leaderboard?type=${type}&limit=20`).then(r => r.json()).then(j => { if (j.data) setEntries(j.data.entries) }).finally(() => setLoading(false))
  }, [type])

  const board = BOARDS.find(b => b.value === type)!

  return (
    <div className="w-full p-8">
      <div className="mb-8">
        <h1 className="text-[22px] font-bold tracking-tight">Leaderboard</h1>
        <p className="text-[#9896B8] text-sm mt-1">Top creators in the ClipLaunch community.</p>
      </div>

      {/* Board selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
        {BOARDS.map(b => (
          <button key={b.value} onClick={() => setType(b.value)}
            className={['flex items-center gap-2 px-3 py-2.5 rounded-xl border text-[13px] font-medium transition-all cursor-pointer',
              type === b.value
                ? 'bg-[rgba(124,58,237,0.1)] border-[rgba(124,58,237,0.35)] text-[#A78BFA]'
                : 'bg-transparent border-[rgba(255,255,255,0.07)] text-[#5C5A78] hover:border-[rgba(255,255,255,0.12)] hover:text-[#9896B8]'].join(' ')}>
            <b.icon className="h-3.5 w-3.5" />{b.label}
          </button>
        ))}
      </div>

      {/* Top 3 podium */}
      {!loading && entries.length >= 3 && (
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[entries[1], entries[0], entries[2]].map((entry, i) => {
            const rank = i === 0 ? 2 : i === 1 ? 1 : 3
            const heights = ['py-5','py-7','py-4']
            return (
              <div key={entry.user_id} className={`bg-[#0D0D18] border rounded-2xl ${heights[i]} text-center relative border-[rgba(255,255,255,0.055)]`}>
                {i === 1 && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#EAB308] text-black text-[10px] font-bold px-2 py-0.5 rounded-full">#1</div>
                )}
                <div className={`w-9 h-9 rounded-xl mx-auto mb-2 flex items-center justify-center text-xs font-bold text-white ${RANK_BG[i]} border ${i===0?'border-[rgba(148,163,184,0.2)]':i===1?'border-[rgba(234,179,8,0.2)]':'border-[rgba(180,83,9,0.2)]'}`}>
                  <span className={`text-base font-bold ${RANK_COLORS[i]}`}>#{rank}</span>
                </div>
                <p className="text-[12px] font-semibold truncate px-3">{entry.display_name}</p>
                <p className="text-[10px] text-[#5C5A78]">@{entry.username}</p>
                <p className={`text-base font-bold mt-1 ${RANK_COLORS[i]}`}>{entry.value.toLocaleString()}</p>
                <p className="text-[10px] text-[#5C5A78]">{board.unit}</p>
              </div>
            )
          })}
        </div>
      )}

      {/* Table */}
      <div className="bg-[#0D0D18] border border-[rgba(255,255,255,0.055)] rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[rgba(255,255,255,0.055)]">
              {['#','Creator','Tier',board.label].map((h, i) => (
                <th key={h} className={['text-left text-[10px] font-semibold text-[#5C5A78] uppercase tracking-wider py-3', i===0?'px-4 w-10':i===3?'px-5 text-right':'px-4'].join(' ')}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="text-center py-12"><div className="w-6 h-6 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin mx-auto" /></td></tr>
            ) : entries.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-12 text-[13px] text-[#5C5A78]">No data yet — be the first!</td></tr>
            ) : entries.map(entry => (
              <tr key={entry.user_id} className="border-b border-[rgba(255,255,255,0.04)] last:border-0 hover:bg-[rgba(255,255,255,0.015)] transition-colors">
                <td className="px-4 py-3.5">
                  <span className={`text-sm font-bold ${RANK_COLORS[entry.rank-1] ?? 'text-[#5C5A78]'}`}>#{entry.rank}</span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#7C3AED] flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                      {entry.display_name.slice(0,2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-[13px] font-medium">{entry.display_name}</p>
                      <p className="text-[10px] text-[#5C5A78]">@{entry.username}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-[12px] text-[#9896B8] capitalize">{getTierLabel(entry.reputation_tier)}</td>
                <td className="px-5 py-3.5 text-right">
                  <span className="text-[13px] font-semibold text-[#A78BFA]">{entry.value.toLocaleString()}</span>
                  <span className="text-[10px] text-[#5C5A78] ml-1">{board.unit}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
