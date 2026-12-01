// app/api/diary/route.ts — A pet's diary: GET ?petId= (anyone); POST { petId, body }, PATCH { petId, id, body },
// DELETE { petId, id } (the pet's owner only).

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { getPetById } from '@/lib/data'
import { addDiary, deleteDiary, editDiary, getDiary } from '@/lib/diary'

export async function GET(req: NextRequest) {
  return NextResponse.json({ entries: await getDiary(req.nextUrl.searchParams.get('petId') ?? '') })
}

/** The request body, if it's from this pet's owner; else the response to send. */
async function asOwner(req: NextRequest): Promise<{ petId: string; id: string; body: unknown } | NextResponse> {
  const b = await req.json().catch(() => null)
  const petId = String(b?.petId ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(petId)) return NextResponse.json({ error: 'Memorial not found' }, { status: 404 })
  const [pet, user] = await Promise.all([getPetById(petId), getUser()])
  if (!pet) return NextResponse.json({ error: 'Memorial not found' }, { status: 404 })
  if (!user || user.id !== pet.owner_id) return NextResponse.json({ error: 'Only the owner of this memorial can do this' }, { status: 403 })
  return { petId, id: String(b?.id ?? ''), body: b?.body }
}

const bad = () => NextResponse.json({ error: 'Something’s missing. Please try again.' }, { status: 400 })

export async function POST(req: NextRequest) {
  const o = await asOwner(req); if (o instanceof NextResponse) return o
  const entry = await addDiary(o.petId, o.body)
  return entry ? NextResponse.json({ entry }, { status: 201 }) : bad()
}

export async function PATCH(req: NextRequest) {
  const o = await asOwner(req); if (o instanceof NextResponse) return o
  const entry = await editDiary(o.petId, o.id, o.body)
  return entry ? NextResponse.json({ entry }) : bad()
}

export async function DELETE(req: NextRequest) {
  const o = await asOwner(req); if (o instanceof NextResponse) return o
  return (await deleteDiary(o.petId, o.id)) ? NextResponse.json({ ok: true }) : bad()
}
