import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

type LeaderboardType = 'lp_balance' | 'reviews' | 'views' | 'streak'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = (searchParams.get('type') ?? 'lp_balance') as LeaderboardType
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 50)

    let data: unknown[] = []

    switch (type) {
      case 'lp_balance': {
        const { data: rows } = await supabase
          .from('profiles')
          .select('id, username, display_name, avatar_url, reputation_tier, lp_balance')
          .eq('status', 'active')
          .order('lp_balance', { ascending: false })
          .limit(limit)
        data = (rows ?? []).map((r, i) => ({ ...r, rank: i + 1, value: r.lp_balance }))
        break
      }

      case 'reviews': {
        const { data: rows } = await supabase
          .from('profiles')
          .select('id, username, display_name, avatar_url, reputation_tier, lp_earned_total')
          .eq('status', 'active')
          .order('lp_earned_total', { ascending: false })
          .limit(limit)
        // Estimate reviews from LP: (earned_total - signup_bonus) / 10
        data = (rows ?? []).map((r, i) => ({
          ...r,
          rank: i + 1,
          value: Math.max(0, Math.floor((r.lp_earned_total - 50) / 10)),
        }))
        break
      }

      case 'views': {
        const { data: rows } = await supabase
          .from('clips')
          .select('user_id, total_views, profiles(username, display_name, avatar_url, reputation_tier)')
          .order('total_views', { ascending: false })
          .limit(limit)
        data = (rows ?? []).map((r, i) => ({
          ...(r.profiles as object),
          rank: i + 1,
          value: r.total_views,
          user_id: r.user_id,
        }))
        break
      }

      case 'streak': {
        const { data: rows } = await supabase
          .from('profiles')
          .select('id, username, display_name, avatar_url, reputation_tier, streak_days')
          .eq('status', 'active')
          .order('streak_days', { ascending: false })
          .limit(limit)
        data = (rows ?? []).map((r, i) => ({ ...r, rank: i + 1, value: r.streak_days }))
        break
      }
    }

    return NextResponse.json({ data: { entries: data, type }, error: null })
  } catch (err) {
    console.error('[GET /api/leaderboard]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
