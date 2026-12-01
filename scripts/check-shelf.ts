// scripts/check-shelf.ts — Checks the gift shelf rule (npx tsx scripts/check-shelf.ts).
import assert from 'node:assert'
import { GIFTS, shelfLayout } from '../lib/gifts'

const free = GIFTS.filter(g => !g.price).map(g => g.id), paid = GIFTS.filter(g => g.price).map(g => g.id)
// nothing bought: free gifts fill the left, then the right, 3 a shelf
let l = shelfLayout(free.slice(0, 8), 2)
assert.equal(l.left.length, 6); assert.equal(l.right.length, 2); assert.equal(l.rightPaid, false)
// something bought: the right side is for bought gifts only
l = shelfLayout([paid[0], ...free.slice(0, 8)], 2)
assert.equal(l.left.length, 6); assert.deepEqual(l.right.map(k => k[0]), [paid[0]]); assert.equal(l.rightPaid, true)
// full: a new kind would push one off; one already there just counts up
assert.equal(shelfLayout(free.slice(0, 12), 2).fullFor(free[20]), true)
assert.equal(shelfLayout(free.slice(0, 12), 2).fullFor(free[0]), false)
assert.equal(shelfLayout(free.slice(0, 11), 2).fullFor(free[20]), false)
assert.equal(shelfLayout(paid.slice(0, 4), 2).fullFor(paid[5]), true)
assert.equal(shelfLayout([paid[0], ...free.slice(0, 6)], 2).fullFor(free[20]), true)
console.log('shelf ok')
