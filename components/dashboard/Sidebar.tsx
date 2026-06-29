'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Profile } from '@/types'
import { getTierLabel } from '@/lib/utils'
import { LayoutDashboard, Film, Upload, ListChecks, Trophy, BarChart2, Shield, LogOut, Zap } from 'lucide-react'

const NAV = [
  { label:'Dashboard',    href:'/dashboard',             icon:LayoutDashboard },
  { label:'My Clips',     href:'/dashboard/clips',       icon:Film },
  { label:'Submit Clip',  href:'/dashboard/submit',      icon:Upload },
  { label:'Review Queue', href:'/dashboard/queue',       icon:ListChecks },
  { label:'Leaderboard',  href:'/dashboard/leaderboard', icon:Trophy },
  { label:'Analytics',    href:'/dashboard/analytics',   icon:BarChart2 },
]

export default function Sidebar({ profile }: { profile: Profile }) {
  const path = usePathname()

  return (
    <aside style={{ position:'fixed', top:0, left:0, bottom:0, width:220, background:'#0F0F18', borderRight:'1px solid rgba(255,255,255,0.07)', display:'flex', flexDirection:'column', zIndex:50 }}>
      {/* Logo */}
      <div style={{ padding:'20px 20px 16px', borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
        <Link href="/" style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none' }}>
          <div style={{ width:28, height:28, borderRadius:8, background:'#6366F1', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 12px rgba(99,102,241,0.45)' }}>
            <Zap size={13} color="#fff" />
          </div>
          <span style={{ fontWeight:700, fontSize:14, color:'#F0EFFB', letterSpacing:'-0.01em' }}>ClipLaunch</span>
        </Link>
      </div>

      {/* LP Card */}
      <div style={{ margin:'12px', padding:'14px 16px', borderRadius:12, background:'rgba(99,102,241,0.07)', border:'1px solid rgba(99,102,241,0.2)' }}>
        <p style={{ fontSize:10, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'#4A4868', marginBottom:6 }}>Launch Points</p>
        <div style={{ display:'flex', alignItems:'baseline', gap:4 }}>
          <span style={{ fontSize:24, fontWeight:800, color:'#818CF8', letterSpacing:'-0.02em' }}>{profile.lp_balance.toLocaleString()}</span>
          <span style={{ fontSize:12, color:'#4A4868' }}>LP</span>
        </div>
        <p style={{ fontSize:10, color:'#4A4868', marginTop:4 }}>{getTierLabel(profile.reputation_tier)}</p>
      </div>

      {/* Nav */}
      <nav style={{ flex:1, paddingTop:6, overflowY:'auto' }}>
        {NAV.map(({ label, href, icon: Icon }) => {
          const active = path === href || (href !== '/dashboard' && path.startsWith(href))
          return (
            <Link key={href} href={href} className={active ? 'sb-item active' : 'sb-item'}>
              <Icon size={14} style={{ flexShrink:0 }} />
              {label}
            </Link>
          )
        })}
        {profile.is_admin && (
          <>
            <div style={{ margin:'8px 16px', height:1, background:'rgba(255,255,255,0.06)' }} />
            <Link href="/dashboard/admin" className={path.startsWith('/dashboard/admin') ? 'sb-item active' : 'sb-item'}>
              <Shield size={14} style={{ flexShrink:0 }} />
              Admin Panel
            </Link>
          </>
        )}
      </nav>

      {/* User */}
      <div style={{ borderTop:'1px solid rgba(255,255,255,0.07)', padding:14 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
          <div style={{ width:30, height:30, borderRadius:8, background:'#6366F1', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'#fff', flexShrink:0 }}>
            {profile.display_name.slice(0,2).toUpperCase()}
          </div>
          <div style={{ minWidth:0 }}>
            <p style={{ fontSize:12, fontWeight:600, color:'#F0EFFB', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{profile.display_name}</p>
            <p style={{ fontSize:10, color:'#4A4868', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>@{profile.username}</p>
          </div>
        </div>
        <form action="/auth/signout" method="post">
          <button type="submit" style={{ background:'none', border:'none', display:'flex', alignItems:'center', gap:8, fontSize:11, color:'#4A4868', cursor:'pointer', padding:4, transition:'color .15s', width:'100%' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#8886A8')}
            onMouseLeave={e => (e.currentTarget.style.color = '#4A4868')}>
            <LogOut size={12} /> Log out
          </button>
        </form>
      </div>
    </aside>
  )
}
