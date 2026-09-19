export type TruthLabel = 'CURRENT FACT' | 'HYPOTHESIS' | 'PILOT REQUIREMENT' | 'FUTURE MODEL' | 'MEASUREMENT PLAN'

export type ProductDefinition = {
  name: string
  category: string
  corePromise: string[]
  prohibitedClaims: string[]
}

export const productDefinition: ProductDefinition = {
  name: 'TRUSTGUARD',
  category: 'Scam-risk and digital-fraud decision-support system',
  corePromise: ['PAUSE', 'ANALYZE', 'UNDERSTAND EVIDENCE', 'ASSESS RISK', 'TAKE A SAFER ACTION', 'VERIFY INDEPENDENTLY', 'RECOVER IF ALREADY AFFECTED'],
  prohibitedClaims: ['universal fraud detection', 'antivirus', 'network intrusion detection', 'guaranteed scam detection', 'replacement for banks, law enforcement, or security professionals', 'authoritative fraud verdict system'],
}

export type CustomerSegment = { id: string; label: string; audience: string[]; value: string[]; truth: TruthLabel }
export const customerSegments: CustomerSegment[] = [
  { id: 'individuals', label: 'Individuals', audience: ['students', 'job seekers', 'families', 'general digital users'], value: ['decision support before payment, credential sharing, or clicking'], truth: 'HYPOTHESIS' },
  { id: 'education', label: 'Educational institutions', audience: ['colleges', 'universities', 'student-support organizations'], value: ['awareness, safer decisions, incident reporting, and privacy-controlled insight'], truth: 'FUTURE MODEL' },
  { id: 'organizations', label: 'Organizations', audience: ['employers', 'HR organizations', 'recruitment platforms'], value: ['pre-action screening and safer communication workflows'], truth: 'FUTURE MODEL' },
  { id: 'api', label: 'Platform/API', audience: ['job, financial, and communication platforms'], value: ['host application receives risk, evidence, and recommendation for its own decision UX'], truth: 'FUTURE MODEL' },
]

export const businessModels = [
  { id: 'b2c', name: 'B2C', truth: 'HYPOTHESIS' as TruthLabel, offering: 'Free basic analysis with optional premium capabilities; pricing and willingness to pay are unvalidated.' },
  { id: 'institutional', name: 'Institutional / B2B', truth: 'FUTURE MODEL' as TruthLabel, offering: 'Privacy-controlled deployment, administration, reporting, and policy configuration would require pilot and production work.' },
  { id: 'api', name: 'API', truth: 'FUTURE MODEL' as TruthLabel, offering: 'Usage-based, subscription, or enterprise commercial models are possible but no prices or API deployment are established.' },
]

export const businessModelCanvas = {
  customerSegments: 'Individuals and future institutional, organizational, and platform customers.',
  valueProposition: 'Decision support that makes evidence, uncertainty, safer action, verification, and recovery visible before a high-risk action.',
  channels: 'Direct product, education programs, institutional pilots, and future host-application integrations.',
  customerRelationships: 'Self-serve decision support with future guided onboarding and institutional support.',
  revenueStreams: 'Potential consumer premium, institutional contracts, or API subscription/usage revenue; all unvalidated.',
  keyActivities: 'Rule maintenance, evaluation, privacy/security operations, user research, support, and future governance.',
  keyResources: 'Deterministic engine, evidence UX, privacy controls, evaluation data, infrastructure, and operational expertise.',
  keyPartners: 'Potential educational, safety, platform, and research partners; none are current partnerships.',
  costStructure: 'Infrastructure, AI/API usage, security, development, support, compliance, and monitoring; no exact costs claimed.',
} as const

export const packaging = {
  currentPrototype: ['content analysis', 'URL structural analysis', 'OCR', 'heuristic risk', 'evidence', 'recommendations', 'verification', 'recovery', 'local History/patterns', 'optional AI explanation'],
  pilotRequirements: ['stronger privacy controls', 'production authentication', 'monitoring', 'controlled deployment', 'consent and data policy', 'reliability measurement', 'security review', 'support process'],
  productionFuture: ['production API', 'governed ML', 'threat intelligence', 'organization verification', 'network/security integrations', 'enterprise administration'],
} as const

