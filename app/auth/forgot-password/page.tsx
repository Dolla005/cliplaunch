'use client'
import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Zap, KeyRound, CheckCircle2 } from 'lucide-react'

export default function ForgotPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handle(e: React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true)
    const { error: err } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
    })
    if (err) { setError(err.message); setLoading(false); return }
    setSent(true); setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#08080F] flex items-center justify-center p-4">
      <div className="w-full p-7">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 no-underline">
            <div className="w-8 h-8 rounded-xl bg-[#7C3AED] flex items-center justify-center"><Zap className="h-4 w-4 text-white" /></div>
            <span className="font-semibold text-[#EEEDF8] tracking-tight">ClipLaunch</span>
          </Link>
        </div>
        <div className="bg-[#0D0D18] border border-[rgba(255,255,255,0.07)] rounded-2xl p-7">
          {sent ? (
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.2)] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="h-6 w-6 text-emerald-400" />
              </div>
              <h2 className="text-lg font-bold mb-2">Reset link sent</h2>
              <p className="text-sm text-[#9896B8] mb-5">Check your email for a password reset link. It expires in 1 hour.</p>
              <Link href="/auth/login" className="text-sm text-[#A78BFA] hover:underline no-underline">Back to sign in</Link>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 rounded-xl bg-[rgba(124,58,237,0.12)] border border-[rgba(124,58,237,0.2)] flex items-center justify-center mx-auto mb-5">
                <KeyRound className="h-5 w-5 text-[#A78BFA]" />
              </div>
              <h1 className="text-xl font-bold mb-1 text-center">Reset password</h1>
              <p className="text-[#9896B8] text-sm mb-6 text-center">Enter your email and we&apos;ll send a reset link.</p>
              <form onSubmit={handle} className="space-y-4">
                <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
                {error && <div className="bg-[rgba(239,68,68,0.08)] border border-[rgba(239,68,68,0.18)] rounded-xl px-3 py-2.5 text-sm text-red-400">{error}</div>}
                <Button type="submit" size="lg" loading={loading} className="w-full">Send reset link</Button>
              </form>
              <p className="text-center text-[13px] text-[#5C5A78] mt-4">
                <Link href="/auth/login" className="text-[#A78BFA] hover:underline no-underline">Back to sign in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
