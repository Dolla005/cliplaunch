import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServiceClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { timezone, browserLanguage, clientIpCountry } = await request.json().catch(() => ({}))

    // Determine IP country
    // Priority: Vercel header > Client-provided IP API > null
    const vercelCountry = request.headers.get('x-vercel-ip-country')
    const finalIpCountry = vercelCountry || clientIpCountry || null

    // Update profile
    const updates: any = {
      last_seen: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    if (finalIpCountry) updates.ip_country = finalIpCountry
    if (timezone) updates.timezone = timezone
    if (browserLanguage) updates.browser_language = browserLanguage

    const { error: profileErr } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)

    if (profileErr) {
      console.error('[Metadata] profile update error:', profileErr)
      return NextResponse.json({ error: 'Failed to update metadata' }, { status: 500 })
    }

    // Update login history if country is present to maintain trust score context
    if (finalIpCountry) {
      // We do this by inserting into user_country_logs, but we only do it if the 
      // previous logged country is different (or it's the first time), 
      // but to be safe and simple, we could log it periodically. Let's log it on every metadata sync 
      // where we establish a country. Wait, if we log every minute it'll explode.
      // So let's check the most recent log.
      const { data: lastLog } = await supabase
        .from('user_country_logs')
        .select('ip_country')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (!lastLog || lastLog.ip_country !== finalIpCountry) {
        await supabase.from('user_country_logs').insert({
          user_id: user.id,
          ip_country: finalIpCountry
        })
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[POST /api/user/metadata]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
