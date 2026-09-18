import { z } from 'zod'

export const DATASET_VERSION = 'trustguard-dataset-v0.1'
export const PREPROCESSING_VERSION = 'sanitization-v0.1'
export const DATASET_SPLIT_SEED = 'trustguard-split-v0.1'

export const DATASET_LABELS = ['BENIGN', 'PHISHING', 'CREDENTIAL_THEFT', 'FINANCIAL_SCAM', 'RECRUITMENT_SCAM', 'DELIVERY_SCAM', 'IMPERSONATION', 'OTHER_SUSPICIOUS', 'UNKNOWN_UNCERTAIN'] as const
export const LABEL_SOURCES = ['HUMAN_VERIFIED', 'PUBLIC_DATASET', 'SYNTHETIC', 'RULE_HEURISTIC', 'UNVERIFIED'] as const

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

export const FUTURE_BASELINE_EXPERIMENT = {
  name: 'TF-IDF + Logistic Regression',
  input: 'sanitized_text',
  target: 'single primary label with UNKNOWN_UNCERTAIN for ambiguity',
  split: '80% train / 10% validation / 10% test by deterministic duplicate key',
  metrics: ['precision', 'recall', 'f1', 'confusion_matrix', 'false_positive_rate', 'false_negative_rate', 'calibration', 'per_class_metrics'],
  notImplemented: true,
} as const
