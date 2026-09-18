import test from 'node:test'
import assert from 'node:assert/strict'
import { DATASET_VERSION, PREPROCESSING_VERSION, assessDatasetReadiness, deterministicSplit, ingestGovernedDataset, validateLabelMapping, validateSourceRegistryEntry, validateSourceMetadata } from '../lib/dataset-foundation.ts'

const metadata = { dataset_name: 'Approved Demo Source', dataset_version: '1.0', publisher: 'Example Publisher', source_url: 'https://example.test/dataset', license: 'CC BY 4.0', license_url: 'https://creativecommons.org/licenses/by/4.0/', access_date: '2026-09-18T00:00:00.000Z', original_label_definitions: { phishing: 'Deceptive credential request' }, original_dataset_size: 2, transformation: 'Sanitized text and mapped labels.', label_mapping_notes: 'phishing maps exactly to PHISHING under the source definition.', known_limitations: 'Small approved fixture.', provenance_status: 'VERIFIED', approval_state: 'APPROVED_FOR_DEVELOPMENT' } as const
const registry = { source_id: 'source-test', dataset_name: 'Approved Demo Source', publisher: 'Example Publisher', original_url: 'https://example.test/dataset', license: 'CC BY 4.0', license_url: 'https://creativecommons.org/licenses/by/4.0/', access_date: '2026-09-18T00:00:00.000Z', dataset_version: '1.0', original_label_definitions: { phishing: 'Deceptive credential request' }, original_sample_count: 2, provenance_notes: 'Publisher documentation reviewed.', intended_use: 'DEVELOPMENT', redistribution_permission: 'PERMITTED', transformation_notes: 'Sanitized and mapped through sanitization-v0.1.', mapping_review_status: 'REVIEWED', approval_state: 'APPROVED_FOR_DEVELOPMENT' } as const
const mappings = [{ original_label: 'phishing', trustguard_label: 'PHISHING', rationale: 'Source definition explicitly describes deceptive credential requests.', confidence: 'EXACT', include: true }] as const

test('validates governed source registry and metadata', () => {
  assert.equal(validateSourceMetadata(metadata).approval_state, 'APPROVED_FOR_DEVELOPMENT')
  assert.equal(validateSourceRegistryEntry(registry).source_id, 'source-test')
  assert.equal(validateLabelMapping(mappings[0]).trustguard_label, 'PHISHING')
})

test('blocks missing provenance and unknown license', () => {
  const result = ingestGovernedDataset([{ sample_id: 's1', text: 'Verify your account at https://example.test', original_label: 'phishing' }], { ...metadata, provenance_status: 'UNKNOWN', license: 'UNKNOWN', approval_state: 'PROVENANCE_PENDING' }, [...mappings])
  assert.equal(result.report.valid, false)
  assert.ok(result.report.issues.some((issue) => issue.code === 'PROVENANCE_NOT_VERIFIED'))
  assert.ok(result.report.issues.some((issue) => issue.code === 'LICENSE_UNKNOWN'))
})

test('sanitizes content, maps labels, and assigns deterministic splits', () => {
  const result = ingestGovernedDataset([{ sample_id: 's1', text: 'Your account is blocked. Send OTP 492831 to verify at https://example.test/?utm_source=x', original_label: 'phishing' }], metadata, [...mappings])
  assert.equal(result.examples[0].dataset_version, DATASET_VERSION)
  assert.equal(result.examples[0].preprocessing_version, PREPROCESSING_VERSION)
  assert.match(result.examples[0].sanitized_text, /\[REDACTED\]/)
  assert.doesNotMatch(result.examples[0].sanitized_text, /492831|utm_source/)
  assert.equal(result.examples[0].split, deterministicSplit(result.examples[0].sanitized_text))
})

test('reports duplicate and conflicting labels without silently discarding the conflict', () => {
  const result = ingestGovernedDataset([{ sample_id: 's1', text: 'Verify your account now', original_label: 'phishing' }, { sample_id: 's2', text: 'Verify your account now', original_label: 'credential' }], metadata, [...mappings, { original_label: 'credential', trustguard_label: 'CREDENTIAL_THEFT', rationale: 'Source definition says password request.', confidence: 'EXACT', include: true }])
  assert.equal(result.report.duplicateCount, 1)
  assert.equal(result.report.conflictingLabelCount, 1)
  assert.ok(result.report.issues.some((issue) => issue.code === 'CONFLICTING_DUPLICATE_LABEL'))
})

