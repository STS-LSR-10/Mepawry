// lib/gifts.ts — The little gifts visitors can leave at a shrine. Shared by the picker (client) and the API (server).

export type GiftCategory = 'food' | 'toys' | 'little' | 'special'

export interface Gift {
  id: string
  emoji: string
  name: string
  category: GiftCategory
  /** Special gifts cost money (THB); the rest are free, one every FREE_GIFT_COOLDOWN_DAYS. */
  price?: number
  /** Special gifts that only show in their season. */
  season?: Season
  /** A picture (under /public) for gifts no emoji draws well; the emoji stands in where a picture can't go. */
  img?: string
}

export type Season = 'christmas' | 'newyear'

/** Seasonal specials, in the order the picker lists them. `on` gets month 1–12 and day of month. */
export const SEASONS: { id: Season; emoji: string; label: string; on: (m: number, d: number) => boolean }[] = [
  { id: 'christmas', emoji: '🎄', label: 'Christmas', on: m => m === 11 || m === 12 },
  { id: 'newyear', emoji: '🎆', label: 'New Year', on: (m, d) => (m === 12 && d >= 26) || (m === 1 && d <= 15) },
]

export const FREE_GIFT_COOLDOWN_DAYS = 3
export const FREE_GIFT_SHOWS_DAYS = 7
export const SPECIAL_GIFT_SHOWS_DAYS = 30

export const CATEGORIES: { id: GiftCategory; emoji: string; label: string; hint: string }[] = [
  { id: 'food', emoji: '🍪', label: 'Snacks', hint: 'Their favourite things to eat' },
  { id: 'toys', emoji: '🎾', label: 'Toys', hint: 'Something to play with' },
  { id: 'little', emoji: '🦋', label: 'Keepsakes', hint: 'Small things that say “I remember you”' },
  { id: 'special', emoji: '✨', label: 'Special', hint: `Stay by their shrine for ${SPECIAL_GIFT_SHOWS_DAYS} days with your name` },
]

const g = (category: GiftCategory, list: [string, string, string, number?, Season?, string?][]): Gift[] =>
  list.map(([id, emoji, name, price, season, img]) => ({ id, emoji, name, category, price, season, img }))

const XMAS = 'christmas', NY = 'newyear'

