export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH'

export type Indicator = {
  key: string
  label: string
  reason: string
  points: number
  evidence: string
  tone: 'critical' | 'warning'
}

export type AnalysisResult = {
  input: string
  score: number
  riskLevel: RiskLevel
  indicators: Indicator[]
  attackChain: string[]
  action: string[]
  verification: string[]
  summary: string
  urls: string[]
}

type Rule = Omit<Indicator, 'evidence'> & { patterns: RegExp[] }

const rules: Rule[] = [
  { key: 'advance-payment', label: 'Advance payment', reason: 'A fee, deposit, or payment is requested before the promised outcome.', points: 25, tone: 'critical', patterns: [/registration fee|processing fee|joining fee|security deposit|advance payment|pay\s*(?:₹|rs\.?|inr)?\s*[\d,]+|send money|transfer money/i] },
  { key: 'credentials', label: 'Credential harvesting', reason: 'The message asks for a secret credential that should never be shared.', points: 30, tone: 'critical', patterns: [/\botp\b|one[- ]time password|password|\bpin\b|passcode|\bcvv\b|login credentials/i] },
  { key: 'financial-info', label: 'Financial information request', reason: 'Bank, card, UPI, or account details could enable unauthorized access or transfers.', points: 25, tone: 'critical', patterns: [/bank details?|bank account|account number|card details?|credit card|debit card|upi(?: id)?|ifsc/i] },
  { key: 'urgency', label: 'Urgency or threat', reason: 'Pressure to act quickly makes independent verification less likely.', points: 15, tone: 'warning', patterns: [/immediately|urgent|act now|hurry|last chance|limited time|today only|account.{0,25}(?:blocked|suspend|close)|will be blocked/i] },
  { key: 'reward', label: 'Unrealistic reward or return', reason: 'Guaranteed prizes, cashback, salary, or returns are common scam hooks.', points: 20, tone: 'warning', patterns: [/guaranteed reward|lottery|prize|cashback|guaranteed (?:salary|return|employment)|double your|selected for/i] },
  { key: 'job', label: 'Unverified job claim', reason: 'Unexpected employment claims paired with fees or personal-data requests are high risk.', points: 20, tone: 'critical', patterns: [/work[- ]from[- ]home|job offer|recruiter|recruitment|salary|employment|selected for/i] },
  { key: 'phishing', label: 'Phishing link', reason: 'A link may lead to a lookalike page that collects logins or payments.', points: 25, tone: 'critical', patterns: [/login link|verify your account|password reset|https?:\/\/|www\./i] },
  { key: 'impersonation', label: 'Possible impersonation', reason: 'The sender invokes a bank, authority, company, or support role to appear trustworthy.', points: 20, tone: 'warning', patterns: [/bank|police|government|income tax|customer support|support team|company executive|official notice|recruiter/i] },
  { key: 'malware', label: 'Unknown app or attachment', reason: 'Untrusted apps or remote-access tools can expose your device and accounts.', points: 25, tone: 'critical', patterns: [/install apk|download.{0,30}(?:app|file)|remote[- ]access|anydesk|teamviewer|screen share|suspicious attachment/i] },
]

const urlShorteners = /(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|cutt\.ly|is\.gd)\//i
const urlPattern = /https?:\/\/[^\s]+|www\.[^\s]+/gi

function evidenceFor(text: string, patterns: RegExp[]) {
  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match) return match[0].replace(/[),.!?]+$/, '')
  }
  return text.slice(0, 80)
}

