import test from 'node:test'
import assert from 'node:assert/strict'
import { aggregateScamIntelligence } from '../lib/scam-intelligence.ts'
import { analyzeMessage } from '../lib/risk-engine.ts'

const incident = (text: string) => analyzeMessage(text)

test('empty history is explicit and contains no fabricated values', () => {
  const result = aggregateScamIntelligence([])
  assert.equal(result.totalAnalyzed, 0)
  assert.equal(result.sampleState, 'empty')
  assert.equal(result.categories.length, 0)
  assert.match(result.summary, /No local intelligence yet/i)
})

test('one incident is limited local data', () => {
  const result = aggregateScamIntelligence([incident('Send your OTP immediately to verify your account.')])
  assert.equal(result.totalAnalyzed, 1)
  assert.equal(result.sampleState, 'limited')
  assert.equal(result.requestPatterns.find((item) => item.key === 'otp')?.count, 1)
})

test('categories, indicators, requests, and stages aggregate by stable keys', () => {
  const incidents = [
    incident('Urgent: send your OTP immediately to verify your account.'),
    incident('Urgent: send your OTP immediately to verify your account.'),
    incident('Pay a registration fee today to receive your offer.'),
    incident('I am calling from SBI security department. Verify at https://secure.example.com now.'),
    incident('Click https://bit.ly/claim-now and enter your password.'),
  ]
  const result = aggregateScamIntelligence(incidents)
  assert.equal(result.sampleState, 'sufficient')
  assert.equal(result.requestPatterns.find((item) => item.key === 'otp')?.count, 2)
  assert.equal(result.indicators.find((item) => item.key === 'credentials')?.count, 3)
  assert.ok(result.attackChainStages.some((item) => item.key === 'PRESSURE'))
  assert.ok(!Object.keys(result).some((key) => key.toLowerCase().includes('tactic')))
})

test('incidents without attack-chain stages do not create stage values', () => {
  const result = aggregateScamIntelligence([incident('The college library is closed on Friday.')])
  assert.deepEqual(result.attackChainStages, [])
})

test('clear/reset is represented by recalculating empty input', () => {
  const populated = aggregateScamIntelligence([incident('Pay a registration fee today.')])
  const cleared = aggregateScamIntelligence([])
  assert.equal(populated.totalAnalyzed, 1)
  assert.equal(cleared.totalAnalyzed, 0)
  assert.equal(cleared.highRiskIncidents, 0)
})
