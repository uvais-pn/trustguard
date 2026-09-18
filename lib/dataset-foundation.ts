import { z } from 'zod'

export const DATASET_VERSION = 'trustguard-dataset-v0.1'
export const PREPROCESSING_VERSION = 'sanitization-v0.1'
export const DATASET_SPLIT_SEED = 'trustguard-split-v0.1'

export const DATASET_LABELS = ['BENIGN', 'PHISHING', 'CREDENTIAL_THEFT', 'FINANCIAL_SCAM', 'RECRUITMENT_SCAM', 'DELIVERY_SCAM', 'IMPERSONATION', 'OTHER_SUSPICIOUS', 'UNKNOWN_UNCERTAIN'] as const
export const LABEL_SOURCES = ['HUMAN_VERIFIED', 'PUBLIC_DATASET', 'SYNTHETIC', 'RULE_HEURISTIC', 'UNVERIFIED'] as const
export const DATASET_APPROVAL_STATES = ['DISCOVERED', 'PROVENANCE_PENDING', 'LICENSE_PENDING', 'REVIEW_REQUIRED', 'APPROVED_FOR_DEVELOPMENT', 'APPROVED_FOR_EVALUATION', 'REJECTED'] as const
export const DATASET_OWNER_DECISIONS = ['REQUEST_MORE_REVIEW', 'APPROVE', 'REJECT'] as const
export const DATASET_GOVERNANCE_READINESS = ['READY_FOR_IMPORT', 'BLOCKED', 'REVIEW_REQUIRED'] as const
export const LABEL_MAPPING_CONFIDENCE = ['EXACT', 'APPROXIMATE', 'UNCERTAIN'] as const
export type DatasetApprovalState = (typeof DATASET_APPROVAL_STATES)[number]
export type LabelMappingConfidence = (typeof LABEL_MAPPING_CONFIDENCE)[number]

export const datasetExampleSchema = z.object({
  sample_id: z.string().min(1),
  dataset_version: z.literal(DATASET_VERSION),
  preprocessing_version: z.literal(PREPROCESSING_VERSION),
  input_type: z.enum(['message', 'url', 'screenshot']),
  sanitized_text: z.string().min(1).max(20_000),
  label: z.enum(DATASET_LABELS),
  label_source: z.enum(LABEL_SOURCES),
  annotation_confidence: z.number().min(0).max(1),
  annotator_count: z.number().int().min(0),
  disagreement: z.boolean(),
  source_type: z.enum(['USER_CONTRIBUTED', 'PUBLIC_DATASET', 'SYNTHETIC', 'MANUAL_REVIEW']),
  created_at: z.string().datetime(),
  split: z.enum(['TRAIN', 'VALIDATION', 'TEST']),
})

export type DatasetExample = z.infer<typeof datasetExampleSchema>
export type DatasetLabel = (typeof DATASET_LABELS)[number]

