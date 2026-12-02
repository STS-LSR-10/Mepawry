// scripts/check-slug.ts — Checks shrine addresses made from names (npx tsx scripts/check-slug.ts).
import assert from 'node:assert'
import { decodeSlug, firstFreeSlug, slugBase } from '../lib/utils'

assert.equal(slugBase('Bella'), 'bella')
assert.equal(slugBase('ขาขาว', 'Khao Khao'), 'khao-khao')
assert.equal(slugBase('ขาขาว'), 'ขาขาว')
assert.equal(slugBase('ข้าว สวย!'), 'ข้าว-สวย')
assert.equal(slugBase('  ', null), 'pet')
assert.equal(slugBase("Mr. O'Malley"), 'mr-o-malley')
assert.equal(firstFreeSlug('bella', []), 'bella')
assert.equal(firstFreeSlug('bella', ['bella', 'bella-2']), 'bella-3')
assert.equal(firstFreeSlug('hall', []), 'hall-2')
assert.equal(decodeSlug(encodeURIComponent('ขาขาว')), 'ขาขาว')
assert.equal(decodeSlug('Bella'), 'bella')
console.log('slug ok')
