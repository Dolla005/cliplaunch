import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatViews, timeAgo, getPlatformLabel, getTierLabel } from '@/lib/utils'
import StatusBadge from '@/components/ui/StatusBadge'
import { Clip, Profile } from '@/types'
import { Zap, TrendingUp, Eye, CheckSquare, ArrowRight, AlertCircle } from 'lucide-react'

export const metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [profileRes, clipsRes, reviewsRes, pendingRes, achievementsRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('clips').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5),
    supabase.from('proofs').select('id', { count: 'exact', head: true }).eq('reviewer_id', user.id).eq('status', 'approved'),
    supabase.from('queue_assignments').select('id, expires_at, clips(id, platform, url, title, category)')
      .eq('reviewer_id', user.id).is('completed_at', null).gt('expires_at', new Date().toISOString()).limit(3),
    supabase.from('achievements').select('slug, unlocked_at').eq('user_id', user.id).order('unlocked_at', { ascending: false }).limit(3),
  ])

  const profile = profileRes.data as Profile | null
  if (!profile) redirect('/auth/login')

  const clips = (clipsRes.data ?? []) as Clip[]
  const reviewsCount = reviewsRes.count ?? 0
  const pendingTasks = pendingRes.data ?? []
  const totalViews = clips.reduce((s, c) => s + c.total_views, 0)

  // Check if user has ever reviewed (for the review-first gate indicator)
  const hasReviewed = reviewsCount > 0

  return (
    <div className="w-full flex-1 p-7">
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-[22px] font-bold tracking-tight">Good to see you, {profile.display_name}</h1>
        <p className="text-[#9896B8] text-sm mt-1">{getTierLabel(profile.reputation_tier)} · {profile.lp_balance.toLocaleString()} LP available</p>
      </div>

      {/* Review-first notice */}
      {!hasReviewed && (
        <div className="flex items-start gap-3 bg-[rgba(245,158,11,0.07)] border border-[rgba(245,158,11,0.2)] rounded-xl p-4 mb-6">
          <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-400">Complete a review before submitting</p>
            <p className="text-xs text-[#9896B8] mt-0.5">You need to review at least one clip before you can submit your own. <Link href="/dashboard/queue" className="text-[#A78BFA] hover:underline no-underline">Go to queue →</Link></p>
          </div>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {[
          { label:'Launch Points', value:`${profile.lp_balance.toLocaleString()} LP`, sub:`${profile.lp_earned_total.toLocaleString()} earned total`, icon:Zap, color:'text-[#A78BFA]', iconBg:'bg-[rgba(124,58,237,0.12)]' },
          { label:'Total Views',   value:formatViews(totalViews), sub:`${clips.length} clips`, icon:Eye, color:'text-[#EEEDF8]', iconBg:'bg-[rgba(255,255,255,0.06)]' },
          { label:'Reviews Done',  value:reviewsCount.toLocaleString(), sub:`+${reviewsCount * 10} LP earned`, icon:CheckSquare, color:'text-emerald-400', iconBg:'bg-[rgba(16,185,129,0.1)]' },
          { label:'Streak',        value:`${profile.streak_days}d`, sub:profile.streak_days >= 7 ? 'On fire!' : 'Review daily', icon:TrendingUp, color:profile.streak_days >= 7 ? 'text-amber-400' : 'text-[#EEEDF8]', iconBg:'bg-[rgba(255,255,255,0.06)]' },
        ].map(m => (
          <div key={m.label} className="bg-[#0D0D18] border border-[rgba(255,255,255,0.055)] rounded-2xl p-4 hover:border-[rgba(124,58,237,0.18)] transition-colors">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-medium text-[#5C5A78] uppercase tracking-wider">{m.label}</p>
              <div className={`w-7 h-7 rounded-lg ${m.iconBg} flex items-center justify-center`}>
                <m.icon className={`h-3.5 w-3.5 ${m.color}`} />
              </div>
            </div>
            <p className={`text-xl font-bold ${m.color}`}>{m.value}</p>
            <p className="text-[11px] text-[#5C5A78] mt-0.5">{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-6">
        {/* Recent Clips */}
        <div className="lg:col-span-2 bg-[#0D0D18] border border-[rgba(255,255,255,0.055)] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Recent Clips</h2>
            <Link href="/dashboard/clips" className="text-[11px] text-[#7C3AED] hover:text-[#A78BFA] transition-colors no-underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {clips.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-[rgba(255,255,255,0.07)] rounded-xl">
              <p className="text-sm text-[#5C5A78]">No clips yet</p>
              {hasReviewed ? (
                <Link href="/dashboard/submit" className="inline-flex items-center gap-1 mt-2 text-xs text-[#7C3AED] hover:text-[#A78BFA] no-underline">Submit your first clip <ArrowRight className="h-3 w-3" /></Link>
              ) : (
                <Link href="/dashboard/queue" className="inline-flex items-center gap-1 mt-2 text-xs text-[#7C3AED] hover:text-[#A78BFA] no-underline">Review a clip first <ArrowRight className="h-3 w-3" /></Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[rgba(255,255,255,0.04)]">
              {clips.map(clip => (
                <div key={clip.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="w-2 h-2 rounded-sm bg-[rgba(124,58,237,0.4)] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium truncate">{clip.title ?? clip.url}</p>
                    <p className="text-[11px] text-[#5C5A78]">{getPlatformLabel(clip.platform)} · {formatViews(clip.total_views)} views · {timeAgo(clip.created_at)}</p>
                  </div>
                  <StatusBadge status={clip.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Tasks */}
        <div className="bg-[#0D0D18] border border-[rgba(255,255,255,0.055)] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Review Tasks</h2>
            <Link href="/dashboard/queue" className="text-[11px] text-[#7C3AED] hover:text-[#A78BFA] no-underline flex items-center gap-1">
              Queue <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {pendingTasks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-xs text-[#5C5A78] mb-2">No active tasks</p>
              <Link href="/dashboard/queue" className="text-xs text-[#7C3AED] hover:text-[#A78BFA] no-underline">Get clips to review</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {(pendingTasks as unknown as Array<{ id: string; expires_at: string; clips: { platform: string; title: string | null; category: string; url: string } }>).map(task => (
                <Link key={task.id} href="/dashboard/queue"
                  className="block p-3 rounded-xl bg-[#111120] border border-[rgba(255,255,255,0.055)] hover:border-[rgba(124,58,237,0.22)] transition-all no-underline group">
                  <p className="text-[12px] font-medium truncate group-hover:text-[#A78BFA] transition-colors">{task.clips.title ?? task.clips.category}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-[11px] text-[#5C5A78]">{getPlatformLabel(task.clips.platform as never)}</p>
                    <span className="text-[10px] font-semibold text-emerald-400">+10 LP</span>
                  </div>
                </Link>
              ))}
              <p className="text-[11px] text-[#5C5A78] text-center pt-1">
                Complete all for <span className="text-emerald-400 font-semibold">+{pendingTasks.length * 10} LP</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
