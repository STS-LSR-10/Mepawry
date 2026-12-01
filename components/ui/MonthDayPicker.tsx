'use client'
// components/ui/MonthDayPicker.tsx — Month and day for a birthday or the day a pet passed ('MM-DD', or '' for none).
// Month names and the "Month"/"Day" words come from the browser in the page's language, so nothing to translate.

import { useEffect, useState } from 'react'
import { useLang } from '@/lib/i18n'

const field = (name: string, lang: string) => {
  try { return new Intl.DisplayNames([lang], { type: 'dateTimeField' }).of(name) ?? name } catch { return name }
}

export function MonthDayPicker({ id, value, onChange, className }: { id: string; value: string; onChange: (md: string) => void; className: string }) {
  const { lang } = useLang()
  const [m, setM] = useState(value.slice(0, 2))
  const [d, setD] = useState(value.slice(3, 5))
  // follow a new value from outside (a pet loaded for editing), but not our own '' while only one is picked
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (value !== (m && d ? `${m}-${d}` : '')) { setM(value.slice(0, 2)); setD(value.slice(3, 5)) } }, [value])
  // 2000 is a leap year, so February offers the 29th
  const days = m ? new Date(Date.UTC(2000, +m, 0)).getUTCDate() : 31
  const pick = (nm: string, nd: string) => {
    if (nm && nd && +nd > new Date(Date.UTC(2000, +nm, 0)).getUTCDate()) nd = ''
    setM(nm); setD(nd)
    onChange(nm && nd ? `${nm}-${nd}` : '')
  }
  const monthName = (i: number) => new Intl.DateTimeFormat(lang, { month: 'short', timeZone: 'UTC' }).format(Date.UTC(2000, i, 1))
  const pad = (n: number) => String(n).padStart(2, '0')
  const monthWord = field('month', lang), dayWord = field('day', lang)
  return (
    <div className="mt-1.5 flex gap-1.5">
      <select id={id} aria-label={monthWord} value={m} onChange={e => pick(e.target.value, d)} className={`${className} min-w-0 flex-[3] px-2`}>
        <option value="">{monthWord}</option>
        {Array.from({ length: 12 }, (_, i) => <option key={i} value={pad(i + 1)}>{monthName(i)}</option>)}
      </select>
      <select aria-label={dayWord} value={d} onChange={e => pick(m, e.target.value)} className={`${className} min-w-0 flex-[2] px-2`}>
        <option value="">{dayWord}</option>
        {Array.from({ length: days }, (_, i) => <option key={i} value={pad(i + 1)}>{i + 1}</option>)}
      </select>
    </div>
  )
}
