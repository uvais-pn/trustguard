import assert from 'node:assert/strict'
import test from 'node:test'
import { ANALYSIS_PLAN_VERSION, PILOT_PROTOCOL_VERSION, RUBRIC_VERSION, SCENARIO_BANK_VERSION, assessDifficultyBalance, assignCondition, confidenceSafety, createPilotReadinessReport, planSampleSize, readinessCheck, validatePilotDataset, type ParticipantRecord, type SessionRecord, type TaskRecord } from '../lib/pilot-readiness.ts'

test('pilot materials are explicitly versioned and readiness never auto-approves pilot', () => {
  assert.match(PILOT_PROTOCOL_VERSION, /^v0\.7\.2$/)
  assert.ok(SCENARIO_BANK_VERSION && RUBRIC_VERSION && ANALYSIS_PLAN_VERSION)
  const report = createPilotReadinessReport()
  assert.equal(report.readiness.status, 'NOT READY')
  assert.equal(report.readiness.readiness_state, 'READY_FOR_REVIEW')
  assert.equal(report.human_pilot_data, 'NONE')
})

test('seeded assignment is deterministic and counterbalancing is explicit', () => {
  assert.deepEqual(assignCondition('p-1', 'RANDOMIZED', 'seed'), assignCondition('p-1', 'RANDOMIZED', 'seed'))
  assert.ok(['CONTROL_ASSISTED', 'ASSISTED_CONTROL'].includes(assignCondition('p-1', 'COUNTERBALANCED', 'seed').condition_order))
  assert.throws(() => assignCondition('p-1', 'MANUAL_PROTOCOL_ASSIGNMENT', 'seed'), /explicit/)
})

test('validator catches duplicate exposure, versions, time, confidence, and verification state', () => {
  const participant: ParticipantRecord = { participant_id: 'p-1', protocol_version: PILOT_PROTOCOL_VERSION, consent_status: 'CONSENTED', eligibility_status: 'ELIGIBLE', session_ids: ['s-1'], withdrawal_status: 'ACTIVE' }
  const session: SessionRecord = { session_id: 's-1', participant_id: 'p-1', protocol_version: PILOT_PROTOCOL_VERSION, study_design: 'BETWEEN_SUBJECT', condition_assignment: 'CONTROL', condition_order: 'NOT_APPLICABLE', assignment_method: 'RANDOMIZED', assignment_seed_or_sequence: 'seed:CONTROL', status: 'ACTIVE' }
  const task: TaskRecord = { task_id: 't-1', participant_id: 'p-1', session_id: 's-1', scenario_id: 'v071-job-fee', scenario_bank_version: 'wrong', condition: 'CONTROL', sequence_index: 0, difficulty: 'EASY', decision_time_ms: -1, confidence: 101, verification_confirmed: true, verification_evidence_type: 'NONE' }
  const errors = validatePilotDataset({ participants: [participant], sessions: [session], tasks: [task, { ...task, task_id: 't-2' }] })
  assert.ok(errors.some((error) => error.code === 'SCENARIO_VERSION_MISMATCH'))
  assert.ok(errors.some((error) => error.code === 'INVALID_PROTOCOL_EVENT'))
  assert.ok(errors.some((error) => error.code === 'INVALID_TIME'))
  assert.ok(errors.some((error) => error.code === 'INVALID_CONFIDENCE'))
  assert.ok(errors.some((error) => error.code === 'IMPOSSIBLE_VERIFICATION_STATE'))
})

test('missing assumptions are not converted into invented sample size', () => {
  assert.equal(planSampleSize({ study_design: 'BETWEEN_SUBJECT' }).status, 'NOT ESTIMABLE')
  assert.equal(assessDifficultyBalance([]), 'UNABLE TO ASSESS')
})

test('confidence safety analysis exposes unsafe high confidence without calling confidence competence', () => {
  assert.equal(confidenceSafety([{ quality: 'UNSAFE', confidence: 90 }])['UNSAFE_HIGH'], 1)
  assert.equal(readinessCheck().human_data, 'NONE')
})

test('readiness report has privacy boundary and unsupported claims', () => {
  const report = createPilotReadinessReport()
  assert.ok(report.privacy_boundary.do_not_collect.includes('passwords'))
  assert.ok(report.unsupported_claims.includes('PRODUCTION ACCURACY'))
})
