export type CapabilityStatus = 'SUPPORTED' | 'PARTIALLY_SUPPORTED' | 'NOT_SUPPORTED' | 'FUTURE_EXTENSION'

export type CapabilityDefinition = {
  name: string
  category: 'CONTENT' | 'URL' | 'OCR' | 'HISTORY' | 'AI' | 'NETWORK' | 'MALWARE' | 'DATA'
  status: CapabilityStatus
  explanation: string
  evidenceSource: string
  futureExtension?: string
}

export const capabilityMatrix: CapabilityDefinition[] = [
  { name: 'Submitted text analysis', category: 'CONTENT', status: 'SUPPORTED', explanation: 'Analyzes submitted text for observable scam indicators.', evidenceSource: 'Deterministic rule engine' },
  { name: 'Deterministic scam-risk heuristics', category: 'CONTENT', status: 'SUPPORTED', explanation: 'Combines observed indicators into a transparent 0–100 heuristic assessment.', evidenceSource: 'Risk engine and extracted indicators' },
  { name: 'Evidence versus interpretation', category: 'CONTENT', status: 'SUPPORTED', explanation: 'Separates observed text from the rule-based meaning assigned to it.', evidenceSource: 'Indicator evidence and reasons' },
  { name: 'Supported attack-chain interpretation', category: 'CONTENT', status: 'PARTIALLY_SUPPORTED', explanation: 'Interprets supported social-engineering stages when observable in content.', evidenceSource: 'Attack-chain rules', futureExtension: 'Expanded categories require independent evaluation.' },
  { name: 'URL structural analysis', category: 'URL', status: 'SUPPORTED', explanation: 'Examines URL form and observable structure only.', evidenceSource: 'URL analyzer', futureExtension: 'Reputation or DNS signals would require a separately governed service.' },
  { name: 'OCR-assisted text extraction', category: 'OCR', status: 'SUPPORTED', explanation: 'Extracts text from a user-provided image; OCR can be imperfect.', evidenceSource: 'Tesseract OCR' },
  { name: 'Local History and pattern recognition', category: 'HISTORY', status: 'SUPPORTED', explanation: 'Uses local saved analyses for local summaries and patterns.', evidenceSource: 'Browser-local History', futureExtension: 'Institutional aggregation would require explicit privacy design.' },
  { name: 'Recovery and verification guidance', category: 'CONTENT', status: 'SUPPORTED', explanation: 'Provides cautious next steps and independent verification guidance.', evidenceSource: 'Rule-based recommendations' },
  { name: 'Optional AI explanation', category: 'AI', status: 'PARTIALLY_SUPPORTED', explanation: 'Adds a secondary explanation when available; it does not determine the risk result.', evidenceSource: 'AI explanation route', futureExtension: 'Evaluate explanation quality without making AI authoritative.' },
  { name: 'IP spoofing detection', category: 'NETWORK', status: 'NOT_SUPPORTED', explanation: 'Not detected. Source-address falsification is a packet-level network problem.', evidenceSource: 'No packet or source-IP telemetry', futureExtension: 'Network collectors and validated detectors would be required.' },
  { name: 'ARP spoofing detection', category: 'NETWORK', status: 'NOT_SUPPORTED', explanation: 'Not detected because the prototype cannot observe local ARP traffic.', evidenceSource: 'No local network telemetry', futureExtension: 'Endpoint or network sensor with ARP observations.' },
  { name: 'MITM detection', category: 'NETWORK', status: 'NOT_SUPPORTED', explanation: 'Not detected because interception requires network, session, certificate, or endpoint telemetry.', evidenceSource: 'No session or network telemetry', futureExtension: 'Separate network/session detection layer.' },
  { name: 'DNS spoofing detection', category: 'NETWORK', status: 'NOT_SUPPORTED', explanation: 'URL structure analysis is not DNS validation or spoofing detection.', evidenceSource: 'No DNS observations', futureExtension: 'Independent resolver comparison and provenance.' },
  { name: 'Malware and ransomware runtime analysis', category: 'MALWARE', status: 'NOT_SUPPORTED', explanation: 'Files are not executed or sandboxed, and endpoint behavior is not observed.', evidenceSource: 'No file/runtime/process telemetry', futureExtension: 'Isolated file and endpoint analysis pipeline.' },
  { name: 'Network intrusion detection', category: 'NETWORK', status: 'NOT_SUPPORTED', explanation: 'No packet capture, flow telemetry, or real-time network monitoring exists.', evidenceSource: 'Content-only prototype boundary', futureExtension: 'Separate telemetry and detection architecture.' },
  { name: 'Global threat intelligence and campaign correlation', category: 'DATA', status: 'NOT_SUPPORTED', explanation: 'Local patterns are not global reputation or campaign intelligence.', evidenceSource: 'No external intelligence source', futureExtension: 'Governed, provenance-preserving intelligence integration.' },
  { name: 'Trained ML scam classifier', category: 'DATA', status: 'NOT_SUPPORTED', explanation: 'No governed training corpus has been imported and no model is used for classification.', evidenceSource: 'Dataset governance status', futureExtension: 'Governed labels, splits, calibration, and false-positive/negative evaluation.' },
  { name: 'Probability-calibrated fraud prediction', category: 'DATA', status: 'NOT_SUPPORTED', explanation: 'The score is heuristic, not a calibrated probability.', evidenceSource: 'Risk-score contract', futureExtension: 'Independent labelled evaluation and calibration.' },
]

export const supportedCapabilities = capabilityMatrix.filter((item) => item.status === 'SUPPORTED' || item.status === 'PARTIALLY_SUPPORTED')
export const unsupportedCapabilities = capabilityMatrix.filter((item) => item.status === 'NOT_SUPPORTED' || item.status === 'FUTURE_EXTENSION')
export const capabilityByName = (name: string) => capabilityMatrix.find((item) => item.name === name)
