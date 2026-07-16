/**
 * LP Service
 * All Launch Point mutations go through here to keep logic consistent.
 * Uses the service-role Supabase client (bypasses RLS) — only call from API routes.
 */

import type { SupabaseClient } from '@supabase/supabase-js'
import { LP_REWARDS, LP_COSTS, REPUTATION_THRESHOLDS, type ReputationTier } from '@/types'

type LPReason =
  | 'signup_bonus'
  | 'review_approved'
  | 'clip_submission'
  | 'admin_adjustment'
  | 'streak_bonus'

interface AwardOptions {
  userId: string
  amount: number
  reason: LPReason
  referenceId?: string
}

interface DeductOptions {
  userId: string
  amount: number
  reason: LPReason
  referenceId?: string
}

// ─── Award LP ────────────────────────────────────────────────────

export async function awardLP(
  supabase: SupabaseClient,
  { userId, amount, reason, referenceId }: AwardOptions
): Promise<{ success: boolean; newBalance: number; error?: string }> {
  // 1. Fetch current balance + earned total
  const { data: profile, error: fetchErr } = await supabase
    .from('profiles')
    .select('lp_balance, lp_earned_total')
    .eq('id', userId)
    .single()

  if (fetchErr || !profile) {
    return { success: false, newBalance: 0, error: 'Profile not found' }
  }

  const newBalance = profile.lp_balance + amount
  const newEarnedTotal = profile.lp_earned_total + (amount > 0 ? amount : 0)

  // 2. Update profile atomically
  const { error: updateErr } = await supabase
    .from('profiles')
    .update({
      lp_balance: newBalance,
      lp_earned_total: newEarnedTotal,
      last_active_at: new Date().toISOString(),
    })
    .eq('id', userId)

  if (updateErr) {
    return { success: false, newBalance: profile.lp_balance, error: updateErr.message }
  }

  // 3. Log transaction
  await supabase.from('lp_transactions').insert({
    user_id: userId,
    amount,
    reason,
    reference_id: referenceId ?? null,
  })

  // 4. Check & grant achievements
  await checkAndGrantAchievements(supabase, userId, newEarnedTotal)

  return { success: true, newBalance }
}

// ─── Deduct LP ───────────────────────────────────────────────────

export async function deductLP(
  supabase: SupabaseClient,
  { userId, amount, reason, referenceId }: DeductOptions
): Promise<{ success: boolean; newBalance: number; error?: string }> {
  const { data: profile, error: fetchErr } = await supabase
    .from('profiles')
    .select('lp_balance')
    .eq('id', userId)
    .single()

  if (fetchErr || !profile) {
    return { success: false, newBalance: 0, error: 'Profile not found' }
  }

  if (profile.lp_balance < amount) {
    return {
      success: false,
      newBalance: profile.lp_balance,
      error: `Insufficient LP. You need ${amount} LP but only have ${profile.lp_balance}.`,
    }
  }

  const newBalance = profile.lp_balance - amount

  const { error: updateErr } = await supabase
    .from('profiles')
    .update({ lp_balance: newBalance, last_active_at: new Date().toISOString() })
    .eq('id', userId)

  if (updateErr) {
    return { success: false, newBalance: profile.lp_balance, error: updateErr.message }
  }

  await supabase.from('lp_transactions').insert({
    user_id: userId,
    amount: -amount,              // stored as negative
    reason,
    reference_id: referenceId ?? null,
  })

  return { success: true, newBalance }
}

// ─── Reputation Tier ─────────────────────────────────────────────

export function getTierFromEarned(lpEarnedTotal: number): ReputationTier {
  if (lpEarnedTotal >= REPUTATION_THRESHOLDS.diamond) return 'diamond'
  if (lpEarnedTotal >= REPUTATION_THRESHOLDS.gold)    return 'gold'
  if (lpEarnedTotal >= REPUTATION_THRESHOLDS.silver)  return 'silver'
  return 'bronze'
}

// ─── Achievements ────────────────────────────────────────────────

