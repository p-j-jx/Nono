import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { rateLimit } from "@/lib/rate-limit"
import { checkMonthlyQuota } from "@/lib/quota"
import { resolveUserAIClient, generateChatText } from "@/lib/ai-client"
import { optimizeAmazonSearchTerms } from "@/lib/keyword-tools"
import { languageLabels, platformLabels } from "@/types"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  const { success, retryAfterMs } = rateLimit(
    `tools-keywords:${session.user.id}`,
    20,
    60_000
  )
  if (!success) {
    return NextResponse.json(
      { error: `请求过于频繁，请 ${Math.ceil(retryAfterMs / 1000)} 秒后再试` },
      { status: 429 }
    )
  }

  const quota = await checkMonthlyQuota(session.user.id)
  if (!quota.allowed) {
    return NextResponse.json(
      {
        error: `本月免费额度已用完（${quota.used}/${quota.limit}次），请下月再试或兑换邀请码`,
        kind: "QUOTA_EXCEEDED",
      },
      { status: 403 }
    )
  }

  try {
    const body = (await req.json()) as {
      product: string
      platform?: string
      language?: string
      audience?: string
    }

    const { product, platform = "amazon", language = "en", audience = "" } = body
    if (!product?.trim()) {
      return NextResponse.json({ error: "请输入产品名称或核心词" }, { status: 400 })
    }

    const resolved = await resolveUserAIClient(session.user.id)
    if (!resolved) {
      return NextResponse.json(
        { error: "未配置 AI API 密钥，请先前往「个人设置」配置密钥" },
        { status: 400 }
      )
    }

    const platLabel = platformLabels[platform] || platform
    const langLabel = languageLabels[language] || language

    const { content } = await generateChatText({
      resolved,
      intensity: "balanced",
      temperature: 0.5,
      system: `你是一位精通 ${platLabel} 搜索算法与海外买家搜索习惯的跨境 SEO 关键词专家。
请严格返回合法 JSON，不要包含 Markdown 代码块或任何多余解释。

JSON 结构：
{
  "coreKeywords": ["6-8个高搜索量核心词"],
  "longTailKeywords": ["8-12个高转化长尾词"],
  "scenarioKeywords": ["6-8个使用场景/送礼/人群词"],
  "negativeKeywords": ["5-8个广告投放建议否定的无关词"],
  "searchTermsRaw": "一段适合后台 Search Terms 的空格分隔高频补充词"
}

要求：
1. 所有关键词必须使用目标市场语言（${langLabel}）；
2. 严禁包含竞品商标、违禁词或促销词（如 best, cheap, free shipping）。`,
      user: `产品/核心词：${product.trim()}
目标平台：${platLabel}
目标语言：${langLabel}
${audience ? `目标人群/场景：${audience}` : ""}`,
    })

    let parsed: {
      coreKeywords: string[]
      longTailKeywords: string[]
      scenarioKeywords: string[]
      negativeKeywords: string[]
      searchTermsRaw: string
    }

    try {
      const cleaned = content.replace(/^```json\s*|\s*```$/g, "").trim()
      parsed = JSON.parse(cleaned)
    } catch {
      const match = content.match(/\{[\s\S]*\}/)
      if (!match) {
        return NextResponse.json({ error: "解析 AI 关键词结果失败" }, { status: 500 })
      }
      parsed = JSON.parse(match[0])
    }

    const combinedRaw = [
      parsed.searchTermsRaw || "",
      ...(parsed.coreKeywords || []),
      ...(parsed.longTailKeywords || []),
      ...(parsed.scenarioKeywords || []),
    ].join(" ")

    const searchTerms = optimizeAmazonSearchTerms(combinedRaw, "", 249)

    return NextResponse.json({
      ...parsed,
      optimizedSearchTerms: searchTerms.optimized,
      searchTermsBytes: searchTerms.byteLength,
    })
  } catch (err) {
    console.error("[Tools/keywords]", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "关键词拓展失败" },
      { status: 500 }
    )
  }
}
