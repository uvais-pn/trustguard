export type DemoScenario = {
  id: string
  title: string
  type: 'message' | 'url' | 'screenshot'
  description: string
  synthetic: true
  input: string
  expected: string[]
  notes: string
}

export const demoScenarios: DemoScenario[] = [
  { id: 'fake-job', title: 'Fake Job Offer', type: 'message', description: 'Synthetic recruitment message with payment and bank-detail requests.', synthetic: true, input: 'Congratulations! You have been selected for a work-from-home job paying ₹30,000 per month. Pay ₹1,999 registration fee immediately. Send your bank details to confirm.', expected: ['HIGH risk state', 'payment request evidence', 'credential or financial-detail action guidance'], notes: 'Use the existing rule engine; this is not a real incident.' },
  { id: 'phishing-url', title: 'Phishing URL', type: 'url', description: 'Synthetic URL for structural analysis only.', synthetic: true, input: 'https://192.0.2.44/verify-account?session=%2Flogin', expected: ['URL structural findings', 'no reputation or DNS claim'], notes: 'The documentation address is reserved for examples; no domain verification is performed.' },
  { id: 'otp-scam', title: 'Credential / OTP Scam', type: 'message', description: 'Synthetic urgent account-verification request.', synthetic: true, input: 'Security alert: your account will be locked in 10 minutes. Reply with your OTP and password to verify immediately.', expected: ['credential or OTP indicators', 'do not share credentials guidance'], notes: 'Does not detect compromise.' },
  { id: 'screenshot-scam', title: 'Screenshot Scam', type: 'screenshot', description: 'Synthetic OCR demonstration; upload a screenshot containing a suspicious message.', synthetic: true, input: '', expected: ['OCR extracted text', 'analysis after review'], notes: 'OCR can be imperfect and requires an actual user-selected image.' },
  { id: 'uncertain', title: 'Uncertain Message', type: 'message', description: 'Deliberately low-information synthetic input.', synthetic: true, input: 'Can you call me when you have time?', expected: ['UNCERTAIN', 'independent verification guidance'], notes: 'Uncertainty is not a low-risk guarantee.' },
  { id: 'benign', title: 'Benign Message', type: 'message', description: 'Clearly benign synthetic reminder.', synthetic: true, input: 'Your college library book is due tomorrow. Please return it before 5 PM.', expected: ['no intentionally fabricated high-risk result'], notes: 'This is not an accuracy benchmark.' },
  { id: 'recovery', title: 'Recovery Scenario', type: 'message', description: 'Synthetic scam message for demonstrating the existing recovery choices.', synthetic: true, input: 'Your delivery is waiting. Open this link and confirm your details immediately: https://example.invalid/confirm', expected: ['recovery choices', 'existing recovery guidance'], notes: 'Select an action already taken to reveal guidance.' },
]

export const getDemoScenario = (id: string) => demoScenarios.find((scenario) => scenario.id === id)
