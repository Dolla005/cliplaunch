import { Zap } from 'lucide-react'
export default function LPBadge({ amount, showSign }: { amount: number; showSign?: boolean }) {
  const pos = amount >= 0
  return (
    <span className={pos ? 'lp-earn' : 'lp-spend'} style={{ display:'inline-flex', alignItems:'center', gap:5 }}>
      <Zap size={11} />{showSign && pos ? '+' : ''}{amount} LP
    </span>
  )
}
