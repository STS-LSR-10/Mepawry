// lib/decor.ts — Frames and backdrops a shrine can be given. They stay for good (the newest one shows).
// Shared by the gift picker (client), the cabinet (3D) and the API (server). Prices are THB; payment isn't connected
// yet, so for now only admins can apply them (POST /api/pets/:id/decor).

export type FrameGroup = 'classic' | 'pastel' | 'plain' | 'pattern'
export type FramePattern = 'paws' | 'dots' | 'stripes' | 'hearts' | 'stars' | 'gingham' | 'daisy' | 'thai' | 'marble' | 'oak' | 'rainbow' | 'pearl'

export interface FrameStyle {
  id: string
  name: string
  price: number
  group: FrameGroup
  /** The solid colour (patterned frames: their base colour, used for the inner lip) */
  color: string
  metalness: number
  roughness: number
  /** Patterned frames: the tile the cabinet paints on the frame (components/3d/frameTextures.ts) */
  pattern?: FramePattern
  /** CSS background for the picker swatch */
  swatch: string
}

export type BackdropGroup = 'festival' | 'season' | 'always'

export interface Backdrop {
  id: string
  name: string
  price: number
  group: BackdropGroup
  /** Festivals and seasons: on offer only when this is true for the date (month 1–12, day of month) */
  on?: (m: number, d: number) => boolean
}

export const DEFAULT_FRAME = 'gold'
export const DEFAULT_BACKDROP = 'plain'
export const VIP_PRICE_THB: number = 99 // moving a pet into the VIP pavilion, one-time. 0: free (signed-in owners, no Stripe)
export const FRAME_PRICE = 49
export const PATTERN_FRAME_PRICE = 59
export const BACKDROP_PRICE = 59
/** Shrine media, one-time (THB): the memory corner (10 photos + a 20 s clip), 3 photos in the frame, or both */
export const ALBUM_PRICE = 59
export const PORTRAITS_PRICE = 29
export const MEDIA_BUNDLE_PRICE = 79
export const ALBUM_MAX = 10, PORTRAITS_MAX = 3, CLIP_MAX_SECONDS = 20, CLIP_MAX_BYTES = 15_000_000

const frame = (group: FrameGroup, id: string, name: string, color: string, metalness: number, roughness: number, swatch: string, pattern?: FramePattern): FrameStyle =>
  ({ id, name, price: pattern ? PATTERN_FRAME_PRICE : FRAME_PRICE, group, color, metalness, roughness, pattern, swatch })
const svg = (w: number, body: string) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${w}'%3E${body}%3C/svg%3E")`
/** A swatch that reads as the colour itself: a soft sheen from lighter top-left to a touch darker bottom-right. */
const sheen = (c: string, light = 0.18, dark = 0.12) => {
  const mix = (t: number, to: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - t) + to * t).toString(16).padStart(2, '0')).join('')
  return `linear-gradient(135deg,${mix(light, 255)},${c} 50%,${mix(dark, 0)})`
}
const plain = (id: string, name: string, color: string, group: FrameGroup = 'plain') => frame(group, id, name, color, 0, 0.6, sheen(color))
const metal = (id: string, name: string, color: string, a: string, b: string, metalness = 0.85) =>
  frame('classic', id, name, color, metalness, 0.3, `linear-gradient(135deg,${a},${color} 55%,${b})`)
const pastel = (id: string, name: string, color: string) => plain(id, name, color, 'pastel')

