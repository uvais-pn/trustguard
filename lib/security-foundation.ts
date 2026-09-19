export type Provenance = 'RULE_ENGINE' | 'URL_ANALYZER' | 'OCR' | 'LOCAL_HISTORY' | 'PATTERN_RECOGNITION' | 'AI_EXPLANATION' | 'USER_VERIFICATION'

export type DetectionScope = 'CONTENT_LEVEL' | 'URL_LEVEL_STRUCTURAL' | 'NETWORK_LEVEL'

export type SecurityTelemetry = {
  sourceIp?: string
  destinationIp?: string
  protocol?: string
  port?: number
  dnsRequest?: string
  arpEvent?: string
  packetMetadata?: Record<string, string | number | boolean>
  connectionMetadata?: Record<string, string | number | boolean>
  tlsMetadata?: Record<string, string | number | boolean>
}

export type SecurityCapability = {
  id: string
  capability: string
  status: 'IMPLEMENTED' | 'PARTIALLY_IMPLEMENTED' | 'NOT_IMPLEMENTED'
  requiredData: string
  scope: DetectionScope
  mustNotClaim: string
}

export const SECURITY_CAPABILITY_MATRIX: SecurityCapability[] = [
  { id: 'message-phishing', capability: 'Message phishing detection', status: 'IMPLEMENTED', requiredData: 'Message text', scope: 'CONTENT_LEVEL', mustNotClaim: 'Do not claim sender identity or certainty of fraud.' },
  { id: 'ocr-extraction', capability: 'OCR extraction', status: 'IMPLEMENTED', requiredData: 'User-provided image', scope: 'CONTENT_LEVEL', mustNotClaim: 'Do not treat OCR output as independently verified.' },
  { id: 'url-structure', capability: 'URL structural analysis', status: 'IMPLEMENTED', requiredData: 'URL text', scope: 'URL_LEVEL_STRUCTURAL', mustNotClaim: 'Do not equate an IP-address URL with IP spoofing.' },
  { id: 'local-intelligence', capability: 'Local scam intelligence', status: 'IMPLEMENTED', requiredData: 'Stored local History', scope: 'CONTENT_LEVEL', mustNotClaim: 'Do not claim global or real-time intelligence.' },
  { id: 'local-patterns', capability: 'Local pattern recognition', status: 'IMPLEMENTED', requiredData: 'Stored local History', scope: 'CONTENT_LEVEL', mustNotClaim: 'Do not claim attacker, campaign, or infrastructure linkage.' },
  { id: 'ai-explanation', capability: 'AI explanation', status: 'PARTIALLY_IMPLEMENTED', requiredData: 'Configured model access', scope: 'CONTENT_LEVEL', mustNotClaim: 'Do not treat an explanation as detection evidence.' },
  { id: 'ip-spoofing', capability: 'IP spoofing detection', status: 'NOT_IMPLEMENTED', requiredData: 'Network and packet telemetry', scope: 'NETWORK_LEVEL', mustNotClaim: 'Do not claim this from message or URL content.' },
  { id: 'arp-spoofing', capability: 'ARP spoofing detection', status: 'NOT_IMPLEMENTED', requiredData: 'Local network telemetry', scope: 'NETWORK_LEVEL', mustNotClaim: 'Do not claim this without ARP observations.' },
  { id: 'mitm', capability: 'MITM detection', status: 'NOT_IMPLEMENTED', requiredData: 'Network telemetry', scope: 'NETWORK_LEVEL', mustNotClaim: 'Do not infer interception from a suspicious domain.' },
  { id: 'malware', capability: 'Malware detection', status: 'NOT_IMPLEMENTED', requiredData: 'File and runtime analysis', scope: 'CONTENT_LEVEL', mustNotClaim: 'Do not claim malware from a link or attachment request alone.' },
  { id: 'domain-reputation', capability: 'Domain reputation', status: 'NOT_IMPLEMENTED', requiredData: 'External reputation or DNS data', scope: 'URL_LEVEL_STRUCTURAL', mustNotClaim: 'Do not claim reputation, age, or safety verification.' },
]

export type AttackClassification = {
  id: 'SOCIAL_ENGINEERING' | 'CREDENTIAL_ACCOUNT' | 'MALICIOUS_LINK_WEB' | 'NETWORK' | 'MALWARE_FILE' | 'IDENTITY_IMPERSONATION' | 'PAYMENT_FINANCIAL'
  observableEvidence: string
  currentCapability: string
  futureCapability: string
  mustNotClaim: string
}

