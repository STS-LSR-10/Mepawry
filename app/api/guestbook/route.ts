// app/api/guestbook/route.ts — Read and sign a pet's guestbook; the owner can thank a message (PATCH)

import { NextRequest, NextResponse } from 'next/server'
import { getGuestbook, getPetById, signGuestbook } from '@/lib/data'
import { getUser } from '@/lib/auth'
import { thankGuestbook } from '@/lib/diary'

export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get('petId')
  if (!petId) return NextResponse.json({ error: 'petId is required' }, { status: 400 })
  return NextResponse.json({ entries: await getGuestbook(petId) })
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const entry = body && await signGuestbook(String(body.petId ?? ''), body.visitorName, body.message)
  if (!entry) return NextResponse.json({ error: 'A message and a valid pet are required' }, { status: 400 })
  return NextResponse.json({ entry }, { status: 201 })
}

/** The owner thanks (or un-thanks) a message: { petId, id, thanked } */
export async function PATCH(req: NextRequest) {
  const b = await req.json().catch(() => null)
  const petId = String(b?.petId ?? '')
  const [pet, user] = await Promise.all([/^[0-9a-f-]{36}$/i.test(petId) ? getPetById(petId) : null, getUser()])
  if (!pet) return NextResponse.json({ error: 'Memorial not found' }, { status: 404 })
  if (!user || user.id !== pet.owner_id) return NextResponse.json({ error: 'Only the owner of this memorial can do this' }, { status: 403 })
  const entry = await thankGuestbook(petId, String(b?.id ?? ''), b?.thanked !== false)
  return entry ? NextResponse.json({ entry }) : NextResponse.json({ error: 'Something’s missing. Please try again.' }, { status: 400 })
}
