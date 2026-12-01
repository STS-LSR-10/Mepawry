'use client'
// components/shrine/TodayToast.tsx — A little card that drops in once the hall has loaded: who we remember today
// (a birthday, the day they passed, a shrine's anniversary, else a newcomer this week), with a "+N" for the others. Gone after 10 seconds; tap it for
// the Board's Today list. Once per visit (this tab), so moving around the site doesn't bring it back.

import { useEffect, useState } from 'react'
import { useT } from '@/lib/i18n'
import { flagEmoji, SPECIES_LOOK } from '@/lib/utils'
import type { Pet } from '@/types'
import type { TodayReason } from '@/lib/board'

type Item = { pet: Pet; reason: TodayReason; years?: number }
type T = ReturnType<typeof useT>

/** Why we remember them today: an emoji and a line (shared with the Board's Today list). */
export function todayLine(reason: TodayReason, years: number | undefined, t: T): [string, string] {
  if (reason === 'birthday') return ['🎂', t('Birthday today')]
  if (reason === 'passing') return ['🕊️', t('Passed away on this day')]
  if (reason === 'anniversary') return ['🕯️', t('{n} years in the hall today', { n: years ?? 1 })]
  return ['🌱', t('New in the hall this week')]
}
const SHOW_MS = 10_000
const SEEN = 'pm-today-toast'

export function TodayToast({ ready, onOpen }: { ready: boolean; onOpen: () => void }) {
  const t = useT()
  const [items, setItems] = useState<Item[] | null>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (!ready) return
    try { if (sessionStorage.getItem(SEEN)) return } catch { /* no storage: show it */ }
    let hide: ReturnType<typeof setTimeout> | undefined
    fetch('/api/board/today').then(r => r.json()).then((d: { items?: Item[] }) => {
      if (!d.items?.length) return
      setItems(d.items); setShown(true)
      try { sessionStorage.setItem(SEEN, '1') } catch { /* fine */ }
      hide = setTimeout(() => setShown(false), SHOW_MS)
    }).catch(() => {})
    return () => clearTimeout(hide)
  }, [ready])

  if (!items) return null
  const { pet, reason, years } = items[0]
  const more = items.length - 1
  const look = SPECIES_LOOK[pet.species]
  const [emoji, line] = todayLine(reason, years, t)
  return (
    <div role="status" aria-live="polite"
      className={`fixed left-1/2 top-[calc(env(safe-area-inset-top)+7.5rem)] z-40 w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 transition-all duration-500 ${shown ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-4 opacity-0'}`}>
      <div className="flex items-center gap-3 rounded-2xl bg-[#FFF8EE]/95 p-2.5 pr-2 shadow-xl ring-1 ring-[#E8C79A]/60 backdrop-blur">
        <button onClick={() => { setShown(false); onOpen() }} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl text-2xl ring-2 ring-[#E8C79A]" style={{ background: look.from }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {pet.primary_photo_url ? <img src={pet.primary_photo_url} alt="" className="h-full w-full object-cover" /> : look.emoji}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#C67129]">{emoji} {t('Today we remember')}</span>
            <span className="block truncate font-semibold text-[#2A1E17]">{pet.name} {pet.show_flag !== false && flagEmoji(pet.country_code)}</span>
            <span className="block truncate text-xs text-[#8E8278]">{line}</span>
          </span>
          {more > 0 && <span className="shrink-0 rounded-full bg-[#F4E3CF] px-2.5 py-1 text-xs font-bold text-[#8A5A2B]">+{more}</span>}
        </button>
        <button onClick={() => setShown(false)} aria-label={t('Close')} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#8E8278] hover:bg-black/5">×</button>
      </div>
    </div>
  )
}