const ACHIEVEMENT_SLUGS: { slug: string; condition: (earned: number) => boolean }[] = [
  { slug: 'first_review',  condition: (e) => e >= LP_REWARDS.SIGNUP_BONUS + LP_REWARDS.REVIEW_APPROVED },
  { slug: 'silver_tier',   condition: (e) => e >= REPUTATION_THRESHOLDS.silver },
  { slug: 'gold_tier',     condition: (e) => e >= REPUTATION_THRESHOLDS.gold },
  { slug: 'diamond_tier',  condition: (e) => e >= REPUTATION_THRESHOLDS.diamond },
  { slug: 'reviews_10',    condition: (e) => e >= LP_REWARDS.SIGNUP_BONUS + LP_REWARDS.REVIEW_APPROVED * 10 },
  { slug: 'reviews_50',    condition: (e) => e >= LP_REWARDS.SIGNUP_BONUS + LP_REWARDS.REVIEW_APPROVED * 50 },
  { slug: 'reviews_100',   condition: (e) => e >= LP_REWARDS.SIGNUP_BONUS + LP_REWARDS.REVIEW_APPROVED * 100 },
]

async function checkAndGrantAchievements(
  supabase: SupabaseClient,
  userId: string,
  lpEarnedTotal: number
) {
  // Fetch already-unlocked achievements to avoid duplicates
  const { data: existing } = await supabase
    .from('achievements')
    .select('slug')
    .eq('user_id', userId)

  const unlockedSlugs = new Set((existing ?? []).map((a: { slug: string }) => a.slug))

  const toInsert = ACHIEVEMENT_SLUGS
    .filter(({ slug, condition }) => !unlockedSlugs.has(slug) && condition(lpEarnedTotal))
    .map(({ slug }) => ({ user_id: userId, slug }))

  if (toInsert.length > 0) {
    await supabase.from('achievements').insert(toInsert)
  }
}

// ─── Anti-cheat Queue Assignment ─────────────────────────────────

/**
 * Assigns up to `count` clips to a reviewer, enforcing:
 *   1. Reviewer cannot review their own clip
 *   2. Reviewer cannot be assigned the same clip twice
 *   3. Clips must be in 'active' status
 *   4. Assignment expiry window applies
 */
export async function assignClipsToReviewer(
  supabase: SupabaseClient,
  reviewerId: string,
  count = 3
): Promise<{ assigned: number; error?: string }> {
  // Get clips already assigned or completed by this reviewer
  const { data: existingAssignments } = await supabase
    .from('queue_assignments')
    .select('clip_id')
    .eq('reviewer_id', reviewerId)

  const excludedClipIds = (existingAssignments ?? []).map((a: { clip_id: string }) => a.clip_id)

  // Get eligible clips
  const query = supabase
    .from('clips')
    .select('id')
    .eq('status', 'active')
    .neq('user_id', reviewerId)   // Cannot review own clips
    .order('queue_position', { ascending: true })
    .limit(count)

  if (excludedClipIds.length > 0) {
    query.not('id', 'in', `(${excludedClipIds.join(',')})`)
  }

  const { data: clips, error } = await query

  if (error) return { assigned: 0, error: error.message }
  if (!clips || clips.length === 0) return { assigned: 0 }

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

  const { data: reviewerProfile } = await supabase
    .from('profiles')
    .select('country_selected, timezone, browser_language')
    .eq('id', reviewerId)
    .single()

  const assignments = clips.map((clip: { id: string }) => ({
    clip_id: clip.id,
    reviewer_id: reviewerId,
    expires_at: expiresAt,
    reviewer_country: reviewerProfile?.country_selected ?? null,
    reviewer_timezone: reviewerProfile?.timezone ?? null,
    reviewer_browser_language: reviewerProfile?.browser_language ?? null,
  }))

  const { error: insertErr } = await supabase
    .from('queue_assignments')
    .insert(assignments)

  if (insertErr) return { assigned: 0, error: insertErr.message }

  return { assigned: clips.length }
}