const secretPatterns = [
  /\b(?:otp|one[- ]time password|verification code|security code|passcode|pin)\s*(?:is|:|=|-)?\s*\d{4,10}\b/gi,
  /\b(?:password|passwd|pass phrase|secret)\s*(?:is|:|=|-)?\s*[^\s,.;!?]+/gi,
  /\b(?:sk|pk)_(?:live|test)_[a-z0-9_-]+\b/gi,
  /\b(?:api[_ -]?key|access[_ -]?token|auth[_ -]?token|bearer)\s*(?:is|:|=|-)?\s*[^\s,.;!?]+/gi,
  /\b(?:session|refresh)[_-]?token\s*(?:is|:|=|-)?\s*[^\s,.;!?]+/gi,
]
const piiPatterns: Array<[RegExp, string]> = [
  [/\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b/gi, '[EMAIL]'],
  [/(?<!\d)(?:\+?\d[\d ()-]{8,}\d)(?!\d)/g, '[PHONE]'],
  [/\b(?:account|acct|a\/c)\s*(?:number|no\.?|#)?\s*[:=-]?\s*\d{6,20}\b/gi, '[ACCOUNT]'],
]

function stripTrackingParameters(value: string) {
  return value.replace(/https?:\/\/[^\s)]+/gi, (raw) => {
    try {
      const url = new URL(raw.replace(/[.,!?]+$/, ''))
      for (const key of [...url.searchParams.keys()]) if (/^(utm_|fbclid$|gclid$|mc_|msclkid$|ref$|session|token)/i.test(key)) url.searchParams.delete(key)
      url.hash = ''
      return url.toString().replace(/\/$/, '')
    } catch { return raw }
  })
}

export function sanitizeDatasetText(input: string) {
  let value = stripTrackingParameters(input).replace(/\s+/g, ' ').trim()
  for (const pattern of secretPatterns) value = value.replace(pattern, (match) => match.replace(/\d{4,}|[^\s:=-]+$/i, '[REDACTED]'))
  for (const [pattern, replacement] of piiPatterns) value = value.replace(pattern, replacement)
  return value.slice(0, 20_000)
}

function stableHash(input: string) {
  let hash = 2166136261
  for (const char of input) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 16777619) }
  return hash >>> 0
}

export function duplicateKey(input: string) { return stableHash(sanitizeDatasetText(input).toLowerCase()).toString(16) }
export function hasDuplicate(input: string, existing: Iterable<string>) { return [...existing].includes(duplicateKey(input)) }

export function deterministicSplit(input: string): DatasetExample['split'] {
  const bucket = stableHash(`${DATASET_SPLIT_SEED}:${duplicateKey(input)}`) % 100
  return bucket < 80 ? 'TRAIN' : bucket < 90 ? 'VALIDATION' : 'TEST'
}

export function validateDatasetExample(example: unknown) { return datasetExampleSchema.parse(example) }
export function isValidLabelSource(value: string) { return (LABEL_SOURCES as readonly string[]).includes(value) }

export const LABELING_GUIDELINES = {
  BENIGN: 'Ordinary communication without a deceptive request or scam signal; exclude merely urgent but routine notices.',
  PHISHING: 'Deceptive message directing a person to a link or page to obtain access or information; exclude harmless links without deceptive framing.',
  CREDENTIAL_THEFT: 'Requests passwords, OTPs, PINs, passcodes, or login credentials; “verify your account” alone is ambiguous and should be UNKNOWN_UNCERTAIN.',
  FINANCIAL_SCAM: 'Fraudulent payment, transfer, fee, bank, card, or financial-detail request; exclude routine invoices with independently verifiable context.',
  RECRUITMENT_SCAM: 'Deceptive job or earning offer involving a request, fee, or suspicious verification; exclude ordinary job advertisements.',
  DELIVERY_SCAM: 'Deceptive delivery, parcel, customs, refund, or rescheduling message requesting payment or credentials; exclude normal delivery updates.',
  IMPERSONATION: 'Claims to represent an authority or organization in a deceptive context; use a more specific label when credential or financial evidence is primary.',
  OTHER_SUSPICIOUS: 'Suspicious scam content that does not fit a defined class; do not use for merely unfamiliar content.',
  UNKNOWN_UNCERTAIN: 'Insufficient or ambiguous evidence; do not force a specific class.',
} as const

export const DATASET_PRIVACY_POLICY = {
  required: ['sanitized_text', 'label', 'label_source', 'dataset_version', 'preprocessing_version', 'split'],
  optional: ['annotation_confidence', 'annotator_count', 'disagreement', 'source_type', 'created_at'],
  derived: ['duplicate_key', 'split'],
  removed: ['raw_message', 'raw_ocr_text', 'full_analysis_result', 'history_id', 'risk_score', 'sender_identity', 'tracking_parameters'],
  neverStore: ['passwords', 'OTP values', 'API keys', 'access tokens', 'session tokens', 'authentication cookies', 'private credentials'],
} as const

