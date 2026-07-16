import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { deductLP } from '@/lib/lp-service'
import { validateClipUrl, getActiveSlotLimit } from '@/lib/utils'
import { LP_COSTS, Platform } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServiceClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { url, platform, category, title } = body as { url:string; platform:Platform; category:string; title?:string }

    if (!url || !platform || !category)
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })

    if (!validateClipUrl(url, platform))
      return NextResponse.json({ error: `Invalid ${platform} URL format` }, { status: 400 })

    const { data: profile } = await supabase.from('profiles')
      .select('lp_balance, reputation_tier, status, country_selected').eq('id', user.id).single()

    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    if (profile.status === 'banned') return NextResponse.json({ error: 'Your account has been suspended' }, { status: 403 })

    // ── REVIEW-FIRST GATE (server-side) ──────────────
    const { count: reviewCount } = await supabase.from('proofs')
      .select('*', { count: 'exact', head: true })
      .eq('reviewer_id', user.id)
      .eq('status', 'approved')

    if ((reviewCount ?? 0) < 3) {
      return NextResponse.json(
        { error: 'You must complete at least 3 approved clip reviews before you can submit your own clip.' },
        { status: 403 }
      )
    }

    if (profile.lp_balance < LP_COSTS.CLIP_SUBMISSION)
      return NextResponse.json({ error: `Insufficient LP. You need ${LP_COSTS.CLIP_SUBMISSION} LP to submit a clip.` }, { status: 400 })

    // Active slot check
    const slotLimit = getActiveSlotLimit(profile.reputation_tier)
    const { count: activeCount } = await supabase.from('clips')
      .select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'active')

    if ((activeCount ?? 0) >= slotLimit)
      return NextResponse.json({ error: `Active clip limit reached (${slotLimit} for ${profile.reputation_tier} tier).` }, { status: 400 })

    // Duplicate URL check
    const { data: existingClip } = await supabase.from('clips').select('id')
      .eq('url', url).eq('user_id', user.id).in('status', ['pending','active']).single()
    if (existingClip)
      return NextResponse.json({ error: 'You already have this clip in the queue' }, { status: 400 })

    // Deduct LP
    const lpResult = await deductLP(supabase, { userId: user.id, amount: LP_COSTS.CLIP_SUBMISSION, reason: 'clip_submission' })
    if (!lpResult.success) return NextResponse.json({ error: lpResult.error }, { status: 400 })

    // Insert clip
    const { data: clip, error: insertError } = await supabase.from('clips').insert({
      user_id: user.id, platform, url, title: title ?? null, category, status: 'active', lp_cost: LP_COSTS.CLIP_SUBMISSION, uploader_country: profile.country_selected ?? null,
    }).select().single()

    if (insertError) {
      await supabase.from('profiles').update({ lp_balance: profile.lp_balance }).eq('id', user.id)
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    // Link LP transaction reference
    await supabase.from('lp_transactions').update({ reference_id: clip.id })
      .eq('user_id', user.id).eq('reason', 'clip_submission').is('reference_id', null)
      .order('created_at', { ascending: false }).limit(1)

    return NextResponse.json({ data: { clip, newLPBalance: lpResult.newBalance }, error: null })
  } catch (err) {
    console.error('[POST /api/clips/submit]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
