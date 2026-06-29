import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { assignClipsToReviewer } from '@/lib/lp-service'

export async function POST() {
  try {
    const supabase = await createServiceClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user has pending (non-expired) active assignments already
    const { data: pendingAssignments } = await supabase
      .from('queue_assignments')
      .select(`
        id,
        clip_id,
        expires_at,
        clips (id, platform, url, title, category)
      `)
      .eq('reviewer_id', user.id)
      .is('completed_at', null)
      .gt('expires_at', new Date().toISOString())

    // If they already have assignments, return those
    if (pendingAssignments && pendingAssignments.length > 0) {
      return NextResponse.json({
        data: { assignments: pendingAssignments, newlyAssigned: false },
        error: null,
      })
    }

    // Assign new clips
    const result = await assignClipsToReviewer(supabase, user.id, 3)

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 })
    }

    if (result.assigned === 0) {
      return NextResponse.json({
        data: { assignments: [], newlyAssigned: false, message: 'No clips available in queue right now. Check back soon!' },
        error: null,
      })
    }

    // Return the newly assigned clips
    const { data: newAssignments } = await supabase
      .from('queue_assignments')
      .select(`
        id,
        clip_id,
        expires_at,
        clips (id, platform, url, title, category)
      `)
      .eq('reviewer_id', user.id)
      .is('completed_at', null)
      .gt('expires_at', new Date().toISOString())

    return NextResponse.json({
      data: { assignments: newAssignments, newlyAssigned: true, count: result.assigned },
      error: null,
    })
  } catch (err) {
    console.error('[POST /api/queue/assign]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
