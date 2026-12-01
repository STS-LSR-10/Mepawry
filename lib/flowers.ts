// lib/flowers.ts — The kinds of flower a visitor can put in a shrine's vase (one a day). Shared by the picker,
// the API and the vase, which colours each bloom by its kind.

export interface Flower {
  id: string
  emoji: string
  name: string
  /** petal colour in the vase */
  petal: string
  /** the bloom's middle */
  center: string
  /** CSS filter for the emoji, for a colour no emoji comes in */
  tint?: string
}

export const FLOWERS: Flower[] = [
  { id: 'rose', emoji: '🌹', name: 'Rose', petal: '#D9475C', center: '#9E2236' },
  { id: 'sakura', emoji: '🌸', name: 'Cherry blossom', petal: '#F6C3CF', center: '#D7788F' },
  { id: 'whiterose', emoji: '🌹', tint: 'grayscale(1) brightness(2.4) contrast(0.85) sepia(0.15)', name: 'White rose', petal: '#FFF7EE', center: '#E9DCC4' },
  { id: 'tulip', emoji: '🌷', name: 'Tulip', petal: '#F08AA8', center: '#C2476A' },
  { id: 'sunflower', emoji: '🌻', name: 'Sunflower', petal: '#F7C531', center: '#6B4220' },
  { id: 'marigold', emoji: '🏵️', name: 'Marigold', petal: '#F39A2B', center: '#C8641A' },
  { id: 'lavender', emoji: '🪻', name: 'Lavender', petal: '#A98BD9', center: '#7A5BB0' },
  { id: 'daisy', emoji: '🌼', name: 'Daisy', petal: '#FFFDF6', center: '#F2B630' },
  { id: 'hibiscus', emoji: '🌺', name: 'Hibiscus', petal: '#E8566E', center: '#F2C14E' },
]

export const flowerById = (id: string | null | undefined) => FLOWERS.find(f => f.id === id)
