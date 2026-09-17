import { gateway, generateText } from 'ai'
import { NextResponse } from 'next/server'

export const maxDuration = 15

const modelId = 'openai/gpt-4.1-mini'
const requiredKeys = ['explanation', 'pattern', 'missingVerification', 'suggestions', 'userFriendly'] as const

type ValidInsight = {
  explanation: string
  pattern: string
  missingVerification: string[]
  suggestions: string[]
  userFriendly: string
}

function isValidInsight(value: unknown): value is ValidInsight {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return requiredKeys.every((key) => typeof candidate[key] === (key === 'missingVerification' || key === 'suggestions' ? 'object' : 'string'))
    && Array.isArray(candidate.missingVerification)
    && Array.isArray(candidate.suggestions)
    && candidate.missingVerification.every((item) => typeof item === 'string')
    && candidate.suggestions.every((item) => typeof item === 'string')
    && Boolean(candidate.explanation && candidate.pattern && candidate.userFriendly)
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 6000) : ''
    const signals = Array.isArray(body?.signals) ? body.signals.slice(0, 12) : []
    if (!message) return NextResponse.json({ code: 'INVALID_INPUT', error: 'Message is required.' }, { status: 400 })

    const { text } = await generateText({
      model: gateway(modelId),
      temperature: 0.2,
      maxOutputTokens: 280,
      system: 'You are TRUSTGUARD, a cautious safety assistant. Return valid JSON only with keys: explanation (string), pattern (string), missingVerification (array of strings), suggestions (array of strings), userFriendly (string). Never claim certainty, never say definitely a scam or 100% accurate. Keep every string concise. This is an explanation only; TRUSTGUARD rule signals are the primary analysis.',
      prompt: JSON.stringify({ message, ruleSignals: signals }),
    })

    if (!text.trim()) return NextResponse.json({ code: 'EMPTY_RESPONSE', error: 'AI returned an empty explanation.' }, { status: 502 })
    let parsed: unknown
    try { parsed = JSON.parse(text) } catch { return NextResponse.json({ code: 'MALFORMED_RESPONSE', error: 'AI returned an invalid explanation format.' }, { status: 502 }) }
    if (!isValidInsight(parsed)) return NextResponse.json({ code: 'INVALID_RESPONSE', error: 'AI returned an incomplete explanation.' }, { status: 502 })

    return NextResponse.json({ ...parsed, source: 'AI explanation', model: modelId })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown AI Gateway error'
    const normalized = message.toLowerCase()
    const configurationError = normalized.includes('api key') || normalized.includes('unauthorized') || normalized.includes('authentication') || normalized.includes('credential') || normalized.includes('configuration')
    console.error('[v0] AI explanation request failed:', message)
    return NextResponse.json({ code: configurationError ? 'AI_NOT_CONFIGURED' : 'AI_REQUEST_FAILED', error: configurationError ? 'AI explanation is unavailable because the AI Gateway configuration is missing or invalid.' : 'AI explanation is currently unavailable.' }, { status: 503 })
  }
}
