import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/dashboard/Sidebar'
import MetadataCollector from '@/components/dashboard/MetadataCollector'
import { Profile } from '@/types'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile) redirect('/auth/login')

  if (profile.status === 'banned') {
    return (
      <div style={{ minHeight:'100vh', background:'#000000', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
        <div style={{ textAlign:'center', background:'#080808', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, padding:48, maxWidth:420 }}>
          <div style={{ width:48, height:48, borderRadius:14, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px', fontSize:22 }}>✕</div>
          <h1 style={{ fontSize:20, fontWeight:800, marginBottom:8 }}>Account Suspended</h1>
          <p style={{ fontSize:14, color:'#9CA3AF', marginBottom:16 }}>Your account has been suspended due to policy violations.</p>
          <a href="mailto:support@cliplaunch.io" style={{ color:'#22D3EE', fontSize:14 }}>Contact support@cliplaunch.io</a>
        </div>
      </div>
    )
  }

  return (
  <div className="dashboard-shell" style={{ display: 'flex', minHeight: '100vh', background: '#000000' }}>
    <MetadataCollector />
    <div className="dashboard-sidebar">
      <Sidebar profile={profile as Profile} />
    </div>
    <main
      className="dashboard-main"
      style={{
        flex: 1,
        padding: '40px 40px 48px',
        minHeight: '100vh',
      }}
    >
      {children}
    </main>
  </div>
  )
 }