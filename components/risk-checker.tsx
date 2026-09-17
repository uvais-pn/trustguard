'use client'

import { useState, type ReactNode } from 'react'

type AiInsight = { explanation: string; pattern: string; missingVerification: string[]; suggestions: string[]; userFriendly: string; source: string }
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react'
import { analyzeMessage, type AnalysisResult } from '@/lib/risk-engine'

const demos = [
  { label: 'Fake job', text: 'Congratulations! You have been selected for a work-from-home job paying ₹30,000 per month. Pay ₹1,999 registration fee immediately. Send your bank details to confirm.' },
  { label: 'Bank warning', text: 'Your bank account will be blocked today. Verify your account immediately using this link: https://bit.ly/verify-account' },
  { label: 'Normal message', text: 'Your college library book is due tomorrow. Please return it before 5 PM.' },
]

function Section({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-[#dce5e8] bg-white p-5 shadow-sm ${className}`}><h2 className="mb-4 text-[13px] font-extrabold uppercase tracking-[.14em] text-[#173c4a]">{title}</h2>{children}</section>
}

export function RiskChecker() {
  const [message, setMessage] = useState(demos[0].text)
  const [result, setResult] = useState<AnalysisResult>(() => analyzeMessage(demos[0].text))
  const [error, setError] = useState('')
  const [victim, setVictim] = useState(false)
  const [aiInsight, setAiInsight] = useState<AiInsight | null>(null)
  const [aiStatus, setAiStatus] = useState('')
  const run = async () => { if (!message.trim()) return setError('Paste a message before analyzing.'); setError(''); setVictim(false); const next = analyzeMessage(message); setResult(next); setAiInsight(null); setAiStatus('Generating AI-assisted insight…'); try { const response = await fetch('/api/explain', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: next.input, signals: next.indicators.map(({ label, evidence, reason }) => ({ label, evidence, reason })) }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setAiInsight(data); setAiStatus('') } catch { setAiStatus('AI explanation unavailable; showing rule-based analysis.') } }
  const has = (key: string) => result.indicators.some((item) => item.key === key)
  const isLow = result.riskLevel === 'LOW'
  const recommendations = [
    has('advance-payment') && 'DO NOT PAY',
    has('credentials') && 'DO NOT SHARE THE OTP OR PASSWORD',
    has('phishing') || has('short-link') ? 'DO NOT CLICK THE LINK' : '',
    has('malware') && 'DO NOT INSTALL THE APP',
    has('financial-info') && !has('credentials') && 'DO NOT SHARE YOUR BANK/CARD DETAILS',
  ].filter(Boolean) as string[]
  if (!recommendations.length) recommendations.push(isLow ? 'NO STRONG RISK INDICATORS DETECTED' : 'PAUSE AND VERIFY THE SENDER')
  const secondary = result.riskLevel === 'HIGH' ? 'STOP AND VERIFY THROUGH AN INDEPENDENT OFFICIAL CHANNEL' : isLow ? 'Continue to verify unexpected requests.' : 'Do not share sensitive details until verified.'
  return <main className="min-h-screen bg-[#f6f8fa] px-5 py-6 text-[#14202b] md:px-8">
    <header className="mx-auto flex max-w-[1180px] items-center gap-3 pb-7"><div className="flex size-9 items-center justify-center rounded-xl bg-[#173c4a] text-white"><ShieldCheck className="size-[18px]" /></div><div><p className="text-[15px] font-bold">TRUSTGUARD</p><p className="text-[11px] text-[#71808a]">Pause. Verify. Protect.</p></div></header>
    <section className="mx-auto max-w-[1180px]"><div className="mb-7 max-w-[700px]"><p className="mb-3 text-[11px] font-bold uppercase tracking-[.2em] text-[#408f76]">A second opinion before the damage</p><h1 className="text-[38px] font-semibold leading-[1.03] tracking-[-.055em] md:text-[56px]">Pause before you pay.<br /><span className="text-[#6c7b83]">Know what to verify.</span></h1><p className="mt-4 text-[15px] leading-6 text-[#687780]">Analyze messages and links for explainable risk signals.</p></div>
      <div className="grid gap-5 lg:grid-cols-[.85fr_1.15fr]">
        <section className="h-fit rounded-[22px] border border-[#dce5e8] bg-white p-5 shadow-sm md:p-6"><p className="text-[13px] font-bold">Add evidence</p><p className="mt-1 text-[12px] text-[#829098]">Paste a suspicious message below</p><textarea value={message} onChange={(e) => setMessage(e.target.value)} aria-label="Suspicious message" className="mt-4 min-h-[210px] w-full rounded-2xl border border-[#dce5e8] bg-[#fbfcfc] p-4 text-[14px] leading-6 outline-none focus:border-[#408f76]" />{error && <p className="mt-3 rounded-lg bg-[#fff4ee] px-3 py-2 text-[12px] text-[#a84e3d]">{error}</p>}<button onClick={run} className="mt-4 w-full rounded-xl bg-[#173c4a] py-3 text-[13px] font-bold text-white transition hover:bg-[#245b68]">ANALYZE MESSAGE</button><div className="mt-5 flex flex-wrap gap-2">{demos.map((demo) => <button key={demo.label} onClick={() => { setMessage(demo.text); setError('') }} className="rounded-full border border-[#dce5e8] px-3 py-1.5 text-[11px] font-semibold text-[#53636b] hover:border-[#408f76]">Try {demo.label}</button>)}</div></section>
        <div className="flex flex-col gap-4">
          <Section title="Risk result"><div className="flex items-end justify-between gap-4"><div><p className={`text-[38px] font-black ${isLow ? 'text-[#408f76]' : result.riskLevel === 'HIGH' ? 'text-[#b14d3d]' : 'text-[#b47728]'}`}>{result.riskLevel} RISK</p><p className="mt-1 text-[14px] text-[#687780]">{result.summary}</p></div><div className="text-right"><p className="text-[42px] font-black leading-none text-[#173c4a]">{result.score}</p><p className="text-[11px] font-bold uppercase tracking-widest text-[#829098]">/ 100</p></div></div></Section>
          {aiStatus && <p className="rounded-xl border border-[#ead9ad] bg-[#fffaf0] px-4 py-3 text-[12px] text-[#8a671e]">{aiStatus}</p>}
          {aiInsight && <Section title="AI-assisted insight" className="border-[#bcded2] bg-[#f5fbf8]"><p className="mb-3 text-[12px] font-bold uppercase tracking-[.12em] text-[#408f76]">{aiInsight.source}</p><p className="text-[14px] leading-6 text-[#53636b]">{aiInsight.userFriendly}</p><div className="mt-4 grid gap-3 md:grid-cols-2"><div><p className="text-[11px] font-extrabold uppercase tracking-wider text-[#173c4a]">Why it may be risky</p><p className="mt-1 text-[13px] leading-5 text-[#687780]">{aiInsight.explanation}</p></div><div><p className="text-[11px] font-extrabold uppercase tracking-wider text-[#173c4a]">Possible scam pattern</p><p className="mt-1 text-[13px] leading-5 text-[#687780]">{aiInsight.pattern}</p></div></div><div className="mt-4 grid gap-3 md:grid-cols-2"><div><p className="text-[11px] font-extrabold uppercase tracking-wider text-[#173c4a]">Verify independently</p><ul className="mt-1 list-disc pl-4 text-[13px] leading-5 text-[#687780]">{aiInsight.suggestions.map((item) => <li key={item}>{item}</li>)}</ul></div><div><p className="text-[11px] font-extrabold uppercase tracking-wider text-[#173c4a]">Missing information</p><ul className="mt-1 list-disc pl-4 text-[13px] leading-5 text-[#687780]">{aiInsight.missingVerification.map((item) => <li key={item}>{item}</li>)}</ul></div></div><p className="mt-4 text-[11px] text-[#829098]">AI-assisted insight is not certainty. TRUSTGUARD rules remain the primary analysis.</p></Section>}
          <Section title="Why is this risky?">{result.indicators.length ? <div className="flex flex-col gap-3">{result.indicators.map((item) => <div key={item.key} className="rounded-xl bg-[#f7faf9] p-3"><div className="flex items-start gap-2"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#b47728]" /><div><p className="text-[13px] font-bold text-[#173c4a]">“{item.evidence}” <span className="font-normal text-[#687780]">→ {item.label}</span></p><p className="mt-1 text-[12px] leading-5 text-[#687780]">{item.reason}</p></div></div></div>)}</div> : <p className="text-[14px] text-[#687780]">No strong risk indicators were detected. Continue to verify unexpected requests.</p>}</Section>
          <Section title="What should I do now?" className={result.riskLevel === 'HIGH' ? 'border-[#e7b2a8] bg-[#fffaf8]' : ''}><div className="flex flex-col gap-2">{recommendations.map((item) => <p key={item} className="text-[21px] font-black tracking-[-.02em] text-[#173c4a]">{item}</p>)}</div><p className="mt-3 text-[13px] font-semibold text-[#b14d3d]">{secondary}</p></Section>
          <Section title="How do I verify?"><ul className="flex list-disc flex-col gap-2 pl-5 text-[13px] leading-5 text-[#53636b]">{result.verification.map((step) => <li key={step}>{step}</li>)}</ul></Section>
          {result.attackChain.length > 0 && <Section title="Possible attack pattern"><div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[#53636b]">{result.attackChain.map((step, index) => <span key={step} className="flex items-center gap-2"><span className="rounded-full bg-[#edf4f1] px-3 py-2">{step}</span>{index < result.attackChain.length - 1 && <span>→</span>}</span>)}</div><p className="mt-3 text-[11px] text-[#829098]">Possible pattern based on detected indicators, not certainty.</p></Section>}
          <Section title="Already a victim?"><button onClick={() => setVictim(!victim)} className="flex items-center gap-2 text-[13px] font-bold text-[#173c4a] underline underline-offset-4"><CheckCircle2 className="size-4 text-[#408f76]" /> I already paid / shared information</button>{victim && <div className="mt-4 rounded-xl bg-[#fff4ee] p-4 text-[13px] leading-6 text-[#53636b]"><ul className="list-disc pl-5"><li>Contact your bank or payment provider immediately.</li><li>Preserve screenshots, transaction IDs, phone numbers, URLs, and messages.</li><li>Report through the appropriate official cybercrime channel.</li><li>Do not send more money to anyone promising recovery.</li></ul><p className="mt-3 font-bold text-[#a84e3d]">Cyber financial fraud helpline: 1930</p><p>National Cyber Crime Reporting Portal</p></div>}</Section>
          <Section title="Detailed evidence">{result.indicators.length ? <div className="flex flex-col gap-2">{result.indicators.map((item) => <div key={item.key} className="flex justify-between gap-3 border-b border-[#edf1f2] pb-2 text-[12px]"><span className="font-semibold text-[#173c4a]">{item.label}</span><span className="text-right text-[#687780]">“{item.evidence}” · +{item.points} points</span></div>)}</div> : <p className="text-[13px] text-[#687780]">No evidence phrases contributed to this assessment.</p>}</Section>
        </div>
      </div></section>
  </main>
}
