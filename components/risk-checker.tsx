'use client'

import { useState } from 'react'
import { ArrowUpRight, Check, ChevronDown, CircleAlert, Link2, LockKeyhole, MessageSquareText, ShieldCheck, Sparkles, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

const evidence = [
  { icon: CircleAlert, label: 'Advance payment requested', detail: '₹1,999 registration fee', tone: 'red' },
  { icon: Sparkles, label: 'Reward pressure', detail: '“Congratulations” + urgency', tone: 'amber' },
  { icon: MessageSquareText, label: 'Unverified recruiter', detail: 'No official company identity', tone: 'amber' },
  { icon: Link2, label: 'Suspicious contact', detail: 'Link or number not verified', tone: 'red' },
]

export function RiskChecker() {
  const [message, setMessage] = useState('Congratulations! You got a work-from-home job. Pay ₹1,999 registration fee to secure your offer today.')
  const [analyzed, setAnalyzed] = useState(true)
  const [verified, setVerified] = useState(false)

  function analyze() {
    if (message.trim()) setAnalyzed(true)
  }

  return (
    <main className="min-h-screen bg-[#f6f8fa] text-[#14202b]">
      <header className="mx-auto flex w-full max-w-[1180px] items-center justify-between px-5 py-5 md:px-8">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-[#173c4a] text-white shadow-sm"><ShieldCheck className="size-[18px]" /></div>
          <div><p className="text-[15px] font-bold tracking-[-0.02em]">Before You Pay</p><p className="text-[11px] text-[#71808a]">Verify before you act</p></div>
        </div>
        <div className="hidden items-center gap-2 rounded-full border border-[#dce5e8] bg-white px-3 py-1.5 text-[11px] font-medium text-[#71808a] sm:flex"><LockKeyhole className="size-3.5 text-[#408f76]" /> Your message stays private</div>
      </header>

      <section className="mx-auto w-full max-w-[1180px] px-5 pb-10 md:px-8 md:pb-16">
        <div className="mb-8 max-w-[700px] md:mb-10"><p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#408f76]">A second opinion, before the damage</p><h1 className="text-[36px] font-semibold leading-[1.05] tracking-[-0.055em] md:text-[54px]">Explain the risk.<br /><span className="text-[#6c7b83]">Verify before you act.</span></h1><p className="mt-4 max-w-[560px] text-[15px] leading-6 text-[#687780]">Paste a suspicious message, screenshot, or link. We&apos;ll show you the evidence — and the safest next move.</p></div>

        <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
          <section className="rounded-[22px] border border-[#dce5e8] bg-white p-5 shadow-[0_14px_40px_rgba(28,55,66,0.06)] md:p-6">
            <div className="mb-5 flex items-center justify-between"><div><p className="text-[13px] font-bold">1. Add the evidence</p><p className="mt-1 text-[12px] text-[#829098]">Message, URL, or screenshot</p></div><span className="rounded-full bg-[#edf7f3] px-2.5 py-1 text-[10px] font-bold text-[#408f76]">PRIVATE</span></div>
            <textarea value={message} onChange={(e) => { setMessage(e.target.value); setAnalyzed(false) }} aria-label="Suspicious message" className="min-h-[172px] w-full resize-none rounded-2xl border border-[#dce5e8] bg-[#fbfcfc] p-4 text-[14px] leading-6 text-[#31434d] outline-none transition focus:border-[#408f76] focus:ring-4 focus:ring-[#408f76]/10" />
            <div className="mt-3 flex items-center justify-between"><button className="flex items-center gap-2 text-[12px] font-semibold text-[#408f76]"><Upload className="size-3.5" /> Upload screenshot</button><span className="text-[11px] text-[#9aa6ab]">{message.length} characters</span></div>
            <Button onClick={analyze} className="mt-6 h-12 w-full rounded-xl bg-[#173c4a] text-[13px] font-bold text-white shadow-[0_8px_18px_rgba(23,60,74,0.18)] hover:bg-[#245568]">Check this message <ArrowUpRight data-icon="inline-end" /></Button>
            <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-[#95a1a6]"><LockKeyhole className="size-3" /> Deleted after analysis</div>
          </section>

          <section className={`rounded-[22px] border bg-white p-5 shadow-[0_14px_40px_rgba(28,55,66,0.06)] transition md:p-6 ${analyzed ? 'border-[#f1c7c1]' : 'border-[#dce5e8]'}`}>
            <div className="mb-5 flex items-center justify-between"><div><p className="text-[13px] font-bold">2. Understand the risk</p><p className="mt-1 text-[12px] text-[#829098]">Evidence-led analysis</p></div><span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9aa6ab]"><span className={`size-1.5 rounded-full ${analyzed ? 'bg-[#d85b4f]' : 'bg-[#b7c2c6]'}`} /> {analyzed ? 'Analysis complete' : 'Waiting for message'}</span></div>
            {analyzed ? <>
              <div className="flex items-center gap-4 rounded-2xl bg-[#fff3f1] p-4"><div className="flex size-14 shrink-0 items-center justify-center rounded-full border-[5px] border-[#f2c5bf] text-[17px] font-bold text-[#c64f46]">82</div><div><p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#c64f46]">High risk</p><p className="mt-1 text-[13px] font-semibold text-[#713a35]">This follows a common advance-fee scam pattern.</p></div></div>
              <div className="mt-6"><p className="mb-3 text-[12px] font-bold uppercase tracking-[0.12em] text-[#6c7b83]">Why this is risky</p><div className="grid gap-2 sm:grid-cols-2">{evidence.map(({ icon: Icon, label, detail, tone }) => <div key={label} className="flex gap-3 rounded-xl border border-[#e7edef] p-3"><Icon className={`mt-0.5 size-4 shrink-0 ${tone === 'red' ? 'text-[#d85b4f]' : 'text-[#d2993e]'}`} /><div><p className="text-[12px] font-bold">{label}</p><p className="mt-0.5 text-[11px] leading-4 text-[#87949a]">{detail}</p></div></div>)}</div></div>
              <div className="mt-6 rounded-2xl border border-[#cce6dc] bg-[#f0faf6] p-4"><p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#408f76]">Safest next action</p><p className="mt-1 text-[20px] font-bold tracking-[-0.03em] text-[#205746]">Do not pay.</p><p className="mt-1 text-[12px] leading-5 text-[#53766b]">Contact the organization through its official website — not through this message.</p><button onClick={() => setVerified(!verified)} className="mt-4 flex items-center gap-2 text-[12px] font-bold text-[#28735e]">{verified ? <Check className="size-4" /> : <ShieldCheck className="size-4" />} {verified ? 'Verification step saved' : 'Show me how to verify'} <ChevronDown className="size-3.5" /></button></div>
            </> : <div className="flex min-h-[360px] flex-col items-center justify-center text-center text-[#9aa6ab]"><CircleAlert className="mb-3 size-8" /><p className="text-sm font-semibold">Your explanation will appear here</p><p className="mt-1 text-xs">We&apos;ll reconstruct the risk chain in plain language.</p></div>}
          </section>
        </div>
        <p className="mt-6 text-center text-[11px] text-[#9aa6ab]">Built for the moment before you click, pay, or share information.</p>
      </section>
    </main>
  )
}

export function CloseIcon() { return <X className="size-4" /> }
