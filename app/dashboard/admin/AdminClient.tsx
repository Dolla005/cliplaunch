'use client'
import { useState, useEffect, useCallback } from 'react'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import { timeAgo, getPlatformLabel } from '@/lib/utils'
import { CheckCircle2, XCircle, Users, FileCheck, AlertTriangle, Film, BarChart } from 'lucide-react'
import Link from 'next/link'

interface Proof {
  id:string; submitted_at:string; file_type:string; signed_file_url:string|null; status:string
  reviewer:{ username:string; display_name:string; lp_balance:number; reputation_tier:string }
  clip:{ url:string; platform:string; title:string|null; category:string }
}
interface UserRow { id:string; username:string; display_name:string; lp_balance:number; lp_earned_total:number; reputation_tier:string; status:string; is_admin:boolean; created_at:string }
interface PlatformStats { totalClips:number|null; pendingProofs:number|null; flaggedUsers:number|null }

export default function AdminClient() {
  const [tab, setTab] = useState<'proofs'|'users'>('proofs')
  const [proofs, setProofs] = useState<Proof[]>([])
  const [users, setUsers] = useState<UserRow[]>([])
  const [stats, setStats] = useState<PlatformStats|null>(null)
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState<string|null>(null)

  const fetchProofs = useCallback(async () => {
    const j = await fetch('/api/admin/proofs?status=pending&limit=30').then(r => r.json())
    if (j.data) setProofs(j.data.proofs ?? [])
  }, [])

  const fetchUsers = useCallback(async () => {
    const j = await fetch('/api/admin/users?limit=50').then(r => r.json())
    if (j.data) { setUsers(j.data.users ?? []); setStats(j.data.platformStats) }
  }, [])

  useEffect(() => {
    setLoading(true)
    Promise.all([fetchProofs(), fetchUsers()]).finally(() => setLoading(false))
  }, [fetchProofs, fetchUsers])

  async function reviewProof(proofId:string, action:'approve'|'reject') {
    setActionId(proofId)
    try {
      const j = await fetch('/api/proofs/review', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ proofId, action }) }).then(r => r.json())
      if (j.error) { alert(j.error); return }
      setProofs(p => p.filter(x => x.id !== proofId))
    } finally { setActionId(null) }
  }

  async function updateUser(userId:string, updates:{ status?:string; isAdmin?:boolean }) {
    setActionId(userId)
    try {
      const j = await fetch('/api/admin/users', { method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ userId, ...updates }) }).then(r => r.json())
      if (j.error) { alert(j.error); return }
      await fetchUsers()
    } finally { setActionId(null) }
  }

  return (
    <div className="w-full p-7">
      <div className="mb-7">
        <h1 className="text-[22px] font-bold tracking-tight">Admin Panel</h1>
        <p className="text-[#9CA3AF] text-sm mt-1">Manage the ClipLaunch platform.</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label:'Total Clips',    value:stats.totalClips?.toLocaleString() ?? '—',   icon:Film,          color:'text-[#F0F0F0]' },
            { label:'Pending Proofs', value:String(stats.pendingProofs ?? 0),             icon:FileCheck,     color:'text-amber-400' },
            { label:'Flagged Users',  value:String(stats.flaggedUsers ?? 0),              icon:AlertTriangle, color:'text-red-400' },
          ].map(m => (
            <div key={m.label} className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.055)] rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] text-[#525252] uppercase tracking-wider font-medium">{m.label}</p>
                <m.icon className={`h-3.5 w-3.5 ${m.color} opacity-50`} />
              </div>
              <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs & Links */}
      <div className="flex gap-2 mb-5 items-center justify-between">
        <div className="flex gap-2">
          {([['proofs','Pending Proofs',FileCheck],['users','Users',Users]] as const).map(([t, label, Icon]) => (
            <button key={t} onClick={() => setTab(t)}
              className={['flex items-center gap-2 px-4 py-2 text-[13px] font-medium rounded-xl border transition-all cursor-pointer',
                tab === t
                  ? 'bg-[rgba(6,182,212,0.1)] border-[rgba(6,182,212,0.3)] text-[#22D3EE]'
                  : 'bg-transparent border-[rgba(255,255,255,0.07)] text-[#525252] hover:text-[#9CA3AF]'].join(' ')}>
              <Icon className="h-3.5 w-3.5" />
              {label} {t === 'proofs' ? `(${proofs.length})` : `(${users.length})`}
            </button>
          ))}
        </div>
        <Link href="/dashboard/admin/demographics" className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium rounded-xl bg-transparent border border-[rgba(255,255,255,0.07)] text-[#525252] hover:text-[#9CA3AF] transition-all no-underline">
          <BarChart className="h-3.5 w-3.5" />
          Demographics & Analytics
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16"><div className="w-7 h-7 border-2 border-[#0891B2] border-t-transparent rounded-full animate-spin" /></div>
      ) : tab === 'proofs' ? (
        <div className="space-y-3">
          {proofs.length === 0 ? (
            <div className="text-center py-16 bg-[#0A0A0A] border border-[rgba(255,255,255,0.055)] rounded-2xl">
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-3 opacity-50" />
              <p className="text-sm text-[#525252]">No pending proofs — queue is clear</p>
            </div>
          ) : proofs.map(proof => (
            <div key={proof.id} className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.055)] rounded-2xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-semibold text-[#525252] uppercase tracking-wider">{getPlatformLabel(proof.clip.platform as never)}</span>
                    <span className="text-[#525252]">·</span>
                    <span className="text-[10px] text-[#525252] capitalize">{proof.file_type}</span>
                    <span className="text-[#525252]">·</span>
                    <span className="text-[10px] text-[#525252]">{timeAgo(proof.submitted_at)}</span>
                  </div>
                  <p className="text-[13px] font-medium mb-0.5">
                    <span className="text-[#22D3EE]">@{proof.reviewer.username}</span>
                    {' '}reviewing{' '}
                    <span className="text-[#9CA3AF]">{proof.clip.title ?? proof.clip.category}</span>
                  </p>
                  <p className="text-[11px] font-mono text-[#525252] truncate">{proof.clip.url}</p>
                  {proof.signed_file_url && (
                    <a href={proof.signed_file_url} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-[#0891B2] hover:text-[#22D3EE] transition-colors mt-1.5 no-underline">
                      View proof file →
                    </a>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="success" size="sm" loading={actionId === proof.id} onClick={() => reviewProof(proof.id, 'approve')}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </Button>
                  <Button variant="danger" size="sm" loading={actionId === proof.id} onClick={() => reviewProof(proof.id, 'reject')}>
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.055)] rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.055)]">
                {['User','LP','Tier','Status','Joined','Actions'].map(h => (
                  <th key={h} className="text-left text-[10px] font-semibold text-[#525252] uppercase tracking-wider px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-b border-[rgba(255,255,255,0.04)] last:border-0 hover:bg-[rgba(255,255,255,0.015)]">
                  <td className="px-4 py-3">
                    <p className="text-[13px] font-medium">{u.display_name}</p>
                    <p className="text-[10px] text-[#525252]">@{u.username}</p>
                  </td>
                  <td className="px-4 py-3 text-[13px] font-medium text-[#22D3EE]">{u.lp_balance.toLocaleString()}</td>
                  <td className="px-4 py-3 text-[12px] text-[#9CA3AF] capitalize">{u.reputation_tier}</td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3 text-[11px] text-[#525252]">{timeAgo(u.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      {u.status !== 'banned'
                        ? <Button variant="danger" size="xs" loading={actionId===u.id} onClick={() => updateUser(u.id,{status:'banned'})}>Ban</Button>
                        : <Button variant="ghost" size="xs" loading={actionId===u.id} onClick={() => updateUser(u.id,{status:'active'})}>Restore</Button>
                      }
                      {u.status === 'flagged' && <Button variant="outline" size="xs" loading={actionId===u.id} onClick={() => updateUser(u.id,{status:'active'})}>Unflag</Button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
