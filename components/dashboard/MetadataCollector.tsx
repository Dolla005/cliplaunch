'use client'

import { useEffect } from 'react'

export default function MetadataCollector() {
  useEffect(() => {
    // Only run once per session/mount
    if (sessionStorage.getItem('metadata_collected')) return;

    async function collect() {
      try {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const browserLanguage = navigator.language || navigator.languages?.[0];
        
        let clientIpCountry = null;
        try {
          const ipRes = await fetch('https://ipapi.co/json/');
          if (ipRes.ok) {
            const data = await ipRes.json();
            clientIpCountry = data.country_name;
          }
        } catch (e) {
          console.error('Failed to get IP country:', e);
        }

        await fetch('/api/user/metadata', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ timezone, browserLanguage, clientIpCountry })
        });

        sessionStorage.setItem('metadata_collected', 'true');
      } catch (err) {
        console.error('Failed to collect metadata:', err);
      }
    }
    
    collect();
  }, []);

  return null;
}
