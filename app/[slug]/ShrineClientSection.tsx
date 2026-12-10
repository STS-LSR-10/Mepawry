'use client'
// app/[slug]/ShrineClientSection.tsx — S04 Interactive Toolbar & Modals for Guestbook and Keepsakes

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { TributeToolbar } from '@/components/shrine/TributeToolbar'
import { GiftPicker, GiftShelf } from '@/components/shrine/GiftPicker'
import { FlowerPicker } from '@/components/shrine/FlowerPicker'
import type { Flower } from '@/lib/flowers'
import { VipUpgrade } from '@/components/shrine/VipUpgrade'
import { AlbumViewer, CornerAlbum, MediaManager, PortraitPager, portraitsOf } from '@/components/shrine/ShrineMedia'
import { DiarySheet, KeepsakeMaker, SharePanel } from '@/components/shrine/ShrinePanels'
import type { LeftGift } from '@/lib/gifts'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { getVisitor } from '@/lib/visitor'
import { useAccount } from '@/lib/account'
import Link from 'next/link'
import { timeAgo } from '@/lib/utils'
import { k } from '@/lib/tkey'
import { useT } from '@/lib/i18n'
import type { DiaryEntry, Pet, GuestbookEntry } from '@/types'
import { Translatable } from '@/components/ui/Translatable'

// WebGL only runs in the browser
const ShrineCabinet = dynamic(() => import('@/components/3d/ShrineCabinetArched'), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-[#FAF7F2]/50">Opening the shrine…</div>,
})

// Today's date where the visitor is (YYYY-MM-DD): candles reset at their midnight
const localDay = () => new Date().toLocaleDateString('en-CA')
const litKey = (petId: string) => `pm-candle:${petId}`
const flowerKey = (petId: string) => `pm-flower:${petId}`

