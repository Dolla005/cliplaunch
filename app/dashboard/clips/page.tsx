import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatViews, timeAgo, getPlatformLabel } from '@/lib/utils'
import StatusBadge from '@/components/ui/StatusBadge'
import Button from '@/components/ui/Button'
import { Clip } from '@/types'
import { Plus } from 'lucide-react'

export const metadata = { title: 'My Clips' }

export default async function ClipsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
  const { data: clips } = await supabase.from('clips').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
  const all = (clips ?? []) as Clip[]
  const totalViews = all.reduce((s, c) => s + c.total_views, 0)

  return (
    <div className="w-full p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">My Clips</h1>
          <p className="text-[#9896B8] text-sm mt-1">{all.length} clips · {formatViews(totalViews)} total views</p>
        </div>
        <Link href="/dashboard/submit">
          <Button size="sm"><Plus className="h-3.5 w-3.5" /> Submit Clip</Button>
        </Link>
      </div>

      {all.length === 0 ? (
        <div className="text-center py-20 bg-[#0D0D18] border border-dashed border-[rgba(255,255,255,0.07)] rounded-2xl">
          <h3 className="font-semibold mb-2 text-sm">No clips yet</h3>
          <p className="text-[13px] text-[#5C5A78] mb-5">Submit your first clip to start earning views from the community.</p>
          <Link href="/dashboard/submit"><Button size="sm">Submit your first clip</Button></Link>
        </div>
      ) : (
        <div className="bg-[#0D0D18] border border-[rgba(255,255,255,0.055)] rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.055)]">
                {['Clip', 'Platform', 'Views', 'Status', 'Submitted', 'LP Spent'].map(h => (
                  <th key={h} className="text-left text-[10px] font-semibold text-[#5C5A78] uppercase tracking-wider px-6 py-3.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {all.map(clip => (
                <tr key={clip.id} className="border-b border-[rgba(255,255,255,0.04)] last:border-0 hover:bg-[rgba(255,255,255,0.015)] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-[rgba(124,58,237,0.5)] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium truncate">{clip.title ?? clip.url}</p>
                        <p className="text-[11px] text-[#5C5A78]">{clip.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[13px] text-[#9896B8]">{getPlatformLabel(clip.platform)}</td>
                  <td className="px-6 py-4 text-[13px] font-medium">{formatViews(clip.total_views)}</td>
                  <td className="px-6 py-4"><StatusBadge status={clip.status} /></td>
                  <td className="px-6 py-4 text-[11px] text-[#5C5A78]">{timeAgo(clip.created_at)}</td>
                  <td className="px-6 py-4 text-[11px] text-violet-300 font-medium">-{clip.lp_cost} LP</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
