import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeMessage } from '../lib/risk-engine.ts'

const cases = [
  { name: 'college announcement', text: 'The college library will be closed on Friday for maintenance.', level: 'UNCERTAIN', include: [], exclude: ['impersonation', 'financial-info', 'credentials', 'urgency'] },
  { name: 'bank reference without request', text: 'The bank branch will be closed on Monday for a public holiday.', level: 'UNCERTAIN', include: [], exclude: ['impersonation', 'financial-info'] },
  { name: 'normal job application', text: 'I am applying for the marketing position listed on your official careers page.', level: 'UNCERTAIN', include: [], exclude: ['job', 'impersonation', 'financial-info'] },
  { name: 'normal delivery notice', text: 'Your package was delivered to the front desk this afternoon.', level: 'UNCERTAIN', include: [], exclude: ['phishing', 'impersonation'] },
  { name: 'urgent OTP request', text: 'Urgent: send your OTP immediately to keep your account active.', level: 'MEDIUM', include: ['credentials', 'urgency'], exclude: ['impersonation'] },
  { name: 'suspicious payment request', text: 'Pay a registration fee of ₹500 today to receive your offer.', level: 'MEDIUM', include: ['advance-payment'], exclude: ['impersonation'] },
  { name: 'fake bank impersonation', text: 'I am calling from SBI security department. Verify your account at https://secure-login.example.com now.', level: 'MEDIUM', include: ['impersonation', 'phishing'], exclude: [] },
  { name: 'credential harvesting', text: 'Click the link and enter your password and PIN to verify your account.', level: 'MEDIUM', include: ['credentials', 'phishing'], exclude: [] },
  { name: 'shortened URL', text: 'Open https://bit.ly/claim-now to continue.', level: 'LOW', include: ['phishing', 'short-link'], exclude: ['impersonation'] },
  { name: 'immediate transfer', text: 'Act now and transfer money to this account within 10 minutes.', level: 'MEDIUM', include: ['advance-payment', 'urgency'], exclude: ['impersonation'] },
  { name: 'salary processing bank details', text: 'Please submit your bank details for salary processing.', level: 'LOW', include: ['financial-info'], exclude: ['impersonation'] },
  { name: 'customer support reference', text: 'Contact customer support if you have questions.', level: 'UNCERTAIN', include: [], exclude: ['impersonation'] },
  { name: 'government scholarship', text: 'The government scholarship application is open.', level: 'UNCERTAIN', include: [], exclude: ['impersonation'] },
  { name: 'recruiter position reference', text: 'I am applying for a recruiter position.', level: 'UNCERTAIN', include: [], exclude: ['job', 'impersonation'] },
] as const

test('risk engine regression cases', () => {
  for (const scenario of cases) {
    const result = analyzeMessage(scenario.text)
    const keys = new Set(result.indicators.map((indicator) => indicator.key))
    assert.equal(result.riskLevel, scenario.level, scenario.name)
    for (const key of scenario.include) assert.ok(keys.has(key), `${scenario.name} should include ${key}`)
    for (const key of scenario.exclude) assert.ok(!keys.has(key), `${scenario.name} should not include ${key}`)
  }
})

test('risk score is heuristic and synonymous signals do not all stack', () => {
  const result = analyzeMessage('Urgent, act now: send your OTP immediately to verify your account.')
  assert.match(result.summary, /not a probability/i)
  assert.equal(result.score, 70)
})

test('attack chain only contains evidenced stages', () => {
  const result = analyzeMessage('The college library will be closed on Friday.')
  assert.deepEqual(result.attackChainStages, [])
})
