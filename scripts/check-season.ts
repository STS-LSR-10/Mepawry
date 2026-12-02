// scripts/check-season.ts — Checks which look the plaza gets (npx tsx scripts/check-season.ts).
import assert from 'node:assert'
import { plazaSeason } from '../lib/season'

assert.equal(plazaSeason('auto', new Date(2026, 11, 1)), 'winter')
assert.equal(plazaSeason('auto', new Date(2026, 11, 31, 23, 59)), 'winter')
assert.equal(plazaSeason('auto', new Date(2027, 0, 1)), 'garden')
assert.equal(plazaSeason('auto', new Date(2026, 10, 30)), 'garden')
assert.equal(plazaSeason('winter', new Date(2026, 5, 1)), 'winter')
assert.equal(plazaSeason('garden', new Date(2026, 11, 25)), 'garden')
console.log('season ok')
