import assert from 'node:assert/strict'
import test from 'node:test'
import { categories, filterServices, services } from '../src/data/catalog.js'

test('catalog defines experiences for each planned collection', () => {
  const serviceCategories = new Set(services.map((service) => service.category))

  assert.equal(categories.length, 5)
  assert.deepEqual([...serviceCategories].sort(), categories.map((item) => item.slug).sort())
})

test('search matches titles, tags, and category filters together', () => {
  const results = filterServices(services, { query: 'iniciante', category: 'tarot' })

  assert.ok(results.length > 0)
  assert.ok(results.every((service) => service.category === 'tarot' && service.tags.includes('iniciante')))
})

test('availability filter can return an empty result without a fallback', () => {
  const results = filterServices(services, { query: 'impossível', availability: 'coming-soon' })

  assert.deepEqual(results, [])
})

test('search ignores accents in category names', () => {
  const results = filterServices(services, { query: 'oraculos' })

  assert.ok(results.length > 0)
  assert.ok(results.every((service) => service.category === 'oraculos'))
})
