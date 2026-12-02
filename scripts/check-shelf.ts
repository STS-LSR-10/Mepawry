// scripts/check-shelf.ts — Checks where gifts stand in the cabinet (npx tsx scripts/check-shelf.ts).
import assert from 'node:assert'
import { GIFTS, placeOf, shelfLayout } from '../lib/gifts'

const small = GIFTS.filter(g => placeOf(g.id) === 's').map(g => g.id)
const medium = GIFTS.filter(g => placeOf(g.id) === 'm').map(g => g.id)
const large = GIFTS.filter(g => placeOf(g.id) === 'l').map(g => g.id)

// free or bought doesn't matter: a bought medium gift and a free small one share a shelf
let l = shelfLayout(['present', 'cookie'], false)
assert.deepEqual(l.shelves[0].items.map(i => i[0]), ['present', 'cookie'])
// a shelf holds 3 small, or 2 medium, or 1 medium + 1 small
l = shelfLayout(small.slice(0, 4), false)
assert.equal(l.shelves[0].items.length, 3); assert.equal(l.shelves[1].items.length, 1)
l = shelfLayout(medium.slice(0, 3), false)
assert.equal(l.shelves[0].items.length, 2); assert.equal(l.shelves[1].items.length, 1)
// large gifts stand on the floor (1 a side, 2 on a VIP), extra ones go up on a shelf
l = shelfLayout(large.slice(0, 3), false)
assert.equal(l.floor.length, 2); assert.equal(l.shelves[0].items[0][0], large[2])
assert.equal(shelfLayout(large.slice(0, 4), true).floor.length, 4)
// the wreath hangs at the top, the stocking hangs from a shelf (taking a floor slot)
l = shelfLayout(['wreath', 'stocking'], true)
assert.equal(l.top?.[0], 'wreath'); assert.equal(l.floor[0].hang, true)
// shelves full (2 × 2 sides × 3 small = 12): the next ones stand behind the name plate (2 spots, 3 on a VIP)
l = shelfLayout(small.slice(0, 14), false)
assert.deepEqual(l.back.map(b => b.id), small.slice(12, 14)); assert.equal(l.hidden.length, 0)
assert.equal(shelfLayout(small.slice(0, 21), true).back.length, 3)
// full: shelves and the spots behind the plate taken — no room for a new kind, but one already there counts up
assert.equal(shelfLayout(small.slice(0, 14), false).fullFor(small[20]), true)
assert.equal(shelfLayout(small.slice(0, 14), false).fullFor(small[0]), false)
assert.equal(shelfLayout(small.slice(0, 13), false).fullFor(small[20]), false)
assert.equal(shelfLayout(small.slice(0, 14), false).fullFor(large[0]), false) // the floor is still free
// the wreath only fits its one spot at the top
assert.equal(shelfLayout(['wreath', ...small.slice(0, 14)], false).fullFor('wreath'), false)
console.log('shelf ok')
