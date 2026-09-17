export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'UNCERTAIN'

export type Indicator = {
  key: string
  label: string
  reason: string
  points: number
  evidence: string
  tone: 'critical' | 'warning'
}

export type ContextAnalysis = {
  label: string
  signals: string[]
  explanation: string
}

export type AttackStage = {
  stage: string
  signal: string
  explanation: string
  evidence?: string
}

export type AnalysisResult = {
  input: string
  context: ContextAnalysis
  attackChainStages: AttackStage[]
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

function detectContext(text: string, indicators: Indicator[], urls: string[]): ContextAnalysis {
  const has = (key: string) => indicators.some((item) => item.key === key)
  const signals = (items: string[]) => items.filter(Boolean)
  if (has('job')) return { label: 'Job recruitment message', signals: signals([has('advance-payment') ? 'Registration or advance payment requested' : '', has('urgency') ? 'Urgency used' : '', has('financial-info') ? 'Banking information requested' : '', has('phishing') ? 'Link or verification flow included' : '']), explanation: 'Recruitment context becomes high risk when employment promises are paired with fees, pressure, links, or sensitive information requests.' }
  if (has('impersonation') && (has('credentials') || has('phishing') || has('urgency'))) return { label: 'Account or security warning', signals: signals([has('urgency') ? 'Urgency or account threat used' : '', has('credentials') ? 'Credentials or OTP requested' : '', has('phishing') ? 'Verification link included' : '', 'Sender or domain not verified']), explanation: 'Security-warning context is risky because fear and urgency can push people toward fake login pages or sharing secrets.' }
  if (has('advance-payment') || has('financial-info')) return { label: 'Payment or financial request', signals: signals([has('advance-payment') ? 'Payment or transfer requested' : '', has('financial-info') ? 'Banking or card information requested' : '', has('urgency') ? 'Pressure to act quickly' : '', urls.length ? 'Website or link involved' : '']), explanation: 'Financial context raises the stakes: a mistaken response can cause direct monetary loss or expose payment details.' }
  if (/delivery|courier|parcel|refund|return|cashback/i.test(text)) return { label: 'Delivery or refund message', signals: signals([has('phishing') ? 'Link or verification flow included' : '', has('credentials') ? 'OTP or password requested' : '', has('financial-info') ? 'Payment information requested' : '', has('urgency') ? 'Urgency used' : '']), explanation: 'Delivery and refund messages are commonly used as believable pretexts for fake tracking pages, fees, or credential theft.' }
  if (/investment|trading|crypto|mutual fund|profit|return on investment/i.test(text)) return { label: 'Investment or financial opportunity', signals: signals([has('reward') ? 'Unrealistic return or reward' : '', has('advance-payment') ? 'Payment requested' : '', has('financial-info') ? 'Financial details requested' : '', has('urgency') ? 'Pressure to act quickly' : '']), explanation: 'Investment context needs extra caution because guaranteed returns and rushed deposits can lead to financial loss.' }
  if (/income tax|tax department|police|court|government|official notice|aadhaar|passport/i.test(text)) return { label: 'Government or authority message', signals: signals([has('impersonation') ? 'Authority or official identity invoked' : '', has('urgency') ? 'Threat of penalty or account action' : '', has('credentials') ? 'Secret credential requested' : '', has('phishing') ? 'Link included' : '']), explanation: 'Authority context can make threats feel legitimate, so verify through the official government website or office independently.' }
  if (/instagram|facebook|whatsapp|telegram|social media|dm|direct message/i.test(text)) return { label: 'Social-media message', signals: signals([has('phishing') ? 'Link included' : '', has('credentials') ? 'Credential or OTP request' : '', has('advance-payment') ? 'Payment request' : '', has('reward') ? 'Prize or reward claim' : '']), explanation: 'Social-media context provides a low-friction path for impersonation, fake promotions, and account takeover attempts.' }
  if (has('credentials')) return { label: 'Request for credentials or OTP', signals: signals(['OTP, password, PIN, or passcode requested', has('urgency') ? 'Urgency used' : '', has('phishing') ? 'Link included' : '']), explanation: 'Credentials and OTPs are authentication secrets. Legitimate organizations should not ask you to disclose them in a message.' }
  if (has('phishing') || urls.length) return { label: 'Suspicious website or link', signals: signals([has('phishing') ? 'Verification or login language' : 'Link detected', has('short-link') ? 'Shortened URL' : '', 'Destination not independently verified']), explanation: 'Website context changes the risk because a link can redirect to a lookalike page that collects information or payments.' }
  return { label: 'Context unclear', signals: [], explanation: 'There is not enough contextual evidence to classify the surrounding situation. Review the exact request and verify the sender independently.' }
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
  const riskLevel: RiskLevel = indicators.length === 0 ? 'UNCERTAIN' : score >= 60 ? 'HIGH' : score >= 30 ? 'MEDIUM' : 'LOW'
  const hasJob = indicators.some((item) => item.key === 'job')
  const hasPayment = indicators.some((item) => item.key === 'advance-payment' || item.key === 'financial-info')
  const hasLink = indicators.some((item) => item.key === 'phishing' || item.key === 'short-link' || item.key === 'insecure-link')
  const hasCredential = indicators.some((item) => item.key === 'credentials')
  const indicatorEvidence = (keys: string[]) => indicators.find((item) => keys.includes(item.key))?.evidence
  const attackChainStages: AttackStage[] = []
  if (indicators.length > 0) attackChainStages.push({ stage: 'CONTACT', signal: hasJob ? 'Fake job message' : 'Unexpected contact', explanation: 'An unsolicited message opens the interaction and creates the first opportunity for manipulation.', evidence: text.slice(0, 90) })
  if (indicators.some((item) => item.key === 'impersonation')) attackChainStages.push({ stage: 'TRUST / IMPERSONATION', signal: 'Recruiter, bank, authority, or support identity invoked', explanation: 'The sender borrows a trusted identity to make the request feel legitimate.', evidence: indicatorEvidence(['impersonation']) })
  if (indicators.some((item) => item.key === 'urgency')) attackChainStages.push({ stage: 'URGENCY', signal: 'Pressure to act quickly', explanation: 'Time pressure discourages independent verification and increases impulsive decisions.', evidence: indicatorEvidence(['urgency']) })
  if (indicators.some((item) => ['advance-payment', 'financial-info', 'credentials', 'phishing', 'malware'].includes(item.key))) attackChainStages.push({ stage: 'REQUEST', signal: hasJob ? 'Registration fee or bank details requested' : 'Sensitive action requested', explanation: 'The interaction shifts from a claim or warning to a concrete action from the recipient.', evidence: indicatorEvidence(['advance-payment', 'financial-info', 'credentials', 'phishing', 'malware']) })
  if (hasPayment || hasCredential || hasLink) attackChainStages.push({ stage: hasCredential || hasLink ? 'PAYMENT / CREDENTIALS / OTP' : 'PAYMENT', signal: hasCredential ? 'OTP, password, or PIN requested' : hasPayment ? 'Money or financial details requested' : 'Link or login action requested', explanation: hasCredential ? 'Sharing authentication secrets can enable account takeover.' : hasPayment ? 'Payment or bank details can lead to direct financial loss.' : 'A link can lead to a lookalike page that collects information.', evidence: indicatorEvidence(['credentials', 'financial-info', 'advance-payment', 'phishing', 'short-link']) })
  if (attackChainStages.length >= 2) attackChainStages.push({ stage: 'POTENTIAL LOSS', signal: hasCredential ? 'Potential account takeover' : hasPayment ? 'Potential financial loss' : 'Potential data or access loss', explanation: 'This is a plausible outcome if the requested action is completed; it is not a claim that fraud has occurred.' })
  const attackChain = attackChainStages.map((item) => item.signal)
  const action = riskLevel === 'HIGH' ? ['DO NOT PAY', hasCredential ? 'DO NOT SHARE OTP OR PASSWORDS' : 'DO NOT SHARE BANK DETAILS', hasLink ? 'DO NOT CLICK THE PROVIDED LINK' : 'STOP COMMUNICATION', 'VERIFY THROUGH AN OFFICIAL SOURCE', 'REPORT OR BLOCK THE SENDER IF APPROPRIATE'] : riskLevel === 'MEDIUM' ? ['VERIFY THE SENDER INDEPENDENTLY', hasLink ? 'DO NOT CLICK UNKNOWN LINKS' : 'PAUSE BEFORE RESPONDING', 'DO NOT SHARE SENSITIVE DETAILS YET', 'CONTACT THE ORGANIZATION USING AN OFFICIAL CHANNEL'] : riskLevel === 'LOW' ? ['NO MAJOR RISK SIGNALS WERE DETECTED', 'VERIFY SENSITIVE OR UNEXPECTED REQUESTS THROUGH NORMAL TRUSTED CHANNELS'] : ['TRUSTGUARD CANNOT CONFIDENTLY DETERMINE LEGITIMACY', 'VERIFY THE ORGANIZATION OR SENDER INDEPENDENTLY', 'AVOID SHARING SENSITIVE INFORMATION UNTIL VERIFIED']
  const verification = riskLevel === 'UNCERTAIN' ? ['Find the sender or organization through an official website or app you open yourself.', 'Check the exact request, sender identity, domain, amount, and requested action using independent sources.', 'Provide the original sender details, full URL, timing, and surrounding conversation if you need a more specific review.', 'Do not click, pay, reply, or share sensitive information until legitimacy is independently verified.'] : hasJob ? ['Search for the company’s official careers page yourself.', 'Check whether the exact job and salary claim exists there.', 'Compare the recruiter name, email domain, and contact details with the official listing.', 'Verify using contact details obtained independently from the company website.', 'Never pay recruitment or registration fees before verification.'] : indicators.some((item) => item.key === 'impersonation') ? ['Open the bank, service, or organization’s official app or website manually.', 'Check the account, notice, or security alert inside that official channel.', 'Compare the sender, domain, and request with information published by the organization.', 'Contact the organization using an official number or contact page found independently.', 'Do not use links, phone numbers, or email addresses supplied by this message.'] : urls.length ? ['Check the domain spelling character by character.', 'Confirm whether HTTPS is present, but do not treat it as proof of legitimacy.', 'Look up the organization through an independently found official website.', 'Compare the page identity and contact information with trusted official sources.', 'Do not log in, pay, or submit details until the destination is independently verified.'] : hasPayment ? ['Verify the recipient identity through a separate trusted channel.', 'Confirm the transaction purpose, amount, and account details independently.', 'Compare the request with an official invoice, account, or support record.', 'Do not transfer money solely because of urgency.', 'Never use contact details supplied by the suspicious message.'] : ['Check the sender using an independently trusted contact.', 'Compare names, domains, amounts, and requested actions with official information.', 'Do not click links or share sensitive details until verified.', 'Never use contact details supplied by the suspicious message.']
  const context = detectContext(text, indicators, urls)
  return { input: text, context, attackChainStages, score, riskLevel, indicators, attackChain, action, verification, urls, summary: indicators.length ? `${indicators.length} signal${indicators.length === 1 ? '' : 's'} found. These do not prove fraud, but they are reasons to pause and verify.` : 'No strong risk indicators were detected by the current rules. This is not a guarantee that the message is safe.' }
}

export function extractUrlDetails(input: string) {
  return (input.match(urlPattern) ?? []).map((url) => { try { const parsed = new URL(url.startsWith('www.') ? `https://${url}` : url); const domain = parsed.hostname; const suspiciousKeywords = ['login', 'verify', 'secure', 'update', 'account', 'wallet', 'claim', 'prize', 'refund'].filter((word) => `${domain}${parsed.pathname}`.toLowerCase().includes(word)); const suspiciousCharacters = /@|xn--|%[0-9a-f]{2}|-{2,}/i.test(url) ? ['@, punycode, encoded, or repeated-hyphen pattern'] : []; const subdomains = domain.split('.').filter(Boolean).length - 2; return { url, domain, https: /^https:\/\//i.test(url), shortened: urlShorteners.test(url), ipAddress: /^\\d{1,3}(?:\\.\\d{1,3}){3}$/.test(domain), suspiciousKeywords, suspiciousCharacters, excessiveSubdomains: Math.max(0, subdomains) > 2, organizationMismatch: /^(?:secure|login|verify|support|account)[-.]/i.test(domain) ? 'Domain begins with a trust-signaling label; verify the organization independently.' : '' } } catch { return { url, domain: 'Could not parse domain', https: false, shortened: false } } })
}