export const datasetSourceMetadataSchema = z.object({
  dataset_name: z.string().min(1),
  dataset_version: z.string().min(1),
  publisher: z.string().min(1),
  source_url: z.string().url().optional(),
  license: z.string().min(1),
  license_url: z.string().url().optional(),
  access_date: z.string().datetime(),
  original_label_definitions: z.record(z.string(), z.string()).default({}),
  original_dataset_size: z.number().int().nonnegative(),
  transformation: z.string().min(1),
  label_mapping_notes: z.string().min(1),
  known_limitations: z.string().min(1),
  provenance_status: z.enum(['VERIFIED', 'UNKNOWN', 'INCOMPLETE']),
  approval_state: z.enum(DATASET_APPROVAL_STATES),
})
export type DatasetSourceMetadata = z.infer<typeof datasetSourceMetadataSchema>

export const datasetSourceRegistrySchema = z.object({
  source_id: z.string().min(1),
  dataset_name: z.string().min(1),
  publisher: z.string().min(1),
  original_url: z.string().url().optional(),
  license: z.string().min(1),
  license_url: z.string().url().optional(),
  access_date: z.string().datetime(),
  dataset_version: z.string().min(1),
  original_label_definitions: z.record(z.string(), z.string()),
  original_sample_count: z.number().int().nonnegative(),
  provenance_notes: z.string().min(1),
  intended_use: z.enum(['DEVELOPMENT', 'EVALUATION', 'BOTH']),
  redistribution_permission: z.enum(['PERMITTED', 'RESTRICTED', 'UNKNOWN']),
  transformation_notes: z.string().min(1),
  mapping_review_status: z.enum(['PENDING', 'REVIEWED', 'REJECTED']),
  approval_state: z.enum(DATASET_APPROVAL_STATES),
  owner_decision: z.enum(DATASET_OWNER_DECISIONS).default('REQUEST_MORE_REVIEW'),
  governance_readiness: z.enum(DATASET_GOVERNANCE_READINESS).default('REVIEW_REQUIRED'),
})
export type DatasetSourceRegistryEntry = z.infer<typeof datasetSourceRegistrySchema>

export const labelMappingSchema = z.object({
  original_label: z.string().min(1),
  trustguard_label: z.enum(DATASET_LABELS),
  rationale: z.string().min(1),
  confidence: z.enum(LABEL_MAPPING_CONFIDENCE),
  include: z.boolean(),
})
export type LabelMapping = z.infer<typeof labelMappingSchema>

export type ImportedDatasetRow = { sample_id: string; text: string; original_label: string; input_type?: DatasetExample['input_type']; created_at?: string; label_source?: typeof LABEL_SOURCES[number] }
export type DatasetValidationIssue = { code: string; message: string; sample_id?: string }
export type DatasetValidationReport = { valid: boolean; issues: DatasetValidationIssue[]; totalSamples: number; usableSamples: number; excludedSamples: number; originalLabelCounts: Record<string, number>; trustguardLabelCounts: Record<DatasetLabel, number>; duplicateCount: number; conflictingLabelCount: number; splitCounts: Record<DatasetExample['split'], number> }

export function canUseForTraining(metadata: DatasetSourceMetadata) {
  return metadata.approval_state === 'APPROVED_FOR_DEVELOPMENT' || metadata.approval_state === 'APPROVED_FOR_EVALUATION'
}
export function canUseForEvaluation(metadata: DatasetSourceMetadata) {
  return metadata.approval_state === 'APPROVED_FOR_EVALUATION' && metadata.provenance_status === 'VERIFIED' && metadata.license !== 'UNKNOWN'
}
export function validateSourceMetadata(metadata: unknown) { return datasetSourceMetadataSchema.parse(metadata) }
export function validateSourceRegistryEntry(entry: unknown) { return datasetSourceRegistrySchema.parse(entry) }
export function validateLabelMapping(mapping: unknown) { return labelMappingSchema.parse(mapping) }

