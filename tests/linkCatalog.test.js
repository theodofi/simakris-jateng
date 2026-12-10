import test from 'node:test'
import assert from 'node:assert/strict'
import { SIMAKRIS_DATA } from '../src/data/regions.js'
import { KINERJA_LINKS } from '../src/data/kinerja.js'
import { LINK_CATALOG, normalizeLink, resolveLinks } from '../src/data/linkCatalog.js'

test('catalog covers every existing region link, Bimwin/Bimkel, and performance link', () => {
  const ids = new Set(LINK_CATALOG.map(entry => entry.id))
  assert.equal(ids.size, LINK_CATALOG.length)
  for (const [regionKey, region] of Object.entries(SIMAKRIS_DATA)) {
    for (const [group, fields] of Object.entries(region)) {
      if (group === 'name') continue
      for (const field of Object.keys(fields)) {
        assert.ok(ids.has(`region.${regionKey}.${group}.${field}`))
      }
    }
    assert.ok(ids.has(`region.${regionKey}.bimwin.bimwin`))
    assert.ok(ids.has(`region.${regionKey}.bimwin.bimkel`))
  }
  for (const [period, menus] of Object.entries(KINERJA_LINKS)) {
    for (const menu of Object.keys(menus)) assert.ok(ids.has(`kinerja.${period}.${menu}`))
  }
})

test('resolves saved links including absent groups without changing original data', () => {
  const regionKey = Object.keys(SIMAKRIS_DATA)[0]
  const original = structuredClone(SIMAKRIS_DATA)
  const resolved = resolveLinks({
    [`region.${regionKey}.obkk.objekBudaya`]: 'https://example.com/new',
    [`region.${regionKey}.bimwin.bimkel`]: 'https://example.com/bimkel',
    'kinerja.tw1.skp': 'https://example.com/skp'
  })
  assert.equal(resolved.regions[regionKey].obkk.objekBudaya, 'https://example.com/new')
  assert.equal(resolved.regions[regionKey].bimwin.bimkel, 'https://example.com/bimkel')
  assert.equal(resolved.kinerja.tw1.skp, 'https://example.com/skp')
  assert.equal(resolved.kinerja.tw2.skp, KINERJA_LINKS.tw2.skp)
  assert.deepEqual(SIMAKRIS_DATA, original)
})

test('explicit empty overrides disable a menu instead of restoring defaults', () => {
  assert.equal(resolveLinks({ 'kinerja.tw1.skp': '' }).kinerja.tw1.skp, '')
  assert.equal(resolveLinks({ 'kinerja.tw1.skp': '   ' }).kinerja.tw1.skp, '')
  assert.equal(resolveLinks({ unknown: 'javascript:alert(1)' }).kinerja.tw1.skp, KINERJA_LINKS.tw1.skp)
})

test('normalizes valid HTTPS links and rejects unsafe or malformed values', () => {
  assert.equal(normalizeLink(' https://docs.google.com/spreadsheets/d/id?usp=sharing '), 'https://docs.google.com/spreadsheets/d/id?usp=sharing')
  assert.equal(normalizeLink('  '), '')
  const maxLengthUrl = `https://example.com/${'a'.repeat(2048 - 'https://example.com/'.length)}`
  assert.equal(normalizeLink(maxLengthUrl), maxLengthUrl)
  for (const value of ['javascript:alert(1)', 'http://example.com', '/relative', 'not-a-url',
    'https://user:password@example.com', 'https://example.com/a b', `https://example.com/${'a'.repeat(2048)}`]) {
    assert.throws(() => normalizeLink(value))
  }
  assert.throws(() => resolveLinks({ 'kinerja.tw1.skp': 'javascript:alert(1)' }))
})
