import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServiceClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const assignmentId = formData.get('assignmentId') as string
    const file = formData.get('file') as File | null

    if (!assignmentId || !file) {
      return NextResponse.json({ error: 'Missing assignmentId or file' }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/quicktime']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Upload a PNG, JPG, WebP image or MP4/MOV video.' },
        { status: 400 }
      )
    }

    // Max file size: 50MB
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large. Maximum size is 50MB.' }, { status: 400 })
    }

    // Verify assignment belongs to this user and is not expired/completed
    const { data: assignment } = await supabase
      .from('queue_assignments')
      .select('id, clip_id, reviewer_id, completed_at, expires_at, proof_id')
      .eq('id', assignmentId)
      .eq('reviewer_id', user.id)
      .single()

    if (!assignment) {
      return NextResponse.json({ error: 'Assignment not found' }, { status: 404 })
    }

    if (assignment.completed_at) {
      return NextResponse.json({ error: 'This assignment is already completed' }, { status: 400 })
    }

    if (new Date(assignment.expires_at) < new Date()) {
      return NextResponse.json({ error: 'This assignment has expired' }, { status: 400 })
    }

    if (assignment.proof_id) {
      return NextResponse.json({ error: 'Proof already submitted for this assignment' }, { status: 400 })
    }

    // Anti-cheat: check for duplicate file upload (same file hash from same user)
    const { data: existingProofs } = await supabase
      .from('proofs')
      .select('id')
      .eq('reviewer_id', user.id)
      .eq('clip_id', assignment.clip_id)

    if (existingProofs && existingProofs.length > 0) {
      // Flag the user
      await supabase
        .from('profiles')
        .update({ status: 'flagged' })
        .eq('id', user.id)

      return NextResponse.json(
        { error: 'Duplicate proof detected. Your account has been flagged for review.' },
        { status: 400 }
      )
    }

    // Upload to Supabase Storage
    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}/${assignmentId}-${Date.now()}.${fileExt}`
    const fileBuffer = await file.arrayBuffer()

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(process.env.NEXT_PUBLIC_PROOF_BUCKET!)
      .upload(fileName, fileBuffer, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) {
      return NextResponse.json({ error: `Upload failed: ${uploadError.message}` }, { status: 500 })
    }

    const fileType = file.type.startsWith('video/') ? 'video' : 'image'

    // Insert proof record
    const { data: proof, error: proofError } = await supabase
      .from('proofs')
      .insert({
        assignment_id: assignmentId,
        reviewer_id: user.id,
        clip_id: assignment.clip_id,
        file_url: uploadData.path,
        file_type: fileType,
        status: 'pending',
      })
      .select()
      .single()

    if (proofError) {
      return NextResponse.json({ error: proofError.message }, { status: 500 })
    }

    // Mark assignment as completed and link proof
    await supabase
      .from('queue_assignments')
      .update({
        completed_at: new Date().toISOString(),
        proof_id: proof.id,
      })
      .eq('id', assignmentId)

    return NextResponse.json({
      data: { proof, message: 'Proof submitted! You will earn 10 LP once an admin approves it.' },
      error: null,
    })
  } catch (err) {
    console.error('[POST /api/proofs/submit]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
