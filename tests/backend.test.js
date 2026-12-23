import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateBirthChartPositions, calculateDailyCard } from '../src/lib/domain.js'

test('birth chart zodiac calculation is deterministic', () => {
  assert.equal(
    calculateBirthChartPositions({ data_nascimento: '1990-03-21' }).sunSign,
    'Aries',
  )
  assert.equal(
    calculateBirthChartPositions({ data_nascimento: '1990-12-31' }).sunSign,
    'Capricornio',
  )
})

test('daily card is stable for user and local date', () => {
  const first = calculateDailyCard('user-123', '2026-12-23')
  const second = calculateDailyCard('user-123', '2026-12-23')

  assert.deepEqual(first, second)
  assert.ok(first.index >= 0 && first.index < 78)
})