export const ATTACK_CLASSIFICATIONS: AttackClassification[] = [
  { id: 'SOCIAL_ENGINEERING', observableEvidence: 'Pressure, urgency, persuasion, or suspicious requests in content.', currentCapability: 'Rule-based content indicators.', futureCapability: 'Own ML classification evaluated against independent labels.', mustNotClaim: 'Do not infer attacker intent beyond observed content.' },
  { id: 'CREDENTIAL_ACCOUNT', observableEvidence: 'OTP, password, PIN, passcode, or login requests.', currentCapability: 'Credential indicators and guidance.', futureCapability: 'Category classifier with calibrated error analysis.', mustNotClaim: 'Do not claim account compromise occurred.' },
  { id: 'MALICIOUS_LINK_WEB', observableEvidence: 'URL structure, link, login, or verification language.', currentCapability: 'Structural URL analysis.', futureCapability: 'Optional verified reputation signals with provenance.', mustNotClaim: 'Do not claim malware or domain reputation.' },
  { id: 'NETWORK', observableEvidence: 'Packet, connection, DNS, ARP, or TLS telemetry.', currentCapability: 'No network telemetry.', futureCapability: 'Separate telemetry collectors and network detectors.', mustNotClaim: 'Do not claim IP spoofing, ARP spoofing, or MITM.' },
  { id: 'MALWARE_FILE', observableEvidence: 'File bytes, runtime behavior, or sandbox observations.', currentCapability: 'No file/runtime scanner.', futureCapability: 'Isolated file analysis pipeline.', mustNotClaim: 'Do not label a file malware from text alone.' },
  { id: 'IDENTITY_IMPERSONATION', observableEvidence: 'A message claims to represent an organization or authority.', currentCapability: 'Representation-claim indicator.', futureCapability: 'Verified identity evidence, if explicitly added.', mustNotClaim: 'Do not treat a claim as proof of identity.' },
  { id: 'PAYMENT_FINANCIAL', observableEvidence: 'Payment, transfer, banking, card, or financial-detail request.', currentCapability: 'Payment and financial indicators.', futureCapability: 'Narrow classifier with financial false-positive review.', mustNotClaim: 'Do not claim a transaction occurred or recipient is fraudulent.' },
]

export type AnalysisTransparency = {
  observedEvidence: Array<{ text: string; provenance: Provenance }>
  interpretation: Array<{ text: string; provenance: 'RULE_ENGINE' | 'URL_ANALYZER' }>
  explanation: { available: boolean; provenance: 'AI_EXPLANATION' }
  verification: Array<{ text: string; provenance: 'USER_VERIFICATION' }>
}

export type FutureMlTarget = {
  input: { text?: string; url?: string; normalizedFeatures: string[] }
  outputClasses: ['BENIGN', 'PHISHING', 'CREDENTIAL_THEFT', 'FINANCIAL_SCAM', 'RECRUITMENT_SCAM', 'DELIVERY_SCAM', 'IMPERSONATION', 'OTHER_SUSPICIOUS']
  evaluation: ['precision', 'recall', 'f1', 'confusion_matrix', 'false_positive_rate', 'false_negative_analysis', 'calibration', 'performance_by_category']
  role: 'DECISION_SUPPORT_ONLY'
}

export type TrainingExample = {
  sample_id: string
  input_type: 'message' | 'url' | 'screenshot'
  text?: string
  url?: string
  category?: string
  indicators: string[]
  request_patterns: string[]
  attack_chain: string[]
  label: string
  label_source: 'HUMAN_VERIFIED' | 'RULE_HEURISTIC' | 'PUBLIC_DATASET' | 'SYNTHETIC' | 'UNVERIFIED'
  annotation_confidence?: number
  timestamp: string
  dataset_version: string
}

export function createAnalysisTransparency(indicators: Array<{ label: string; reason: string; evidence: string }>, verification: string[]): AnalysisTransparency {
  return {
    observedEvidence: indicators.map((indicator) => ({ text: `${indicator.label}: ${indicator.evidence}`, provenance: 'RULE_ENGINE' })),
    interpretation: indicators.map((indicator) => ({ text: indicator.reason, provenance: 'RULE_ENGINE' })),
    explanation: { available: false, provenance: 'AI_EXPLANATION' },
    verification: verification.map((text) => ({ text, provenance: 'USER_VERIFICATION' })),
  }
}

