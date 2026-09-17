import { gateway, generateText } from 'ai'
import { NextResponse } from 'next/server'

export const maxDuration = 15

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 6000) : ''
    const signals = Array.isArray(body.signals) ? body.signals.slice(0, 12) : []
    if (!message) return NextResponse.json({ error: 'Message is required.' }, { status: 400 })

    const { text } = await generateText({
      model: gateway('openai/gpt-4.1-mini'),
      temperature: 0.2,
      maxOutputTokens: 280,
      system: 'You are TRUSTGUARD, a cautious safety assistant. Never claim certainty. Return valid JSON only with keys: explanation (string), pattern (string), missingVerification (array of strings), suggestions (array of strings), userFriendly (string). Use phrases like Possible scam pattern, Risk indicators detected, Verify independently. Do not say definitely a scam or 100% accurate. Keep each string concise.',
      prompt: JSON.stringify({ message, ruleSignals: signals }),
    })
    const parsed = JSON.parse(text)
    return NextResponse.json({ ...parsed, source: 'AI-assisted insight' })
  } catch {
    return NextResponse.json({ error: 'AI explanation unavailable; showing rule-based analysis.' }, { status: 503 })
  }
}
