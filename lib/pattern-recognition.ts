import type { AnalysisResult } from './risk-engine'
import type { IntelligenceIncident, CountItem } from './scam-intelligence'

export const PATTERN_MINIMUM_SAMPLE = 5

type Feature = { key: string; label: string }
export type LocalPattern = CountItem & { total: number; percentage: number; kind: 'single' | 'combination' | 'sequence' }
export type PatternRecognition = {
  totalAnalyzed: number
  sampleState: 'empty' | 'limited' | 'sufficient'
  summary: string
  singleFeatures: LocalPattern[]
  combinations: LocalPattern[]
  sequences: LocalPattern[]
  currentMatches: LocalPattern[]
}

const stageOrder = ['CONTACT', 'TRUST', 'PRESSURE', 'REQUEST', 'ACTION', 'CONSEQUENCE']
const combinations = [
  { key: 'urgency+payment', label: 'Urgency + payment request', features: ['urgency', 'payment'] },
  { key: 'urgency+otp', label: 'Urgency + OTP request', features: ['urgency', 'otp'] },
  { key: 'urgency+credentials', label: 'Urgency + credential request', features: ['urgency', 'credentials'] },
  { key: 'link+credentials', label: 'Suspicious link + credential request', features: ['link', 'credentials'] },
  { key: 'recruitment+payment', label: 'Recruitment + payment request', features: ['recruitment', 'payment'] },
  { key: 'impersonation+otp', label: 'Impersonation + OTP request', features: ['impersonation', 'otp'] },
] as const

function countFor(incidents: IntelligenceIncident[]) {
  return incidents.map((incident) => {
    const keys = new Set<string>()
    const features: Feature[] = []
    const add = (key: string, label: string) => { if (!keys.has(key)) { keys.add(key); features.push({ key, label }) } }
    incident.indicators.forEach((indicator) => {
      if (indicator.key === 'urgency') add('urgency', 'Urgency')
      if (indicator.key === 'advance-payment') add('payment', 'Payment request')
      if (indicator.key === 'credentials' && /otp|one[- ]time password/i.test(indicator.evidence)) add('otp', 'OTP request')
      if (indicator.key === 'credentials' && !/otp|one[- ]time password/i.test(indicator.evidence)) add('credentials', 'Credential request')
      if (indicator.key === 'financial-info') add('financial-info', 'Financial-information request')
      if (['phishing', 'short-link', 'insecure-link', 'suspicious-url'].includes(indicator.key)) add('link', 'Suspicious link')
      if (indicator.key === 'job') add('recruitment', 'Recruitment')
      if (indicator.key === 'impersonation') add('impersonation', 'Impersonation')
    })
    const category = incident.context.label
    if (category !== 'Context unclear') add(`category:${category}`, category)
    return { incident, keys, features }
  })
}

function toPattern(key: string, label: string, count: number, total: number, kind: LocalPattern['kind']): LocalPattern {
  return { key, label, count, total, percentage: total ? Math.round((count / total) * 100) : 0, kind }
}

export function recognizeLocalPatterns(incidents: IntelligenceIncident[], current?: IntelligenceIncident): PatternRecognition {
  const totalAnalyzed = incidents.length
  const sampleState = totalAnalyzed === 0 ? 'empty' : totalAnalyzed < PATTERN_MINIMUM_SAMPLE ? 'limited' : 'sufficient'
  const summary = totalAnalyzed === 0 ? 'No local patterns yet.' : sampleState === 'limited' ? `Not enough local incidents to identify recurring patterns from ${totalAnalyzed} stored incident${totalAnalyzed === 1 ? '' : 's'}.` : `Patterns are calculated from ${totalAnalyzed} locally analyzed incidents.`
  if (totalAnalyzed < PATTERN_MINIMUM_SAMPLE) return { totalAnalyzed, sampleState, summary, singleFeatures: [], combinations: [], sequences: [], currentMatches: [] }
  const featureRows = countFor(incidents)
  const featureCounts = new Map<string, Feature & { count: number }>()
  featureRows.forEach(({ features }) => features.forEach((feature) => { const existing = featureCounts.get(feature.key); featureCounts.set(feature.key, { ...feature, count: (existing?.count ?? 0) + 1 }) }))
  const singleFeatures = [...featureCounts.values()].filter((feature) => feature.count > 1).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)).slice(0, 8).map((feature) => toPattern(feature.key, feature.label, feature.count, totalAnalyzed, 'single'))
  const combinationsFound = combinations.map((combo) => { const count = featureRows.filter((row) => combo.features.every((feature) => row.keys.has(feature))).length; return count > 1 ? toPattern(combo.key, combo.label, count, totalAnalyzed, 'combination') : null }).filter((item): item is LocalPattern => item !== null).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
  const sequenceCounts = new Map<string, number>()
  featureRows.forEach(({ incident }) => { const sequence = incident.attackChainStages.map((stage) => stage.stage).filter((stage, index, stages) => stages.indexOf(stage) === index).sort((a, b) => stageOrder.indexOf(a) - stageOrder.indexOf(b)); for (let size = 3; size <= Math.min(4, sequence.length); size += 1) for (let start = 0; start <= sequence.length - size; start += 1) { const key = sequence.slice(start, start + size).join('→'); sequenceCounts.set(key, (sequenceCounts.get(key) ?? 0) + 1) } })
  const sequences = [...sequenceCounts.entries()].filter(([, count]) => count > 1).map(([key, count]) => toPattern(key, key, count, totalAnalyzed, 'sequence')).sort((a, b) => b.count - a.count || b.label.split('→').length - a.label.split('→').length || a.label.localeCompare(b.label)).slice(0, 5)
  const currentMatches = current ? combinationsFound.filter((pattern) => { const row = countFor([current])[0]; const combo = combinations.find((item) => item.key === pattern.key); return combo?.features.every((feature) => row.keys.has(feature)) ?? false }) : []
  return { totalAnalyzed, sampleState, summary, singleFeatures, combinations: combinationsFound, sequences, currentMatches }
}

export function patternEvidence(pattern: LocalPattern) { return `${pattern.count} of ${pattern.total} incidents (${pattern.percentage}%)` }

export function intelligenceIncidentFromAnalysis(analysis: AnalysisResult): IntelligenceIncident { return { riskLevel: analysis.riskLevel, context: analysis.context, indicators: analysis.indicators, attackChainStages: analysis.attackChainStages, timestamp: new Date().toISOString() } }

export function featurePatternLabels(patterns: LocalPattern[]) { return patterns.map((pattern) => pattern.label) }
