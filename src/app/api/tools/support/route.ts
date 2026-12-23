import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { rateLimit } from "@/lib/rate-limit"
import { checkMonthlyQuota } from "@/lib/quota"
import { resolveUserAIClient, generateChatText } from "@/lib/ai-client"
import { languageLabels, platformLabels } from "@/types"

const SCENARIO_LABELS: Record<string, string> = {
  negative_review: "差评挽回与公开回复",
  shipping_delay: "物流延迟安抚",
  refund_return: "退换货/质量问题协商",
  presale_inquiry: "售前规格与使用咨询",
  review_request: "合规温和索评邀约",
  b2b_inquiry: "海外批发/B2B 询盘回复",
}

const TONE_LABELS: Record<string, string> = {
  empathetic: "诚恳致歉、富有同理心",
  professional: "专业得体、客观清晰",
  warm: "热情友好、品牌温度",
  firm: "礼貌坚定、有理有据（防恶意索赔）",
}

const RESOLUTION_LABELS: Record<string, string> = {
  none: "仅解释安抚，不主动提供赔付",
  replacement: "免费补发新品",
  partial_refund: "提供部分退款/折扣补偿",
  full_refund: "提供全额退款并致歉",
  guide: "提供排查步骤/使用指导",
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  const { success, retryAfterMs } = rateLimit(
    `tools-support:${session.user.id}`,
    25,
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
      buyerMessage: string
      scenario?: string
      platform?: string
      language?: string
      tone?: string
      resolution?: string
      brandName?: string
      extraContext?: string
    }

    const {
      buyerMessage,
      scenario = "negative_review",
      platform = "amazon",
      language = "en",
      tone = "empathetic",
      resolution = "replacement",
      brandName = "",
      extraContext = "",
    } = body

    if (!buyerMessage?.trim()) {
      return NextResponse.json({ error: "请粘贴买家消息或评价内容" }, { status: 400 })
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
    const scenarioLabel = SCENARIO_LABELS[scenario] || scenario
    const toneLabel = TONE_LABELS[tone] || tone
    const resolutionLabel = RESOLUTION_LABELS[resolution] || resolution

    const { content } = await generateChatText({
      resolved,
      intensity: "balanced",
      temperature: 0.6,
      system: `你是一位拥有 10 年海外一线客服与账号合规经验的跨境电商客户成功总监。
你需要根据海外买家的消息/评价，生成一封地道、高情商且严格遵守 ${platLabel} 平台政策的回复。

特别合规红线（Amazon 等平台）：
- 严禁出现要求买家“修改/删除差评”或“以退款/礼品换好评”的违规表述；
- 严禁引导买家添加个人微信/站外邮箱或站外链接（除非独立站/B2B）；
- 语言必须符合目标语种（${langLabel}）母语客服的礼貌表达习惯。

请严格返回 JSON，不要输出 Markdown 代码块或额外说明：
{
  "subject": "邮件/站内信主题（目标语言）",
  "reply": "可直接发送的完整回复正文（目标语言）",
  "chineseTranslation": "上述回复的完整中文对照翻译",
  "buyerIntentSummary": "一句话总结买家核心情绪与诉求（中文）",
  "policyWarnings": ["1-3条针对本次回复的平台合规提醒或跟进建议（中文）"]
}`,
      user: `【平台】${platLabel}
【回复场景】${scenarioLabel}
【目标语言】${langLabel}
【语气风格】${toneLabel}
【处理方案】${resolutionLabel}
${brandName ? `【品牌/店铺名】${brandName}` : ""}
${extraContext ? `【卖家补充说明】${extraContext}` : ""}

【买家原文】
${buyerMessage.trim()}`,
    })

    let parsed: {
      subject: string
      reply: string
      chineseTranslation: string
      buyerIntentSummary: string
      policyWarnings: string[]
    }

    try {
      const cleaned = content.replace(/^```json\s*|\s*```$/g, "").trim()
      parsed = JSON.parse(cleaned)
    } catch {
      const match = content.match(/\{[\s\S]*\}/)
      if (!match) {
        return NextResponse.json({ error: "解析 AI 回复失败" }, { status: 500 })
      }
      parsed = JSON.parse(match[0])
    }

    return NextResponse.json(parsed)
  } catch (err) {
    console.error("[Tools/support]", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "生成客服回复失败" },
      { status: 500 }
    )
  }
}
