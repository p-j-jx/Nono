import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/db/prisma"
import { rateLimit } from "@/lib/rate-limit"
import { checkMonthlyQuota } from "@/lib/quota"
import { resolveUserAIClient, generateChatText } from "@/lib/ai-client"
import { contentTypeLabels, languageLabels, platformLabels } from "@/types"

type OptimizeMode = "compliance" | "competitor" | "polish"

type OptimizeBody = {
  mode: OptimizeMode
  contentType: string
  content: string
  platform?: string
  language?: string
  projectId?: string
  saveAsNewVersion?: boolean
  // Compliance mode context
  issues?: Array<{ label: string; severity: string; message: string }>
  keywords?: string | null
  brandName?: string | null
  bannedWords?: string | null
  // Competitor mode context
  missingKeywords?: string[]
  competitorSellingPoints?: string[]
  competitorTitle?: string
  // Polish mode context
  instruction?: string
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  const { success, retryAfterMs } = rateLimit(
    `optimize:${session.user.id}`,
    25,
    60_000
  )
  if (!success) {
    return NextResponse.json(
      { error: `请求过于频繁，请 ${Math.ceil(retryAfterMs / 1000)} 秒后再试` },
      { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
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
    const body = (await req.json()) as OptimizeBody
    const {
      mode,
      contentType,
      content,
      platform = "amazon",
      language = "en",
      projectId,
      saveAsNewVersion = false,
      issues = [],
      keywords,
      brandName,
      bannedWords,
      missingKeywords = [],
      competitorSellingPoints = [],
      competitorTitle,
      instruction,
    } = body

    if (!content?.trim() || !contentType) {
      return NextResponse.json({ error: "缺少待优化的内容" }, { status: 400 })
    }

    const resolved = await resolveUserAIClient(session.user.id)
    if (!resolved) {
      return NextResponse.json(
        { error: "未配置 AI API 密钥，请先前往「个人设置」配置密钥" },
        { status: 400 }
      )
    }

    const platformName = platformLabels[platform] || platform
    const langName = languageLabels[language] || language
    const typeLabel = contentTypeLabels[contentType] || contentType

    let systemPrompt = ""
    let userPrompt = ""

    if (mode === "compliance") {
      const issueLines = issues
        .filter((i) => i.severity !== "pass")
        .map((i) => `- [${i.severity.toUpperCase()}] ${i.label}：${i.message}`)
        .join("\n")

      systemPrompt = `你是一位精通 ${platformName} 平台合规规则与 SEO 转化率的资深跨境运营专家。
请针对用户的「${typeLabel}」文案进行精准合规优化，严格解决所有检测到的问题，同时保持自然、高转化的地道表达。

要求：
1. 必须完全消除所有违禁词与违规促销表述；
2. 严格遵守目标平台的字符长度建议与结构要求（如 Amazon 五点描述保持 5 条且以 • 开头）；
3. 自然融入项目核心关键词与品牌名（如有提供）；
4. 保持原文语言（${langName}）；
5. 只输出优化后的最终文案本身，不要包含解释说明或多余前缀。`

      userPrompt = `【目标平台】${platformName}
【内容类型】${typeLabel}
【目标语言】${langName}
${brandName ? `【品牌名】${brandName}` : ""}
${keywords ? `【目标关键词】${keywords}` : ""}
${bannedWords ? `【自定义禁用词】${bannedWords}` : ""}

【检测到的问题】
${issueLines || "请全面提升合规性与转化率"}

【当前文案】
${content}`
    } else if (mode === "competitor") {
      systemPrompt = `你是一位资深跨境电商 Listing 优化总监，擅长通过竞品差距分析实现弯道超车。
请基于用户现有「${typeLabel}」和竞品差距数据，重写一版更具搜索权重与点击转化率的升级文案。

要求：
1. 合理吸收竞品高价值缺失关键词，不要堆砌；
2. 针对竞品有而用户缺失的卖点维度，在不虚构核心硬件参数的前提下补强场景价值和购买理由；
3. 严格遵守 ${platformName} 平台规范，避免任何违禁词；
4. 保持与原文一致的语言（${langName}）；
5. 只输出优化后的文案本身，不要附加解释。`

      userPrompt = `【目标平台】${platformName}
【内容类型】${typeLabel}
【需要补充的高价值缺失关键词】${missingKeywords.slice(0, 15).join(", ") || "无"}
${competitorTitle ? `【竞品参考标题】${competitorTitle}` : ""}
${competitorSellingPoints.length > 0 ? `【竞品突出卖点参考】\n${competitorSellingPoints.slice(0, 5).map((p) => `- ${p}`).join("\n")}` : ""}

【我的当前文案】
${content}`
    } else {
      systemPrompt = `你是一位资深跨境电商文案专家。请按用户指定指令对「${typeLabel}」进行定向精修润色。
保持语言为 ${langName}，符合 ${platformName} 平台规范，只输出润色后的文案本身。`

      userPrompt = `【优化指令】${instruction || "提升表达专业度与转化说服力"}

【原文】
${content}`
    }

    const { content: optimized, model } = await generateChatText({
      resolved,
      system: systemPrompt,
      user: userPrompt,
      intensity: "balanced",
    })

    let savedRecord = null
    if (saveAsNewVersion && projectId) {
      const project = await prisma.productProject.findUnique({
        where: { id: projectId },
        select: { id: true, userId: true, productName: true },
      })
      if (project && project.userId === session.user.id) {
        const modeLabel =
          mode === "compliance"
            ? "AI 合规优化"
            : mode === "competitor"
              ? "AI 竞品优势融合优化"
              : "AI 精修优化"
        savedRecord = await prisma.generationRecord.create({
          data: {
            projectId: project.id,
            contentType,
            content: optimized,
            prompt: `${modeLabel}（${typeLabel}）`,
          },
        })
      }
    }

    return NextResponse.json({
      optimized,
      model,
      record: savedRecord,
    })
  } catch (err) {
    console.error("[Optimize]", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI 优化失败" },
      { status: 500 }
    )
  }
}
