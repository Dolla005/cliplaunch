// ─────────────────────────────────────────────
//  ClipLaunch – Global TypeScript Types
// ─────────────────────────────────────────────

export type Platform = 'tiktok' | 'instagram' | 'youtube_shorts' | 'facebook'

export type ReputationTier = 'bronze' | 'silver' | 'gold' | 'diamond'

export type ClipStatus = 'pending' | 'active' | 'completed' | 'rejected'

export type ProofStatus = 'pending' | 'approved' | 'rejected'

export type UserStatus = 'active' | 'flagged' | 'banned'

// ─── Database Row Types ────────────────────────

export interface Profile {
  id: string                       // matches auth.users.id
  username: string
  display_name: string
  avatar_url: string | null
  lp_balance: number               // current spendable LP
  lp_earned_total: number          // all-time LP earned (for reputation tier)
  reputation_tier: ReputationTier
  status: UserStatus
  is_admin: boolean
  streak_days: number
  last_active_at: string
  created_at: string
}

export interface Clip {
  id: string
  user_id: string
  platform: Platform
  url: string
  title: string | null
  category: string
  status: ClipStatus
  lp_cost: number                  // LP spent to submit (always 10)
  total_views: number              // cumulative view count
  total_engagements: number
  queue_position: number | null    // null when completed
  created_at: string
  // joined
  profile?: Pick<Profile, 'username' | 'display_name' | 'avatar_url'>
}

export interface QueueAssignment {
  id: string
  clip_id: string
  reviewer_id: string
  assigned_at: string
  expires_at: string               // reviewer has 24h to complete
  completed_at: string | null
  proof_id: string | null
  // joined
  clip?: Clip
}

export interface Proof {
  id: string
  assignment_id: string
  reviewer_id: string
  clip_id: string
  file_url: string                 // Supabase storage URL
  file_type: 'image' | 'video'
  status: ProofStatus
  reviewed_by: string | null       // admin user id
  reviewed_at: string | null
  rejection_reason: string | null
  submitted_at: string
  // joined
  reviewer?: Pick<Profile, 'username' | 'display_name'>
  clip?: Pick<Clip, 'url' | 'platform' | 'title'>
}

export interface LPTransaction {
  id: string
  user_id: string
  amount: number                   // positive = earn, negative = spend
  reason: 'signup_bonus' | 'review_approved' | 'clip_submission' | 'admin_adjustment' | 'streak_bonus'
  reference_id: string | null      // proof_id or clip_id
  created_at: string
}

export interface Achievement {
  id: string
  user_id: string
  slug: string                     // e.g. "first_review", "streak_7", "silver_tier"
  unlocked_at: string
}

// ─── API Response Shapes ───────────────────────

export interface ApiSuccess<T> {
  data: T
  error: null
}

export interface ApiError {
  data: null
  error: string
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

// ─── Dashboard Stats ───────────────────────────

export interface DashboardStats {
  lp_balance: number
  lp_earned_total: number
  reputation_tier: ReputationTier
  total_views: number
  total_clips: number
  reviews_completed: number
  reviews_pending: number
  queue_position: number | null
  streak_days: number
  active_clip_slots: number        // determined by tier
  used_clip_slots: number
}

export interface LeaderboardEntry {
  rank: number
  user_id: string
  username: string
  display_name: string
  avatar_url: string | null
  reputation_tier: ReputationTier
  value: number                    // LP / views / reviews depending on board type
}

// ─── Constants ────────────────────────────────

export const LP_COSTS = {
  CLIP_SUBMISSION: 10,
} as const

export const LP_REWARDS = {
  SIGNUP_BONUS: 30,
  REVIEW_APPROVED: 10,
  STREAK_BONUS: 5,                 // per 7-day streak milestone
} as const

export const ACTIVE_CLIP_SLOTS: Record<ReputationTier, number> = {
  bronze: 1,
  silver: 2,
  gold: 3,
  diamond: 5,
}

export const REPUTATION_THRESHOLDS: Record<ReputationTier, number> = {
  bronze: 0,
  silver: 101,
  gold: 501,
  diamond: 1501,
}

export const REVIEW_EXPIRY_HOURS = 24

export const PLATFORM_LABELS: Record<Platform, string> = {
  tiktok: 'TikTok',
  instagram: 'Instagram Reels',
  youtube_shorts: 'YouTube Shorts',
  facebook: 'Facebook Reels',
}

export const TIER_COLORS: Record<ReputationTier, string> = {
  bronze: '#B45309',
  silver: '#94A3B8',
  gold: '#F59E0B',
  diamond: '#67E8F9',
}

export const TIER_ICONS: Record<ReputationTier, string> = {
  bronze: '🥉',
  gold: '🥇',
  silver: '🥈',
  diamond: '💎',
}
