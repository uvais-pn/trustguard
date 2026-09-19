import test from 'node:test'
import assert from 'node:assert/strict'
import { DATASET_VERSION, PREPROCESSING_VERSION, DATASET_PRIVACY_POLICY, deterministicSplit, duplicateKey, sanitizeDatasetText, validateDatasetExample } from '../lib/dataset-foundation.ts'

test('redacts PII while preserving scam language', () => {
  const output = sanitizeDatasetText('Your SBI account is blocked. Send OTP 492831 to verify. Contact jane@example.com or +91 9876543210.')
  assert.match(output, /account is blocked/i)
  assert.match(output, /\[REDACTED\]/)
  assert.match(output, /\[EMAIL\]/)
  assert.match(output, /\[PHONE\]/)
  assert.doesNotMatch(output, /492831|jane@example.com|9876543210/)
})

test('protects passwords, tokens, and API keys', () => {
  const output = sanitizeDatasetText('password: hunter2 api_key=sk_live_abc123 access token secret-value')
  assert.doesNotMatch(output, /hunter2|sk_live_abc123|secret-value/)
  assert.match(output, /\[REDACTED\]/)
})

test('removes tracking parameters but keeps URL structure', () => {
  const output = sanitizeDatasetText('Visit https://example.test/login?utm_source=email&ref=abc&continue=login')
  assert.match(output, /example\.test\/login\?continue=login/)
  assert.doesNotMatch(output, /utm_source|ref=abc/)
})

test('duplicate keys and splits are deterministic', () => {
  const first = 'Urgent bank verification at https://example.test/login'
  assert.equal(duplicateKey(first), duplicateKey(first))
  assert.equal(deterministicSplit(first), deterministicSplit(first))
  assert.equal(duplicateKey(first), duplicateKey('  Urgent bank verification at https://example.test/login  '))
})

test('validates versioned schema and rejects invalid labels', () => {
  const example = validateDatasetExample({ sample_id: 'sample-1', dataset_version: DATASET_VERSION, preprocessing_version: PREPROCESSING_VERSION, input_type: 'message', sanitized_text: 'Verify your account', label: 'UNKNOWN_UNCERTAIN', label_source: 'HUMAN_VERIFIED', annotation_confidence: 0.5, annotator_count: 2, disagreement: true, source_type: 'MANUAL_REVIEW', created_at: '2026-09-18T00:00:00.000Z', split: 'TEST' })
  assert.equal(example.dataset_version, DATASET_VERSION)
  assert.throws(() => validateDatasetExample({ ...example, label: 'RULE_ENGINE' }))
})

test('privacy policy excludes raw and secret fields', () => {
  assert.ok(DATASET_PRIVACY_POLICY.removed.includes('raw_message'))
  assert.ok(DATASET_PRIVACY_POLICY.neverStore.includes('passwords'))
})