export const FRAMES: FrameStyle[] = [
  // metal and wood
  metal('gold', 'Classic gold', '#E2B64C', '#F7DE8E', '#C9932A'),
  metal('silver', 'Moon silver', '#D9DDE3', '#FFFFFF', '#AEB4BD', 0.9),
  metal('rose', 'Rose gold', '#E7A98F', '#FBD3C2', '#C9806A'),
  metal('champagne', 'Champagne', '#E8D8B4', '#FBF0D9', '#CDB88C', 0.7),
  metal('copper', 'Copper', '#C47A45', '#F0B07A', '#9A5A2E', 0.8),
  frame('classic', 'ivory', 'Ivory wood', '#F3EBDD', 0, 0.6, sheen('#F3EBDD', 0.5, 0.08)),
  frame('classic', 'walnut', 'Dark walnut', '#6B4430', 0, 0.55, sheen('#6B4430', 0.15, 0.25)),
  frame('classic', 'ebony', 'Black lacquer', '#1E1B1A', 0.2, 0.25, sheen('#1E1B1A', 0.12, 0.3)),
  // pastels: soft, chalky, a little milk in every one
  pastel('blush', 'Blush pink', '#F5C6D3'),
  pastel('powderpink', 'Powder pink', '#F9D9E0'),
  pastel('dustyrose', 'Dusty rose', '#E3B5B8'),
  pastel('peach', 'Peach', '#F9CDB4'),
  pastel('apricot', 'Apricot cream', '#FADDBF'),
  pastel('butter', 'Butter yellow', '#F8E7A6'),
  pastel('lemon', 'Lemon chiffon', '#FBF2C4'),
  pastel('pistachio', 'Pistachio', '#D3E6BF'),
  pastel('mint', 'Soft mint', '#C6E8D3'),
  pastel('seafoam', 'Seafoam', '#BFE5E0'),
  pastel('sky', 'Sky blue', '#C3DFF3'),
  pastel('babyblue', 'Baby blue', '#D4E7FA'),
  pastel('periwinkle', 'Periwinkle', '#C9CDF2'),
  pastel('lavender', 'Lavender', '#D9CCF1'),
  pastel('lilac', 'Lilac', '#E4CDEB'),
  pastel('cream', 'Vanilla cream', '#F7F0DF'),
  // deeper colours
  plain('white', 'Pure white', '#F7F7F5'),
  plain('sage', 'Sage green', '#A9BD9C'),
  plain('teal', 'Teal', '#4FA7A0'),
  plain('emerald', 'Emerald', '#2E7D5B'),
  plain('coral', 'Coral', '#EE8670'),
  plain('terracotta', 'Terracotta', '#C2694A'),
  plain('burgundy', 'Burgundy', '#8A2D31'),
  plain('plum', 'Plum', '#6E3A5E'),
  plain('navy', 'Navy', '#2B4170'),
  plain('charcoal', 'Charcoal', '#57575D'),
  frame('pattern', 'paws', 'Paw prints', '#F6E2C8', 0, 0.6, `#F6E2C8 ${svg(22, "%3Cg fill='%23B07A4A'%3E%3Cellipse cx='11' cy='13' rx='3.4' ry='2.8'/%3E%3Ccircle cx='7' cy='9' r='1.4'/%3E%3Ccircle cx='10' cy='7.4' r='1.4'/%3E%3Ccircle cx='13' cy='7.4' r='1.4'/%3E%3Ccircle cx='15.6' cy='9.4' r='1.4'/%3E%3C/g%3E")}`, 'paws'),
  frame('pattern', 'dots', 'Polka dots', '#F4A9BC', 0, 0.45, '#F4A9BC radial-gradient(#FFFFFF 2.2px,transparent 2.6px) 0 0/10px 10px', 'dots'),
  frame('pattern', 'stripes', 'Candy stripes', '#E2453C', 0, 0.35, 'repeating-linear-gradient(45deg,#E2453C 0 5px,#FFFFFF 5px 10px)', 'stripes'),
  frame('pattern', 'hearts', 'Little hearts', '#FFE3EA', 0, 0.5, `#FFE3EA ${svg(16, "%3Cpath d='M8 13 C2 9 3 4 6 4 C7 4 8 5 8 6 C8 5 9 4 10 4 C13 4 14 9 8 13 Z' fill='%23E2577A'/%3E")}`, 'hearts'),
  frame('pattern', 'stars', 'Stars and moon', '#24305A', 0.1, 0.45, `#24305A ${svg(22, "%3Cpath d='M6 3 l1.2 2.6 2.8.3 -2.1 1.9.6 2.8 -2.5-1.5 -2.5 1.5.6-2.8 -2.1-1.9 2.8-.3z' fill='%23F2D07A'/%3E%3Cpath d='M17 13 a4 4 0 1 0 3 6 a3 3 0 1 1 -3 -6z' fill='%23F2D07A'/%3E")}`, 'stars'),
  frame('pattern', 'gingham', 'Gingham', '#9DBBE0', 0, 0.6, 'repeating-linear-gradient(0deg,rgba(120,160,210,.55) 0 5px,transparent 5px 10px),repeating-linear-gradient(90deg,rgba(120,160,210,.55) 0 5px,#FFFFFF 5px 10px)', 'gingham'),
  frame('pattern', 'daisy', 'Daisy meadow', '#DDEBCF', 0, 0.55, `#DDEBCF ${svg(20, "%3Cg fill='%23FFFFFF'%3E%3Ccircle cx='10' cy='6.5' r='2.3'/%3E%3Ccircle cx='13.5' cy='10' r='2.3'/%3E%3Ccircle cx='10' cy='13.5' r='2.3'/%3E%3Ccircle cx='6.5' cy='10' r='2.3'/%3E%3C/g%3E%3Ccircle cx='10' cy='10' r='1.8' fill='%23EDBB3A'/%3E")}`, 'daisy'),
  frame('pattern', 'thai', 'Thai gold lai', '#8E1F22', 0.35, 0.4, `#8E1F22 ${svg(18, "%3Cpath d='M9 1 C12 5 14 7 17 9 C14 11 12 13 9 17 C6 13 4 11 1 9 C4 7 6 5 9 1 Z' fill='none' stroke='%23E8C25A' stroke-width='1.4'/%3E%3Cpath d='M9 5 C10.5 7 11 8 13 9 C11 10 10.5 11 9 13 C7.5 11 7 10 5 9 C7 8 7.5 7 9 5 Z' fill='%23E8C25A'/%3E")}`, 'thai'),
  frame('pattern', 'marble', 'White marble', '#EEECE8', 0.05, 0.2, 'linear-gradient(115deg,transparent 40%,rgba(150,150,160,.35) 42%,transparent 46%),linear-gradient(60deg,transparent 60%,rgba(150,150,160,.3) 62%,transparent 65%),linear-gradient(135deg,#FAFAF8,#E4E2DE)', 'marble'),
  frame('pattern', 'oak', 'Rustic oak', '#C1915F', 0, 0.7, 'repeating-linear-gradient(90deg,#C89A68 0 3px,#B9875A 3px 5px,#D3A877 5px 9px,#A8794C 9px 10px)', 'oak'),
  frame('pattern', 'rainbow', 'Rainbow', '#FBBC74', 0, 0.4, 'linear-gradient(135deg,#F28B82,#FBBC74,#FDE37A,#9BD49A,#8EC5F0,#B8A2E8)', 'rainbow'),
  frame('pattern', 'pearl', 'Pearl beads', '#EFE7DA', 0.25, 0.3, '#EFE7DA radial-gradient(circle at 35% 35%,#FFFFFF 1px,#E8DDCB 3.4px,#CDBFA8 4.2px,transparent 4.6px) 0 0/9px 9px', 'pearl'),
]

