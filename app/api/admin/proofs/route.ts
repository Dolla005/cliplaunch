import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServiceClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single()

    if (!profile?.is_admin) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') ?? 'pending'
    const limit = parseInt(searchParams.get('limit') ?? '20')
    const offset = parseInt(searchParams.get('offset') ?? '0')

    const { data: proofs, error, count } = await supabase
      .from('proofs')
      .select(`
        *,
        reviewer:profiles!reviewer_id (username, display_name, avatar_url, lp_balance, reputation_tier),
        clip:clips!clip_id (url, platform, title, category, user_id)
      `, { count: 'exact' })
      .eq('status', status)
      .order('submitted_at', { ascending: true })
      .range(offset, offset + limit - 1)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    // Generate signed URLs for proof files
    const proofsWithUrls = await Promise.all(
      (proofs ?? []).map(async (proof: { file_url: string } & Record<string, unknown>) => {
        const { data: signedUrl } = await supabase.storage
          .from(process.env.NEXT_PUBLIC_PROOF_BUCKET!)
          .createSignedUrl(proof.file_url, 3600) // 1 hour expiry

        return { ...proof, signed_file_url: signedUrl?.signedUrl ?? null }
      })
    )

    return NextResponse.json({
      data: { proofs: proofsWithUrls, total: count },
      error: null,
    })
  } catch (err) {
    console.error('[GET /api/admin/proofs]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
