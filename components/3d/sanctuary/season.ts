'use client'
// components/3d/sanctuary/season.ts — Which look the plaza draws right now. `?season=winter` or `?season=garden` in the
// address overrides everything (for trying a look out); otherwise the admin setting, which by default follows the date.

import { useEffect, useState } from 'react'
import { isSeasonMode, plazaSeason, type PlazaSeason, type SeasonMode } from '@/lib/season'

let asked: Promise<SeasonMode> | null = null // one request per page load, shared by every scene

export function usePlazaSeason(): PlazaSeason {
  const [mode, setMode] = useState<SeasonMode>('auto') // the date's look straight away; the setting follows
  useEffect(() => {
    const forced = new URLSearchParams(location.search).get('season')
    if (isSeasonMode(forced)) { setMode(forced); return }
    asked ??= fetch('/api/season').then(r => r.json()).then(j => (isSeasonMode(j.mode) ? j.mode : 'auto')).catch(() => 'auto' as const)
    let live = true
    asked.then(m => { if (live) setMode(m) })
    return () => { live = false }
  }, [])
  return plazaSeason(mode)
}
