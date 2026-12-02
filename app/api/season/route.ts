// app/api/season/route.ts — The plaza's season setting. GET: anyone (the hall asks which look to draw).
// POST { mode: 'auto' | 'winter' | 'garden' }: admins only (signed in with an admin email, or through Cloudflare Access).

import { NextResponse } from 'next/server'
import { db, getSeasonMode } from '@/lib/data'
import { getUser, isAdmin, isAdminEmail } from '@/lib/auth'
import { accessEmail } from '@/lib/accessAuth'
import { isSeasonMode, SEASON_KEY } from '@/lib/season'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({ mode: await getSeasonMode() }, { headers: { 'Cache-Control': 'public, max-age=60' } })
}

export async function POST(req: Request) {
  if (!isAdminEmail(await accessEmail()) && !isAdmin(await getUser())) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  const { mode } = await req.json().catch(() => ({}))
  if (!isSeasonMode(mode)) return NextResponse.json({ error: 'mode must be auto, winter or garden' }, { status: 400 })
  const { error } = await db().from('site_settings').upsert({ key: SEASON_KEY, value: mode, updated_at: new Date().toISOString() })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ mode })
}
