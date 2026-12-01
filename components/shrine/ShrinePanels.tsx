'use client'
// components/shrine/ShrinePanels.tsx — Three panels of the shrine page's tribute bar:
//   DiarySheet     — the owner's letters to their pet (they write, edit, delete; everyone reads, newest first)
//   SharePanel     — send the memorial to LINE / Facebook / WhatsApp / X, copy the link or a ready caption
//   KeepsakeMaker  — a memorial card picture (story or square, four looks) with a QR code to the shrine, to save,
//                    print or post. Drawn on a canvas in the browser; nothing is uploaded.

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { Modal } from '@/components/ui/Modal'
import { Translatable } from '@/components/ui/Translatable'
import { useLang, useT } from '@/lib/i18n'
import { formatYears } from '@/lib/utils'
import type { DiaryEntry, Pet } from '@/types'

const field = 'w-full rounded-xl border border-[#D4C9BF] bg-white px-3 py-2 text-sm text-[#2A1E17] focus:outline-none focus:ring-2 focus:ring-[#D9823B]'
const primary = 'rounded-2xl bg-[#D9823B] px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#C67129] disabled:opacity-60'
const shrineUrl = (pet: Pet) => (typeof window === 'undefined' ? `https://mepawry.com/${pet.slug}` : `${window.location.origin}/${pet.slug}`)

// ── Diary ──

export function DiarySheet({ pet, isOwner, open, onClose, entries, onEntries }: {
  pet: Pet; isOwner: boolean; open: boolean; onClose: () => void; entries: DiaryEntry[]; onEntries: (e: DiaryEntry[]) => void
}) {
  const t = useT()
  const { lang } = useLang()
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState<{ id: string; body: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const send = async (method: 'POST' | 'PATCH' | 'DELETE', body: Record<string, unknown>) => {
    setBusy(true); setError('')
    const r = await fetch('/api/diary', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ petId: pet.id, ...body }) }).catch(() => null)
    const d = await r?.json().catch(() => null)
    setBusy(false)
    if (!r?.ok) { setError(d?.error ?? 'That didn’t go through. Please try again.'); return null }
    return d
  }
  const add = async () => {
    const d = draft.trim() && await send('POST', { body: draft })
    if (d) { onEntries([d.entry, ...entries]); setDraft('') }
  }
  const save = async () => {
    const d = editing && await send('PATCH', { id: editing.id, body: editing.body })
    if (d) { onEntries(entries.map(e => (e.id === d.entry.id ? d.entry : e))); setEditing(null) }
  }
  const remove = async (id: string) => {
    if (!window.confirm(t('Delete this entry?'))) return
    if (await send('DELETE', { id })) onEntries(entries.filter(e => e.id !== id))
  }
  const date = (iso: string) => new Date(iso).toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <Modal open={open} onClose={onClose} title="Diary">
      <div className="space-y-4">
        {error && <p role="alert" className="rounded-xl bg-[#FDECEA] px-3 py-2 text-sm text-[#C0392B]">{t(error)}</p>}
        {isOwner && (
          <div className="space-y-2 rounded-2xl border border-[#E8DFD6] bg-[#FAF7F2] p-3">
            <textarea rows={4} maxLength={4000} value={draft} onChange={e => setDraft(e.target.value)}
              placeholder={t('Write to {name}…', { name: pet.name })} className={`${field} resize-y font-serif`} />
            <button disabled={busy || !draft.trim()} onClick={add} className={`${primary} w-full`}>📔 {t('Add to the diary')}</button>
          </div>
        )}
        {entries.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#8E8278]">
            {isOwner ? t('Write your first letter to {name}. Only you can write here; everyone who visits can read it.', { name: pet.name }) : t('No diary entries yet.')}
          </p>
        ) : entries.map(e => (
          <article key={e.id} className="rounded-2xl border border-[#EFE4D4] bg-white p-4 shadow-sm">
            <time dateTime={e.created_at} className="text-xs font-semibold uppercase tracking-wider text-[#C67129]">{date(e.created_at)}</time>
            {editing?.id === e.id ? (
              <div className="mt-2 space-y-2">
                <textarea rows={6} maxLength={4000} value={editing.body} onChange={ev => setEditing({ id: e.id, body: ev.target.value })} className={`${field} resize-y font-serif`} />
                <div className="flex gap-2">
                  <button disabled={busy || !editing.body.trim()} onClick={save} className={primary}>{t('Save')}</button>
                  <button onClick={() => setEditing(null)} className="rounded-2xl px-4 py-2.5 text-sm text-[#5C5046] hover:bg-black/5">{t('Cancel')}</button>
                </div>
              </div>
            ) : (
              <>
                <Translatable text={e.body} source={{ kind: 'diary', id: e.id }} className="mt-2 whitespace-pre-line font-serif text-[15px] leading-relaxed text-[#2A1E17]" />
                {isOwner && (
                  <div className="mt-2 flex gap-3 text-xs">
                    <button onClick={() => setEditing({ id: e.id, body: e.body })} className="text-[#C67129] underline">{t('Edit')}</button>
                    <button disabled={busy} onClick={() => remove(e.id)} className="text-[#C0392B] underline">{t('Delete')}</button>
                  </div>
                )}
              </>
            )}
          </article>
        ))}
      </div>
    </Modal>
  )
}