export type DatasetReadiness = { ready: boolean; reasons: string[]; representedClasses: DatasetLabel[]; missingClasses: DatasetLabel[]; underrepresentedClasses: DatasetLabel[] }

export function assessDatasetReadiness(entry: DatasetSourceRegistryEntry, report: DatasetValidationReport, examples: DatasetExample[], mappings: LabelMapping[]): DatasetReadiness {
  const reasons: string[] = []
  if (entry.owner_decision !== 'APPROVE') reasons.push('Project owner has not approved this source.')
  if (entry.governance_readiness !== 'READY_FOR_IMPORT') reasons.push('Source-specific governance readiness is not READY_FOR_IMPORT.')
  if (!['APPROVED_FOR_DEVELOPMENT', 'APPROVED_FOR_EVALUATION'].includes(entry.approval_state)) reasons.push('Source approval state is not approved for ML.')
  if (entry.provenance_notes === 'UNKNOWN' || entry.redistribution_permission === 'UNKNOWN') reasons.push('Provenance or redistribution permission is unknown.')
  if (entry.mapping_review_status !== 'REVIEWED') reasons.push('Label mapping review is incomplete.')
  if (!entry.original_label_definitions || Object.keys(entry.original_label_definitions).length === 0) reasons.push('Original label definitions are missing.')
  if (mappings.some((mapping) => mapping.confidence === 'UNCERTAIN' || !mapping.include)) reasons.push('Uncertain or excluded label mappings require review.')
  if (!report.valid || report.duplicateCount > 0 || report.conflictingLabelCount > 0) reasons.push('Dataset validation, duplicate, or conflicting-label gates failed.')
  if (examples.some((example) => example.label_source === 'RULE_HEURISTIC')) reasons.push('RULE_HEURISTIC examples cannot be ground truth.')
  if (examples.length < 10) reasons.push('Dataset has fewer than 10 usable samples for a meaningful baseline split.')
  const representedClasses = DATASET_LABELS.filter((label) => examples.some((example) => example.label === label))
  const missingClasses = DATASET_LABELS.filter((label) => !representedClasses.includes(label))
  const counts = Object.fromEntries(DATASET_LABELS.map((label) => [label, examples.filter((example) => example.label === label).length])) as Record<DatasetLabel, number>
  const underrepresentedClasses = DATASET_LABELS.filter((label) => counts[label] > 0 && counts[label] < 2)
  if (underrepresentedClasses.length) reasons.push(`Underrepresented classes: ${underrepresentedClasses.join(', ')}`)
  return { ready: reasons.length === 0, reasons, representedClasses, missingClasses, underrepresentedClasses }
}


