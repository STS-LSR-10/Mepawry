// lib/utils.ts — Utility functions

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Tailwind class merge utility */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** สร้างชื่อ avatar แบบ anonymous "Adjective Noun" */
const ADJECTIVES = [
  'Warm', 'Quiet', 'Gentle', 'Soft', 'Calm', 'Kind', 'Sweet', 'Bright',
  'Still', 'Golden', 'Silver', 'Tender', 'Peaceful', 'Cozy', 'Serene',
]
const NOUNS = [
  'Maple', 'Star', 'Pebble', 'Clover', 'Cloud', 'River', 'Stone', 'Fern',
  'Willow', 'Brook', 'Ember', 'Ash', 'Cedar', 'Reed', 'Mist',
]

export function generateAvatarName(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)]
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)]
  return `${adj} ${noun}`
}

/** Top-level pages a shrine address must not shadow. */
const RESERVED_SLUGS = new Set(['about', 'admin', 'api', 'auth', 'board', 'guides', 'hall', 'me', 'memorials', 'preview', 'privacy', 'report', 'terms', 'robots', 'sitemap', 'icon', 'apple-icon', 'favicon'])

/** A shrine's address from the pet's name: the English name if the owner gave one, else the name as written
 *  (Thai stays Thai: mepawry.com/ขาขาว). Letters and numbers only, joined by "-". */
export function slugBase(name: string, latin?: string | null): string {
  const s = (latin || name).normalize('NFC').toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').slice(0, 40).replace(/^-+|-+$/g, '')
  return s || 'pet'
}

/** The first free address: base, then base-2, base-3, … */
export function firstFreeSlug(base: string, taken: Iterable<string>): string {
  const used = new Set(taken)
  if (!used.has(base) && !RESERVED_SLUGS.has(base)) return base
  let n = 2
  while (used.has(`${base}-${n}`)) n++
  return `${base}-${n}`
}

/** The address as typed or linked (may arrive %-encoded), in the form stored. */
export function decodeSlug(raw: string): string {
  let s = raw
  try { s = decodeURIComponent(raw) } catch { /* not encoded */ }
  return s.normalize('NFC').toLowerCase()
}

