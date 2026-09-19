import assert from 'node:assert/strict'
import test from 'node:test'
import { analyzeMessage } from '../lib/risk-engine.ts'

test('high-risk content exposes evidence-based actions', () => {
  const analysis = analyzeMessage('You are selected for a job. Pay ₹1,999 registration fee immediately and send your bank details to confirm.')
  assert.equal(analysis.riskLevel, 'HIGH')
  assert.ok(analysis.indicators.some((indicator) => indicator.key === 'advance-payment'))
  assert.ok(analysis.indicators.some((indicator) => indicator.key === 'financial-info'))
  assert.ok(analysis.action.includes('DO NOT PAY'))
  assert.ok(analysis.action.includes('DO NOT SHARE BANK DETAILS'))
  assert.match(analysis.summary, /not a probability/)
})

test('insufficient evidence remains uncertain', () => {
  const analysis = analyzeMessage('Hello, are we still meeting tomorrow?')
  assert.equal(analysis.riskLevel, 'UNCERTAIN')
  assert.match(analysis.summary, /not a probability/)
  assert.ok(analysis.verification.length > 0)
})

test('URL analysis stays structural and does not claim reputation or IP spoofing detection', () => {
  const analysis = analyzeMessage('https://bit.ly/verify-account')
  assert.ok(analysis.urls.length > 0)
  assert.ok(analysis.indicators.some((indicator) => indicator.key === 'short-link'))
  assert.ok(!analysis.summary.toLowerCase().includes('reputation'))
  assert.ok(!analysis.summary.toLowerCase().includes('ip spoofing'))
  assert.ok(analysis.verification.some((step) => /independent/i.test(step)))
})

test('AI-facing result remains rule-based evidence first', () => {
  const analysis = analyzeMessage('Your account will be blocked today. Verify your password immediately: https://example.com/login')
  assert.ok(analysis.indicators.length > 0)
  assert.ok(analysis.action.length > 0)
  assert.ok(analysis.transparency)
})