export function isNetworkClaimUnsupported(text: string) {
  return /ip spoof|arp spoof|man[- ]in[- ]the[- ]middle|mitm|packet|dns manipulation|ddos/i.test(text)
}

export const FUTURE_ML_PIPELINE = ['RAW_INPUT', 'NORMALIZATION', 'FEATURE_EXTRACTION', 'LABELED_DATASET', 'TRAIN_VALIDATION_TEST_SPLIT', 'BASELINE_MODEL', 'EVALUATION', 'MODEL_VERSION', 'INFERENCE_ENGINE', 'TRUSTGUARD_DECISION_SUPPORT'] as const

export const SECURITY_SCOPE_COPY = {
  content: 'Content-level analysis uses submitted messages, OCR text, and observable scam indicators.',
  url: 'URL-level structural analysis examines URL form and characteristics; an IP-address URL is not IP spoofing.',
  network: 'Network-level attacks require telemetry TRUSTGUARD does not currently receive.',
}

export const SUPPORTED_CAPABILITIES = [
  'Suspicious language and structure analysis',
  'Credential, financial, urgency, impersonation, recruitment, OTP, password, and payment-request indicators',
  'URL structural analysis',
  'OCR-based text extraction',
  'Explainable evidence and deterministic heuristic risk scoring',
  'Supported attack-chain interpretation',
  'Local historical pattern analysis',
  'Recovery guidance',
  'Optional AI explanation that cannot override rule evidence',
] as const

export const UNSUPPORTED_CAPABILITIES = [
  'IP spoofing, source-IP validation, packet capture, or real-time network monitoring',
  'ARP spoofing or man-in-the-middle detection',
  'Malware execution analysis or sandboxing',
  'Domain reputation, WHOIS, DNS intelligence, or external threat-intelligence correlation',
  'Global scam-campaign detection',
  'Trained ML scam classification',
  'Certificate validation beyond the browser/runtime behavior used by the submitted URL',
] as const

export const RISK_SCORE_DEFINITION = 'The 0–100 score is a heuristic risk assessment based on observed indicators. It is not a probability of fraud, a probability that a person is a scammer, a guarantee of maliciousness, a certified cybersecurity verdict, or an ML confidence score.'
export const IP_SPOOFING_BOUNDARY = 'No. The current TRUSTGUARD prototype does not detect IP spoofing. IP spoofing is a network-level technique involving falsification of packet source addresses; TRUSTGUARD analyzes submitted content, URLs, extracted text, and related evidence rather than packet-level network traffic.'
export const TRUST_MODEL = {
  transparency: 'Show why the result was produced.',
  evidence: 'Show concrete observed indicators, not only a score.',
  uncertainty: 'Use UNCERTAIN when evidence is insufficient.',
  scope: 'Tell users what TRUSTGUARD actually checks.',
  verification: 'Recommend independent verification through trusted official channels.',
  recovery: 'Provide actionable steps after suspicious interaction.',
  noFalseAuthority: 'Never present a result as guaranteed safe or fraudulent.',
} as const

export function isHeuristicRiskScore(score: number) {
  return Number.isFinite(score) && score >= 0 && score <= 100
}

export type { SecurityTelemetry as FutureSecurityTelemetry }

export function hasNetworkTelemetry(telemetry?: SecurityTelemetry) {
  return Boolean(telemetry && Object.keys(telemetry).length > 0)
}

export function canClaimNetworkAttack(telemetry?: SecurityTelemetry) {
  return hasNetworkTelemetry(telemetry)
}

export function capabilityStatus(id: string) {
  return SECURITY_CAPABILITY_MATRIX.find((capability) => capability.id === id)?.status
}

export function provenanceForUrlStructure() { return 'URL_ANALYZER' as const }
export function provenanceForLocalHistory() { return 'LOCAL_HISTORY' as const }
export function provenanceForPatterns() { return 'PATTERN_RECOGNITION' as const }
export function provenanceForAiExplanation() { return 'AI_EXPLANATION' as const }

export const TRUSTGUARD_ARCHITECTURE = 'RULE_ENGINE → DECISION_SUPPORT → OPTIONAL_LLM_EXPLANATION; FUTURE_GOVERNED_ML_IS_SEPARATE'
export const TRUSTGUARD_ML_STATUS = 'Interface and evaluation foundation only; no model is trained or used.'
