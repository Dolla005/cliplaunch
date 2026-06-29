import Link from 'next/link'
import { Zap, Mail } from 'lucide-react'
export const metadata = { title: 'Verify Email' }
export default function VerifyPage() {
  return (
    <div className="min-h-screen bg-[#08080F] flex items-center justify-center p-4">
      <div className="w-full p-7">
        <div className="inline-flex items-center gap-2 no-underline mb-8">
          <div className="w-8 h-8 rounded-xl bg-[#7C3AED] flex items-center justify-center"><Zap className="h-4 w-4 text-white" /></div>
          <span className="font-semibold text-[#EEEDF8] tracking-tight">ClipLaunch</span>
        </div>
        <div className="bg-[#0D0D18] border border-[rgba(255,255,255,0.07)] rounded-2xl p-8">
          <div className="w-12 h-12 rounded-2xl bg-[rgba(124,58,237,0.12)] border border-[rgba(124,58,237,0.2)] flex items-center justify-center mx-auto mb-4">
            <Mail className="h-6 w-6 text-[#A78BFA]" />
          </div>
          <h1 className="text-xl font-bold mb-2">Check your email</h1>
          <p className="text-[#9896B8] text-sm leading-relaxed mb-6">
            We sent a verification link to your email. Click it to activate your account and claim your{' '}
            <span className="text-emerald-400 font-semibold">50 free Launch Points</span>.
          </p>
          <div className="bg-[rgba(124,58,237,0.06)] border border-[rgba(124,58,237,0.15)] rounded-xl p-3 mb-6 text-xs text-[#9896B8]">
            Didn&apos;t receive it? Check your spam folder, or{' '}
            <Link href="/auth/register" className="text-[#A78BFA] hover:underline no-underline">try again</Link>.
          </div>
          <Link href="/auth/login" className="text-[13px] text-[#5C5A78] hover:text-[#9896B8] transition-colors no-underline">Back to sign in</Link>
        </div>
      </div>
    </div>
  )
}
