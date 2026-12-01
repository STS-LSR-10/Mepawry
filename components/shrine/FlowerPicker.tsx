'use client'
// components/shrine/FlowerPicker.tsx — Choose a kind of flower for the shrine's vase. One a day per visitor; every
// visitor's flowers go into the same vase, so it fills with a mixed bouquet.

import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { FLOWERS, flowerById, type Flower } from '@/lib/flowers'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function FlowerPicker({ open, onClose, petName, leftToday, vase, onLeave }: {
  open: boolean
  onClose: () => void
  petName: string
  /** This visitor already put a flower in today (a new one after their midnight) */
  leftToday: boolean
  /** Kinds of the flowers in the vase now, newest first */
  vase: (string | null)[]
  /** Saves it; false if it didn't go through */
  onLeave: (flower: Flower) => Promise<boolean>
}) {
  const t = useT()
  const [picked, setPicked] = useState<Flower | null>(null)
  const [sent, setSent] = useState<Flower | null>(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { if (open) { setPicked(null); setSent(null); setError('') } }, [open])
  const inVase = [...new Set(vase.map(id => flowerById(id)).filter((f): f is Flower => !!f))]

  const send = async () => {
    if (!picked || sending || leftToday) return
    setSending(true); setError('')
    const ok = await onLeave(picked)
    setSending(false)
    if (ok) setSent(picked); else setError(t('That didn’t go through. Please try again.'))
  }

  return (
    <Modal open={open} onClose={onClose} className="sm:max-w-[480px] bg-[#FFFBF5]">
      {sent ? (
        <div className="py-8 text-center">
          <div className="mx-auto mb-4 grid h-28 w-28 place-items-center rounded-full bg-gradient-to-b from-[#FFE9CF] to-[#FFF6EA] text-6xl shadow-[0_0_40px_rgba(217,130,59,0.35)] float-anim" aria-hidden><span style={{ filter: sent.tint }}>{sent.emoji}</span></div>
          <h2 className="font-serif text-2xl font-bold text-[#2A1E17]">{t(sent.name)} · {t('for {name}', { name: petName })}</h2>
          <p className="mt-2 text-sm text-[#8E8278]">{t('It’s in the vase now, with the flowers others have left.')}</p>
          <button onClick={onClose} className="mt-6 w-full rounded-2xl bg-[#2A1E17] py-3 text-sm font-semibold text-[#FFF6EA] hover:bg-[#3B2B21]">
            {t('Back to {name}', { name: petName })}
          </button>
        </div>
      ) : (
        <div className="flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9823B]">{t('A flower')}</p>
              <h2 id="modal-title" className="font-serif text-2xl font-bold leading-tight text-[#2A1E17]">{t('for {name}', { name: petName })}</h2>
            </div>
            <button onClick={onClose} aria-label={t('Close')} className="rounded-full bg-[#F4EBDD] p-2.5 text-[#8E8278] hover:text-[#2A1E17]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>
          <p className="mt-2 text-xs text-[#8E8278]">{t('One flower a day. Every flower goes into the same vase.')}</p>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {FLOWERS.map(f => {
              const on = picked?.id === f.id
              return (
                <button key={f.id} onClick={() => setPicked(f)} aria-pressed={on}
                  className={cn('relative flex flex-col items-center gap-1 rounded-2xl bg-white px-1 pb-2 pt-3 text-center transition-all active:scale-95',
                    on ? 'ring-2 ring-[#D9823B] shadow-md' : 'ring-1 ring-[#EFE4D4] hover:ring-[#D9823B]/50')}>
                  <span className={cn('grid h-12 w-12 place-items-center rounded-full text-[28px] transition-transform', on ? 'scale-110 bg-[#FFE9CF]' : 'bg-[#FAF3E8]')} aria-hidden><span style={{ filter: f.tint }}>{f.emoji}</span></span>
                  <span className="text-[11px] font-medium leading-tight text-[#2A1E17]">{t(f.name)}</span>
                  <span className="h-1.5 w-6 rounded-full" style={{ background: f.petal, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.08)' }} aria-hidden />
                  {on && <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-[#D9823B] text-[9px] text-white" aria-hidden>✓</span>}
                </button>
              )
            })}
          </div>

          {inVase.length > 0 && (
            <p className="mt-3 text-center text-xs text-[#8E8278]">{t('In the vase now')}: <span className="text-base" aria-hidden>{inVase.map(f => <span key={f.id} className="mx-0.5" style={{ filter: f.tint }}>{f.emoji}</span>)}</span></p>
          )}

          <div className="sticky bottom-0 -mx-6 -mb-6 mt-4 border-t border-[#EFE4D4] bg-[#FFFBF5]/95 px-6 pb-6 pt-4 backdrop-blur">
            {error && <p className="mb-2 text-center text-xs text-[#C0392B]">{error}</p>}
            {leftToday ? (
              <p className="rounded-2xl bg-[#F4EBDD] px-4 py-3 text-center text-sm text-[#5C5046]">🌸 {t('You’ve put a flower in the vase today. You can add another tomorrow.')}</p>
            ) : picked ? (
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#FFE9CF] text-3xl" aria-hidden><span style={{ filter: picked.tint }}>{picked.emoji}</span></span>
                <p className="min-w-0 flex-1 truncate text-sm font-semibold text-[#2A1E17]">{t(picked.name)}</p>
                <button onClick={send} disabled={sending} className="rounded-2xl bg-[#D9823B] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#C67129] disabled:opacity-60">
                  {sending ? t('Leaving…') : t('Put it in the vase')}
                </button>
              </div>
            ) : (
              <p className="py-3 text-center text-sm text-[#8E8278]">{t('Tap something {name} would love', { name: petName })}</p>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}