/** Format จำนวนแบบ compact (1,234 → 1.2k) */
export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`
  return n.toString()
}

/** Format ปี เป็น "2010 – 2024" หรือ "2024" */
export function formatYears(birthYear?: number | null, deathYear?: number | null): string {
  if (birthYear && deathYear) return `${birthYear} – ${deathYear}`
  if (deathYear) return `${deathYear}`
  if (birthYear) return `b. ${birthYear}`
  return ''
}

/** คำนวณอายุ */
export function calculateAge(birthYear?: number | null, deathYear?: number | null): number | null {
  if (!birthYear || !deathYear) return null
  return deathYear - birthYear
}

/** ชื่อ tribute type เป็น emoji + label */
export function tributeLabel(type: string): { emoji: string; label: string } {
  const map: Record<string, { emoji: string; label: string }> = {
    candle:         { emoji: '🕯️', label: 'Candle' },
    flower:         { emoji: '🌸', label: 'Flower' },
    treat_bone:     { emoji: '🦴', label: 'Treat' },
    treat_icecream: { emoji: '🍦', label: 'Treat' },
    treat_ball:     { emoji: '🎾', label: 'Treat' },
  }
  return map[type] ?? { emoji: '💝', label: 'Tribute' }
}

/** Time ago (simple) */
type Tr = (text: string, vars?: Record<string, string | number>) => string
const plain: Tr = (s, v) => (v ? Object.entries(v).reduce((a, [k, x]) => a.split(`{${k}}`).join(String(x)), s) : s)

/** "5m ago" — pass the page's t() (useT) to say it in the visitor's language. */
export function timeAgo(dateStr: string, t: Tr = plain): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return t('just now')
  if (mins < 60) return t('{n}m ago', { n: mins })
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return t('{n}h ago', { n: hrs })
  const days = Math.floor(hrs / 24)
  if (days < 7) return t('{n}d ago', { n: days })
  return new Date(dateStr).toLocaleDateString()
}

/** ชื่อ floor ที่กำหนดไว้ */
const FLOOR_NAMES: Record<number, string> = {
  1: 'First Light', 2: 'Warm Hearth', 3: 'Candle Light', 4: 'Fern Valley',
  5: 'Snowy Pine', 6: 'Northern Lights', 7: 'Golden Leaf', 8: 'Starry Night',
  9: 'Apple Blossom', 10: 'Rose Evening', 11: 'Lilac Garden', 12: 'Ivy Cottage',
  13: 'Misty Hill', 14: 'Orange Grove', 15: 'Cotton Cloud', 16: 'Quiet Forest',
  17: 'Coral Reef', 18: 'Starlit Garden', 19: 'Twilight Path', 20: 'Silent Snow',
  21: 'Spring Orchard', 22: 'River Song', 23: 'Morning Star', 24: 'Blossom Lane',
  25: 'Hidden Garden', 26: 'Cherry Hill', 27: 'Sunflower Hill', 28: 'Lantern Bay',
  29: 'Willow Creek', 30: 'Autumn Path', 31: 'Moonlit Meadow', 32: 'Quiet Harbor',
  33: 'Rainbow Meadow',
  34: 'Velvet Dusk', 35: 'Honey Meadow', 36: 'Silver Brook', 37: 'Clover Field',
  38: 'Gentle Tide', 39: 'Maple Hollow', 40: 'Dandelion Hill', 41: 'Evening Bell',
  42: 'Pine Whisper', 43: 'Sunrise Glen', 44: 'Bluebell Wood', 45: 'Firefly Garden',
  46: 'Quiet Lagoon', 47: 'Amber Fields', 48: 'Lavender Rest', 49: 'Soft Rain',
  50: 'Harvest Moon', 51: 'Paw Print Path', 52: 'Daisy Chain', 53: 'Cedar Grove',
  54: 'Peach Blossom', 55: 'Seashell Shore', 56: 'Mossy Stone', 57: 'Golden Hour',
  58: 'Meadowlark', 59: 'Little Lantern', 60: 'Sleepy Hollow', 61: 'Wildflower Way',
  62: 'Sunbeam Court', 63: 'Pebble Creek', 64: 'Hazel Wood', 65: 'Morning Dew',
  66: 'Snowdrop Garden', 67: 'Tulip Terrace', 68: 'Bamboo Grove', 69: 'Lotus Pond',
  70: 'Jasmine Night', 71: 'Starfall Ridge', 72: 'Cloudberry Hill', 73: 'Kite Meadow',
  74: 'Tender Heart', 75: 'Hummingbird Lane', 76: 'Sandcastle Bay', 77: 'Fawn Hollow',
  78: 'Primrose Path', 79: 'Linden Avenue', 80: 'Robin’s Rest', 81: 'Driftwood Cove',
  82: 'Sunset Ridge', 83: 'Blue Lantern', 84: 'Milky Way', 85: 'Teacup Garden',
  86: 'Butterfly Field', 87: 'Owl’s Perch', 88: 'Gentle Breeze', 89: 'Saffron Sky',
  90: 'Wishing Well', 91: 'Forget-Me-Not', 92: 'Heather Moor', 93: 'Glowworm Glen',
  94: 'Candle Harbor', 95: 'Thistledown', 96: 'Moonflower', 97: 'Aurora Garden',
  98: 'Evergreen', 99: 'Homecoming', 100: 'Forever Home',
}

const ROMAN = ['', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']
/** Dome names; past the 100th they come round again with a numeral ("First Light II", …). */
export function getFloorName(floorId: number): string {
  const n = Object.keys(FLOOR_NAMES).length, round = Math.floor((floorId - 1) / n)
  const name = FLOOR_NAMES[((floorId - 1) % n) + 1]
  if (!name) return `Dome ${floorId}`
  return round === 0 ? name : `${name} ${ROMAN[round] ?? round + 1}`
}

/** Country code → flag emoji ("TH" → 🇹🇭) */
export function flagEmoji(cc: string): string {
  if (!/^[A-Za-z]{2}$/.test(cc) || cc.toUpperCase() === 'XX') return '🌍' // country unknown
  return cc.toUpperCase().split('').map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join('')
}

/** Portrait emoji + gradient per species, for pets without a photo */
export const SPECIES_LOOK = {
  dog:   { emoji: '🐶', from: '#DCE8F5', to: '#B9CFEA', label: 'Dog' },
  cat:   { emoji: '🐱', from: '#FBEFD5', to: '#F1D9A6', label: 'Cat' },
  other: { emoji: '🐰', from: '#E1F1E8', to: '#BFE0CC', label: 'Other' },
} as const

/** Uploaded photos arrive as compressed data URLs; accept only real image types under ~1.5 MB. */
export function isPhotoDataUrl(v: unknown): v is string {
  return typeof v === 'string' && v.length < 2_000_000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)
}

/** Local midnight as an ISO time, so "today" is the visitor's own day. */
export function startOfToday(): string {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

/** The site's one public address (search engines, sitemap, share links in metadata). */
export const SITE = 'https://mepawry.com'
