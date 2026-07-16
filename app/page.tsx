'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Zap, ArrowRight, MessageSquare, Mail, Shield, Users, BarChart2, Clock, CheckCircle2, ChevronDown, ListChecks, Trophy, Share2, GitBranch, Eye, Lock, Menu, X } from 'lucide-react'

const DISCORD = 'https://discord.gg/cliplaunch'
const EMAIL   = 'support@cliplaunch.io'

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div style={{ minHeight: '100vh', background: '#000000', color: '#F0F0F0', fontFamily: 'Inter, -apple-system, sans-serif' }}>

      {/* ── NAV ──────────────────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(16px)',
      }}>
        <div className="landing-nav" style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: '#06B6D4', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 14px rgba(6,182,212,0.5)' }}>
              <Zap size={14} color="#fff" />
            </div>
            <span style={{ fontWeight: 700, fontSize: 15, color: '#F0F0F0', letterSpacing: '-0.01em' }}>ClipLaunch</span>
          </Link>

          <div className="landing-nav-links" style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
            {[['#how','How It Works'],['#features','Features'],['#levels','Levels'],['#faq','FAQ']].map(([h,l]) => (
              <a key={h} href={h} style={{ color: '#9CA3AF', fontSize: 14, textDecoration: 'none', transition: 'color .15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#F0F0F0')}
                onMouseLeave={e => (e.currentTarget.style.color = '#9CA3AF')}>{l}</a>
            ))}
          </div>

          <div className="landing-nav-actions" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Link href="/auth/login" style={{ padding: '0 16px', height: 36, display: 'flex', alignItems: 'center', fontSize: 14, color: '#9CA3AF', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 9, textDecoration: 'none', fontWeight: 500 }}>
              Sign in
            </Link>
            <Link href="/auth/register" className="btn-primary btn-sm landing-cta-btn">
              Get started
            </Link>
            <button
              className="mobile-hamburger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── MOBILE MENU ──────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="mobile-menu-overlay" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-menu-panel" onClick={e => e.stopPropagation()}>
            {[['#how','How It Works'],['#features','Features'],['#levels','Levels'],['#faq','FAQ']].map(([h,l]) => (
              <a key={h} href={h} onClick={() => setMobileMenuOpen(false)}
                style={{ display:'block', padding:'14px 20px', fontSize:15, color:'#F0F0F0', textDecoration:'none', borderBottom:'1px solid rgba(255,255,255,0.06)', transition:'background .15s' }}>{l}</a>
            ))}
            <div style={{ padding:'16px 20px', display:'flex', flexDirection:'column', gap:10 }}>
              <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)} className="btn-ghost" style={{ width:'100%', justifyContent:'center' }}>Sign in</Link>
              <Link href="/auth/register" onClick={() => setMobileMenuOpen(false)} className="btn-primary" style={{ width:'100%', justifyContent:'center' }}>Get started</Link>
            </div>
          </div>
        </div>
      )}

      {/* ── HERO ─────────────────────────────────────── */}
      <section className="hero-section" style={{ position: 'relative', paddingTop: 140, paddingBottom: 80, textAlign: 'center', overflow: 'hidden' }}>
        {/* Background orbs */}
        <div style={{ position: 'absolute', top: -100, left: '50%', transform: 'translateX(-50%)', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 200, left: '15%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 100, right: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(8,145,178,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', maxWidth: 780, margin: '0 auto', padding: '0 24px' }}>
          {/* Live badge */}
          <div className="anim-1" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, border: '1px solid rgba(6,182,212,0.25)', background: 'rgba(6,182,212,0.08)', borderRadius: 999, padding: '6px 16px', fontSize: 12, color: '#67E8F9', marginBottom: 32 }}>
            <span className="dot-live" style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
            3.2M Launch Points earned by 58K creators
          </div>

          <h1 className="anim-2" style={{ fontSize: 'clamp(42px, 7vw, 76px)', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.04em', margin: '0 0 24px' }}>
            Launch your clips.<br />
            <span className="gtext">Grow together.</span>
          </h1>

          <p className="anim-3" style={{ fontSize: 18, color: '#9CA3AF', maxWidth: 500, margin: '0 auto 36px', lineHeight: 1.65 }}>
            Earn Launch Points by supporting other creators. Spend them to get your own clips in front of a real, engaged community.
          </p>

          <div className="anim-4 hero-cta-row" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/auth/register" className="btn-primary lg">
              Start for free <ArrowRight size={16} />
            </Link>
            <a href={DISCORD} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ height: 46 }}>
              <MessageSquare size={16} /> Join Discord
            </a>
          </div>

          {/* Stats bar */}
          <div className="hero-stats-grid" style={{ marginTop: 56, display: 'grid', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, overflow: 'hidden', maxWidth: 540, marginLeft: 'auto', marginRight: 'auto' }}>
            {[['120K','Clips Submitted'],['58K','Active Creators'],['3.2M','LP Earned']].map(([n,l],i) => (
              <div key={l} style={{ background: '#080808', padding: '20px 16px', textAlign: 'center', borderRight: i < 2 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#22D3EE', letterSpacing: '-0.02em' }}>{n}</div>
                <div style={{ fontSize: 12, color: '#525252', marginTop: 3, fontWeight: 500 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────── */}
      <section id="how" className="section-block" style={{ padding: '80px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <span className="section-label">Process</span>
          <h2 style={{ fontSize: 'clamp(28px,4vw,40px)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 12 }}>How ClipLaunch works</h2>
          <p style={{ fontSize: 15, color: '#9CA3AF', maxWidth: 420, margin: '0 auto' }}>A self-sustaining creator economy. Give first, then receive.</p>
        </div>

        <div className="process-grid" style={{ display: 'grid', gap: 1, background: 'rgba(255,255,255,0.06)', borderRadius: 18, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.07)' }}>
          {[
            { n:'01', t:'Find a clip',            d:'Browse the queue and pick a clip from TikTok, Instagram Reels, YouTube Shorts, or Facebook.' },
            { n:'02', t:'Watch & submit proof',   d:'Watch the full video then upload a private screenshot or recording as proof. Other creators never see it.' },
            { n:'03', t:'Earn 10 LP',             d:'Once an admin approves your proof, 10 Launch Points are added to your account automatically.' },
            { n:'04', t:'Post your own clip',     d:'Spend 10 LP to add your clip to the queue. You must have reviewed at least 3 clips first.' },
            { n:'05', t:'Get real views',         d:'58K+ real creators watch and engage with your content — not bots, not fake engagement.' },
            { n:'06', t:'Repeat & level up',      d:'The more you contribute, the higher your reputation tier, unlocking priority queues and more slots.' },
          ].map(s => (
            <div key={s.n} style={{ background: '#080808', padding: '28px 24px', transition: 'background .2s' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#141421')}
              onMouseLeave={e => (e.currentTarget.style.background = '#080808')}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#525252', letterSpacing: '0.1em', marginBottom: 14 }}>{s.n}</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8, color: '#F0F0F0' }}>{s.t}</div>
              <div style={{ fontSize: 13, color: '#9CA3AF', lineHeight: 1.6 }}>{s.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── LP ECONOMY ───────────────────────────────── */}
      <section className="section-block" style={{ padding: '80px 24px' }}>
        <div className="economy-grid" style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gap: 48, alignItems: 'center' }}>
          <div>
            <span className="section-label">Economy</span>
            <h2 style={{ fontSize: 'clamp(26px,3.5vw,38px)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 16 }}>The Launch Point economy</h2>
            <p style={{ fontSize: 14, color: '#9CA3AF', lineHeight: 1.7, marginBottom: 28 }}>
              No money. No subscriptions. ClipLaunch runs entirely on community effort — measured in Launch Points. Give views to get views.
            </p>
            <div style={{ borderRadius: 14, background: 'rgba(6,182,212,0.07)', border: '1px solid rgba(6,182,212,0.18)', padding: '16px 20px', marginBottom: 24, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Lock size={16} color="#22D3EE" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#67E8F9', marginBottom: 4 }}>Review first, then submit</div>
                <div style={{ fontSize: 13, color: '#9CA3AF', lineHeight: 1.6 }}>You must complete at least 3 clip reviews before you can submit your own. This keeps the community balanced.</div>
              </div>
            </div>
            {[['Create account','Free on signup','+30 LP','#10B981'],['Watch a clip','Submit proof privately','+10 LP','#06B6D4'],['Post your clip','Spend LP to enter queue','−10 LP','#22D3EE']].map(([a,b,c,col]) => (
              <div key={a} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{a}</div>
                  <div style={{ fontSize: 12, color: '#525252', marginTop: 2 }}>{b}</div>
                </div>
                <span style={{ fontSize: 15, fontWeight: 800, color: col }}>{c}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { step: 1, bg: '#10B981', title: 'Join',    desc: 'Get 30 LP free on signup — no card required' },
              { step: 2, bg: '#06B6D4', title: 'Review',  desc: 'Watch a clip, submit proof privately, earn +10 LP' },
              { step: 3, bg: '#22D3EE', title: 'Submit',  desc: 'Spend 10 LP to add your clip to the community queue' },
              { step: 4, bg: '#F59E0B', title: 'Grow',    desc: 'Community watches your clip. Repeat the cycle.' },
            ].map((item, i) => (
              <div key={item.step} style={{ display: 'flex', gap: 16, alignItems: 'flex-start', background: '#080808', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '16px 20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 9, background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff' }}>{item.step}</div>
                  {i < 3 && <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.07)' }} />}
                </div>
                <div style={{ paddingTop: 6 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 3 }}>{item.title}</div>
                  <div style={{ fontSize: 13, color: '#9CA3AF' }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────── */}
      <section id="features" className="section-block" style={{ padding: '80px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <span className="section-label">Platform</span>
          <h2 style={{ fontSize: 'clamp(28px,4vw,40px)', fontWeight: 800, letterSpacing: '-0.03em' }}>Everything you need to grow</h2>
        </div>
        <div className="features-grid" style={{ display: 'grid', gap: 14 }}>
          {[
            { Icon: Zap,          t: 'Launch Point Economy',    d: 'Self-sustaining credit system — community effort is the only currency.' },
            { Icon: Shield,       t: 'Private Proof Submission',d: 'Upload proof privately. Other creators never see your submissions.' },
            { Icon: MessageSquare,t: 'Discord Community',       d: 'Connect with 58K+ creators, get notified, earn bonus LP.' },
            { Icon: BarChart2,    t: 'Creator Dashboard',       d: 'Track views, LP, queue position, and growth in real-time.' },
            { Icon: ListChecks,   t: 'Smart Queue System',      d: 'Fair placement with priority slots for higher reputation tiers.' },
            { Icon: Shield,       t: 'Anti-Cheat Detection',    d: 'Proof validation, duplicate detection, and auto-flagging keep it fair.' },
            { Icon: Trophy,       t: 'Reputation Levels',       d: 'Bronze to Diamond — unlock more clip slots and priority queues.' },
            { Icon: Clock,        t: 'Fast Queue',              d: 'Clips typically go live within hours. Active community, fast turnaround.' },
            { Icon: Users,        t: 'Real Community',          d: '58K real creators. Zero bots, zero fake engagement, zero shortcuts.' },
          ].map(f => (
            <div key={f.t} style={{ background: '#080808', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '22px 20px', transition: 'border-color .2s, transform .2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(6,182,212,0.28)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                <f.Icon size={16} color="#22D3EE" />
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>{f.t}</div>
              <div style={{ fontSize: 13, color: '#9CA3AF', lineHeight: 1.6 }}>{f.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── REPUTATION ───────────────────────────────── */}
      <section id="levels" className="section-block" style={{ padding: '80px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <span className="section-label">Levels</span>
          <h2 style={{ fontSize: 'clamp(28px,4vw,40px)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 12 }}>Reputation system</h2>
          <p style={{ fontSize: 15, color: '#9CA3AF' }}>The more you contribute, the more you unlock.</p>
        </div>
        <div className="levels-grid" style={{ display: 'grid', gap: 14 }}>
          {[
            { tier:'Bronze',  range:'0–100 LP',    col:'#B45309', border:'rgba(180,83,9,0.2)',    perks:['Standard queue','1 active slot','Community badge'] },
            { tier:'Silver',  range:'101–500 LP',  col:'#94A3B8', border:'rgba(148,163,184,0.2)',perks:['Faster queue','2 active slots','Silver badge','Priority support'] },
            { tier:'Gold',    range:'501–1500 LP', col:'#EAB308', border:'rgba(234,179,8,0.2)',  perks:['Priority queue','3 active slots','Gold badge','Featured profile'] },
            { tier:'Diamond', range:'1500+ LP',    col:'#67E8F9', border:'rgba(103,232,249,0.2)',perks:['Top priority queue','5 active slots','Diamond badge','Leaderboard spotlight','Advanced analytics'] },
          ].map(r => (
            <div key={r.tier} style={{ background: '#080808', border: `1px solid ${r.border}`, borderRadius: 16, padding: '22px 20px', transition: 'transform .2s' }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: `${r.col}18`, border: `1px solid ${r.col}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: r.col }} />
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: r.col, marginBottom: 4 }}>{r.tier} Creator</div>
              <div style={{ fontSize: 11, color: '#525252', marginBottom: 16, fontWeight: 500 }}>{r.range} earned</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {r.perks.map(p => (
                  <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#9CA3AF' }}>
                    <CheckCircle2 size={12} color="#10B981" style={{ flexShrink: 0 }} />{p}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────── */}
      <section className="section-block" style={{ padding: '80px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <span className="section-label">Community</span>
          <h2 style={{ fontSize: 'clamp(28px,4vw,40px)', fontWeight: 800, letterSpacing: '-0.03em' }}>Loved by creators</h2>
        </div>
        <div className="testimonials-grid" style={{ display: 'grid', gap: 14 }}>
          {[
            { q:'ClipLaunch took my TikTok from 200 views to 15K+ in two weeks. The community actually watches — not bots.', name:'Jaden K.', role:'TikTok Creator', col:'#06B6D4' },
            { q:'Finally a platform where everyone supports each other. I earned 200 LP in my first week just by watching other creators.', name:'Maya D.', role:'Content Creator', col:'#10B981' },
            { q:'Went from 2K to 50K views in a week. The Launch Point system is genius — give to receive.', name:'Ethan W.', role:'YouTube Shorts', col:'#F59E0B' },
          ].map(t => (
            <div key={t.name} style={{ background: '#080808', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '24px 22px' }}>
              <div style={{ display: 'flex', gap: 3, marginBottom: 16 }}>
                {Array(5).fill(0).map((_,i) => <div key={i} style={{ width: 12, height: 12, borderRadius: 3, background: '#EAB308', opacity: 0.85 }} />)}
              </div>
              <p style={{ fontSize: 14, color: '#9CA3AF', lineHeight: 1.7, marginBottom: 20 }}>&ldquo;{t.q}&rdquo;</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: t.col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                  {t.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{t.name}</div>
                  <div style={{ fontSize: 11, color: '#525252' }}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────── */}
      <section id="faq" className="section-block" style={{ padding: '80px 24px', maxWidth: 680, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <span className="section-label">FAQ</span>
          <h2 style={{ fontSize: 'clamp(28px,4vw,40px)', fontWeight: 800, letterSpacing: '-0.03em' }}>Common questions</h2>
        </div>
        <div>
          {[
            { q:'What are Launch Points?', a:'Launch Points (LP) are the currency of ClipLaunch. You earn them by reviewing clips and spend them to submit your own. All free — no money involved.' },
            { q:'Do I need to review before I can submit?', a:'Yes. You must complete at least 3 approved clip reviews before you can submit your own clip. This keeps the economy balanced and ensures everyone contributes.' },
            { q:'How is proof submitted?', a:'After watching a clip, upload a screenshot or short screen recording showing you watched it. Proofs are reviewed privately — other creators never see them.' },
            { q:'How many clips can I run at once?', a:'It depends on your reputation tier. Bronze: 1 slot, Silver: 2, Gold: 3, Diamond: 5. Earn more LP to level up and unlock more slots.' },
            { q:'How does ClipLaunch prevent cheating?', a:'You are never assigned your own clip and cannot review the same clip twice. Duplicate proof uploads are detected automatically. Suspicious activity flags accounts for admin review.' },
            { q:'Is ClipLaunch free?', a:'Yes — 100% free. No subscriptions, no payments required. Just community effort in, community support out.' },
          ].map(item => (
            <details key={item.q} style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <summary style={{ listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer', userSelect: 'none', color: '#F0F0F0' }}>
                {item.q}
                <ChevronDown size={16} color="#525252" style={{ flexShrink: 0, marginLeft: 16 }} />
              </summary>
              <p style={{ fontSize: 13, color: '#9CA3AF', paddingBottom: 18, lineHeight: 1.7, margin: 0 }}>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────── */}
      <section style={{ padding: '80px 24px' }}>
        <div className="cta-card" style={{ maxWidth: 680, margin: '0 auto', background: 'linear-gradient(135deg, rgba(6,182,212,0.1) 0%, rgba(8,145,178,0.05) 100%)', border: '1px solid rgba(6,182,212,0.22)', borderRadius: 24, padding: '60px 40px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative' }}>
            <span className="section-label">Get started</span>
            <h2 style={{ fontSize: 'clamp(24px,3.5vw,36px)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 12 }}>Ready to launch your clips?</h2>
            <p style={{ fontSize: 15, color: '#9CA3AF', marginBottom: 32 }}>Join 58K+ creators. Start with 30 free Launch Points. No card needed.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/auth/register" className="btn-primary lg">
                Create free account <ArrowRight size={16} />
              </Link>
              <a href={DISCORD} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ height: 46 }}>
                <MessageSquare size={16} /> Join Discord
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────── */}
      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.07)', padding: '48px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div className="footer-grid" style={{ display: 'grid', gap: 40, marginBottom: 40 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 26, height: 26, borderRadius: 7, background: '#06B6D4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Zap size={12} color="#fff" />
                </div>
                <span style={{ fontWeight: 700, fontSize: 14 }}>ClipLaunch</span>
              </div>
              <p style={{ fontSize: 12, color: '#525252', lineHeight: 1.65, maxWidth: 200 }}>The creator growth platform built on community. Launch your clips. Grow together.</p>
            </div>
            {[
              { h:'Platform', links:[['#how','How It Works'],['#features','Features'],['#levels','Reputation'],['#faq','FAQ']] },
              { h:'Company',  links:[['mailto:'+EMAIL,'Contact Us'],['#','Terms of Service'],['#','Privacy Policy'],['#','About']] },
              { h:'Community',links:[[DISCORD,'Discord Server'],['#','Twitter / X'],['mailto:'+EMAIL,'Support'],['#','Guidelines']] },
            ].map(col => (
              <div key={col.h}>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#F0F0F0', marginBottom: 14 }}>{col.h}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {col.links.map(([href,label]) => (
                    <a key={label} href={href} style={{ fontSize: 13, color: '#525252', textDecoration: 'none', transition: 'color .15s' }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#9CA3AF')}
                      onMouseLeave={e => (e.currentTarget.style.color = '#525252')}>{label}</a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="footer-bottom" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 24, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <p style={{ fontSize: 12, color: '#525252' }}>© 2025 ClipLaunch. All rights reserved.</p>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              {[
                [`mailto:${EMAIL}`, Mail],
                [DISCORD, MessageSquare],
                ['#', Share2],
                ['#', GitBranch],
              ].map(([href, SocialIcon], i) => {
                const SI = SocialIcon as React.ComponentType<{size:number}>
                return (
                  <a key={i} href={href as string} target={(href as string).startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
                    style={{ color: '#525252', transition: 'color .15s' }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#9CA3AF')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#525252')}>
                    <SI size={16} />
                  </a>
                )
              })}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
