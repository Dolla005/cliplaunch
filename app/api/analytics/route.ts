import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') ?? '7d'   // 7d | 30d | 90d

    const daysBack = range === '30d' ? 30 : range === '90d' ? 90 : 7
    const since = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000).toISOString()

    // Profile summary
    const { data: profile } = await supabase
      .from('profiles')
      .select('lp_balance, lp_earned_total, reputation_tier, streak_days')
      .eq('id', user.id)
      .single()

    // Clips summary
    const { data: clips } = await supabase
      .from('clips')
      .select('id, status, total_views, total_engagements, created_at, platform')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    const totalViews = (clips ?? []).reduce((sum, c) => sum + c.total_views, 0)
    const totalEngagements = (clips ?? []).reduce((sum, c) => sum + c.total_engagements, 0)
    const activeClips = (clips ?? []).filter(c => c.status === 'active').length

    // Reviews completed (approved proofs)
    const { count: reviewsCompleted } = await supabase
      .from('proofs')
      .select('*', { count: 'exact', head: true })
      .eq('reviewer_id', user.id)
      .eq('status', 'approved')

    // Reviews pending
    const { count: reviewsPending } = await supabase
      .from('proofs')
      .select('*', { count: 'exact', head: true })
      .eq('reviewer_id', user.id)
      .eq('status', 'pending')

    // LP transactions over time
    const { data: lpTransactions } = await supabase
      .from('lp_transactions')
      .select('amount, reason, created_at')
      .eq('user_id', user.id)
      .gte('created_at', since)
      .order('created_at', { ascending: true })

    // Queue position for active clips
    const { data: activeClipData } = await supabase
      .from('clips')
      .select('queue_position')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .order('queue_position', { ascending: true })
      .limit(1)
      .single()

    return NextResponse.json({
      data: {
        summary: {
          lp_balance: profile?.lp_balance ?? 0,
          lp_earned_total: profile?.lp_earned_total ?? 0,
          reputation_tier: profile?.reputation_tier ?? 'bronze',
          streak_days: profile?.streak_days ?? 0,
          total_views: totalViews,
          total_engagements: totalEngagements,
          total_clips: (clips ?? []).length,
          active_clips: activeClips,
          reviews_completed: reviewsCompleted ?? 0,
          reviews_pending: reviewsPending ?? 0,
          queue_position: activeClipData?.queue_position ?? null,
        },
        clips: clips ?? [],
        lp_transactions: lpTransactions ?? [],
        range,
      },
      error: null,
    })
  } catch (err) {
    console.error('[GET /api/analytics]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