export const GIFTS: Gift[] = [
  ...g('food', [
    ['treat', '🦴', 'A crunchy treat'], ['bowl', '🥣', 'A full bowl'], ['fish', '🐟', 'A little fish'],
  ]),
  { id: 'sweetfish', emoji: '🐟', name: 'Sweet dried fish', category: 'food', img: '/gifts/sweet-fish.svg' }, // ปลาหวาน
  ...g('food', [
    ['cheese', '🧀', 'A bit of cheese'], ['cookie', '🍪', 'A cookie'], ['carrot', '🥕', 'A carrot'],
    ['milk', '🥛', 'Warm milk'], ['cupcake', '🧁', 'A cupcake'], ['icecream', '🍦', 'An ice cream'],
    ['apple', '🍎', 'An apple'], ['strawberry', '🍓', 'Strawberries'], ['chicken', '🍗', 'Roast chicken'],
    ['egg', '🥚', 'A boiled egg'], ['sushi', '🍣', 'Some sushi'], ['pancakes', '🥞', 'Pancakes'],
    ['banana', '🍌', 'A banana'], ['watermelon', '🍉', 'Watermelon'], ['honey', '🍯', 'A pot of honey'],
    ['cake', '🎂', 'A birthday cake'], ['sausage', '🌭', 'A sausage'],
    // for every kind of pet, not just cats and dogs (emoji old enough to draw on older phones)
    ['corn', '🌽', 'Corn on the cob'], ['greens', '🥬', 'Fresh greens'], ['hay', '🌾', 'A bundle of hay'],
    ['peanuts', '🥜', 'Some peanuts'], ['worms', '🐛', 'Mealworms'], ['shrimp', '🦐', 'A little shrimp'],
    ['cucumber', '🥒', 'Cucumber slices'], ['blueberries', '🫐', 'Blueberries'], ['sweetpotato', '🍠', 'A sweet potato'],
    ['pear', '🍐', 'A juicy pear'],
  ]),
  ...g('toys', [
    ['ball', '🎾', 'A tennis ball'], ['teddy', '🧸', 'A teddy bear'], ['yarn', '🧶', 'A ball of yarn'],
    ['mouse', '🐭', 'A toy mouse'], ['duck', '🦆', 'A rubber duck'], ['frisbee', '🥏', 'A frisbee'],
    ['feather', '🪶', 'A feather wand'], ['kite', '🪁', 'A kite'], ['box', '📦', 'A cardboard box'],
    ['stick', '🪵', 'The perfect stick'], ['yoyo', '🪀', 'A yo-yo'],
    // for every kind of pet, not just cats and dogs (emoji old enough to draw on older phones)
    ['soccer', '⚽', 'A soccer ball'], ['rope', '🪢', 'A rope toy'], ['blanket', '🧣', 'A comfort blanket', undefined, undefined, '/gifts/comfort-blanket.svg'], // ผ้าเน่า
    ['mirror', '🪞', 'A little mirror'], ['ladder', '🪜', 'A little ladder'], ['castle', '🏰', 'A castle to hide in'],
    ['leaves', '🍂', 'A pile of leaves'], ['tube', '🧻', 'A paper tube'], ['bath', '🛁', 'A splash bath'],
    ['basket', '🧺', 'A wicker basket'],
  ]),
  ...g('little', [
    ['stone', '🪨', 'A smooth stone'], ['butterfly', '🦋', 'A butterfly'], ['ribbon', '🎀', 'A ribbon'],
    ['bed', '🛏️', 'A soft bed'], ['lantern', '🏮', 'A paper lantern'], ['plant', '🪴', 'A little plant'],
    ['books', '📚', 'Bedtime stories'], ['nightlight', '💡', 'A night light'], ['tea', '🍵', 'A cup of tea'],
    ['clover', '🍀', 'A lucky clover'], ['shell', '🐚', 'A seashell'], ['mushroom', '🍄', 'A tiny mushroom'],
  ]),
  ...g('special', [
    ['tree', '🎄', 'A little Christmas tree', 45, XMAS], ['snowman', '⛄', 'A snowman', 45, XMAS],
    ['reindeer', '🦌', 'A reindeer', 45, XMAS], ['present', '🎁', 'A wrapped present', 35, XMAS],
    ['snowflake', '❄️', 'A snowflake', 35, XMAS], ['candycane', '🍬', 'A candy cane', 35, XMAS],
    ['wreath', '🎄', 'A Christmas wreath', 45, XMAS, '/gifts/wreath.svg'], ['stocking', '🧦', 'A Christmas stocking', 35, XMAS, '/gifts/stocking.svg'],
    ['bells', '🔔', 'Jingle bells', 35, XMAS], ['scarf', '🧣', 'A warm scarf', 35, XMAS],
    ['cocoa', '☕', 'Hot cocoa', 35, XMAS], ['sleigh', '🛷', 'Santa’s sleigh', 45, XMAS],
    ['fireworks', '🎆', 'New Year fireworks', 45, NY], ['sparklers', '🎇', 'Sparklers', 35, NY],
    ['popper', '🎉', 'A party popper', 35, NY], ['confetti', '🎊', 'Confetti', 35, NY],
    ['kadomatsu', '🎍', 'New Year pine', 45, NY], ['angpao', '🧧', 'A lucky red envelope', 35, NY],
    ['roses', '🌹', 'Red roses', 35], ['sunflowers', '🌻', 'Sunflowers', 35], ['tulips', '🌷', 'Pink tulips', 35],
    ['bouquet', '💐', 'A bouquet', 35], ['rainbow', '🌈', 'A rainbow bridge', 45], ['star', '⭐', 'A guiding star', 45],
    ['moon', '🌙', 'A crescent moon', 45], ['halo', '😇', 'A golden halo', 45], ['crown', '👑', 'A little crown', 45],
    ['sparkles', '✨', 'Fairy lights', 45], ['dove', '🕊️', 'A white dove', 45], ['heart', '💖', 'A glowing heart', 45],
    ['lotus', '🪷', 'A lotus', 35], ['wings', '😇', 'Angel wings', 45, undefined, '/gifts/angel-wings.svg'],
    ['shootingstar', '🌠', 'A shooting star', 45], ['windchime', '🎐', 'A wind chime', 35],
    ['balloons', '🎈', 'Balloons', 35], ['daisies', '🌼', 'Daisies', 35],
    ['jasmine', '💮', 'A jasmine garland', 35], ['elephant', '🐘', 'A lucky elephant', 45],
    ['collar', '🏅', 'A golden name tag', 45], ['musicbox', '🎶', 'A music box', 45],
    ['snowglobe', '🔮', 'A snow globe', 45], ['cranes', '🦢', 'Paper cranes', 35],
    ['bubbletea', '🧋', 'Bubble tea', 35], ['blossom', '🌸', 'A cherry blossom branch', 45],
    ['skylantern', '🏮', 'A wish lantern', 35], ['trophy', '🏆', 'Best friend trophy', 45],
  ]),
]

export const giftById = (id: string) => GIFTS.find(x => x.id === id)

/** Gifts on offer on this date (seasonal specials come and go). */
export const giftsFor = (category: GiftCategory, date = new Date()) =>
  GIFTS.filter(x => x.category === category && (!x.season || SEASONS.find(s => s.id === x.season)!.on(date.getMonth() + 1, date.getDate())))

/** A gift someone left, as the API returns it. */
export interface LeftGift {
  id: string
  item: string
  visitor_name: string
  created_at: string
}

