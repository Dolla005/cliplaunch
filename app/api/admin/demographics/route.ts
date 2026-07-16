import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  try {
    const supabase = await createServiceClient()
    
    // Auth check
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single()
    if (!profile?.is_admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    // Build data structure
    // We will do several aggregations
    // In a real large app, these might be cached or run via materialized views

    // Total users & by country
    const { data: profiles } = await supabase.from('profiles').select('country_selected, last_seen, created_at')
    const totalUsers = profiles?.length || 0

    const countryCounts: Record<string, number> = {}
    let activeToday = 0
    let activeWeek = 0
    let activeMonth = 0

    const now = new Date()
    const todayStr = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()

    const registrations: Record<string, number> = {} // daily

    profiles?.forEach(p => {
      const c = p.country_selected || 'Unknown'
      countryCounts[c] = (countryCounts[c] || 0) + 1

      if (p.last_seen) {
        if (p.last_seen >= todayStr) activeToday++
        if (p.last_seen >= weekAgo) activeWeek++
        if (p.last_seen >= monthAgo) activeMonth++
      }

      if (p.created_at) {
        const dateKey = p.created_at.split('T')[0]
        registrations[dateKey] = (registrations[dateKey] || 0) + 1
      }
    })

    const usersByCountry = Object.entries(countryCounts)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count)

    // Reviews by Country
    const { data: assignments } = await supabase.from('queue_assignments').select('reviewer_country, completed_at, status:review_status')
    const reviewCountryCounts: Record<string, number> = {}
    let reviewsToday = 0
    let reviewsWeek = 0
    let reviewsMonth = 0

    assignments?.forEach(a => {
      if (a.completed_at) {
        const c = a.reviewer_country || 'Unknown'
        reviewCountryCounts[c] = (reviewCountryCounts[c] || 0) + 1

        if (a.completed_at >= todayStr) reviewsToday++
        if (a.completed_at >= weekAgo) reviewsWeek++
        if (a.completed_at >= monthAgo) reviewsMonth++
      }
    })

    const reviewsByCountry = Object.entries(reviewCountryCounts)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count)

    // Clips by Country
    const { data: clips } = await supabase.from('clips').select('uploader_country, created_at')
    const clipCountryCounts: Record<string, number> = {}
    let clipsToday = 0
    let clipsWeek = 0
    let clipsMonth = 0

    clips?.forEach(c => {
      const country = c.uploader_country || 'Unknown'
      clipCountryCounts[country] = (clipCountryCounts[country] || 0) + 1

      if (c.created_at) {
        if (c.created_at >= todayStr) clipsToday++
        if (c.created_at >= weekAgo) clipsWeek++
        if (c.created_at >= monthAgo) clipsMonth++
      }
    })

    const clipsByCountry = Object.entries(clipCountryCounts)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count)

    // Format registration chart data
    // take last 30 days
    const chartData = []
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
      const dateKey = d.toISOString().split('T')[0]
      chartData.push({
        date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        users: registrations[dateKey] || 0
      })
    }

    const data = {
      totalUsers,
      activeUsers: { today: activeToday, week: activeWeek, month: activeMonth },
      usersByCountry,
      reviews: { total: assignments?.filter(a => a.completed_at)?.length || 0, today: reviewsToday, week: reviewsWeek, month: reviewsMonth },
      reviewsByCountry,
      clips: { today: clipsToday, week: clipsWeek, month: clipsMonth },
      clipsByCountry,
      chartData,
    }

    return NextResponse.json({ data })
  } catch (err) {
    console.error('[GET /api/admin/demographics]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
