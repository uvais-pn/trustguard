import type { AnalysisResult, RiskLevel } from './risk-engine'

export type IntelligenceIncident = Pick<AnalysisResult, 'riskLevel' | 'context' | 'indicators' | 'attackChainStages'> & { timestamp?: string }
export type CountItem = { key: string; label: string; count: number }
export type ScamIntelligence = {
  totalAnalyzed: number
  highRiskIncidents: number
  categories: CountItem[]
  indicators: CountItem[]
  attackChainStages: CountItem[]
  requestPatterns: CountItem[]
  sampleState: 'empty' | 'limited' | 'sufficient'
  summary: string
}

export const INTELLIGENCE_MINIMUM_SAMPLE = 5
const stageOrder = ['CONTACT', 'TRUST', 'PRESSURE', 'REQUEST', 'ACTION', 'CONSEQUENCE']
const requestDefinitions = [
  { key: 'otp', label: 'OTP request', indicators: ['credentials'] },
  { key: 'credentials', label: 'Password / credential request', indicators: ['credentials'] },
  { key: 'payment', label: 'Payment request', indicators: ['advance-payment'] },
  { key: 'financial-info', label: 'Bank / financial information request', indicators: ['financial-info'] },
  { key: 'link', label: 'Suspicious link interaction', indicators: ['phishing', 'short-link', 'insecure-link', 'suspicious-url'] },
  { key: 'file', label: 'File / app download request', indicators: ['malware'] },
] as const

function countItems(values: Array<{ key: string; label: string }>) {
  const counts = new Map<string, CountItem>()
  for (const value of values) {
    const current = counts.get(value.key)
    counts.set(value.key, current ? { ...current, count: current.count + 1 } : { ...value, count: 1 })
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

export function aggregateScamIntelligence(incidents: IntelligenceIncident[]): ScamIntelligence {
  const totalAnalyzed = incidents.length
  const categories = countItems(incidents.map((incident) => ({ key: incident.context.label, label: incident.context.label })))
  const indicators = countItems(incidents.flatMap((incident) => incident.indicators.map((indicator) => ({ key: indicator.key, label: indicator.label }))))
  const attackChainStages = countItems(incidents.flatMap((incident) => incident.attackChainStages.map((stage) => ({ key: stage.stage, label: stage.stage })))).sort((a, b) => stageOrder.indexOf(a.key) - stageOrder.indexOf(b.key))
  const requestPatterns = countItems(incidents.flatMap((incident) => requestDefinitions.filter((request) => request.indicators.some((key) => incident.indicators.some((indicator) => indicator.key === key))).filter((request) => request.key !== 'otp' || incident.indicators.some((indicator) => indicator.key === 'credentials' && /otp|one[- ]time password/i.test(indicator.evidence))).filter((request) => request.key !== 'credentials' || incident.indicators.some((indicator) => indicator.key === 'credentials' && !/otp|one[- ]time password/i.test(indicator.evidence))).map(({ key, label }) => ({ key, label }))))
  const highRiskIncidents = incidents.filter((incident) => incident.riskLevel === 'HIGH').length
  const sampleState = totalAnalyzed === 0 ? 'empty' : totalAnalyzed < INTELLIGENCE_MINIMUM_SAMPLE ? 'limited' : 'sufficient'
  const summary = totalAnalyzed === 0 ? 'No local intelligence yet. Analyze messages or URLs to build your private scam history.' : sampleState === 'limited' ? `Limited local data from ${totalAnalyzed} analyzed incident${totalAnalyzed === 1 ? '' : 's'}. Recurring trends may not yet be reliable.` : `Local intelligence based on ${totalAnalyzed} analyzed incidents.`
  return { totalAnalyzed, highRiskIncidents, categories, indicators, attackChainStages, requestPatterns, sampleState, summary }
}
