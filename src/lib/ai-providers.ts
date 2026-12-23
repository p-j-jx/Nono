export type AIProviderId =
  | "deepseek"
  | "openai"
  | "gemini"
  | "qwen"
  | "siliconflow"
  | "openrouter"

export type AIProviderConfig = {
  id: AIProviderId
  label: string
  description: string
  baseURL: string
  models: {
    fast: string
    balanced: string
    quality: string
  }
  docsUrl: string
  docsLabel: string
  keyPlaceholder: string
}

export const AI_PROVIDERS: Record<AIProviderId, AIProviderConfig> = {
  deepseek: {
    id: "deepseek",
    label: "DeepSeek",
    description: "性价比最高，中英文跨境文案表现优秀",
    baseURL: "https://api.deepseek.com",
    models: {
      fast: "deepseek-chat",
      balanced: "deepseek-chat",
      quality: "deepseek-reasoner",
    },
    docsUrl: "https://platform.deepseek.com/api_keys",
    docsLabel: "platform.deepseek.com",
    keyPlaceholder: "sk-...",
  },
  openai: {
    id: "openai",
    label: "OpenAI",
    description: "英语及欧洲小语种母语质感最强",
    baseURL: "https://api.openai.com/v1",
    models: {
      fast: "gpt-4o-mini",
      balanced: "gpt-4o-mini",
      quality: "gpt-4o",
    },
    docsUrl: "https://platform.openai.com/api-keys",
    docsLabel: "platform.openai.com",
    keyPlaceholder: "sk-proj-...",
  },
  gemini: {
    id: "gemini",
    label: "Google Gemini",
    description: "多语言覆盖广、长文本与 SEO 表现突出",
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
    models: {
      fast: "gemini-2.0-flash",
      balanced: "gemini-2.5-flash",
      quality: "gemini-2.5-pro",
    },
    docsUrl: "https://aistudio.google.com/apikey",
    docsLabel: "aistudio.google.com",
    keyPlaceholder: "AIza...",
  },
  qwen: {
    id: "qwen",
    label: "通义千问 (阿里云百炼)",
    description: "国内直连稳定，中文与跨境电商语料丰富",
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    models: {
      fast: "qwen-turbo",
      balanced: "qwen-plus",
      quality: "qwen-max",
    },
    docsUrl: "https://bailian.console.aliyun.com/",
    docsLabel: "bailian.console.aliyun.com",
    keyPlaceholder: "sk-...",
  },
  siliconflow: {
    id: "siliconflow",
    label: "硅基流动 (SiliconFlow)",
    description: "国内高速聚合平台，支持 DeepSeek / Qwen 满血版",
    baseURL: "https://api.siliconflow.cn/v1",
    models: {
      fast: "deepseek-ai/DeepSeek-V3",
      balanced: "deepseek-ai/DeepSeek-V3",
      quality: "deepseek-ai/DeepSeek-R1",
    },
    docsUrl: "https://cloud.siliconflow.cn/account/ak",
    docsLabel: "cloud.siliconflow.cn",
    keyPlaceholder: "sk-...",
  },
  openrouter: {
    id: "openrouter",
    label: "OpenRouter",
    description: "一站式路由全球顶级模型",
    baseURL: "https://openrouter.ai/api/v1",
    models: {
      fast: "openai/gpt-4o-mini",
      balanced: "anthropic/claude-3.5-sonnet",
      quality: "anthropic/claude-3.5-sonnet",
    },
    docsUrl: "https://openrouter.ai/keys",
    docsLabel: "openrouter.ai",
    keyPlaceholder: "sk-or-...",
  },
}

export const AI_PROVIDER_LIST: AIProviderConfig[] = Object.values(AI_PROVIDERS)

export function getProviderConfig(provider?: string | null): AIProviderConfig {
  if (provider && provider in AI_PROVIDERS) {
    return AI_PROVIDERS[provider as AIProviderId]
  }
  return AI_PROVIDERS.deepseek
}
