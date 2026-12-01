// lib/diary.ts — The owner's diary for their pet (letters anyone can read, newest first), and the owner's thank-you
// on a guestbook message. Server only; the routes check the owner.

import { db, must } from '@/lib/data'
import type { DiaryEntry, GuestbookEntry } from '@/types'

const MAX = 4000
const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v)
const clean = (v: unknown) => String(v ?? '').trim().slice(0, MAX)

export async function getDiary(petId: string): Promise<DiaryEntry[]> {
  if (!isUuid(petId)) return []
  return must(await db().from('diary_entries').select('*').eq('pet_id', petId).order('created_at', { ascending: false }).limit(200)) ?? []
}

export async function countDiary(petId: string): Promise<number> {
  if (!isUuid(petId)) return 0
  return (await db().from('diary_entries').select('id', { count: 'exact', head: true }).eq('pet_id', petId)).count ?? 0
}

export async function addDiary(petId: string, body: unknown): Promise<DiaryEntry | null> {
  const text = clean(body)
  if (!text) return null
  return must(await db().from('diary_entries').insert({ pet_id: petId, body: text }).select().single())
}

export async function editDiary(petId: string, id: string, body: unknown): Promise<DiaryEntry | null> {
  const text = clean(body)
  if (!text || !isUuid(id)) return null
  return must(await db().from('diary_entries').update({ body: text, updated_at: new Date().toISOString() }).eq('id', id).eq('pet_id', petId).select().maybeSingle())
}

export async function deleteDiary(petId: string, id: string): Promise<boolean> {
  if (!isUuid(id)) return false
  return !!must(await db().from('diary_entries').delete().eq('id', id).eq('pet_id', petId).select('id').maybeSingle())
}

export async function thankGuestbook(petId: string, id: string, thanked: boolean): Promise<GuestbookEntry | null> {
  if (!isUuid(id)) return null
  return must(await db().from('guestbook').update({ thanked }).eq('id', id).eq('pet_id', petId).select().maybeSingle())
}
