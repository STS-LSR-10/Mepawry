'use client'
// components/shrine/ShrineMedia.tsx — A shrine's paid media on its page:
//   PortraitPager — ‹ 1/3 › under the cabinet, flipping the photo in the frame (main photo + portrait_urls)
//   CornerAlbum   — the memory corner's thumbnail at the cabinet's top-left (▶ and the length when there's a clip)
//   AlbumViewer   — the clip and photos full screen, swipe or arrows
//   MediaManager  — the owner buys the corner / frame photos (Stripe) and adds or removes photos and the clip

import { useEffect, useRef, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { useT } from '@/lib/i18n'
import { k } from '@/lib/tkey'
import { startCheckout } from '@/lib/checkout'
import { photoToDataUrl } from '@/lib/photo'
import { ALBUM_MAX, ALBUM_PRICE, CLIP_MAX_BYTES, CLIP_MAX_SECONDS, MEDIA_BUNDLE_PRICE, PORTRAITS_MAX, PORTRAITS_PRICE } from '@/lib/decor'
import type { Pet } from '@/types'

const secs = (s: number) => `0:${String(Math.round(s)).padStart(2, '0')}`

/** The photos in the frame, main one first. */
export const portraitsOf = (pet: Pet) => [pet.primary_photo_url, ...(pet.portrait_urls ?? [])].filter(Boolean) as string[]

type Item = { kind: 'clip'; url: string; seconds: number } | { kind: 'photo'; url: string }
const albumOf = (pet: Pet): Item[] => [
  ...(pet.clip_url ? [{ kind: 'clip' as const, url: pet.clip_url, seconds: pet.clip_seconds ?? 0 }] : []),
  ...(pet.gallery_urls ?? []).map(url => ({ kind: 'photo' as const, url })),
]

export function PortraitPager({ total, index, onChange }: { total: number; index: number; onChange: (i: number) => void }) {
  const t = useT()
  if (total < 2) return null
  const btn = 'grid h-9 w-9 place-items-center rounded-full bg-[#FFF8EE] text-lg font-bold text-[#2A1E17] shadow'
  return (
    <div className="mt-2 flex items-center gap-3 rounded-full bg-black/35 p-1.5 text-[#FFF8EE]">
      <button aria-label={t('Previous')} onClick={() => onChange((index + total - 1) % total)} className={btn}>‹</button>
      <span className="min-w-[3ch] text-center text-sm font-semibold tabular-nums">{index + 1} / {total}</span>
      <button aria-label={t('Next')} onClick={() => onChange((index + 1) % total)} className={btn}>›</button>
    </div>
  )
}

export function CornerAlbum({ pet, onOpen }: { pet: Pet; onOpen: () => void }) {
  const t = useT()
  const items = albumOf(pet)
  if (!pet.album_paid || !items.length) return null
  const first = items[0], cover = pet.gallery_urls?.[0]
  return (
    <button onClick={onOpen} aria-label={t('Memory corner')}
      className="relative z-10 block h-20 w-20 overflow-hidden rounded-2xl border-[3px] border-[#FFF8EE] bg-[#2A1E17] shadow-xl sm:h-24 sm:w-24">
      {first.kind === 'clip'
        ? <video src={`${first.url}#t=0.5`} muted playsInline preload="metadata" className="h-full w-full object-cover" />
        // eslint-disable-next-line @next/next/no-img-element
        : <img src={cover} alt="" className="h-full w-full object-cover" />}
      <span className="absolute inset-0 grid place-items-center bg-black/15 text-white">
        {first.kind === 'clip' && <span className="text-3xl drop-shadow">▶</span>}
      </span>
      <span className="absolute bottom-1 left-0 right-0 text-center text-xs font-bold text-white drop-shadow">
        {first.kind === 'clip' ? secs(first.seconds) : `📷 ${items.length}`}
      </span>
    </button>
  )
}

export function AlbumViewer({ pet, open, onClose }: { pet: Pet; open: boolean; onClose: () => void }) {
  const t = useT()
  const items = albumOf(pet)
  const [i, setI] = useState(0)
  const touch = useRef<number | null>(null)
  useEffect(() => { if (open) setI(0) }, [open])
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setI(n => Math.min(items.length - 1, n + 1))
      if (e.key === 'ArrowLeft') setI(n => Math.max(0, n - 1))
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, items.length, onClose])
  if (!open || !items.length) return null
  const it = items[Math.min(i, items.length - 1)]
  const nav = 'absolute top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-2xl text-white disabled:opacity-0'
  return (
    <div role="dialog" aria-modal="true" aria-label={t('Memory corner')} className="fixed inset-0 z-[60] flex flex-col bg-black/90"
      onTouchStart={e => { touch.current = e.touches[0].clientX }}
      onTouchEnd={e => {
        const dx = touch.current == null ? 0 : e.changedTouches[0].clientX - touch.current
        if (dx < -40) setI(n => Math.min(items.length - 1, n + 1))
        if (dx > 40) setI(n => Math.max(0, n - 1))
        touch.current = null
      }}>
      <div className="flex items-center justify-between p-4 text-white">
        <span className="text-sm font-semibold tabular-nums">{i + 1} / {items.length}</span>
        <button onClick={onClose} aria-label={t('Close')} className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-xl">×</button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-8">
        {it.kind === 'clip'
          ? <video key={it.url} src={it.url} controls autoPlay playsInline className="max-h-full max-w-full rounded-xl" />
          // eslint-disable-next-line @next/next/no-img-element
          : <img key={it.url} src={it.url} alt="" className="max-h-full max-w-full rounded-xl object-contain" />}
        <button aria-label={t('Previous')} disabled={i === 0} onClick={() => setI(i - 1)} className={`${nav} left-3`}>‹</button>
        <button aria-label={t('Next')} disabled={i >= items.length - 1} onClick={() => setI(i + 1)} className={`${nav} right-3`}>›</button>
      </div>
    </div>
  )
}

