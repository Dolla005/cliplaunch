'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Users, Activity, Globe, MapPin, Film, CheckCircle2 } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

interface DemographicsData {
  totalUsers: number
  activeUsers: { today: number; week: number; month: number }
  usersByCountry: { country: string; count: number }[]
  reviews: { total: number; today: number; week: number; month: number }
  reviewsByCountry: { country: string; count: number }[]
  clips: { today: number; week: number; month: number }
  clipsByCountry: { country: string; count: number }[]
  chartData: { date: string; users: number }[]
}

export default function DemographicsClient() {
  const [data, setData] = useState<DemographicsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/demographics')
      .then(res => res.json())
      .then(json => {
        if (json.data) setData(json.data)
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [])

  if (loading || !data) {
    return (
      <div className="w-full p-7 flex items-center justify-center min-h-[60vh]">
        <div className="w-7 h-7 border-2 border-[#0891B2] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="w-full p-7">
      <div className="mb-7 flex items-center justify-between">
        <div>
          <Link href="/dashboard/admin" className="inline-flex items-center gap-2 text-xs font-medium text-[#9CA3AF] hover:text-[#F0F0F0] transition-colors mb-3 no-underline">
            <ArrowLeft size={14} /> Back to Admin Panel
          </Link>
          <h1 className="text-[22px] font-bold tracking-tight">User Demographics</h1>
          <p className="text-[#9CA3AF] text-sm mt-1">Analytics and regional data distribution.</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.055)] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] text-[#525252] uppercase tracking-wider font-medium">Total Users</p>
            <Users className="h-4 w-4 text-[#22D3EE] opacity-50" />
          </div>
          <p className="text-2xl font-bold text-[#F0F0F0]">{data.totalUsers.toLocaleString()}</p>
        </div>
        <div className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.055)] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] text-[#525252] uppercase tracking-wider font-medium">Active (Month)</p>
            <Activity className="h-4 w-4 text-emerald-400 opacity-50" />
          </div>
          <p className="text-2xl font-bold text-[#F0F0F0]">{data.activeUsers.month.toLocaleString()}</p>
          <p className="text-xs text-[#525252] mt-1">{data.activeUsers.today} today</p>
        </div>
        <div className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.055)] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] text-[#525252] uppercase tracking-wider font-medium">Reviews (Month)</p>
            <CheckCircle2 className="h-4 w-4 text-purple-400 opacity-50" />
          </div>
          <p className="text-2xl font-bold text-[#F0F0F0]">{data.reviews.month.toLocaleString()}</p>
          <p className="text-xs text-[#525252] mt-1">{data.reviews.today} today</p>
        </div>
        <div className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.055)] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] text-[#525252] uppercase tracking-wider font-medium">Clips (Month)</p>
            <Film className="h-4 w-4 text-rose-400 opacity-50" />
          </div>
          <p className="text-2xl font-bold text-[#F0F0F0]">{data.clips.month.toLocaleString()}</p>
          <p className="text-xs text-[#525252] mt-1">{data.clips.today} today</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.055)] rounded-2xl p-6">
          <h2 className="text-sm font-semibold mb-4 flex items-center gap-2"><Globe size={16} className="text-[#22D3EE]" /> Users by Country</h2>
          <div className="max-h-64 overflow-y-auto pr-2 custom-scrollbar">
            {data.usersByCountry.map(item => (
              <div key={item.country} className="flex items-center justify-between py-2 border-b border-[rgba(255,255,255,0.03)] last:border-0">
                <span className="text-sm text-[#D4D4D8]">{item.country}</span>
                <span className="text-xs font-mono font-medium text-[#A1A1AA]">{item.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.055)] rounded-2xl p-6">
          <h2 className="text-sm font-semibold mb-4 flex items-center gap-2"><MapPin size={16} className="text-purple-400" /> Reviews by Country</h2>
          <div className="max-h-64 overflow-y-auto pr-2 custom-scrollbar">
            {data.reviewsByCountry.map(item => (
              <div key={item.country} className="flex items-center justify-between py-2 border-b border-[rgba(255,255,255,0.03)] last:border-0">
                <span className="text-sm text-[#D4D4D8]">{item.country}</span>
                <span className="text-xs font-mono font-medium text-[#A1A1AA]">{item.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.055)] rounded-2xl p-6 mb-6">
        <h2 className="text-sm font-semibold mb-6">User Growth (30 Days)</h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="date" stroke="#525252" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#525252" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0A0A0A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                itemStyle={{ color: '#22D3EE' }}
              />
              <Line type="monotone" dataKey="users" stroke="#22D3EE" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#22D3EE', stroke: '#000', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-[#080808] to-[#121212] border border-[rgba(6,182,212,0.2)] rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><Users size={80} /></div>
          <h3 className="text-xs text-[#22D3EE] font-bold uppercase tracking-widest mb-1">Top Country</h3>
          <p className="text-[10px] text-[#525252] mb-3">Most Users</p>
          <p className="text-2xl font-black text-white">{data.usersByCountry[0]?.country || 'N/A'}</p>
          <p className="text-sm font-mono text-[#9CA3AF] mt-1">{data.usersByCountry[0]?.count || 0} users</p>
        </div>
        
        <div className="bg-gradient-to-br from-[#080808] to-[#121212] border border-[rgba(167,139,250,0.2)] rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><CheckCircle2 size={80} /></div>
          <h3 className="text-xs text-purple-400 font-bold uppercase tracking-widest mb-1">Top Country</h3>
          <p className="text-[10px] text-[#525252] mb-3">Most Reviewers</p>
          <p className="text-2xl font-black text-white">{data.reviewsByCountry[0]?.country || 'N/A'}</p>
          <p className="text-sm font-mono text-[#9CA3AF] mt-1">{data.reviewsByCountry[0]?.count || 0} reviews</p>
        </div>

        <div className="bg-gradient-to-br from-[#080808] to-[#121212] border border-[rgba(244,63,94,0.2)] rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><Film size={80} /></div>
          <h3 className="text-xs text-rose-400 font-bold uppercase tracking-widest mb-1">Top Country</h3>
          <p className="text-[10px] text-[#525252] mb-3">Most Creators</p>
          <p className="text-2xl font-black text-white">{data.clipsByCountry[0]?.country || 'N/A'}</p>
          <p className="text-sm font-mono text-[#9CA3AF] mt-1">{data.clipsByCountry[0]?.count || 0} clips</p>
        </div>
      </div>
      
    </div>
  )
}
