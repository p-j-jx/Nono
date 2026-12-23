import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { rateLimit } from "@/lib/rate-limit"
import { checkMonthlyQuota } from "@/lib/quota"
import { resolveUserAIClient, generateChatText } from "@/lib/ai-client"
import { languageLabels } from "@/types"

const STYLE_LABELS: Record<string, string> = {
  problem_solution: "痛点反转种草（先戳痛点再展示神反转）",
  unboxing_asmr: "沉浸开箱 + 质感微距 ASMR",
  comparison: "对比测评（普通款 vs 本品碾压对比）",
  pov_story: "POV 生活剧情带入",
  live_flash: "强转化促单 / 直播间口播风格",
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  const { success, retryAfterMs } = rateLimit(
    `tools-video:${session.user.id}`,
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
      productName: string
      sellingPoints?: string
      targetAudience?: string
      duration?: string
      style?: string
      language?: string
      platform?: string
    }

    const {
      productName,
      sellingPoints = "",
      targetAudience = "",
      duration = "30s",
      style = "problem_solution",
      language = "en",
      platform = "TikTok Shop",
    } = body

    if (!productName?.trim()) {
      return NextResponse.json({ error: "请输入产品名称" }, { status: 400 })
    }

    const resolved = await resolveUserAIClient(session.user.id)
    if (!resolved) {
      return NextResponse.json(
        { error: "未配置 AI API 密钥，请先前往「个人设置」配置密钥" },
        { status: 400 }
      )
    }

    const langLabel = languageLabels[language] || language
    const styleLabel = STYLE_LABELS[style] || style

    const { content } = await generateChatText({
      resolved,
      intensity: "balanced",
      temperature: 0.75,
      maxTokens: 2400,
      system: `你是一位操盘过数百条百万播放爆款的海外 TikTok Shop / Instagram Reels 短视频带货导演与编剧。
请为用户产品创作一套可直接照拍的高转化分镜脚本。

必须严格输出合法 JSON（不要 Markdown 代码块，不要任何多余解释）：
{
  "coverTitle": "高点击封面大字标题（目标语言）",
  "hookOptions": ["3条备选 0-3秒黄金钩子台词（目标语言）"],
  "bgmSuggestion": "BGM 风格、节奏与情绪建议（中文）",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5", "#tag6"],
  "shots": [
    {
      "timecode": "00:00 - 00:03",
      "stage": "黄金钩子",
      "visual": "具体拍摄画面、景别、运镜与动作指导（中文）",
      "onScreenText": "视频花字/大字幕（目标语言）",
      "voiceover": "地道母语口播台词（目标语言）",
      "chineseTranslation": "口播台词中文翻译"
    }
  ],
  "filmingTips": ["2-3条提升完播率与挂车转化率的实拍细节建议（中文）"]
}

要求：
1. 分镜数量根据时长合理拆分（15s 拆 4 镜，30s 拆 5-6 镜，60s 拆 7-8 镜）；
2. 口播与花字必须使用地道的 ${langLabel} 短视频口语，短句有力，绝不书面化；
3. 最后一镜必须包含清晰自然的挂车/下单行动号召（CTA）。`,
      user: `产品名称：${productName.trim()}
目标平台：${platform}
视频时长：${duration}
脚本风格：${styleLabel}
目标语言：${langLabel}
${sellingPoints ? `核心卖点：${sellingPoints}` : ""}
${targetAudience ? `目标受众：${targetAudience}` : ""}`,
    })

    let parsed: Record<string, unknown>
    try {
      const cleaned = content.replace(/^```json\s*|\s*```$/g, "").trim()
      parsed = JSON.parse(cleaned)
    } catch {
      const match = content.match(/\{[\s\S]*\}/)
      if (!match) {
        return NextResponse.json({ error: "解析分镜脚本失败" }, { status: 500 })
      }
      parsed = JSON.parse(match[0])
    }

    return NextResponse.json(parsed)
  } catch (err) {
    console.error("[Tools/video-script]", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "生成短视频脚本失败" },
      { status: 500 }
    )
  }
}
