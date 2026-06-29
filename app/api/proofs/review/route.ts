import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { awardLP } from '@/lib/lp-service'
import { LP_REWARDS } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServiceClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify admin status
    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single()

    if (!adminProfile?.is_admin) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const body = await request.json()
    const { proofId, action, rejectionReason } = body as {
      proofId: string
      action: 'approve' | 'reject'
      rejectionReason?: string
    }

    if (!proofId || !action) {
      return NextResponse.json({ error: 'Missing proofId or action' }, { status: 400 })
    }

    // Fetch proof
    const { data: proof } = await supabase
      .from('proofs')
      .select('id, reviewer_id, clip_id, status')
      .eq('id', proofId)
      .single()

    if (!proof) {
      return NextResponse.json({ error: 'Proof not found' }, { status: 404 })
    }

    if (proof.status !== 'pending') {
      return NextResponse.json(
        { error: 'Proof has already been reviewed' },
        { status: 400 }
      )
    }

    const newStatus = action === 'approve' ? 'approved' : 'rejected'

    // Update proof status
    await supabase
      .from('proofs')
      .update({
        status: newStatus,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
        rejection_reason: rejectionReason ?? null,
      })
      .eq('id', proofId)

    if (action === 'approve') {
      // Award LP to reviewer
      const lpResult = await awardLP(supabase, {
        userId: proof.reviewer_id,
        amount: LP_REWARDS.REVIEW_APPROVED,
        reason: 'review_approved',
        referenceId: proofId,
      })

      if (!lpResult.success) {
        return NextResponse.json({ error: `LP award failed: ${lpResult.error}` }, { status: 500 })
      }

      // Increment clip view count (each approved proof = 1 community view)
      try {
        await supabase.rpc('increment_clip_views', { clip_id: proof.clip_id })
      } catch {
        // Non-critical — continue even if RPC doesn't exist yet
      }

      return NextResponse.json({
        data: {
          message: `Proof approved. Reviewer awarded ${LP_REWARDS.REVIEW_APPROVED} LP.`,
          newReviewerBalance: lpResult.newBalance,
        },
        error: null,
      })
    }

    // Rejected: optionally flag user if pattern of bad proofs
    const { count: rejectedCount } = await supabase
      .from('proofs')
      .select('*', { count: 'exact', head: true })
      .eq('reviewer_id', proof.reviewer_id)
      .eq('status', 'rejected')

    if ((rejectedCount ?? 0) >= 5) {
      await supabase
        .from('profiles')
        .update({ status: 'flagged' })
        .eq('id', proof.reviewer_id)
    }

    return NextResponse.json({
      data: { message: 'Proof rejected.' },
      error: null,
    })
  } catch (err) {
    console.error('[POST /api/proofs/review]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
