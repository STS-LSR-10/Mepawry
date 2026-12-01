// lib/media.ts — A shrine's paid media, server side: photos for the memory corner (gallery_urls, up to 10) and the
// frame (portrait_urls, up to 2 more after the main photo), and one clip of up to 20 seconds. Photos come in as
// small data URLs (lib/photo.ts shrinks them); a clip goes straight from the browser to storage through a one-time
// signed upload link, then is recorded here once it's there.

import { db, must, storePhoto } from '@/lib/data'
import { ALBUM_MAX, CLIP_MAX_BYTES, CLIP_MAX_SECONDS, PORTRAITS_MAX } from '@/lib/decor'
import type { Pet } from '@/types'

export type Where = 'album' | 'portrait'
const column = (w: Where) => (w === 'album' ? 'gallery_urls' : 'portrait_urls')
const room = (w: Where) => (w === 'album' ? ALBUM_MAX : PORTRAITS_MAX - 1) // the main photo is the frame's first
const CLIP_TYPES: Record<string, string> = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' }

const paidFor = (pet: Pet, w: Where | 'clip') => (w === 'portrait' ? !!pet.portraits_paid : !!pet.album_paid)
const save = async (id: string, patch: Record<string, unknown>) => must(await db().from('pets').update(patch).eq('id', id).select().single()) as Pet

/** The storage bucket and path of one of our public URLs, or null for anything else. */
function stored(url: string): { bucket: string; path: string } | null {
  const m = /\/storage\/v1\/object\/public\/(pet-photos|pet-media)\/(.+)$/.exec(url)
  return m ? { bucket: m[1], path: decodeURIComponent(m[2]) } : null
}
async function removeFile(url: string | null | undefined) {
  const s = url && stored(url)
  if (s) await db().storage.from(s.bucket).remove([s.path]).catch(() => {})
}

export async function addPhoto(pet: Pet, w: Where, dataUrl: string): Promise<Pet | { error: string }> {
  if (!paidFor(pet, w)) return { error: 'Not bought yet' }
  const list = (pet[column(w)] as string[] | undefined) ?? []
  if (list.length >= room(w)) return { error: 'That’s the most photos here' }
  const url = await storePhoto(pet.id, dataUrl)
  return save(pet.id, { [column(w)]: [...list, url] })
}

export async function removePhoto(pet: Pet, w: Where, url: string): Promise<Pet> {
  const list = (pet[column(w)] as string[] | undefined) ?? []
  if (!list.includes(url)) return pet
  const next = await save(pet.id, { [column(w)]: list.filter(u => u !== url) })
  await removeFile(url)
  return next
}

/** A one-time link the browser uploads the clip to (PUT), after checking its type, size and length. */
export async function clipUploadLink(pet: Pet, type: string, bytes: number, seconds: number): Promise<{ path: string; url: string } | { error: string }> {
  if (!paidFor(pet, 'clip')) return { error: 'Not bought yet' }
  if (!CLIP_TYPES[type]) return { error: 'Please choose an MP4, MOV or WebM video' }
  if (!(bytes > 0 && bytes <= CLIP_MAX_BYTES)) return { error: 'That clip is too big (15 MB at most).' }
  // shortcut: the length is what the browser read from the file; the 15 MB cap is what really bounds a clip
  if (!(seconds > 0 && seconds <= CLIP_MAX_SECONDS + 0.5)) return { error: 'That clip is longer than 20 seconds. Please trim it and try again.' }
  const path = `${pet.id}/${Date.now()}.${CLIP_TYPES[type]}`
  const { data, error } = await db().storage.from('pet-media').createSignedUploadUrl(path)
  if (error || !data) throw new Error(error?.message ?? 'No upload link')
  return { path, url: data.signedUrl }
}

/** Records an uploaded clip (replacing any earlier one), once the file is really in storage under this pet. */
export async function setClip(pet: Pet, path: string, seconds: number): Promise<Pet | { error: string }> {
  if (!paidFor(pet, 'clip')) return { error: 'Not bought yet' }
  const name = path.startsWith(`${pet.id}/`) ? path.slice(pet.id.length + 1) : ''
  if (!/^\d+\.(mp4|mov|webm)$/.test(name)) return { error: 'Something’s missing. Please try again.' }
  const { data: files } = await db().storage.from('pet-media').list(pet.id, { search: name })
  if (!files?.some(f => f.name === name)) return { error: 'Couldn’t upload. Please try again.' }
  const url = db().storage.from('pet-media').getPublicUrl(path).data.publicUrl
  const old = pet.clip_url
  const next = await save(pet.id, { clip_url: url, clip_seconds: Math.min(CLIP_MAX_SECONDS, Math.round(seconds * 10) / 10) })
  if (old && old !== url) await removeFile(old)
  return next
}

export async function removeClip(pet: Pet): Promise<Pet> {
  const next = await save(pet.id, { clip_url: null, clip_seconds: null })
  await removeFile(pet.clip_url)
  return next
}

