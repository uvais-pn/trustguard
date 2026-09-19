import assert from 'node:assert/strict'
import test from 'node:test'
import { analyzeMessage } from '../lib/risk-engine.ts'
import { capabilityMatrix } from '../lib/capability-matrix.ts'
import { judgeQuestions } from '../lib/judge-questions.ts'

test('judge registry covers required defense categories', () => {
  for (const category of ['TRUST', 'RISK', 'DETECTION', 'NETWORK', 'AI', 'DATASET', 'ERRORS', 'VERIFICATION', 'COMPETITION', 'BUSINESS', 'PRIVACY', 'FUTURE']) assert.ok(judgeQuestions.some((item) => item.category === category))
  for (const item of judgeQuestions) {
    assert.ok(item.shortAnswer.length > 0)
    assert.ok(item.technicalAnswer.length > 0)
    assert.ok(item.limitation.length > 0)
    assert.ok(item.verificationGuidance.length > 0)
    assert.ok(item.futureExtension.length > 0)
  }
})

test('risk answers preserve heuristic semantics', () => {
  const score = judgeQuestions.find((item) => item.id === 'score')!
  assert.match(`${score.shortAnswer} ${score.technicalAnswer}`, /not an 85% probability|not.*probability/i)
  assert.match(score.limitation, /false positive|false negative/i)
  assert.doesNotMatch(score.shortAnswer, /guarantee|proof/i)
})

test('unsupported network and malware capabilities are explicit', () => {
  for (const name of ['IP spoofing detection', 'ARP spoofing detection', 'MITM detection', 'DNS spoofing detection', 'Malware and ransomware runtime analysis', 'Network intrusion detection']) assert.equal(capabilityMatrix.find((item) => item.name === name)?.status, 'NOT_SUPPORTED')
  assert.match(judgeQuestions.find((item) => item.id === 'ip-spoofing')!.technicalAnswer, /packet|network/i)
  assert.match(judgeQuestions.find((item) => item.id === 'malware')!.technicalAnswer, /runtime|sandbox/i)
  assert.doesNotMatch(judgeQuestions.find((item) => item.id === 'ip-spoofing')!.shortAnswer, /detects IP spoofing/i)
})

test('AI remains secondary and failure preserves rules', () => {
  const ai = judgeQuestions.find((item) => item.id === 'ai')!
  const failure = judgeQuestions.find((item) => item.id === 'ai-failure')!
  assert.match(ai.technicalAnswer, /optional AI explanation/i)
  assert.match(ai.limitation, /cannot establish ground truth|override evidence/i)
  assert.match(failure.technicalAnswer, /AI UNAVAILABLE.*RULE-BASED ANALYSIS SHOWN/i)
  assert.ok(analyzeMessage('Your account is blocked. Send your OTP immediately.').score > 0)
})

test('dataset, privacy, business, and future answers avoid invented claims', () => {
  assert.match(judgeQuestions.find((item) => item.id === 'dataset')!.shortAnswer, /No governed training dataset/i)
  assert.match(judgeQuestions.find((item) => item.id === 'history-training')!.shortAnswer, /not used as training data/i)
  assert.match(judgeQuestions.find((item) => item.id === 'business')!.limitation, /customers|revenue/i)
  assert.match(judgeQuestions.find((item) => item.id === 'future')!.limitation, /not implemented/i)
})

test('capability matrix contains supported and unsupported boundaries', () => {
  assert.ok(capabilityMatrix.some((item) => item.name === 'Submitted text analysis' && item.status === 'SUPPORTED'))
  assert.ok(capabilityMatrix.some((item) => item.name === 'Probability-calibrated fraud prediction' && item.status === 'NOT_SUPPORTED'))
  assert.ok(capabilityMatrix.every((item) => item.evidenceSource.length > 0))
})
