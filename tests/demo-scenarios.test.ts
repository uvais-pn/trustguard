import test from 'node:test'
import assert from 'node:assert/strict'
import { demoScenarios, getDemoScenario } from '../lib/demo-scenarios.ts'
import { analyzeMessage, extractUrlDetails } from '../lib/risk-engine.ts'

test('all registered scenarios are synthetic and uniquely identified', () => {
  assert.equal(new Set(demoScenarios.map((scenario) => scenario.id)).size, demoScenarios.length)
  assert.ok(demoScenarios.every((scenario) => scenario.synthetic === true))
})

test('fake job scenario reaches the actual high-risk engine state', () => {
  const result = analyzeMessage(getDemoScenario('fake-job')!.input)
  assert.equal(result.riskLevel, 'HIGH')
  assert.ok(result.indicators.length > 0)
})

test('URL scenario exercises structural analysis without reputation claims', () => {
  const scenario = getDemoScenario('phishing-url')!
  const result = analyzeMessage(scenario.input)
  const details = extractUrlDetails(scenario.input)
  assert.equal(scenario.type, 'url')
  assert.ok(details.length > 0 || result.indicators.length > 0)
  assert.match(scenario.notes, /reputation|DNS|domain verification/i)
})

test('OTP scenario exposes supported credential indicators', () => {
  const result = analyzeMessage(getDemoScenario('otp-scam')!.input)
  assert.ok(result.indicators.some((indicator) => /otp|password|credential|account/i.test(`${indicator.key} ${indicator.label} ${indicator.reason}`)))
})

test('uncertain and benign scenarios are not forced into high risk', () => {
  assert.equal(analyzeMessage(getDemoScenario('uncertain')!.input).riskLevel, 'UNCERTAIN')
  assert.notEqual(analyzeMessage(getDemoScenario('benign')!.input).riskLevel, 'HIGH')
})

test('recovery scenario is synthetic and points to existing recovery choices', () => {
  const scenario = getDemoScenario('recovery')!
  assert.equal(scenario.synthetic, true)
  assert.ok(scenario.expected.some((item) => /recovery/i.test(item)))
})
