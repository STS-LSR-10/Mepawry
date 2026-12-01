// app/api/tributes/route.ts — Light a candle or leave a flower (each once a day per visitor), or a treat;
// GET ?petId= gives the kinds of the flowers in the vase.

import { NextRequest, NextResponse } from 'next/server'
import { addTribute, getRecentFlowers, leaveFlower, lightCandle } from '@/lib/data'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get('petId') ?? ''
  return NextResponse.json({ flowers: await getRecentFlowers(petId) })
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body?.petId || !body?.type) return NextResponse.json({ error: 'petId and type are required' }, { status: 400 })
  if (body.type === 'candle' || body.type === 'flower') {
    const res = body.type === 'candle'
      ? await lightCandle(String(body.petId), body.visitorId, body.visitorName, body.tz)
      : await leaveFlower(String(body.petId), body.visitorId, body.visitorName, body.tz, body.item)
    if (!res) return NextResponse.json({ error: 'Unknown pet, visitor or flower' }, { status: 400 })
    return NextResponse.json(res, { status: res.ok ? 200 : 429 })
  }
  // shortcut: treats have no per-visitor limit yet (nothing in the app leaves them now)
  const pet = await addTribute(String(body.petId), String(body.type), body.visitorName)
  if (!pet) return NextResponse.json({ error: 'Unknown pet or tribute type' }, { status: 404 })
  return NextResponse.json({ candle_count: pet.candle_count, flower_count: pet.flower_count })
}
