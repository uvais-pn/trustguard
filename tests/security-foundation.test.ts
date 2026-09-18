import assert from 'node:assert/strict'
import test from 'node:test'
import { analyzeMessage, extractUrlDetails } from '../lib/risk-engine.ts'
import { ATTACK_CLASSIFICATIONS, IP_SPOOFING_BOUNDARY, RISK_SCORE_DEFINITION, SECURITY_CAPABILITY_MATRIX, SUPPORTED_CAPABILITIES, TRUST_MODEL, UNSUPPORTED_CAPABILITIES, canClaimNetworkAttack, capabilityStatus, isNetworkClaimUnsupported, isHeuristicRiskScore } from '../lib/security-foundation.ts'

test('IP-address URLs are structural URL observations, not IP spoofing', () => {
  const result = analyzeMessage('Review http://192.168.1.10/login')
  assert.equal(extractUrlDetails('http://192.168.1.10/login')[0]?.ipAddress, true)
  assert.equal(isNetworkClaimUnsupported('IP spoofing detected'), true)
  assert.equal(canClaimNetworkAttack(), false)
  assert.equal(result.transparency.observedEvidence.every((item) => item.provenance === 'RULE_ENGINE'), true)
})

test('network attack claims require telemetry', () => {
  assert.equal(canClaimNetworkAttack(), false)
  assert.equal(canClaimNetworkAttack({ protocol: 'tcp', port: 443 }), true)
  assert.equal(isNetworkClaimUnsupported('MITM detected'), true)
})

test('capability matrix reports current boundaries', () => {
  assert.equal(capabilityStatus('message-phishing'), 'IMPLEMENTED')
  assert.equal(capabilityStatus('ip-spoofing'), 'NOT_IMPLEMENTED')
  assert.equal(capabilityStatus('ai-explanation'), 'PARTIALLY_IMPLEMENTED')
  assert.ok(SECURITY_CAPABILITY_MATRIX.find((item) => item.id === 'ip-spoofing')?.requiredData.includes('Network'))
  assert.equal(ATTACK_CLASSIFICATIONS.find((item) => item.id === 'NETWORK')?.currentCapability, 'No network telemetry.')
})

test('analysis provenance separates evidence, interpretation, and verification', () => {
  const result = analyzeMessage('Your account is blocked. Send your OTP immediately.')
  assert.ok(result.transparency.observedEvidence.length > 0)
  assert.ok(result.transparency.interpretation.length > 0)
  assert.equal(result.transparency.explanation.available, false)
  assert.ok(result.transparency.verification.every((item) => item.provenance === 'USER_VERIFICATION'))
  assert.equal(result.score >= 0 && result.score <= 100, true)
})

test('security foundation does not alter rule score through AI or ML', () => {
  const result = analyzeMessage('Pay a registration fee today.')
  assert.equal(result.score, 30)
  assert.equal(result.riskLevel, 'MEDIUM')
  assert.equal(result.transparency.explanation.available, false)
})

test('trust model defines heuristic uncertainty and capability boundaries', () => {
  assert.match(RISK_SCORE_DEFINITION, /not a probability/i)
  assert.equal(isHeuristicRiskScore(0), true)
  assert.equal(isHeuristicRiskScore(100), true)
  assert.equal(isHeuristicRiskScore(101), false)
  assert.match(IP_SPOOFING_BOUNDARY, /^No\./)
  assert.ok(SUPPORTED_CAPABILITIES.includes('URL structural analysis'))
  assert.ok(UNSUPPORTED_CAPABILITIES.some((item) => /IP spoofing/i.test(item)))
  assert.equal(TRUST_MODEL.noFalseAuthority.includes('guaranteed'), true)
})

test('insufficient evidence remains uncertain without fabricated confidence', () => {
  const result = analyzeMessage('Hello, see you tomorrow.')
  assert.equal(result.riskLevel, 'UNCERTAIN')
  assert.equal(result.score, 0)
  assert.match(result.summary, /not a guarantee/i)
  assert.equal(result.transparency.explanation.available, false)
})