export function ShrineClientSection({ pet: initialPet, candlesToday: initialToday }: { pet: Pet; candlesToday: number }) {
  const [pet, setPet] = useState(initialPet)
  const { user, profile } = useAccount()
  const t = useT()
  const isOwner = !!user && user.id === pet.owner_id
  const [guestbookOpen, setGuestbookOpen] = useState(false)
  // Live counts, so a candle you light appears in the cabinet straight away
  const [candles, setCandles] = useState(pet.candle_count)
  const [flowers, setFlowers] = useState(pet.flower_count)
  // Candles in the last 24 hours (how tall the candle stands) and whether you've lit yours today
  const [candlesToday, setCandlesToday] = useState(initialToday)
  const [litToday, setLitToday] = useState(false)
  useEffect(() => {
    try { setLitToday(localStorage.getItem(litKey(pet.id)) === localDay()) } catch {}
  }, [pet.id])
  // the vase: kinds of the last dozen flowers, and whether you've put yours in today
  const [vase, setVase] = useState<(string | null)[]>([])
  const [flowerOpen, setFlowerOpen] = useState(false)
  const [floweredToday, setFloweredToday] = useState(false)
  useEffect(() => {
    try { setFloweredToday(localStorage.getItem(flowerKey(pet.id)) === localDay()) } catch {}
  }, [pet.id])
  const markFlowered = (on: boolean) => {
    setFloweredToday(on)
    try { if (on) localStorage.setItem(flowerKey(pet.id), localDay()); else localStorage.removeItem(flowerKey(pet.id)) } catch {}
  }
  const markLit = () => {
    setLitToday(true)
    try { localStorage.setItem(litKey(pet.id), localDay()) } catch {}
  }
  const [keepsakeOpen, setKeepsakeOpen] = useState(false)
  const [giftOpen, setGiftOpen] = useState(false)
  // the tribute bar can fold down to a small button, so it doesn't cover the shrine while zooming (remembered)
  const [barOpen, setBarOpen] = useState(true)
  useEffect(() => { try { if (localStorage.getItem('pm-bar') === 'closed') setBarOpen(false) } catch {} }, [])
  const foldBar = (open: boolean) => { setBarOpen(open); try { localStorage.setItem('pm-bar', open ? 'open' : 'closed') } catch {} }
  // a frame or backdrop being tried on from the gift picker
  const [tryDecor, setTryDecor] = useState<{ kind: 'frame' | 'backdrop'; id: string } | null>(null)
  // the photo in the frame: the main one, or one of the extra frame photos (‹ 1/3 ›)
  const portraits = portraitsOf(pet)
  const [portraitIdx, setPortraitIdx] = useState(0)
  const portrait = portraits[Math.min(portraitIdx, portraits.length - 1)] ?? pet.primary_photo_url
  const [albumOpen, setAlbumOpen] = useState(false)
  const [mediaOpen, setMediaOpen] = useState(false)
  const shown = { ...pet, primary_photo_url: portrait, ...(tryDecor && (tryDecor.kind === 'frame' ? { frame_style: tryDecor.id } : { backdrop: tryDecor.id })) }
  const cabinetRef = useRef<HTMLDivElement>(null)
  useEffect(() => { if (tryDecor) cabinetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, [tryDecor])
  const [gifts, setGifts] = useState<LeftGift[]>([])
  const [giftTotal, setGiftTotal] = useState(0)
  const [giftCounts, setGiftCounts] = useState<Record<string, number>>({})
  const [messages, setMessages] = useState<GuestbookEntry[]>([])
  const [newMsg, setNewMsg] = useState('')
  const [visitorName, setVisitorName] = useState('')
  const [shareOpen, setShareOpen] = useState(false)
  const [diaryOpen, setDiaryOpen] = useState(false)
  const [diary, setDiary] = useState<DiaryEntry[]>([])
  // back from Stripe (?paid=…): say thanks, then reload once the payment webhook has had a moment to apply it
  const [paid, setPaid] = useState(false)
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).get('paid')) return
    setPaid(true)
    const id = setTimeout(() => window.location.replace(window.location.pathname), 4000)
    return () => clearTimeout(id)
  }, [])

  // the gifts showing now, and how many of each were ever left (again after one is left or taken off)
  const loadGifts = () => fetch(`/api/gifts?petId=${encodeURIComponent(pet.id)}`).then(r => r.json()).then(d => { setGifts(d.gifts ?? []); setGiftTotal(d.total ?? d.gifts?.length ?? 0); setGiftCounts(d.counts ?? {}) }).catch(() => {})

  // Guestbook is saved on the server; load it once the shrine opens
  useEffect(() => {
    fetch(`/api/guestbook?petId=${encodeURIComponent(pet.id)}`).then(r => r.json()).then(d => setMessages(d.entries ?? [])).catch(() => {})
    fetch(`/api/tributes?petId=${encodeURIComponent(pet.id)}`).then(r => r.json()).then(d => setVase(d.flowers ?? [])).catch(() => {})
    fetch(`/api/diary?petId=${encodeURIComponent(pet.id)}`).then(r => r.json()).then(d => setDiary(d.entries ?? [])).catch(() => {})
    loadGifts()
    setVisitorName(n => n || getVisitor().name)
  }, [pet.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (profile) setVisitorName(profile.display_name)
  }, [profile])

  /** The owner thanks a message (or takes it back); shown straight away, undone if it doesn't save */
  const thank = async (msg: GuestbookEntry) => {
    const thanked = !msg.thanked
    const set = (v: boolean) => setMessages(list => list.map(m => (m.id === msg.id ? { ...m, thanked: v } : m)))
    set(thanked)
    const r = await fetch('/api/guestbook', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ petId: pet.id, id: msg.id, thanked }) }).catch(() => null)
    if (!r?.ok) set(!thanked)
  }

  const handleSignGuestbook = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMsg.trim()) return
    const res = await fetch('/api/guestbook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ petId: pet.id, visitorName: visitorName.trim(), message: newMsg.trim() }),
    })
    if (!res.ok) return
    const { entry } = await res.json()
    setMessages(prev => [entry, ...prev])
    setNewMsg('')
  }

  /** Lights a candle; the server's count is the one we show. */
  const leaveTribute = async (type: 'candle') => {
    if (type === 'candle') {
      if (litToday) return
      markLit()
      setCandles(n => n + 1) // show it straight away
      setCandlesToday(n => n + 1)
      const v = getVisitor()
      const res = await fetch('/api/tributes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ petId: pet.id, type, visitorId: v.id, visitorName: v.name, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }),
      }).catch(() => null)
      const d = await res?.json().catch(() => null)
      if (d && typeof d.candle_count === 'number') { // 200, or 429 = already lit today on this browser
        setCandles(d.candle_count)
        setFlowers(d.flower_count)
        setCandlesToday(d.candles_today)
      } else {
        // didn't save: take it back so they can try again
        setCandles(n => n - 1)
        setCandlesToday(n => n - 1)
        setLitToday(false)
        try { localStorage.removeItem(litKey(pet.id)) } catch {}
      }
      return
    }
  }

  /** Puts a flower in the vase (one a day); shown straight away, taken back if it doesn't save. */
  const leaveFlower = async (f: Flower) => {
    if (floweredToday) return false
    markFlowered(true)
    setFlowers(n => n + 1)
    setVase(v => [f.id, ...v].slice(0, 12))
    const v = getVisitor()
    const res = await fetch('/api/tributes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ petId: pet.id, type: 'flower', item: f.id, visitorId: v.id, visitorName: v.name, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }),
    }).catch(() => null)
    const d = await res?.json().catch(() => null)
    if (d && typeof d.flower_count === 'number') {
      setCandles(d.candle_count)
      setFlowers(d.flower_count)
      if (d.ok) return true
      setVase(list => list.slice(1)) // already left one today (on another tab or device)
      return false
    }
    markFlowered(false)
    setFlowers(n => n - 1)
    setVase(list => list.slice(1))
    return false
  }

  return (
    <>
      {/* 3D shrine cabinet */}
      {/* a VIP pet's cabinet is the big one, like its niche in the VIP pavilion: give it more room */}
      {/* full window width: the 3D view has no visible edge, so the open doors aren't cut off when you zoom in */}
      <div className={`relative -mx-4 w-[calc(100%+2rem)] sm:mx-0 sm:w-screen [mask-image:linear-gradient(to_bottom,transparent,black_7%,black_93%,transparent)] ${pet.vip_position != null ? 'h-[min(460px,calc(100dvh-20rem))] min-h-[300px] sm:h-[680px]' : 'h-[min(360px,calc(100dvh-20rem))] min-h-[280px] sm:h-[540px]'}`}  ref={cabinetRef} data-cabinet aria-label={t("{name}'s shrine, {n} candles lit", { name: pet.name, n: candles })}>
        <ShrineCabinet pet={shown} candlesToday={candlesToday} flowers={flowers} vase={vase} gifts={gifts.map(g => g.item)} counts={giftCounts} />
        <div className="absolute left-4 top-8 sm:left-[calc(50%-22rem)]"><CornerAlbum pet={pet} onOpen={() => setAlbumOpen(true)} /></div>
      </div>
      <PortraitPager total={portraits.length} index={Math.min(portraitIdx, portraits.length - 1)} onChange={setPortraitIdx} />
      <AlbumViewer pet={pet} open={albumOpen} onClose={() => setAlbumOpen(false)} />
      <p className="mt-1 rounded-full bg-black/30 px-4 py-1.5 text-sm text-[#FFE2C0]">
        {litToday ? <>🕯️ {t('You lit a candle for {name} today. Come back tomorrow to light another.', { name: pet.name })}</>
          : candles > 0 ? t('Tap 🕯️ to light a candle for {name}', { name: pet.name }) : t('Waiting for their first candle. Will you light it?')}
      </p>
      {isOwner && (
        <Link href={`/me?edit=${pet.id}`} className="mt-3 rounded-full border border-white/20 px-4 py-1.5 text-xs text-[#FFE2C0] hover:bg-white/10">
          ✏️ {t('Edit or delete this memorial')}
        </Link>
      )}
      {isOwner && (
        <>
          <button onClick={() => setMediaOpen(true)} className="mt-2 rounded-full border border-white/20 px-4 py-1.5 text-xs text-[#FFE2C0] hover:bg-white/10">
            📷 {t('Photos and a clip')}
          </button>
          <MediaManager pet={pet} open={mediaOpen} onClose={() => setMediaOpen(false)} onChange={setPet} />
        </>
      )}
      <VipUpgrade pet={pet} isOwner={isOwner} onChange={setPet} />
      <GiftShelf gifts={gifts} counts={giftCounts} petName={pet.name} />

      {/* Floating Action Toolbar */}
      <div className={`fixed bottom-6 z-20 flex flex-col gap-2 ${barOpen ? 'left-1/2 w-full max-w-lg -translate-x-1/2 items-center px-4' : 'right-4 items-end'}`}>
        {paid && (
          <div role="status" className="rounded-full bg-[#27AE60] px-4 py-1.5 text-xs text-white shadow-lg animate-fade-in">
            {t('Thank you. Payment received — it will appear on the shrine in a moment.')}
          </div>
        )}
        {!barOpen ? (
          <button onClick={() => foldBar(true)} aria-label={t('Show the buttons')} className="glass flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2.5 text-lg text-[#FAF7F2] shadow-2xl">
            <span aria-hidden>🕯️🌸🎁</span><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 15l6-6 6 6" /></svg>
          </button>
        ) : (
        <div className="glass relative max-w-full rounded-3xl border border-white/20 p-1.5 shadow-2xl">
          <button onClick={() => foldBar(false)} aria-label={t('Hide the buttons')} className="absolute -top-3 right-3 grid h-6 w-10 place-items-center rounded-full border border-white/20 bg-[#2A1E17]/80 text-xs text-[#FAF7F2] backdrop-blur"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg></button>
          <TributeToolbar
            candleCount={candles}
            flowerCount={flowers}
            giftCount={giftTotal}
            guestbookCount={messages.length}
            diaryCount={diary.length}
            litToday={litToday}
            floweredToday={floweredToday}
            onFlower={() => setFlowerOpen(true)}
            onGuestbook={() => setGuestbookOpen(true)}
            onDiary={() => setDiaryOpen(true)}
            onKeepsake={() => setKeepsakeOpen(true)}
            onGift={() => setGiftOpen(true)}
            onShare={() => setShareOpen(true)}
            onTribute={leaveTribute}
          />
        </div>
        )}
      </div>

      <FlowerPicker open={flowerOpen} onClose={() => setFlowerOpen(false)} petName={pet.name} leftToday={floweredToday} vase={vase} onLeave={leaveFlower} />
      <GiftPicker open={giftOpen} onClose={() => setGiftOpen(false)} pet={pet} shelf={gifts.map(g => g.item)} onLeft={g => { setGifts(prev => [g, ...prev]); loadGifts() }} onTakenOff={item => setGifts(prev => prev.filter(g => g.item !== item))} onDecor={setPet} onPreview={setTryDecor} />

      {/* S05: Guestbook & Tributes Modal */}
      <Modal
        open={guestbookOpen}
        onClose={() => setGuestbookOpen(false)}
        title={t('Guestbook for {name}', { name: pet.name })}
      >
        <div className="space-y-6">
          {/* Form */}
          <form onSubmit={handleSignGuestbook} className="space-y-3 bg-[#FAF7F2] p-4 rounded-2xl border border-[#E8DFD6]">
            <div>
              <label htmlFor="visitor-name" className="block text-xs font-semibold text-[#2A1E17] mb-1">
                {t('Your name')}
              </label>
              <input
                id="visitor-name"
                type="text"
                placeholder={t('e.g. Quiet Star')}
                value={visitorName}
                onChange={e => setVisitorName(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-xl border border-[#D4C9BF] bg-white text-[#2A1E17] focus:outline-none focus:ring-2 focus:ring-[#D9823B]"
              />
            </div>
            <div>
              <label htmlFor="guestbook-msg" className="block text-xs font-semibold text-[#2A1E17] mb-1">
                {t('A few kind words')}
              </label>
              {/* a memory to start from: tapping one starts the message with it */}
              <div className="mb-2 flex flex-wrap gap-1.5">
                {[['🐾', k('The day we met')], ['😄', k('A funny habit')], ['🛋️', k('Their favourite spot')], ['🤍', k('What I miss most')]].map(([e, q]) => (
                  <button key={q} type="button" onClick={() => setNewMsg(m => (m.trim() ? m : `${e} ${t(q)}: `))}
                    className="rounded-full border border-[#E8DFD6] bg-white px-2.5 py-1 text-xs text-[#5C5046] hover:border-[#D9823B]">{e} {t(q)}</button>
                ))}
              </div>
              <textarea
                id="guestbook-msg"
                rows={3}
                required
                maxLength={500}
                placeholder={t('Write a message of comfort or share a memory…')}
                value={newMsg}
                onChange={e => setNewMsg(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-xl border border-[#D4C9BF] bg-white text-[#2A1E17] focus:outline-none focus:ring-2 focus:ring-[#D9823B] resize-none"
              />
            </div>
            <Button type="submit" size="sm" className="w-full">
              ✍️ {t('Sign the guestbook')}
            </Button>
          </form>


          {/* Messages Feed */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#8E8278]">
              {t('Condolences')} ({messages.length})
            </h4>
            {messages.length === 0 ? (
              <p className="text-center text-xs text-[#8E8278] py-6">
                {t('Be the first to leave a gentle word for {name}.', { name: pet.name })}
              </p>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className="bg-white p-3.5 rounded-xl border border-[#E8DFD6] space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#2A1E17] flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded-full bg-[#D9823B] text-white flex items-center justify-center text-[9px] font-bold">
                        {msg.visitor_name[0] || 'A'}
                      </span>
                      {msg.visitor_name}
                    </span>
                    <span className="text-[#8E8278]">{timeAgo(msg.created_at, t)}</span>
                  </div>
                  <Translatable text={msg.message} source={{ kind: 'guestbook', id: msg.id }} className="text-sm text-[#5C5046] leading-relaxed pt-1" />
                  {isOwner ? (
                    <button onClick={() => thank(msg)} aria-pressed={!!msg.thanked}
                      className={`mt-1 rounded-full px-2.5 py-1 text-xs font-semibold ${msg.thanked ? 'bg-[#FDECEA] text-[#C2575E]' : 'bg-[#F4EBDD] text-[#5C5046] hover:bg-[#FDECEA]'}`}>
                      {msg.thanked ? `❤️ ${t('Thanked')}` : `🤍 ${t('Thank')}`}
                    </button>
                  ) : msg.thanked && <p className="mt-1 text-xs font-semibold text-[#C2575E]">❤️ {t('Thanked by the family')}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>

      <DiarySheet pet={pet} isOwner={isOwner} open={diaryOpen} onClose={() => setDiaryOpen(false)} entries={diary} onEntries={setDiary} />
      <SharePanel pet={pet} open={shareOpen} onClose={() => setShareOpen(false)} onKeepsake={() => setKeepsakeOpen(true)} />
      <KeepsakeMaker pet={pet} open={keepsakeOpen} onClose={() => setKeepsakeOpen(false)} />
    </>
  )
}