const bd = (id: string, name: string, group: BackdropGroup = 'always', on?: Backdrop['on']): Backdrop => ({ id, name, price: BACKDROP_PRICE, group, on })
const months = (...ms: number[]) => (m: number) => ms.includes(m)

/** The first one is the free default every shrine starts with. */
export const BACKDROPS: Backdrop[] = [
  bd('plain', 'Plain wood'), // the cabinet's own wood (or ivory, VIP) right across the back
  bd('midnight', 'Midnight sky'),
  bd('peach', 'Peach dawn'),
  bd('meadow', 'Meadow at dusk'),
  bd('moonwater', 'Moon on the water'),
  bd('afterrain', 'After the rain'),
  bd('seasunset', 'Sea at sunset'),
  bd('pines', 'Light through pines'),
  bd('heaven', 'Warm heaven light'),
  bd('cloudy', 'Cotton clouds'),
  bd('aurora', 'Dancing aurora'),
  bd('galaxy', 'Swirl of stars'),
  bd('sakura', 'Sakura breeze'),
  bd('lavender', 'Lavender haze'),
  bd('autumn', 'Autumn leaves'),
  bd('deepsea', 'Deep blue sea'),
  bd('hearts', 'Paper hearts'),
  bd('paws', 'Paw print paper'),
  bd('bamboo', 'Bamboo mist'),
  bd('mountainlake', 'Mountain lake at dawn'),
  bd('milkyway', 'Milky Way'),
  bd('riceterraces', 'Rice terraces'),
  bd('fireflies', 'Firefly forest'),
  bd('mistymountains', 'Misty mountains'),
  bd('waterfall', 'Jungle waterfall'),
  bd('wildflowers', 'Wildflower hills'),
  bd('lotussunset', 'Lotus pond at sunset'),
  bd('rainbowbridge', 'Rainbow bridge'),
  bd('templedusk', 'Temple at dusk'),
  bd('beachpalms', 'Palm beach sunset'),
  bd('tulipfields', 'Tulip fields'),
  bd('fireplace', 'Cosy fireplace'),
  bd('koipond', 'Koi pond'),
  bd('lighthouse', 'Lighthouse at dusk'),
  bd('desertstars', 'Desert under the stars'),
  bd('zengarden', 'Zen garden in autumn'),
  bd('balloons', 'Balloons at sunrise'),
  bd('festive', 'Festive garland', 'festival', months(11, 12, 1)),
  bd('songkran', 'Songkran splash', 'festival', months(4)),
  bd('loykrathong', 'Loy Krathong night', 'festival', months(11)),
  bd('lunarnewyear', 'Lunar New Year lanterns', 'festival', (m, d) => (m === 1 && d >= 15) || m === 2),
  bd('midautumn', 'Mid-Autumn moon', 'festival', months(9)),
  bd('halloween', 'Gentle Halloween', 'festival', months(10)),
  bd('nyfireworks', 'New Year fireworks', 'festival', (m, d) => (m === 12 && d >= 26) || (m === 1 && d <= 15)),
  bd('rosepetals', 'Rose petals', 'festival', (m, d) => m === 2 && d <= 14),
  bd('snownight', 'Snowy night', 'season', months(11, 12, 1)),
  bd('spring', 'Spring blossoms', 'season', months(3, 4, 5)),
  bd('summer', 'Summer sunflowers', 'season', months(6, 7, 8)),
  bd('rainy', 'Rainy season lotus pond', 'season', months(7, 8, 9, 10)),
  bd('winterforest', 'Winter forest', 'season', months(12, 1, 2)),
]

export const frameById = (id?: string | null) => FRAMES.find(f => f.id === id) ?? FRAMES[0]
export const backdropById = (id?: string | null) => BACKDROPS.find(b => b.id === id) ?? BACKDROPS[0]

/** Backdrops on offer on this date (the free default isn't sold; festivals and seasons come and go). */
export const backdropsFor = (date = new Date()) =>
  BACKDROPS.filter(b => b.id !== DEFAULT_BACKDROP && (!b.on || b.on(date.getMonth() + 1, date.getDate())))
