import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeMessage } from '../lib/risk-engine.ts'
import { patternEvidence, recognizeLocalPatterns } from '../lib/pattern-recognition.ts'

const incident = (text: string) => analyzeMessage(text)
const repeated = (text: string, count: number) => Array.from({ length: count }, () => incident(text))

test('empty and insufficient history do not produce patterns', () => {
  assert.equal(recognizeLocalPatterns([]).sampleState, 'empty')
  assert.equal(recognizeLocalPatterns(repeated('Send your OTP immediately.', 4)).singleFeatures.length, 0)
})

test('repeated features and categories are counted with evidence', () => {
  const result = recognizeLocalPatterns([
    ...repeated('Send your OTP immediately.', 3),
    ...repeated('Pay a registration fee today for this work-from-home job offer.', 2),
  ])
  const otp = result.singleFeatures.find((pattern) => pattern.key === 'otp')
  assert.equal(otp?.count, 3)
  assert.equal(otp?.percentage, 60)
  assert.equal(patternEvidence(otp!), '3 of 5 incidents (60%)')
  assert.ok(result.singleFeatures.some((pattern) => pattern.label === 'Recruitment'))
})

test('combinations require both features and repeated support', () => {
  const result = recognizeLocalPatterns([
    ...repeated('Urgent: pay a registration fee today.', 2),
    ...repeated('Urgent: send your OTP immediately.', 2),
    incident('Your library book is due tomorrow.'),
  ])
  assert.equal(result.combinations.find((pattern) => pattern.key === 'urgency+payment')?.count, 2)
  assert.equal(result.combinations.find((pattern) => pattern.key === 'urgency+otp')?.count, 2)
  assert.equal(result.combinations.find((pattern) => pattern.key === 'link+credentials'), undefined)
})

test('repeated attack-chain sequences are reported without tactic or campaign claims', () => {
  const result = recognizeLocalPatterns(repeated('This is your bank security team. Your bank account will be blocked today. Verify at https://bit.ly/account and send your OTP.', 2).concat(repeated('The college library is open tomorrow.', 3)))
  assert.equal(result.sequences[0]?.label, 'CONTACT→TRUST→PRESSURE→REQUEST')
  assert.ok(!JSON.stringify(result).toLowerCase().includes('campaign'))
  assert.ok(!JSON.stringify(result).toLowerCase().includes('attacker'))
})

test('different incidents without recurring characteristics remain empty', () => {
  const result = recognizeLocalPatterns([
    incident('The weather is sunny.'), incident('The library closes at five.'), incident('Meeting moved to Monday.'), incident('Dinner is ready.'), incident('Class starts at nine.'),
  ])
  assert.deepEqual(result.singleFeatures, [])
  assert.deepEqual(result.combinations, [])
})

test('history clear is represented by recalculating empty input', () => {
  assert.equal(recognizeLocalPatterns([]).totalAnalyzed, 0)
})
