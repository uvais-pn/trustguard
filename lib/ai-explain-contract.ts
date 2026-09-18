import { z } from 'zod'

export const insightSchema = z.object({
  explanation: z.string().trim().min(1).max(900),
  pattern: z.string().trim().min(1).max(500),
  missingVerification: z.array(z.string().trim().min(1).max(240)).max(6),
  suggestions: z.array(z.string().trim().min(1).max(240)).max(6),
  userFriendly: z.string().trim().min(1).max(500),
})

export type ValidInsight = z.infer<typeof insightSchema>