/** How long a picked video is, read by the browser. */
const videoSeconds = (file: File) => new Promise<number>((resolve, reject) => {
  const v = document.createElement('video'), url = URL.createObjectURL(file)
  v.preload = 'metadata'
  v.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve(v.duration) }
  v.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')) }
  v.src = url
})

export function MediaManager({ pet, open, onClose, onChange }: { pet: Pet; open: boolean; onClose: () => void; onChange: (p: Pet) => void }) {
  const t = useT()
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const call = async (body: Record<string, unknown>) => {
    const r = await fetch(`/api/pets/${pet.id}/media`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null)
    const d = await r?.json().catch(() => null)
    if (!r?.ok) throw new Error(d?.error ?? k('Couldn’t upload. Please try again.'))
    if (d.pet) onChange(d.pet)
    return d
  }
  const run = async (what: string, job: () => Promise<unknown>) => {
    setBusy(what); setError('')
    try { await job() } catch (e) { setError((e as Error).message) }
    setBusy('')
  }
  const pay = (kind: 'album' | 'portraits' | 'media') => run(kind, async () => { const e = await startCheckout({ kind, petId: pet.id }); if (e) throw new Error(e) })
  const addPhotos = (to: 'album' | 'portrait', files: FileList | null, room: number) => run(to, async () => {
    for (const file of [...(files ?? [])].slice(0, room)) await call({ action: 'add-photo', to, photo: await photoToDataUrl(file) })
  })
  const addClip = (file: File | undefined) => file && run('clip', async () => {
    if (file.size > CLIP_MAX_BYTES) throw new Error(k('That clip is too big (15 MB at most).'))
    const seconds = await videoSeconds(file).catch(() => NaN)
    if (!(seconds > 0)) throw new Error(k('Please choose an MP4, MOV or WebM video'))
    if (seconds > CLIP_MAX_SECONDS + 0.5) throw new Error(k('That clip is longer than 20 seconds. Please trim it and try again.'))
    const { path, url } = await call({ action: 'clip-link', type: file.type, bytes: file.size, seconds })
    const fd = new FormData(); fd.append('cacheControl', '31536000'); fd.append('', file)
    const up = await fetch(url, { method: 'PUT', body: fd }).catch(() => null)
    if (!up?.ok) throw new Error(k('Couldn’t upload. Please try again.'))
    await call({ action: 'clip-done', path, seconds })
  })

  const album = pet.gallery_urls ?? [], extra = pet.portrait_urls ?? []
  const payBtn = 'rounded-2xl bg-[#D9823B] px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#C67129] disabled:opacity-60'
  const thumb = (url: string, onRemove?: () => void) => (
    <div key={url} className="relative aspect-square overflow-hidden rounded-xl bg-[#F4EBDD]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="" className="h-full w-full object-cover" />
      {onRemove && <button aria-label={t('Remove')} disabled={!!busy} onClick={onRemove} className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white">×</button>}
    </div>
  )
  const addTile = (label: string, to: 'album' | 'portrait', room: number) => (
    <label className={`grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-[#D4C9BF] text-center text-xs text-[#8E8278] hover:bg-[#FAF3E8] ${busy ? 'pointer-events-none opacity-60' : ''}`}>
      <input type="file" accept="image/*" multiple className="sr-only" onChange={e => { addPhotos(to, e.target.files, room); e.target.value = '' }} />
      <span>{busy === to ? t('Uploading…') : <>＋<br />{label}</>}</span>
    </label>
  )

  return (
    <Modal open={open} onClose={onClose} title="Photos and a clip">
      <div className="space-y-6">
        {error && <p role="alert" className="rounded-xl bg-[#FDECEA] px-3 py-2 text-sm text-[#C0392B]">{t(error)}</p>}

        <section>
          <h3 className="font-semibold text-[#2A1E17]">📷 {t('Memory corner')}</h3>
          <p className="mt-1 text-sm text-[#5C5046]">{t('Up to 10 photos and a 20-second clip in a corner of the shrine')}</p>
          {!pet.album_paid ? (
            <button disabled={!!busy} onClick={() => pay('album')} className={`${payBtn} mt-3`}>{busy === 'album' ? t('Opening payment…') : t('Pay ฿{n}', { n: ALBUM_PRICE })}</button>
          ) : (
            <>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {album.map(url => thumb(url, () => run('rm', () => call({ action: 'remove-photo', from: 'album', url }))))}
                {album.length < ALBUM_MAX && addTile(t('Add a photo'), 'album', ALBUM_MAX - album.length)}
              </div>
              <p className="mt-1 text-right text-xs text-[#8E8278]">{album.length} / {ALBUM_MAX}</p>
              {pet.clip_url ? (
                <div className="mt-2 flex items-center gap-3 rounded-xl bg-[#FAF3E8] p-2">
                  <video src={pet.clip_url} controls playsInline preload="metadata" className="h-24 rounded-lg bg-black" />
                  <button disabled={!!busy} onClick={() => run('rm', () => call({ action: 'remove-clip' }))} className="text-sm text-[#C0392B] underline">{t('Remove')}</button>
                </div>
              ) : (
                <label className={`mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#D4C9BF] py-3 text-sm text-[#8E8278] hover:bg-[#FAF3E8] ${busy ? 'pointer-events-none opacity-60' : ''}`}>
                  <input type="file" accept="video/mp4,video/quicktime,video/webm" className="sr-only" onChange={e => { addClip(e.target.files?.[0]); e.target.value = '' }} />
                  🎬 {busy === 'clip' ? t('Uploading…') : t('Add a clip (up to 20 seconds)')}
                </label>
              )}
            </>
          )}
        </section>

        <section>
          <h3 className="font-semibold text-[#2A1E17]">🖼️ {t('3 photos in the frame')}</h3>
          <p className="mt-1 text-sm text-[#5C5046]">{t('Visitors can flip through up to 3 photos in the frame')}</p>
          {!pet.portraits_paid ? (
            <button disabled={!!busy} onClick={() => pay('portraits')} className={`${payBtn} mt-3`}>{busy === 'portraits' ? t('Opening payment…') : t('Pay ฿{n}', { n: PORTRAITS_PRICE })}</button>
          ) : (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {pet.primary_photo_url && thumb(pet.primary_photo_url)}
              {extra.map(url => thumb(url, () => run('rm', () => call({ action: 'remove-photo', from: 'portrait', url }))))}
              {extra.length < PORTRAITS_MAX - 1 && addTile(t('Add a photo'), 'portrait', PORTRAITS_MAX - 1 - extra.length)}
            </div>
          )}
        </section>

        {!pet.album_paid && !pet.portraits_paid && (
          <button disabled={!!busy} onClick={() => pay('media')} className={`${payBtn} w-full py-3`}>
            {busy === 'media' ? t('Opening payment…') : `✨ ${t('Both together')} · ${t('Pay ฿{n}', { n: MEDIA_BUNDLE_PRICE })}`}
          </button>
        )}
        <p className="text-center text-xs text-[#8E8278]">{t('Paid once, yours for good')}</p>
      </div>
    </Modal>
  )
}
