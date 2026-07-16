'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Zap, CheckCircle2 } from 'lucide-react'
import { COUNTRIES } from '@/lib/countries'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [country, setCountry] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handle(e: React.FormEvent) {
    e.preventDefault(); setError('')
    if (password.length < 8) { setError('Password must be at least 8 characters'); return }
    if (!country) { setError('Please select your country'); return }
    setLoading(true)
    const { error: err } = await createClient().auth.signUp({ email, password, options: { data: { display_name: name, country_selected: country }, emailRedirectTo: `${window.location.origin}/auth/callback` } })
    if (err) { setError(err.message); setLoading(false); return }
    router.push('/auth/verify')
  }

  return (
    <div style={{ minHeight: '100vh', background: '#000000', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: '#06B6D4', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 16px rgba(6,182,212,0.5)' }}><Zap size={15} color="#fff" /></div>
            <span style={{ fontWeight: 700, fontSize: 16, color: '#F0EFFB' }}>ClipLaunch</span>
          </Link>
        </div>
        <div style={{ background: '#080808', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 20, padding: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.18)', borderRadius: 10, padding: '10px 14px', marginBottom: 22 }}>
            <CheckCircle2 size={15} color="#6EE7B7" style={{ flexShrink: 0 }} />
            <p style={{ fontSize: 13, color: '#6EE7B7', fontWeight: 500 }}>30 Launch Points free on signup</p>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 6 }}>Create your account</h1>
          <p style={{ fontSize: 14, color: '#9CA3AF', marginBottom: 24 }}>Start growing your audience today</p>
          <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[['Display name', 'text', name, setName, 'YourCreatorName', 'username'],['Email', 'email', email, setEmail, 'you@example.com', 'email'],['Password', 'password', password, setPassword, 'Min. 8 characters', 'new-password']].map(([label, type, val, setter, ph, ac]) => (
              <div key={label as string} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#9CA3AF' }}>{label as string}</label>
                <input className="cl-input" type={type as string} value={val as string} onChange={e => (setter as (v:string)=>void)(e.target.value)} placeholder={ph as string} autoComplete={ac as string} required />
              </div>
            ))}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#9CA3AF' }}>Country</label>
              <select className="cl-input" value={country} onChange={e => setCountry(e.target.value)} required style={{ appearance: 'none', backgroundColor: '#080808' }}>
                <option value="" disabled>Select your country</option>
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            {error && <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#FCA5A5' }}>{error}</div>}
            <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: 4, width: '100%' }}>
              {loading ? 'Creating account...' : 'Create account — Get 30 LP'}
            </button>
          </form>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
            <span style={{ fontSize: 12, color: '#525252' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
          </div>
          <button className="btn-ghost" style={{ width: '100%' }}>Continue with Discord</button>
          <p style={{ textAlign: 'center', fontSize: 12, color: '#525252', marginTop: 16 }}>
            By signing up you agree to our <Link href="/terms" style={{ color: '#22D3EE', textDecoration: 'none' }}>Terms</Link> and <Link href="/privacy" style={{ color: '#22D3EE', textDecoration: 'none' }}>Privacy Policy</Link>
          </p>
          <p style={{ textAlign: 'center', fontSize: 13, color: '#525252', marginTop: 8 }}>
            Already have an account? <Link href="/auth/login" style={{ color: '#22D3EE', textDecoration: 'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
