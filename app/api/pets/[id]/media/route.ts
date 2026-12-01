// app/api/pets/[id]/media/route.ts — The owner's paid shrine media (lib/media.ts): POST { action, … }
//   add-photo { to: 'album' | 'portrait', photo }   remove-photo { from, url }
//   clip-link { type, bytes, seconds } -> { path, url } (PUT the file there)   clip-done { path, seconds }   remove-clip

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { getPetById } from '@/lib/data'
import { addPhoto, clipUploadLink, removeClip, removePhoto, setClip, type Where } from '@/lib/media'
import { isPhotoDataUrl } from '@/lib/utils'

const where = (v: unknown): Where | null => (v === 'album' || v === 'portrait' ? v : null)
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status })

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return fail('Memorial not found', 404)
  const [pet, user, body] = await Promise.all([getPetById(id), getUser(), req.json().catch(() => null)])
  if (!pet) return fail('Memorial not found', 404)
  if (!user || user.id !== pet.owner_id) return fail('Only the owner of this memorial can do this', 403)

  const out = await (async () => {
    switch (body?.action) {
      case 'add-photo': {
        const w = where(body.to)
        if (!w || !isPhotoDataUrl(body.photo)) return { error: 'Photo must be a JPG, PNG or WebP under 1.5 MB' }
        return addPhoto(pet, w, body.photo)
      }
      case 'remove-photo': {
        const w = where(body.from)
        return w ? removePhoto(pet, w, String(body.url ?? '')) : { error: 'Something’s missing. Please try again.' }
      }
      case 'clip-link': return clipUploadLink(pet, String(body.type ?? ''), Number(body.bytes), Number(body.seconds))
      case 'clip-done': return setClip(pet, String(body.path ?? ''), Number(body.seconds))
      case 'remove-clip': return removeClip(pet)
      default: return { error: 'Something’s missing. Please try again.' }
    }
  })().catch((e: Error) => { console.error('[media]', e); return { error: 'Couldn’t upload. Please try again.', status: 500 } })

  if ('error' in out) return fail(out.error, 'status' in out ? out.status : 400)
  return NextResponse.json('url' in out && 'path' in out ? out : { pet: out })
}
