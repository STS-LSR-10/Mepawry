'use client'
// app/admin/SeasonControl.tsx — Admin switch for the plaza's look: follow the date (snow all December), always snow, or always garden.

import { useState } from 'react'
import { plazaSeason, type SeasonMode } from '@/lib/season'

const OPTIONS: { mode: SeasonMode; label: string; note: string }[] = [
  { mode: 'auto', label: 'ตามวันที่', note: 'ลานหิมะ 1–31 ธ.ค. นอกนั้นเป็นสวน' },
  { mode: 'winter', label: 'ลานหิมะ', note: 'เปิดตลอด จนกว่าจะเปลี่ยน' },
  { mode: 'garden', label: 'สวนและน้ำพุ', note: 'ปิดลานหิมะ แม้เป็นเดือนธันวาคม' },
]

export function SeasonControl({ initial }: { initial: SeasonMode }) {
  const [mode, setMode] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const choose = async (m: SeasonMode) => {
    setBusy(true); setError('')
    const r = await fetch('/api/season', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: m }) }).catch(() => null)
    if (r?.ok) setMode(m); else setError((await r?.json().catch(() => null))?.error ?? 'บันทึกไม่ได้ ลองใหม่อีกครั้ง')
    setBusy(false)
  }
  const now = plazaSeason(mode) === 'winter' ? '❄️ ลานหิมะคริสต์มาส' : '⛲ สวนและน้ำพุ'
  return (
    <div className="mt-3 space-y-3">
      <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="หน้าตาลานกลาง">
        {OPTIONS.map(o => (
          <button key={o.mode} type="button" role="radio" aria-checked={mode === o.mode} disabled={busy} onClick={() => choose(o.mode)}
            className={`rounded-2xl px-4 py-3 text-left ring-1 transition disabled:opacity-60 ${mode === o.mode ? 'bg-[#2A1E17] text-white ring-[#2A1E17]' : 'bg-[#FAF3E8] ring-[#EFE4D4] hover:ring-[#D9823B]'}`}>
            <span className="block font-semibold">{o.label}</span>
            <span className={`block text-xs ${mode === o.mode ? 'text-white/70' : 'text-[#8E8278]'}`}>{o.note}</span>
          </button>
        ))}
      </div>
      <p className="text-sm text-[#5C5046]">ตอนนี้ผู้เข้าชมเห็น: <b>{now}</b></p>
      {error && <p className="rounded-xl bg-[#FDECEA] px-4 py-2 text-sm text-[#C0392B]">{error}</p>}
      <p className="text-xs text-[#8E8278]">ผู้เข้าชมที่เปิดหน้าอยู่จะเห็นการเปลี่ยนเมื่อโหลดหน้าใหม่ · ลองดูแต่ละแบบได้โดยเติม ?season=winter หรือ ?season=garden ท้ายลิงก์</p>
    </div>
  )
}