// ── Share ──

export function SharePanel({ pet, open, onClose, onKeepsake }: { pet: Pet; open: boolean; onClose: () => void; onKeepsake: () => void }) {
  const t = useT()
  const [copied, setCopied] = useState<'' | 'link' | 'caption'>('')
  const url = shrineUrl(pet)
  const caption = `${t('Light a candle for {name} with me 🕯️', { name: pet.name })}\n${url}\n#Mepawry #petloss #rainbowbridge`
  const copy = async (what: 'link' | 'caption') => {
    try { await navigator.clipboard.writeText(what === 'link' ? url : caption); setCopied(what); setTimeout(() => setCopied(''), 2000) } catch {}
  }
  const u = encodeURIComponent(url), c = encodeURIComponent(caption)
  const apps = [
    { name: 'LINE', icon: '💚', href: `https://social-plugins.line.me/lineit/share?url=${u}` },
    { name: 'Facebook', icon: '📘', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: 'WhatsApp', icon: '💬', href: `https://wa.me/?text=${c}` },
    { name: 'X', icon: '𝕏', href: `https://x.com/intent/post?text=${encodeURIComponent(t('Light a candle for {name} with me 🕯️', { name: pet.name }))}&url=${u}` },
  ]
  const canShare = typeof navigator !== 'undefined' && !!navigator.share
  const tile = 'flex flex-col items-center gap-1 rounded-2xl bg-[#FAF3E8] px-2 py-3 text-xs font-semibold text-[#2A1E17] hover:bg-[#F4E3CF]'
  return (
    <Modal open={open} onClose={onClose} title={t('Share {name}’s memorial', { name: pet.name })}>
      <div className="space-y-5">
        <div className="flex items-center gap-3 rounded-2xl bg-[#2A1E17] p-3 text-[#FAF7F2]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {pet.primary_photo_url && <img src={pet.primary_photo_url} alt="" className="h-14 w-14 rounded-xl object-cover" />}
          <div className="min-w-0 text-left">
            <p className="truncate font-serif text-lg">{pet.name}</p>
            <p className="truncate text-xs text-[#FAF7F2]/60">{url.replace(/^https?:\/\//, '')}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {apps.map(a => <a key={a.name} href={a.href} target="_blank" rel="noopener noreferrer" className={tile}><span className="text-2xl" aria-hidden>{a.icon}</span>{a.name}</a>)}
          <button onClick={() => copy('link')} className={tile}><span className="text-2xl" aria-hidden>🔗</span>{copied === 'link' ? `✓ ${t('Copied')}` : t('Copy link')}</button>
          {canShare && <button onClick={() => navigator.share({ title: pet.name, text: caption, url }).catch(() => {})} className={tile}><span className="text-2xl" aria-hidden>📤</span>{t('More…')}</button>}
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold text-[#2A1E17]">{t('A caption to post')}</p>
          <p className="whitespace-pre-line rounded-xl bg-[#FAF7F2] p-3 text-sm text-[#5C5046]">{caption}</p>
          <button onClick={() => copy('caption')} className="mt-2 text-sm font-semibold text-[#C67129] underline">{copied === 'caption' ? `✓ ${t('Copied')}` : t('Copy caption')}</button>
        </div>
        <button onClick={() => { onClose(); onKeepsake() }} className={`${primary} w-full`}>🖼️ {t('Make a keepsake card')}</button>
      </div>
    </Modal>
  )
}

// ── Keepsake card ──

type Look = 'night' | 'cream' | 'garden' | 'rose'
const LOOKS: Record<Look, { name: string; bg: [string, string]; ink: string; soft: string; accent: string }> = {
  night: { name: 'Night', bg: ['#141A33', '#05060C'], ink: '#FAF7F2', soft: 'rgba(250,247,242,.7)', accent: '#E8C365' },
  cream: { name: 'Cream', bg: ['#FFF8EE', '#F1E2CC'], ink: '#2A1E17', soft: 'rgba(42,30,23,.65)', accent: '#C67129' },
  garden: { name: 'Garden', bg: ['#EEF5E6', '#C9DDB8'], ink: '#223318', soft: 'rgba(34,51,24,.65)', accent: '#5E8A3A' },
  rose: { name: 'Rose', bg: ['#FFF1F0', '#F3C9C6'], ink: '#4A2326', soft: 'rgba(74,35,38,.65)', accent: '#C2575E' },
}

/** Splits text into lines that fit `width` (word-aware, Thai and CJK included), at most `max` lines with an ellipsis. */
function wrap(g: CanvasRenderingContext2D, text: string, width: number, max: number): string[] {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter
  const words = Seg ? [...new Seg(undefined, { granularity: 'word' }).segment(text)].map(s => s.segment) : [...text]
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    if (w === '\n') { lines.push(line); line = ''; continue }
    if (g.measureText(line + w).width > width && line) { lines.push(line.trimEnd()); line = w.trimStart() } else line += w
  }
  if (line) lines.push(line)
  if (lines.length > max) { lines.length = max; lines[max - 1] = lines[max - 1].replace(/.{0,2}$/, '…') }
  return lines
}

const loadImage = (src: string) => new Promise<HTMLImageElement | null>(resolve => {
  const img = new Image(); img.crossOrigin = 'anonymous'
  img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = src
})

async function drawCard(c: HTMLCanvasElement, pet: Pet, look: Look, story: boolean, words: { title: string; scan: string }) {
  const W = 1080, H = story ? 1920 : 1080, L = LOOKS[look]
  c.width = W; c.height = H
  const g = c.getContext('2d')!
  const serif = getComputedStyle(document.querySelector('h1') ?? document.body).fontFamily || 'Georgia, serif'
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, L.bg[0]); bg.addColorStop(1, L.bg[1])
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  // a thin inset border
  g.strokeStyle = L.accent; g.globalAlpha = 0.5; g.lineWidth = 3; g.strokeRect(36, 36, W - 72, H - 72); g.globalAlpha = 1
  g.textAlign = 'center'; g.fillStyle = L.soft
  const y0 = story ? 190 : 110
  g.font = `500 ${story ? 40 : 32}px ${serif}`; g.fillText(`🐾  ${words.title}  🐾`, W / 2, y0)

  // the portrait in an arched frame
  const pw = story ? 620 : 380, ph = story ? 760 : 420, px = (W - pw) / 2, py = y0 + (story ? 60 : 40)
  const arch = (inset: number) => {
    const x = px + inset, y = py + inset, w = pw - inset * 2, h = ph - inset * 2, r = w / 2
    g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.arc(x + r, y + r, r, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath()
  }
  g.fillStyle = L.accent; arch(0); g.fill()
  g.save(); arch(14); g.clip()
  const img = pet.primary_photo_url ? await loadImage(pet.primary_photo_url) : null
  if (img) {
    const s = Math.max((pw - 28) / img.width, (ph - 28) / img.height)
    g.drawImage(img, px + 14 + (pw - 28 - img.width * s) / 2, py + 14 + (ph - 28 - img.height * s) / 2, img.width * s, img.height * s)
  } else { g.fillStyle = L.bg[1]; g.fillRect(px, py, pw, ph); g.font = `${pw / 3}px serif`; g.fillText('🐾', W / 2, py + ph / 2 + pw / 9) }
  g.restore()

  let y = py + ph + (story ? 120 : 80)
  g.fillStyle = L.ink; g.font = `600 ${story ? 104 : 72}px ${serif}`; g.fillText(pet.name, W / 2, y, W - 160)
  const years = formatYears(pet.birth_year, pet.death_year)
  if (years) { y += story ? 70 : 52; g.fillStyle = L.soft; g.font = `${story ? 40 : 30}px ${serif}`; g.fillText(years, W / 2, y) }
  if (pet.epitaph) {
    g.fillStyle = L.ink; g.font = `italic ${story ? 42 : 30}px ${serif}`
    const lines = wrap(g, `“${pet.epitaph}”`, W - (story ? 220 : 200), story ? 4 : 2)
    y += story ? 40 : 20
    for (const l of lines) { y += story ? 60 : 44; g.fillText(l, W / 2, y) }
  }

  // QR to the shrine, bottom right, with a line beside it
  const q = story ? 220 : 150, qx = W - 72 - q, qy = H - 72 - q
  const qr = document.createElement('canvas')
  await QRCode.toCanvas(qr, shrineUrl(pet), { width: q, margin: 1, color: { dark: '#2A1E17', light: '#FFFFFF' } })
  g.fillStyle = '#FFFFFF'; g.fillRect(qx - 8, qy - 8, q + 16, q + 16); g.drawImage(qr, qx, qy, q, q)
  g.textAlign = 'left'; g.fillStyle = L.soft; g.font = `${story ? 34 : 26}px ${serif}`
  g.fillText(words.scan, 72, qy + q / 2 - (story ? 10 : 6), qx - 110)
  g.fillStyle = L.accent; g.font = `600 ${story ? 38 : 28}px ${serif}`; g.fillText(`mepawry.com/${pet.slug}`, 72, qy + q / 2 + (story ? 44 : 32), qx - 110)
}

export function KeepsakeMaker({ pet, open, onClose }: { pet: Pet; open: boolean; onClose: () => void }) {
  const t = useT()
  const [look, setLook] = useState<Look>('night')
  const [story, setStory] = useState(true)
  const [src, setSrc] = useState('')
  const canvas = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    if (!open) return
    let live = true
    const c = canvas.current ?? (canvas.current = document.createElement('canvas'))
    drawCard(c, pet, look, story, { title: t('In loving memory'), scan: t('Scan to light a candle') })
      .then(() => { if (live) setSrc(c.toDataURL('image/png')) })
      .catch(() => { if (live) setSrc('') })
    return () => { live = false }
  }, [open, pet, look, story, t])

  const file = `${pet.slug}-mepawry-${story ? 'story' : 'square'}.png`
  const shareFile = async () => {
    const blob = await (await fetch(src)).blob()
    const f = new File([blob], file, { type: 'image/png' })
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: pet.name }).catch(() => {})
  }
  const pill = (on: boolean) => `rounded-full px-3 py-1.5 text-xs font-semibold ${on ? 'bg-[#D9823B] text-white' : 'bg-[#F4EBDD] text-[#5C5046]'}`
  return (
    <Modal open={open} onClose={onClose} title="Keepsake card">
      <div className="space-y-4">
        <p className="text-sm text-[#5C5046]">{t('Print it for a frame, or post it to your story')}</p>
        <div className={`mx-auto overflow-hidden rounded-xl bg-[#F4EBDD] shadow-md ${story ? 'aspect-[9/16] w-48' : 'aspect-square w-64'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {src ? <img src={src} alt={t('Keepsake card')} className="h-full w-full" /> : <div className="grid h-full place-items-center text-2xl">🐾</div>}
        </div>
        <div className="flex flex-wrap justify-center gap-1.5">
          {(Object.keys(LOOKS) as Look[]).map(k => <button key={k} onClick={() => setLook(k)} className={pill(look === k)}>{t(LOOKS[k].name)}</button>)}
        </div>
        <div className="flex justify-center gap-1.5">
          <button onClick={() => setStory(true)} className={pill(story)}>📱 {t('Story')}</button>
          <button onClick={() => setStory(false)} className={pill(!story)}>⬛ {t('Square')}</button>
        </div>
        <div className="flex gap-2">
          <a href={src || undefined} download={file} aria-disabled={!src} className={`${primary} flex-1 text-center ${src ? '' : 'pointer-events-none opacity-60'}`}>⬇️ {t('Save picture')}</a>
          {typeof navigator !== 'undefined' && !!navigator.canShare && <button disabled={!src} onClick={shareFile} className="rounded-2xl bg-[#F4EBDD] px-4 py-2.5 text-sm font-semibold text-[#5C5046]">📤</button>}
        </div>
      </div>
    </Modal>
  )
}
