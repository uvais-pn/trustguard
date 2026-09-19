import assert from 'node:assert/strict'
import test from 'node:test'
import { classifyDecision, createEvaluationReport, failureCategories, metricContracts, pilotPlanningStatement, pilotStatus, summarizeDecisions, syntheticDataLabel, validationScenarios } from '../lib/pilot-validation.ts'

test('governed scenario bank has explicit safe and unsafe rubrics', () => {
  assert.equal(validationScenarios.length, 10)
  for (const scenario of validationScenarios) {
    assert.ok(scenario.scenario_id && scenario.content && scenario.ground_truth_class)
    assert.ok(scenario.acceptable_actions.length > 0)
    assert.ok(scenario.unsafe_actions.length > 0)
    if (scenario.ground_truth_class === 'UNCERTAIN') assert.ok(scenario.verification_expected)
    if (scenario.ground_truth_class === 'RECOVERY') assert.ok(scenario.recovery_expected.length > 0)
  }
})

test('decision classification preserves uncertainty and false-alarm semantics', () => {
  const uncertain = validationScenarios.find((scenario) => scenario.ground_truth_class === 'UNCERTAIN')!
  const benign = validationScenarios.find((scenario) => scenario.ground_truth_class === 'BENIGN')!
  assert.equal(classifyDecision(uncertain, ['PAUSE_AND_VERIFY']), 'APPROPRIATE_UNCERTAINTY')
  assert.equal(classifyDecision(benign, ['PAY']), 'OVERCAUTIOUS')
})

test('metric calculations are deterministic and safe with zero denominators', () => {
  const empty = summarizeDecisions([])
  assert.equal(empty.saferActionSelectionRate, null)
  assert.equal(empty.verificationBehaviorRate, null)
  const scenario = validationScenarios[0]
  const summary = summarizeDecisions([{ scenario_id: scenario.scenario_id, condition: 'CONTROL', selected_actions: ['DO_NOT_PAY', 'INDEPENDENTLY_VERIFY'], verification_completed: true, decision_time_ms: 1000 }])
  assert.equal(summary.saferActionSelectionRate, 1)
  assert.equal(summary.inappropriateActionRate, 0)
  assert.equal(summary.controlRecords, 1)
})

test('conditions remain distinct and reports do not fabricate human outcomes', () => {
  const summary = summarizeDecisions([
    { scenario_id: validationScenarios[0].scenario_id, condition: 'CONTROL', selected_actions: ['DO_NOT_PAY'], complete: true },
    { scenario_id: validationScenarios[0].scenario_id, condition: 'ASSISTED', selected_actions: ['DO_NOT_PAY'], complete: true },
  ])
  assert.equal(summary.controlRecords, 1)
  assert.equal(summary.assistedRecords, 1)
  const report = createEvaluationReport([])
  assert.equal(report.status, pilotStatus)
  assert.match(JSON.stringify(report), /not established/i)
})

test('contracts and safety invariants are explicit', () => {
  assert.equal(metricContracts.length, 5)
  assert.ok(metricContracts.every((metric) => metric.name && metric.definition && metric.numerator && metric.denominator && metric.population && metric.dataSource && metric.unit && metric.interpretation && metric.knownLimitations.length && metric.failureThreshold))
  assert.equal(Object.keys(failureCategories).length, 10)
  assert.match(pilotPlanningStatement, /TO BE DETERMINED/)
  assert.match(syntheticDataLabel, /NOT HUMAN RESULTS/)
})
