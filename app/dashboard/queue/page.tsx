'use client'
import { useState, useEffect, useRef } from 'react'
import Button from '@/components/ui/Button'
import { getPlatformLabel } from '@/lib/utils'
import { Platform } from '@/types'
import { ExternalLink, Upload, CheckCircle2, Zap, Clock, RefreshCw } from 'lucide-react'

interface Assignment {
  id: string; expires_at: string
  clips: { id: string; platform: Platform; url: string; title: string | null; category: string }
}

export default function QueuePage() {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [assigning, setAssigning] = useState(false)
  const [message, setMessage] = useState('')
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set())
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => { fetchAssignments() }, [])

  async function fetchAssignments() {
    setLoading(true)
    try {
      const res = await fetch('/api/queue/assign', { method: 'POST' })
      const json = await res.json()
      if (json.data) { setAssignments(json.data.assignments ?? []); if (json.data.message) setMessage(json.data.message) }
    } finally { setLoading(false) }
  }

  async function handleProofUpload(assignmentId: string, file: File) {
    setUploadingId(assignmentId)
    try {
      const fd = new FormData(); fd.append('assignmentId', assignmentId); fd.append('file', file)
      const res = await fetch('/api/proofs/submit', { method: 'POST', body: fd })
      const json = await res.json()
      if (json.error) { alert(`Error: ${json.error}`); return }
      setCompletedIds(p => new Set([...p, assignmentId]))
    } finally { setUploadingId(null) }
  }

  const pending = assignments.filter(a => !completedIds.has(a.id))

  return (
    <div className="w-full p-7">
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">Review Queue</h1>
          <p className="text-[#9896B8] text-sm mt-1">Watch clips and submit proof to earn Launch Points.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { setMessage(''); fetchAssignments() }} loading={assigning}>
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </Button>
      </div>

      {/* Earn banner */}
      {pending.length > 0 && (
        <div className="flex items-center justify-between bg-[rgba(16,185,129,0.07)] border border-[rgba(16,185,129,0.18)] rounded-xl px-4 py-3 mb-5">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-emerald-400" />
            <p className="text-[13px] font-medium text-emerald-400">{pending.length} clip{pending.length > 1 ? 's' : ''} assigned — complete all for <span className="font-bold">+{pending.length * 10} LP</span></p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#5C5A78]">
            <Clock className="h-3 w-3" /> Expires in 24h
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-7 h-7 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : assignments.length === 0 ? (
        <div className="text-center py-20 bg-[#0D0D18] border border-[rgba(255,255,255,0.055)] rounded-2xl">
          <div className="w-12 h-12 rounded-2xl bg-[rgba(124,58,237,0.1)] border border-[rgba(124,58,237,0.18)] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-6 w-6 text-[#7C3AED]" />
          </div>
          <h3 className="font-semibold mb-2 text-sm">No clips in queue</h3>
          <p className="text-[13px] text-[#5C5A78] mb-5 max-w-[260px] mx-auto">{message || 'Check back soon — new clips are added by the community regularly.'}</p>
          <Button variant="outline" size="sm" onClick={fetchAssignments} loading={assigning}>Check again</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((assignment, idx) => {
            const done = completedIds.has(assignment.id)
            const uploading = uploadingId === assignment.id
            return (
              <div key={assignment.id} className={['rounded-2xl border transition-all', done ? 'bg-[#0D0D18] border-[rgba(16,185,129,0.2)] opacity-60' : 'bg-[#0D0D18] border-[rgba(255,255,255,0.055)]'].join(' ')}>
                {/* Header */}
                <div className="px-5 py-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-semibold text-[#5C5A78] uppercase tracking-wider">{getPlatformLabel(assignment.clips.platform)}</span>
                      <span className="text-[#5C5A78]">·</span>
                      <span className="text-[10px] text-[#5C5A78]">{assignment.clips.category}</span>
                    </div>
                    <h3 className="text-[13px] font-semibold truncate">{assignment.clips.title ?? `Clip #${idx + 1}`}</h3>
                    <p className="text-[11px] font-mono text-[#5C5A78] truncate mt-0.5">{assignment.clips.url}</p>
                  </div>
                  {done
                    ? <span className="shrink-0 text-[11px] bg-[rgba(16,185,129,0.1)] text-emerald-400 border border-[rgba(16,185,129,0.2)] px-2.5 py-1 rounded-lg font-medium whitespace-nowrap">Submitted</span>
                    : <span className="shrink-0 text-[11px] bg-[rgba(124,58,237,0.1)] text-violet-300 border border-[rgba(124,58,237,0.2)] px-2.5 py-1 rounded-lg font-semibold">+10 LP</span>
                  }
                </div>

                {/* Steps + actions */}
                {!done && (
                  <div className="px-5 pb-4 border-t border-[rgba(255,255,255,0.04)] pt-4">
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      {['Open clip','Watch fully','Screenshot it','Upload proof'].map((s, i) => (
                        <div key={i} className="text-center">
                          <div className="w-6 h-6 rounded-full bg-[#17172A] border border-[rgba(255,255,255,0.07)] text-[10px] font-bold text-[#5C5A78] flex items-center justify-center mx-auto mb-1">{i+1}</div>
                          <p className="text-[10px] text-[#5C5A78] leading-tight">{s}</p>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="primary" size="sm" onClick={() => window.open(assignment.clips.url, '_blank')}>
                        <ExternalLink className="h-3.5 w-3.5" /> Watch clip
                      </Button>
                      <Button variant="outline" size="sm" loading={uploading} onClick={() => { setActiveId(assignment.id); fileInputRef.current?.click() }}>
                        <Upload className="h-3.5 w-3.5" /> Upload proof
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}

          <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/quicktime" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f && activeId) handleProofUpload(activeId, f); e.target.value = '' }} />

          {completedIds.size > 0 && completedIds.size === assignments.length && (
            <div className="text-center py-7 bg-[rgba(16,185,129,0.05)] border border-[rgba(16,185,129,0.15)] rounded-2xl">
              <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
              <p className="font-semibold text-emerald-400 text-sm mb-1">All reviews submitted</p>
              <p className="text-[13px] text-[#5C5A78] mb-4">LP will be added once your proofs are approved by an admin.</p>
              <Button variant="outline" size="sm" onClick={() => { setAssignments([]); setCompletedIds(new Set()); setMessage(''); fetchAssignments() }} loading={assigning}>
                Get more clips
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
