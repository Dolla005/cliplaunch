import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Platform, ReputationTier, PLATFORM_LABELS, TIER_ICONS } from '@/types'

// ─── Tailwind class merger ────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─── LP formatting ────────────────────────────────────────────────
export function formatLP(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M LP`
  if (value >= 1_000)     return `${(value / 1_000).toFixed(1)}K LP`
  return `${value} LP`
}

// ─── Number formatting ────────────────────────────────────────────
export function formatViews(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000)     return `${(value / 1_000).toFixed(1)}K`
  return String(value)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

// ─── Platform helpers ─────────────────────────────────────────────
export function getPlatformLabel(platform: Platform): string {
  return PLATFORM_LABELS[platform]
}

export function getPlatformIcon(platform: Platform): string {
  const icons: Record<Platform, string> = {
    tiktok: '🎵',
    instagram: '📷',
    youtube_shorts: '▶️',
    facebook: '👥',
  }
  return icons[platform]
}

export function getPlatformColor(platform: Platform): string {
  const colors: Record<Platform, string> = {
    tiktok: '#FF0050',
    instagram: '#E1306C',
    youtube_shorts: '#FF0000',
    facebook: '#1877F2',
  }
  return colors[platform]
}

// ─── Reputation helpers ───────────────────────────────────────────
export function getTierIcon(tier: ReputationTier): string {
  return TIER_ICONS[tier]
}

export function getTierLabel(tier: ReputationTier): string {
  const labels: Record<ReputationTier, string> = {
    bronze: 'Bronze Creator',
    silver: 'Silver Creator',
    gold: 'Gold Creator',
    diamond: 'Diamond Creator',
  }
  return labels[tier]
}

export function getTierColor(tier: ReputationTier): string {
  const colors: Record<ReputationTier, string> = {
    bronze: '#B45309',
    silver: '#94A3B8',
    gold: '#F59E0B',
    diamond: '#67E8F9',
  }
  return colors[tier]
}

// ─── Date helpers ─────────────────────────────────────────────────
export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days = Math.floor(diff / 86_400_000)

  if (minutes < 1)  return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24)   return `${hours}h ago`
  if (days < 7)     return `${days}d ago`
  return new Date(dateStr).toLocaleDateString()
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  })
}

// ─── Clip URL validation ──────────────────────────────────────────
const URL_PATTERNS: Record<Platform, RegExp> = {
  tiktok: /^https?:\/\/(www\.)?tiktok\.com\/@[\w.]+\/video\/\d+/,
  instagram: /^https?:\/\/(www\.)?instagram\.com\/(reel|reels|p)\/[\w-]+/,
  youtube_shorts: /^https?:\/\/(www\.)?youtube\.com\/shorts\/[\w-]+/,
  facebook: /^https?:\/\/(www\.)?facebook\.com\/.*\/videos\//,
}

export function validateClipUrl(url: string, platform: Platform): boolean {
  return URL_PATTERNS[platform].test(url)
}

// ─── Active slot limits ────────────────────────────────────────────
export function getActiveSlotLimit(tier: ReputationTier): number {
  const limits: Record<ReputationTier, number> = {
    bronze: 1,
    silver: 2,
    gold: 3,
    diamond: 5,
  }
  return limits[tier]
}