export function ingestGovernedDataset(rows: ImportedDatasetRow[], metadata: DatasetSourceMetadata, mappings: LabelMapping[]): { examples: DatasetExample[]; report: DatasetValidationReport } {
  const issues: DatasetValidationIssue[] = []
  const examples: DatasetExample[] = []
  const originalLabelCounts: Record<string, number> = {}
  const trustguardLabelCounts = Object.fromEntries(DATASET_LABELS.map((label) => [label, 0])) as Record<DatasetLabel, number>
  const seen = new Map<string, string>()
  let duplicateCount = 0
  let conflictingLabelCount = 0
  if (!canUseForTraining(metadata)) issues.push({ code: 'SOURCE_NOT_APPROVED', message: 'Source is not approved for development or evaluation.' })
  if (metadata.provenance_status !== 'VERIFIED') issues.push({ code: 'PROVENANCE_NOT_VERIFIED', message: 'Source provenance is not verified.' })
  if (metadata.license === 'UNKNOWN') issues.push({ code: 'LICENSE_UNKNOWN', message: 'Source license or usage permission is unknown.' })
  for (const row of rows) {
    originalLabelCounts[row.original_label] = (originalLabelCounts[row.original_label] ?? 0) + 1
    if (row.label_source === 'RULE_HEURISTIC') { issues.push({ code: 'RULE_HEURISTIC_NOT_GROUND_TRUTH', message: 'RULE_HEURISTIC labels cannot enter governed training or evaluation data.', sample_id: row.sample_id }); continue }
    const mapping = mappings.find((candidate) => candidate.original_label === row.original_label)
    if (!mapping) { issues.push({ code: 'LABEL_MAPPING_MISSING', message: `No mapping for source label ${row.original_label}`, sample_id: row.sample_id }); continue }
    const sanitized = sanitizeDatasetText(row.text)
    if (!sanitized || /\[REDACTED\]/.test(sanitized) && /password|token|secret|api[_ -]?key/i.test(row.text)) issues.push({ code: 'SENSITIVE_CONTENT_REVIEW', message: 'Sample contains redacted sensitive content and requires review.', sample_id: row.sample_id })
    const key = duplicateKey(sanitized)
    const previousLabel = seen.get(key)
    if (previousLabel) { duplicateCount++; if (previousLabel !== mapping.trustguard_label) conflictingLabelCount++; issues.push({ code: previousLabel === mapping.trustguard_label ? 'DUPLICATE_SAMPLE' : 'CONFLICTING_DUPLICATE_LABEL', message: 'Duplicate content cannot cross dataset splits.', sample_id: row.sample_id }); continue }
    seen.set(key, mapping.trustguard_label)
    if (!mapping.include || mapping.confidence === 'UNCERTAIN' || mapping.trustguard_label === 'UNKNOWN_UNCERTAIN') { issues.push({ code: 'SAMPLE_EXCLUDED', message: 'Sample mapping is uncertain or excluded.', sample_id: row.sample_id }); continue }
    const example: DatasetExample = { sample_id: row.sample_id, dataset_version: DATASET_VERSION, preprocessing_version: PREPROCESSING_VERSION, input_type: row.input_type ?? 'message', sanitized_text: sanitized, label: mapping.trustguard_label, label_source: metadata.provenance_status === 'VERIFIED' ? 'PUBLIC_DATASET' : 'UNVERIFIED', annotation_confidence: mapping.confidence === 'EXACT' ? 1 : 0.5, annotator_count: 0, disagreement: mapping.confidence !== 'EXACT', source_type: 'PUBLIC_DATASET', created_at: row.created_at ?? new Date(0).toISOString(), split: deterministicSplit(sanitized) }
    const parsed = datasetExampleSchema.safeParse(example)
    if (!parsed.success) { issues.push({ code: 'SCHEMA_INVALID', message: 'Imported sample failed governed schema validation.', sample_id: row.sample_id }); continue }
    examples.push(parsed.data); trustguardLabelCounts[example.label]++
  }
  const splitCounts = { TRAIN: 0, VALIDATION: 0, TEST: 0 }
  for (const example of examples) splitCounts[example.split]++
  return { examples, report: { valid: issues.length === 0 && examples.length > 0, issues, totalSamples: rows.length, usableSamples: examples.length, excludedSamples: rows.length - examples.length, originalLabelCounts, trustguardLabelCounts, duplicateCount, conflictingLabelCount, splitCounts } }
}

