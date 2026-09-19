import assert from 'node:assert/strict'
import test from 'node:test'
import { evaluationCases, evaluateUrlStructures, runPrototypeEvaluation } from '../lib/evaluation-framework.ts'
import { judgeQuestions } from '../lib/judge-questions.ts'

test('controlled evaluation produces a machine-readable report without accuracy claims', () => {
  const report = runPrototypeEvaluation()
  assert.equal(report.population.caseCount, evaluationCases.length)
  assert.equal(report.passedCases + report.failedCases, report.population.caseCount)
  assert.match(report.methodology, /not production accuracy/i)
  assert.equal(report.observedInconsistencies.length, 0)
})

test('risk score semantics stay heuristic and unsupported capabilities stay out of evaluation', () => {
  const score = judgeQuestions.find((item) => item.id === 'score')!
  assert.match(score.shortAnswer, /not an 85% probability/i)
  assert.doesNotMatch(JSON.stringify(evaluationCases), /IP spoofing|ARP spoofing|MITM|malware sandbox|threat intelligence|ML classifier/i)
})

test('URL evaluation reports only implemented structural observations', () => {
  const findings = evaluateUrlStructures('https://login--verify.xn--example-9za.com/%76erify')
  assert.equal(findings.length, 1)
  assert.equal(findings[0].https, true)
  assert.ok(findings[0].suspiciousCharacters.length > 0)
})

test('identical deterministic inputs remain consistent', () => {
  const report = runPrototypeEvaluation(evaluationCases.slice(0, 5))
  assert.deepEqual(report.observedInconsistencies, [])
})