export const pilotDesign = {
  objective: 'Determine whether TRUSTGUARD improves users\' ability to recognize suspicious digital content and choose safer actions.',
  groups: ['Group A: controlled users without TRUSTGUARD assistance', 'Group B: controlled users with TRUSTGUARD assistance'],
  tasks: ['fake job offers', 'phishing', 'OTP requests', 'credential theft', 'financial scams', 'benign messages', 'ambiguous messages'],
  guardrails: ['synthetic or consented data only', 'no unnecessary personal data', 'no training use without separate authorization', 'never present output as guaranteed truth', 'do not claim population fraud prevention from a small pilot', 'no silent ML training'],
} as const

export type MetricDefinition = { name: string; definition: string; numerator: string; denominator: string; population: string; dataSource: string; limitations: string; label: TruthLabel }
export const pilotMetrics: MetricDefinition[] = [
  { name: 'Safer-action selection rate', definition: 'Scenarios where a participant selects the predefined safer action.', numerator: 'Participants selecting the predefined safer action', denominator: 'Eligible completed scenario decisions', population: 'Controlled pilot participants and synthetic scenarios', dataSource: 'Task response record', limitations: 'Not fraud-detection accuracy or real-world prevention.', label: 'MEASUREMENT PLAN' },
  { name: 'Verification completion', definition: 'Scenarios where the participant completes the instructed independent verification step.', numerator: 'Participants completing the verification task', denominator: 'Participants assigned a verification task', population: 'Controlled pilot participants', dataSource: 'Task completion record', limitations: 'Completion does not prove the external organization is safe.', label: 'MEASUREMENT PLAN' },
  { name: 'Inappropriate action rate', definition: 'Scenarios where the participant chooses a risky action despite the scenario evidence.', numerator: 'Risky action selections', denominator: 'Eligible completed scenario decisions', population: 'Controlled pilot participants', dataSource: 'Task response record', limitations: 'Depends on task wording and predefined labels.', label: 'MEASUREMENT PLAN' },
  { name: 'Explanation comprehension', definition: 'Participants correctly identify the relevant evidence and limitation after analysis.', numerator: 'Participants meeting the comprehension rubric', denominator: 'Participants completing the comprehension item', population: 'Controlled pilot participants', dataSource: 'Post-task comprehension check', limitations: 'A small sample cannot establish broad usability.', label: 'MEASUREMENT PLAN' },
  { name: 'Analysis completion rate', definition: 'Submitted analyses that produce a usable result without an application failure.', numerator: 'Completed usable analyses', denominator: 'Valid analysis attempts', population: 'Controlled pilot analysis attempts', dataSource: 'Application monitoring', limitations: 'Does not measure correctness.', label: 'MEASUREMENT PLAN' },
]

export const goToMarketHypothesis = ['PROTOTYPE', 'CONTROLLED USER TEST', 'SMALL PILOT', 'MEASURE', 'ITERATE', 'INSTITUTIONAL PILOT', 'PRODUCTION READINESS', 'SCALE'] as const

export const privacyReadinessChecklist = ['data minimization', 'retention policy', 'deletion policy', 'consent where required', 'access control', 'encryption', 'audit logging', 'incident response', 'AI data handling', 'third-party provider review', 'user transparency', 'security testing', 'legal/compliance review appropriate to deployment'] as const

export const competitivePositioning = [
  ['Search engine', 'Information discovery', 'Different workflow'],
  ['General AI assistant', 'General reasoning', 'TRUSTGUARD is decision-oriented'],
  ['Antivirus', 'Device and malware protection', 'Different threat layer'],
  ['Email spam filter', 'Message filtering', 'Different intervention'],
  ['Bank fraud system', 'Transaction monitoring', 'Different environment'],
  ['TRUSTGUARD', 'Scam-risk decision support', 'Current focus'],
] as const

export const potentialDefensibility = ['evidence-first decision workflow', 'explainable deterministic baseline', 'verification/recovery loop', 'governed future intelligence', 'legitimately created domain-specific datasets', 'institutional workflows', 'validated evaluation data', 'integrations', 'transparency-based user trust']

export const businessTruthRules = [
  /\bwe (have|generate) (customers|users|revenue|partnerships|deployments)\b/i,
  /\b\d+%\s*(accurate|reduction|of users|fraud prevention)\b/i,
  /\b(prevents? fraud|detects? all phishing|production[- ]ready)\b/i,
  /\b\d+[,.]?\d*\s*(customers|users|dollars|rupees)\b|\b\d+[,.]?\d*\s+users?\s+(use|using)\b/i,
]

export function containsUnsupportedBusinessClaim(text: string) { return businessTruthRules.some((rule) => rule.test(text)) }

export const futureArchitectureStatement = 'Content Layer + future Network Layer + future Intelligence Layer → Evidence / Risk → Decision Support → Verify / Recover'
