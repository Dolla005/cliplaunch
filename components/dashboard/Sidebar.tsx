'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Profile } from '@/types'
import { getTierLabel } from '@/lib/utils'
import { LayoutDashboard, Film, Upload, ListChecks, Trophy, BarChart2, Shield, LogOut, Zap, Menu, X } from 'lucide-react'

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
  const [open, setOpen] = useState(false)

  const closeSidebar = () => setOpen(false)

  return (
    <>
      {/* ── Mobile top bar (hidden on desktop via CSS) ── */}
      <div className="dashboard-mobile-header">
        <Link href="/" style={{ display:'flex', alignItems:'center', gap:8, textDecoration:'none' }}>
          <div style={{ width:26, height:26, borderRadius:7, background:'#06B6D4', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Zap size={12} color="#fff" />
          </div>
          <span style={{ fontWeight:700, fontSize:14, color:'#F0F0F0' }}>ClipLaunch</span>
        </Link>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <span style={{ fontSize:12, fontWeight:700, color:'#22D3EE' }}>{profile.lp_balance} LP</span>
          <button
            onClick={() => setOpen(!open)}
            style={{ background:'none', border:'none', color:'#F0F0F0', cursor:'pointer', padding:6, display:'flex', alignItems:'center' }}
            aria-label="Toggle menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* ── Backdrop (visible when drawer is open on mobile) ── */}
      {open && <div className="sidebar-backdrop" onClick={closeSidebar} />}

      {/* ── Sidebar / Drawer ───────────────────────────── */}
      <aside className={`dashboard-aside${open ? ' sidebar-open' : ''}`}>
        {/* Close button – only visible on mobile via CSS */}
        <div className="sidebar-close-btn">
          <button
            onClick={closeSidebar}
            style={{ background:'none', border:'none', color:'#9CA3AF', cursor:'pointer', padding:4, display:'flex', alignItems:'center' }}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Logo */}
        <div style={{ padding:'20px 20px 16px', borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
          <Link href="/" style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none' }}>
            <div style={{ width:28, height:28, borderRadius:8, background:'#06B6D4', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 12px rgba(6,182,212,0.45)' }}>
              <Zap size={13} color="#fff" />
            </div>
            <span style={{ fontWeight:700, fontSize:14, color:'#F0F0F0', letterSpacing:'-0.01em' }}>ClipLaunch</span>
          </Link>
        </div>

        {/* LP Card */}
        <div style={{ margin:'12px', padding:'14px 16px', borderRadius:12, background:'rgba(6,182,212,0.07)', border:'1px solid rgba(6,182,212,0.2)' }}>
          <p style={{ fontSize:10, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'#525252', marginBottom:6 }}>Launch Points</p>
          <div style={{ display:'flex', alignItems:'baseline', gap:4 }}>
            <span style={{ fontSize:24, fontWeight:800, color:'#22D3EE', letterSpacing:'-0.02em' }}>{profile.lp_balance.toLocaleString()}</span>
            <span style={{ fontSize:12, color:'#525252' }}>LP</span>
          </div>
          <p style={{ fontSize:10, color:'#525252', marginTop:4 }}>{getTierLabel(profile.reputation_tier)}</p>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, paddingTop:6, overflowY:'auto' }}>
          {NAV.map(({ label, href, icon: Icon }) => {
            const active = path === href || (href !== '/dashboard' && path.startsWith(href))
            return (
              <Link key={href} href={href} className={active ? 'sb-item active' : 'sb-item'} onClick={closeSidebar}>
                <Icon size={14} style={{ flexShrink:0 }} />
                {label}
              </Link>
            )
          })}
          {profile.is_admin && (
            <>
              <div style={{ margin:'8px 16px', height:1, background:'rgba(255,255,255,0.06)' }} />
              <Link href="/dashboard/admin" className={path.startsWith('/dashboard/admin') ? 'sb-item active' : 'sb-item'} onClick={closeSidebar}>
                <Shield size={14} style={{ flexShrink:0 }} />
                Admin Panel
              </Link>
            </>
          )}
        </nav>

        {/* User */}
        <div style={{ borderTop:'1px solid rgba(255,255,255,0.07)', padding:14 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
            <div style={{ width:30, height:30, borderRadius:8, background:'#06B6D4', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'#fff', flexShrink:0 }}>
              {profile.display_name.slice(0,2).toUpperCase()}
            </div>
            <div style={{ minWidth:0 }}>
              <p style={{ fontSize:12, fontWeight:600, color:'#F0F0F0', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{profile.display_name}</p>
              <p style={{ fontSize:10, color:'#525252', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>@{profile.username}</p>
            </div>
          </div>
          <form action="/auth/signout" method="post">
            <button type="submit" style={{ background:'none', border:'none', display:'flex', alignItems:'center', gap:8, fontSize:11, color:'#525252', cursor:'pointer', padding:4, transition:'color .15s', width:'100%' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#9CA3AF')}
              onMouseLeave={e => (e.currentTarget.style.color = '#525252')}>
              <LogOut size={12} /> Log out
            </button>
          </form>
        </div>
      </aside>
    </>
  )
}
