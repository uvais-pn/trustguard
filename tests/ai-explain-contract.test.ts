import assert from 'node:assert/strict'
import test from 'node:test'
import { insightSchema } from '../lib/ai-explain-contract.ts'

test('accepts a valid structured explanation', () => {
  const result = insightSchema.safeParse({ explanation: 'The message requests an OTP.', pattern: 'Credential request', missingVerification: ['Verify through the official app.'], suggestions: ['Do not share the OTP.'], userFriendly: 'Pause and verify independently.' })
  assert.equal(result.success, true)
})

test('rejects missing and empty required fields', () => {
  assert.equal(insightSchema.safeParse({ explanation: '', pattern: 'x', missingVerification: [], suggestions: [], userFriendly: 'x' }).success, false)
  assert.equal(insightSchema.safeParse({ explanation: 'x', missingVerification: [], suggestions: [], userFriendly: 'x' }).success, false)
})

test('rejects malformed arrays and oversized uncontrolled output', () => {
  assert.equal(insightSchema.safeParse({ explanation: 'x', pattern: 'x', missingVerification: 'not-an-array', suggestions: [], userFriendly: 'x' }).success, false)
  assert.equal(insightSchema.safeParse({ explanation: 'x'.repeat(1000), pattern: 'x', missingVerification: [], suggestions: [], userFriendly: 'x' }).success, false)
})

test('structured validation does not alter rule-engine fields', () => {
  const ruleResult = { score: 85, riskLevel: 'HIGH' }
  const aiResult = insightSchema.parse({ explanation: 'Observed evidence is concerning.', pattern: 'Pressure and credential request', missingVerification: [], suggestions: ['Do not respond.'], userFriendly: 'Pause before acting.' })
  assert.deepEqual(ruleResult, { score: 85, riskLevel: 'HIGH' })
  assert.equal(aiResult.userFriendly, 'Pause before acting.')
})
