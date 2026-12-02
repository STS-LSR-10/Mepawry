// lib/season.ts — Which look the central plaza has: the garden with its fountain, or the snowy Christmas plaza.
// By default it follows the date (all of December is winter); an admin can force one look from /admin.

export type SeasonMode = 'auto' | 'winter' | 'garden'
export type PlazaSeason = 'winter' | 'garden'
export const SEASON_MODES: SeasonMode[] = ['auto', 'winter', 'garden']
export const SEASON_KEY = 'plaza_season'

export const isSeasonMode = (v: unknown): v is SeasonMode => SEASON_MODES.includes(v as SeasonMode)

/** The look for this mode on this date: 'auto' is winter from 1 to 31 December (the viewer's own calendar). */
export function plazaSeason(mode: SeasonMode, now = new Date()): PlazaSeason {
  return mode === 'auto' ? (now.getMonth() === 11 ? 'winter' : 'garden') : mode
}