export const DATASET_DISCOVERY_CANDIDATES = [
  {
    source_id: 'uci-sms-spam-collection', dataset_name: 'SMS Spam Collection', publisher: 'UCI Machine Learning Repository / Tiago Almeida, José María Gómez Hidalgo, Alessandro Yamakami', original_url: 'https://archive.ics.uci.edu/dataset/228/sms+spam+collection', license: 'CC BY 4.0 (UCI listing)', license_url: 'https://creativecommons.org/licenses/by/4.0/', access_date: '2026-09-18', dataset_version: 'UCI dataset 228 / DOI 10.24432/C5CC84', original_sample_count: 5574, original_labels: ['ham', 'spam'], dataset_type: 'MIXED', provenance_status: 'DOCUMENTED', privacy_status: 'REVIEW_REQUIRED', label_compatibility: 'APPROXIMATE', approval_state: 'REVIEW_REQUIRED', owner_decision: 'APPROVE', governance_readiness: 'BLOCKED', notes: 'Official UCI page documents the contributing corpora, text-only file, labels, 5,574 instances, and public availability. “spam” is not automatically a TRUSTGUARD scam class; source-level label definitions and sanitized review are required.'
  },
  {
    source_id: 'mendeley-sms-phishing-2022', dataset_name: 'SMS Phishing Dataset', publisher: 'Sandhya Mishra and Devpriya Soni / Mendeley Data', original_url: 'https://data.mendeley.com/datasets/f45bkkt8n8/1', license: 'CC BY 4.0 (search result; verify on source before approval)', license_url: 'https://creativecommons.org/licenses/by/4.0/', access_date: '2026-09-18', dataset_version: 'Mendeley revision 1', original_sample_count: 5971, original_labels: ['spam', 'smishing', 'ham'], dataset_type: 'UNKNOWN', provenance_status: 'DOCUMENTED', privacy_status: 'REVIEW_REQUIRED', label_compatibility: 'APPROXIMATE', approval_state: 'REVIEW_REQUIRED', owner_decision: 'APPROVE', governance_readiness: 'BLOCKED', notes: 'Official-source search evidence describes 4,844 ham, 489 spam, and 638 smishing messages plus URL/email/phone attributes. “smishing” may support PHISHING only after definition review; no raw content was downloaded.'
  },
  {
    source_id: 'apache-spamassassin-public-corpus', dataset_name: 'SpamAssassin Public Corpus', publisher: 'Apache SpamAssassin', original_url: 'https://spamassassin.apache.org/old/publiccorpus/', license: 'Public-domain/freely redistributable claim requires text-level review', license_url: 'https://spamassassin.apache.org/old/publiccorpus/', access_date: '2026-09-18', dataset_version: 'Public corpus page', original_sample_count: 0, original_labels: ['ham', 'spam'], dataset_type: 'REAL-WORLD', provenance_status: 'DOCUMENTED', privacy_status: 'REVIEW_REQUIRED', label_compatibility: 'APPROXIMATE', approval_state: 'REVIEW_REQUIRED', owner_decision: 'APPROVE', governance_readiness: 'BLOCKED', notes: 'Official Apache source describes spam/ham mail corpora, but sample count and rights for individual message text require verification. Not approved.'
  },
  {
    source_id: 'cmu-enron-email-dataset', dataset_name: 'Enron Email Dataset', publisher: 'CALO Project / CMU', original_url: 'https://www.cs.cmu.edu/~enron/', license: 'UNKNOWN', license_url: '', access_date: '2026-09-18', dataset_version: 'May 7, 2015 version', original_sample_count: 500000, original_labels: [], dataset_type: 'REAL-WORLD', provenance_status: 'DOCUMENTED', privacy_status: 'REVIEW_REQUIRED', label_compatibility: 'INCOMPATIBLE', approval_state: 'REVIEW_REQUIRED', owner_decision: 'APPROVE', governance_readiness: 'BLOCKED', notes: 'Official page describes about 0.5M real emails, redactions, privacy concerns, and no scam labels. Not suitable for the first labeled scam-message baseline without a separate governed annotation and legal/privacy review.'
  }
] as const

export const FUTURE_BASELINE_EXPERIMENT = {
  name: 'TF-IDF + Logistic Regression',
  input: 'sanitized_text',
  target: 'single primary label with UNKNOWN_UNCERTAIN for ambiguity',
  split: '80% train / 10% validation / 10% test by deterministic duplicate key',
  metrics: ['precision', 'recall', 'f1', 'confusion_matrix', 'false_positive_rate', 'false_negative_rate', 'calibration', 'per_class_metrics'],
  notImplemented: true,
} as const
