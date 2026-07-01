'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Platform, PLATFORM_LABELS, LP_COSTS } from '@/types'
import { cn } from '@/lib/utils'
import { AlertCircle, CheckCircle2, Zap, Lock } from 'lucide-react'

const PLATFORMS: { value: Platform; label: string; placeholder: string }[] = [
  { value: 'tiktok',         label: 'TikTok',          placeholder: 'https://www.tiktok.com/@username/video/1234567890' },
  { value: 'instagram',      label: 'Instagram Reels', placeholder: 'https://www.instagram.com/reel/ABCdef123/' },
  { value: 'youtube_shorts', label: 'YouTube Shorts',  placeholder: 'https://www.youtube.com/shorts/abcdef123' },
  { value: 'facebook',       label: 'Facebook',        placeholder: 'https://www.facebook.com/reel/12345678' },
]
const CATEGORIES = ['Gaming','Dance / Entertainment','Cooking / Food','Comedy / Skits','Sports / Fitness','Education / Tutorial','Music','AI / Tech','Lifestyle','Other']

export default function SubmitClipPage() {
  const router = useRouter()
  const [platform, setPlatform] = useState<Platform>('tiktok')
  const [url, setUrl] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [reviewCount, setReviewCount] = useState<number | null>(null)
  const [lpBalance, setLpBalance] = useState<number | null>(null)
  const [checking, setChecking] = useState(true)

  // Check review count + LP balance on mount
  useEffect(() => {
    async function check() {
      try {
        const [analyticsRes] = await Promise.all([
          fetch('/api/analytics').then(r => r.json()),
        ])
        if (analyticsRes.data) {
          setReviewCount(analyticsRes.data.summary.reviews_completed)
          setLpBalance(analyticsRes.data.summary.lp_balance)
        }
      } finally {
        setChecking(false)
      }
    }
    check()
  }, [])

  const canSubmit = (reviewCount ?? 0) >= 3
  const hasLP = (lpBalance ?? 0) >= LP_COSTS.CLIP_SUBMISSION

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setError(''); setLoading(true)
    try {
      const res = await fetch('/api/clips/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, url, category, title: title || undefined }),
      })
      const json = await res.json()
      if (!res.ok || json.error) { setError(json.error ?? 'Failed to submit'); return }
      setSuccess(true)
      setTimeout(() => router.push('/dashboard/clips'), 2000)
    } catch { setError('Network error — please try again') }
    finally { setLoading(false) }
  }

  if (success) {
    return (
      <div className="p-7 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.2)] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-7 w-7 text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold mb-2">Clip submitted</h2>
          <p className="text-[#9896B8] text-sm">10 LP deducted. Your clip is now in the queue.</p>
          <p className="text-xs text-[#5C5A78] mt-2">Redirecting to your clips...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full p-8">
      <div className="mb-8">
        <h1 className="text-[22px] font-bold tracking-tight">Submit a Clip</h1>
        <p className="text-[#9896B8] text-sm mt-1">Add your clip to the community review queue.</p>
      </div>

      {checking ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !canSubmit ? (
        /* ── REVIEW-FIRST GATE ── */
        <div className="border border-[rgba(124,58,237,0.2)] rounded-2xl overflow-hidden">
          <div className="bg-[rgba(124,58,237,0.07)] px-6 py-5 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[rgba(124,58,237,0.15)] border border-[rgba(124,58,237,0.25)] flex items-center justify-center shrink-0">
              <Lock className="h-5 w-5 text-[#A78BFA]" />
            </div>
            <div>
              <h2 className="font-semibold text-sm mb-1">Complete a review first</h2>
              <p className="text-[13px] text-[#9896B8] leading-relaxed">
                To keep the ClipLaunch community balanced, you must review at least 3 clips before you can submit your own. This ensures every creator contributes before receiving support.
              </p>
            </div>
          </div>
          <div className="bg-[#0D0D18] px-6 py-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 p-3.5 rounded-xl bg-[#111120] border border-[rgba(255,255,255,0.06)]">
                <p className="text-xs text-[#5C5A78] mb-0.5">Your reviews</p>
                <p className="text-lg font-bold text-red-400">0 completed</p>
              </div>
              <div className="text-[#5C5A78] text-xl font-light">→</div>
              <div className="flex-1 p-3.5 rounded-xl bg-[#111120] border border-[rgba(255,255,255,0.06)]">
                <p className="text-xs text-[#5C5A78] mb-0.5">Required</p>
                <p className="text-lg font-bold text-[#EEEDF8]">3 reviews</p>
              </div>
            </div>
            <Link href="/dashboard/queue">
              <Button size="lg" className="w-full">Go to Review Queue</Button>
            </Link>
          </div>
        </div>
      ) : (
        /* ── SUBMIT FORM ── */
        <>
          {/* Cost + balance row */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="flex items-center justify-between p-4 rounded-xl bg-[rgba(124,58,237,0.07)] border border-[rgba(124,58,237,0.18)]">
              <div>
                <p className="text-[11px] text-[#5C5A78] uppercase tracking-wider mb-0.5">Submission cost</p>
                <p className="text-lg font-bold text-violet-300">−{LP_COSTS.CLIP_SUBMISSION} LP</p>
              </div>
              <Zap className="h-5 w-5 text-[rgba(124,58,237,0.5)]" />
            </div>
            <div className={cn('flex items-center justify-between p-4 rounded-xl border',
              hasLP ? 'bg-[rgba(16,185,129,0.07)] border-[rgba(16,185,129,0.18)]' : 'bg-[rgba(239,68,68,0.07)] border-[rgba(239,68,68,0.18)]')}>
              <div>
                <p className="text-[11px] text-[#5C5A78] uppercase tracking-wider mb-0.5">Your balance</p>
                <p className={cn('text-lg font-bold', hasLP ? 'text-emerald-400' : 'text-red-400')}>{lpBalance ?? 0} LP</p>
              </div>
              {hasLP ? <CheckCircle2 className="h-5 w-5 text-emerald-500/40" /> : <AlertCircle className="h-5 w-5 text-red-500/40" />}
            </div>
          </div>

          {!hasLP && (
            <div className="flex items-start gap-3 bg-[rgba(239,68,68,0.07)] border border-[rgba(239,68,68,0.18)] rounded-xl p-4 mb-5">
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
              <p className="text-sm text-red-400">Not enough LP. Review more clips to earn Launch Points before submitting.</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Platform */}
            <div>
              <label className="text-[11px] font-medium text-[#9896B8] uppercase tracking-wider block mb-2">Platform</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PLATFORMS.map(p => (
                  <button key={p.value} type="button" onClick={() => { setPlatform(p.value); setUrl('') }}
                    className={cn('px-3 py-2.5 rounded-xl border text-[13px] font-medium transition-all cursor-pointer',
                      platform === p.value
                        ? 'bg-[rgba(124,58,237,0.12)] border-[rgba(124,58,237,0.4)] text-[#A78BFA]'
                        : 'bg-transparent border-[rgba(255,255,255,0.07)] text-[#5C5A78] hover:border-[rgba(255,255,255,0.12)] hover:text-[#9896B8]')}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <Input label="Clip URL" type="url" value={url} onChange={e => setUrl(e.target.value)}
              placeholder={PLATFORMS.find(p => p.value === platform)?.placeholder}
              required hint={`Paste your ${PLATFORM_LABELS[platform]} link here`} />

            <div>
              <label className="text-[11px] font-medium text-[#9896B8] uppercase tracking-wider block mb-1.5">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}
                className="w-full bg-[#111120] border border-[rgba(255,255,255,0.07)] rounded-xl px-3.5 py-2.5 text-sm text-[#EEEDF8] outline-none focus:border-[rgba(124,58,237,0.5)] focus:ring-2 focus:ring-[rgba(124,58,237,0.12)]">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <Input label="Title (optional)" value={title} onChange={e => setTitle(e.target.value)}
              placeholder="Brief description of your clip" hint="Helps other creators know what to expect" />

            <div className="bg-[#111120] border border-[rgba(255,255,255,0.06)] rounded-xl p-3.5 text-xs text-[#5C5A78] space-y-1.5">
              <p className="font-medium text-[#9896B8]">Community rules</p>
              <p>You will never be assigned your own clip to review</p>
              <p>Proof submissions are checked for duplicates automatically</p>
              <p>Suspicious activity is flagged and reviewed by admins</p>
            </div>

            {error && <div className="bg-[rgba(239,68,68,0.08)] border border-[rgba(239,68,68,0.18)] rounded-xl px-3 py-2.5 text-sm text-red-400">{error}</div>}

            <Button type="submit" size="lg" loading={loading} disabled={!hasLP} className="w-full">
              Submit clip — spend {LP_COSTS.CLIP_SUBMISSION} LP
            </Button>
          </form>
        </>
      )}
    </div>
  )
}
