import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DemographicsClient from './DemographicsClient'

export const metadata = { title: 'User Demographics & Analytics' }

export default async function DemographicsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()

  if (!profile?.is_admin) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-4xl mb-3">🚫</p>
          <h2 className="text-xl font-bold mb-2">Access Denied</h2>
          <p className="text-[#A09DC0] text-sm">Admin privileges required.</p>
        </div>
      </div>
    )
  }

  return <DemographicsClient />
}