test('rejects RULE_HEURISTIC as a governed imported label source', () => {
  const result = ingestGovernedDataset([{ sample_id: 's1', text: 'Suspicious content', original_label: 'phishing', label_source: 'RULE_HEURISTIC' }], { ...metadata, provenance_status: 'VERIFIED' }, [...mappings])
  assert.equal(result.examples.length, 0)
  assert.ok(result.report.issues.some((issue) => issue.code === 'RULE_HEURISTIC_NOT_GROUND_TRUTH'))
})

test('owner approval does not bypass source readiness blockers', () => {
  const approvedOwner = validateSourceRegistryEntry({ ...registry, owner_decision: 'APPROVE', governance_readiness: 'BLOCKED' })
  const result = ingestGovernedDataset([{ sample_id: 's1', text: 'Verify account', original_label: 'phishing' }], metadata, [...mappings])
  const readiness = assessDatasetReadiness(approvedOwner, result.report, result.examples, [...mappings])
  assert.equal(readiness.ready, false)
  assert.ok(readiness.reasons.some((reason) => reason.includes('governance readiness')))
})

test('keeps owner-approved UCI-style source blocked until governance readiness is resolved', () => {
  const uciLike = validateSourceRegistryEntry({ ...registry, source_id: 'uci-sms-spam-collection', dataset_name: 'SMS Spam Collection', original_label_definitions: { ham: 'Non-spam SMS', spam: 'Unsolicited SMS' }, original_sample_count: 5574, owner_decision: 'APPROVE', governance_readiness: 'BLOCKED', redistribution_permission: 'UNKNOWN', mapping_review_status: 'PENDING' })
  const result = ingestGovernedDataset([], metadata, [...mappings])
  const readiness = assessDatasetReadiness(uciLike, result.report, result.examples, [...mappings])
  assert.equal(readiness.ready, false)
  assert.ok(readiness.reasons.some((reason) => reason.includes('governance readiness')))
  assert.ok(readiness.reasons.some((reason) => reason.includes('redistribution permission')))
  assert.ok(readiness.reasons.some((reason) => reason.includes('Label mapping review')))
})

test('does not allow unknown source labels to become silent classes', () => {
  const result = ingestGovernedDataset([{ sample_id: 's1', text: 'Unclear content', original_label: 'spam' }], metadata, [...mappings])
  assert.equal(result.examples.length, 0)
  assert.ok(result.report.issues.some((issue) => issue.code === 'LABEL_MAPPING_MISSING'))
})

test('preserves UCI spam as a source label rather than silently mapping it to scam', () => {
  const result = ingestGovernedDataset([{ sample_id: 's1', text: 'Unsolicited message', original_label: 'spam' }], metadata, [{ original_label: 'spam', trustguard_label: 'OTHER_SUSPICIOUS', rationale: 'Spam is not equivalent to a specific TRUSTGUARD scam category.', confidence: 'APPROXIMATE', include: true }])
  assert.equal(result.examples[0].label, 'OTHER_SUSPICIOUS')
  assert.equal(result.report.originalLabelCounts.spam, 1)
})

test('keeps readiness blocked for an undersized candidate dataset', () => {
  const result = ingestGovernedDataset([{ sample_id: 's1', text: 'Verify account', original_label: 'phishing' }], metadata, [...mappings])
  const readiness = assessDatasetReadiness(registry, result.report, result.examples, [...mappings])
  assert.equal(readiness.ready, false)
  assert.ok(readiness.reasons.some((reason) => reason.includes('fewer than 10')))
})

test('does not approve pending registry sources', () => {
  const pending = validateSourceRegistryEntry({ ...registry, approval_state: 'PROVENANCE_PENDING' })
  assert.equal(pending.approval_state, 'PROVENANCE_PENDING')
})