export function analyzeMessage(input: string): AnalysisResult {
  const text = input.normalize('NFKC').replace(/\s+/g, ' ').trim()
  const urls = text.match(urlPattern) ?? []
  const indicators = rules.filter((rule) => rule.patterns.some((pattern) => pattern.test(text))).map(({ patterns, ...rule }) => ({ ...rule, evidence: evidenceFor(text, patterns) }))
  if (urls.length && !indicators.some((item) => item.key === 'phishing')) {
    indicators.push({ key: 'phishing', label: 'Link detected', reason: 'Unexpected links should be opened only after checking the destination independently.', points: 10, tone: 'warning', evidence: urls[0] })
  }
  if (urls.some((url) => !/^https:\/\//i.test(url))) {
    indicators.push({ key: 'insecure-link', label: 'Non-HTTPS link', reason: 'The link does not use encrypted HTTPS transport.', points: 10, tone: 'warning', evidence: urls.find((url) => !/^https:\/\//i.test(url)) ?? urls[0] })
  }
  if (urls.some((url) => urlShorteners.test(url)) && !indicators.some((item) => item.key === 'short-link')) {
    indicators.push({ key: 'short-link', label: 'Shortened URL', reason: 'The destination is hidden behind a redirect, so its domain cannot be checked at a glance.', points: 15, tone: 'warning', evidence: urls.find((url) => urlShorteners.test(url)) ?? urls[0] })
  }
  const urlDetails = extractUrlDetails(text)
  if (urlDetails.some((item) => item.ipAddress || item.suspiciousCharacters.length || item.excessiveSubdomains || item.organizationMismatch || item.suspiciousKeywords.length >= 2)) indicators.push({ key: 'suspicious-url', label: 'Potentially suspicious URL characteristics', reason: 'The URL has structural or wording characteristics that deserve independent verification.', points: 20, tone: 'warning', evidence: urlDetails[0].url })
  const score = Math.min(100, indicators.reduce((total, item) => total + item.points, 0))
  const riskLevel: RiskLevel = score >= 60 ? 'HIGH' : score >= 30 ? 'MEDIUM' : 'LOW'
  const hasJob = indicators.some((item) => item.key === 'job')
  const hasPayment = indicators.some((item) => item.key === 'advance-payment' || item.key === 'financial-info')
  const hasLink = indicators.some((item) => item.key === 'phishing' || item.key === 'short-link' || item.key === 'insecure-link')
  const hasCredential = indicators.some((item) => item.key === 'credentials')
  const attackChain = indicators.length < 2 ? [] : hasJob && hasPayment ? ['FAKE JOB CLAIM', 'RECRUITER CONTACT', 'PAYMENT REQUEST', 'POTENTIAL FINANCIAL LOSS'] : hasCredential && hasLink ? ['IMPERSONATION', 'URGENT WARNING', 'PHISHING LINK', 'CREDENTIAL THEFT RISK'] : ['UNEXPECTED CONTACT', 'PRESSURE OR INCENTIVE', 'SENSITIVE REQUEST', 'POTENTIAL LOSS']
  const action = riskLevel === 'HIGH' ? ['DO NOT PAY', hasCredential ? 'DO NOT SHARE OTP OR PASSWORDS' : 'DO NOT SHARE BANK DETAILS', hasLink ? 'DO NOT CLICK THE PROVIDED LINK' : 'PAUSE BEFORE RESPONDING'] : riskLevel === 'MEDIUM' ? ['PAUSE BEFORE RESPONDING', 'VERIFY THE SENDER INDEPENDENTLY', 'DO NOT SHARE SENSITIVE DETAILS YET'] : ['NO STRONG RISK INDICATORS DETECTED', 'VERIFY UNEXPECTED REQUESTS BEFORE ACTING']
  const verification = hasJob ? ['Find the employer’s official website yourself.', 'Verify the vacancy through the official careers page.', 'Never pay a recruitment fee without independent verification.'] : indicators.some((item) => item.key === 'impersonation') ? ['Open the organization’s official app or website manually.', 'Use contact details published there, not in this message.', 'Do not use the link or phone number supplied by the sender.'] : hasPayment ? ['Verify the recipient identity through a separate trusted channel.', 'Confirm the transaction purpose and amount.', 'Do not transfer money solely because of urgency.'] : ['Check the sender using an independently trusted contact.', 'Do not click links or share sensitive details until verified.']
  return { input: text, score, riskLevel, indicators, attackChain, action, verification, urls, summary: indicators.length ? `${indicators.length} signal${indicators.length === 1 ? '' : 's'} found. These do not prove fraud, but they are reasons to pause and verify.` : 'No strong risk indicators were detected by the current rules. This is not a guarantee that the message is safe.' }
}

export function extractUrlDetails(input: string) {
  return (input.match(urlPattern) ?? []).map((url) => { try { const parsed = new URL(url.startsWith('www.') ? `https://${url}` : url); const domain = parsed.hostname; const suspiciousKeywords = ['login', 'verify', 'secure', 'update', 'account', 'wallet', 'claim', 'prize', 'refund'].filter((word) => `${domain}${parsed.pathname}`.toLowerCase().includes(word)); const suspiciousCharacters = /@|xn--|%[0-9a-f]{2}|-{2,}/i.test(url) ? ['@, punycode, encoded, or repeated-hyphen pattern'] : []; const subdomains = domain.split('.').filter(Boolean).length - 2; return { url, domain, https: /^https:\/\//i.test(url), shortened: urlShorteners.test(url), ipAddress: /^\\d{1,3}(?:\\.\\d{1,3}){3}$/.test(domain), suspiciousKeywords, suspiciousCharacters, excessiveSubdomains: Math.max(0, subdomains) > 2, organizationMismatch: /^(?:secure|login|verify|support|account)[-.]/i.test(domain) ? 'Domain begins with a trust-signaling label; verify the organization independently.' : '' } } catch { return { url, domain: 'Could not parse domain', https: false, shortened: false } } })
}
