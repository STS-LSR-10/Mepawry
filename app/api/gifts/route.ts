// app/api/gifts/route.ts — See the gifts at a shrine (and which special gifts you own, and which of them you have
// showing here), leave one — a free gift (one every few days per visitor, replacing your earlier one) or a special
// gift you already bought (signed in) — or take a bought one off again (DELETE).

import { NextRequest, NextResponse } from 'next/server'
import { countGifts, getGifts, giftCounts, giveOwnedGift, leaveGift, myGiftsHere, NO_ROOM, ownedGifts, takeOffGift } from '@/lib/data'
import { getUser, postingAs } from '@/lib/auth'
import { giftById } from '@/lib/gifts'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.has('owned')) {
    const user = await getUser(), petId = req.nextUrl.searchParams.get('petId')
    if (!user || user.is_anonymous) return NextResponse.json({ owned: [], here: [] })
    const [owned, here] = await Promise.all([ownedGifts(user.id), petId ? myGiftsHere(petId, user.id) : []])
    return NextResponse.json({ owned, here })
  }
  const petId = req.nextUrl.searchParams.get('petId') ?? ''
  const [gifts, total, counts] = await Promise.all([getGifts(petId), countGifts(petId), giftCounts(petId)])
  return NextResponse.json({ gifts, total, counts })
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const petId = String(body?.petId ?? ''), item = String(body?.item ?? '')
  if (giftById(item)?.price) {
    const who = await postingAs(req, body?.visitorName)
    if (!who || (await getUser())?.is_anonymous) return NextResponse.json({ error: 'Please sign in to buy special gifts' }, { status: 401 })
    const res = await giveOwnedGift(petId, item, who.id, who.name)
    return 'error' in res ? NextResponse.json({ error: res.error }, { status: res.status }) : NextResponse.json(res, { status: 201 })
  }
  const res = await leaveGift(petId, item, body?.visitorId, body?.visitorName)
  if (!res) return NextResponse.json({ error: 'Unknown pet or gift' }, { status: 400 })
  if ('full' in res) return NextResponse.json({ error: NO_ROOM }, { status: 409 })
  if ('nextAt' in res) return NextResponse.json({ error: 'You can leave another gift soon', nextAt: res.nextAt }, { status: 429 })
  return NextResponse.json(res, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const user = await getUser()
  if (!user || user.is_anonymous) return NextResponse.json({ error: 'Please sign in' }, { status: 401 })
  const ok = await takeOffGift(String(body?.petId ?? ''), String(body?.item ?? ''), user.id)
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'That gift isn’t yours to take off' }, { status: 404 })
}