/** Where a gift stands in the cabinet, by its real size: small ones 3 to a shelf, medium 2 to a shelf, large on the
 *  floor beside the portrait, the wreath hung over the portrait, the stocking hung under a shelf; when the shelves are
 *  full, small and medium ones stand on the floor behind the name plate. Free or bought doesn't matter. */
export type GiftPlace = 's' | 'm' | 'l' | 'top' | 'hang'
const PLACE: Record<string, GiftPlace> = {
  ...Object.fromEntries(['tree', 'snowman', 'reindeer', 'sleigh', 'kadomatsu', 'blossom', 'bouquet', 'roses', 'sunflowers', 'tulips', 'daisies', 'balloons', 'lotus'].map(id => [id, 'l'])),
  ...Object.fromEntries(['jasmine', 'elephant', 'musicbox', 'snowglobe', 'cranes', 'skylantern', 'trophy', 'cake', 'chicken', 'watermelon', 'pancakes', 'bowl', 'honey', 'teddy', 'box', 'bed', 'kite', 'castle', 'bath', 'basket', 'ladder', 'hay', 'lantern', 'books', 'frisbee',
    'present', 'bells', 'scarf', 'cocoa', 'snowflake', 'candycane', 'fireworks', 'sparklers', 'popper', 'confetti', 'angpao',
    'rainbow', 'star', 'moon', 'halo', 'crown', 'sparkles', 'dove', 'heart', 'wings', 'shootingstar', 'windchime'].map(id => [id, 'm'])),
  wreath: 'top', stocking: 'hang',
}
export const placeOf = (id: string): GiftPlace => PLACE[id] ?? 's'
/** How much of a shelf a gift takes: a shelf holds 3 small or 2 medium. */
const WIDTH = { s: 1, m: 1.5 } as const

type Kind = [id: string, count: number]
export interface ShelfLayout {
  /** shelves top first, each side: left then right */
  shelves: { side: -1 | 1; row: number; items: (readonly [string, number, 's' | 'm'])[] }[]
  /** on the floor beside the portrait: slot 0 nearest the portrait; hung ones hang from the lowest shelf over that slot */
  floor: { side: -1 | 1; slot: number; id: string; n: number; hang: boolean }[]
  /** on the floor behind the name plate, left to right */
  back: { slot: number; id: string; n: number }[]
  top: Kind | null
  /** kinds left over: no room for them (only when a bought gift arrives after the shrine filled up) */
  hidden: Kind[]
  /** There's no room left for `id` (a kind already there just counts up, so it always fits). */
  fullFor: (id: string) => boolean
}

/** Which gift kinds stand where in a shrine's cabinet, newest kinds first, with how many of each were left. */
export function shelfLayout(items: string[], vip: boolean): ShelfLayout {
  const kinds = [...items.reduce((m, id) => m.set(id, (m.get(id) ?? 0) + 1), new Map<string, number>())]
  const rows = vip ? 3 : 2, perSide = vip ? 2 : 1
  const shelves: ShelfLayout['shelves'] = Array.from({ length: rows * 2 }, (_, i) => ({ side: i % 2 ? 1 : -1, row: i >> 1, items: [] }))
  const room = shelves.map(() => 3)
  // floor slots, inner ones first (right side first: the candle side is less crowded)
  const slots = Array.from({ length: perSide }, (_, slot) => [1, -1].map(side => ({ side: side as -1 | 1, slot }))).flat()
  const floor: ShelfLayout['floor'] = [], back: ShelfLayout['back'] = [], hidden: Kind[] = []
  const backSlots = vip ? 3 : 2
  let top: Kind | null = null
  const shelve = ([id, n]: Kind, w: 's' | 'm') => {
    const i = room.findIndex(r => r >= WIDTH[w])
    if (i < 0) return false
    room[i] -= WIDTH[w]; shelves[i].items.push([id, n, w]); return true
  }
  for (const k of kinds) {
    const p = placeOf(k[0])
    if (p === 'top' && !top) { top = k; continue }
    if (p === 'l' || p === 'hang') {
      // a hung stocking takes an outer slot (it hangs by the wall), large gifts the inner ones first
      const at = p === 'hang' ? slots.length - 1 : 0
      if (slots.length) { const s = slots.splice(at, 1)[0]; floor.push({ ...s, id: k[0], n: k[1], hang: p === 'hang' }); continue }
    }
    if (shelve(k, p === 's' ? 's' : 'm')) continue
    if (p !== 'top' && back.length < backSlots) { back.push({ slot: back.length, id: k[0], n: k[1] }); continue }
    hidden.push(k)
  }
  return {
    shelves, floor, back, top, hidden,
    fullFor: id => !kinds.some(([k]) => k === id) && shelfLayout([id, ...items], vip).hidden.length > 0,
  }
}
