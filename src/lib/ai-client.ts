import OpenAI from "openai"
import { prisma } from "@/db/prisma"
import { decryptSecret } from "@/lib/crypto"
import {
  AI_PROVIDERS,
  getProviderConfig,
  type AIProviderConfig,
  type AIProviderId,
} from "@/lib/ai-providers"

export { AI_PROVIDERS, getProviderConfig, type AIProviderConfig, type AIProviderId }

export type GenerationIntensity = "fast" | "balanced" | "quality"

export function resolveModelAndParams(
  providerConfig: AIProviderConfig,
  intensity?: string | null
): {
  model: string
  temperature: number
  maxTokens: number
} {
  const level: GenerationIntensity =
    intensity === "fast" || intensity === "quality" ? intensity : "balanced"

  const model = providerConfig.models[level]

  if (level === "fast") {
    return { model, temperature: 0.6, maxTokens: 1200 }
  }
  if (level === "quality") {
    return { model, temperature: 0.75, maxTokens: 3000 }
  }
  return { model, temperature: 0.7, maxTokens: 2000 }
}

export type ResolvedAIClient = {
  client: OpenAI
  provider: AIProviderConfig
  apiKey: string
  imageApiKey: string | null
  source: "user" | "env"
}

/**
 * Resolves the user's configured AI client, falling back to environment variables.
 * Returns null if neither user key nor server key is configured.
 */
export async function resolveUserAIClient(
  userId: string
): Promise<ResolvedAIClient | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { apiKey: true, apiKeyProvider: true, imageApiKey: true },
  })

  const decryptedImageKey = decryptSecret(user?.imageApiKey)
  const decryptedApiKey = decryptSecret(user?.apiKey)
  const imageApiKey = decryptedImageKey || process.env.OPENAI_API_KEY || null

  if (decryptedApiKey) {
    const provider = getProviderConfig(user?.apiKeyProvider)
    return {
      client: createOpenAIClient(decryptedApiKey, provider),
      provider,
      apiKey: decryptedApiKey,
      imageApiKey,
      source: "user",
    }
  }

  if (process.env.DEEPSEEK_API_KEY) {
    const provider = AI_PROVIDERS.deepseek
    return {
      client: createOpenAIClient(process.env.DEEPSEEK_API_KEY, provider),
      provider,
      apiKey: process.env.DEEPSEEK_API_KEY,
      imageApiKey,
      source: "env",
    }
  }

  if (process.env.OPENAI_API_KEY) {
    const provider = AI_PROVIDERS.openai
    return {
      client: createOpenAIClient(process.env.OPENAI_API_KEY, provider),
      provider,
      apiKey: process.env.OPENAI_API_KEY,
      imageApiKey,
      source: "env",
    }
  }

  return null
}

export function createOpenAIClient(
  apiKey: string,
  provider: AIProviderConfig
): OpenAI {
  const defaultHeaders =
    provider.id === "openrouter"
      ? {
          "HTTP-Referer": process.env.AUTH_URL || "https://ai-cea.com",
          "X-Title": "AI Cross-border E-commerce Assistant",
        }
      : undefined

  return new OpenAI({
    apiKey,
    baseURL: provider.baseURL,
    defaultHeaders,
  })
}

export async function generateChatText(params: {
  resolved: ResolvedAIClient
  system: string
  user: string
  intensity?: string | null
  temperature?: number
  maxTokens?: number
}): Promise<{ content: string; model: string }> {
  const { resolved, system, user, intensity } = params
  const defaults = resolveModelAndParams(resolved.provider, intensity)
  const isReasoner = /reasoner|r1/i.test(defaults.model)

  const response = await resolved.client.chat.completions.create({
    model: defaults.model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    ...(isReasoner
      ? {}
      : { temperature: params.temperature ?? defaults.temperature }),
    max_tokens: params.maxTokens ?? defaults.maxTokens,
  })

  const content = response.choices[0]?.message?.content?.trim() || ""
  if (!content) {
    throw new Error("AI 返回了空响应")
  }
  return { content, model: defaults.model }
}

export function getImageApiConfig(): { baseURL: string; model: string } {
  return {
    baseURL: process.env.IMAGE_API_BASE_URL || "https://aipaiai.cn/v1",
    model: process.env.IMAGE_API_MODEL || "gpt-image-2",
  }
}
