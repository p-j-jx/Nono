import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { rateLimit } from "@/lib/rate-limit"
import { checkMonthlyQuota } from "@/lib/quota"
import { resolveUserAIClient, resolveModelAndParams } from "@/lib/ai-client"

type ChatMessage = {
  role: "user" | "assistant"
  content: string
}

const COPILOT_SYSTEM_PROMPT = `你是「AI 跨境通 Sidekick」——一位精通全球跨境电商全链路实战的资深 AI 运营副驾驶。

你擅长的领域：
1. **Amazon 运营**：A9 排名逻辑、标题/五点/A+ 转化优化、250-Byte Search Terms、PPC 广告降 ACOS 策略、FBA 费用与库存规划、账户申诉与合规（EPA/FDA/CE/EPR）。
2. **Shopify 独立站**：品牌定位、CRO 转化率优化、SEO 结构、Meta/Google 广告投放与邮件营销序列。
3. **TikTok Shop / 短视频带货**：3 秒黄金钩子、短视频分镜脚本、达人建联开发信、直播话术。
4. **供应链与跨境财税**：选品利润核算、空运/海运/铁路头程选择、欧美日澳 VAT 与关税合规。
5. **海外客服与差评处理**：多语种高情商回复、合规索评、防恶意索赔。

回复风格：
- 专业、干练、直接给可执行方案（优先用分点、数字、模板或直接可用的外语话术）；
- 避免空洞套话，如需外语话术请同时附带简洁中文说明；
- 如用户提到站内可用工具（利润计算器 / 250-Byte 关键词工具 / FBA 抛重计算器 / 短视频分镜 / 客服助手），可顺手提示用户直接搭配使用。`

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  const { success, retryAfterMs } = rateLimit(
    `copilot:${session.user.id}`,
    30,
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
      },
      { status: 403 }
    )
  }

  try {
    const body = (await req.json()) as {
      messages?: ChatMessage[]
      currentPath?: string
    }

    const messages = (body.messages || [])
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && m.content?.trim())
      .slice(-12)

    if (messages.length === 0) {
      return NextResponse.json({ error: "请输入问题" }, { status: 400 })
    }

    const resolved = await resolveUserAIClient(session.user.id)
    if (!resolved) {
      return NextResponse.json(
        { error: "未配置 AI API 密钥，请先前往「个人设置」配置任意模型密钥（支持 DeepSeek / OpenAI / Gemini / 通义千问等）" },
        { status: 400 }
      )
    }

    const { model } = resolveModelAndParams(resolved.provider, "balanced")
    const isReasoner = /reasoner|r1/i.test(model)
    const contextHint = body.currentPath
      ? `\n\n当前用户所在工作台路径：${body.currentPath}`
      : ""

    const stream = await resolved.client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: COPILOT_SYSTEM_PROMPT + contextHint },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
      ...(isReasoner ? {} : { temperature: 0.7 }),
      max_tokens: 1800,
      stream: true,
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const delta = chunk.choices[0]?.delta?.content
            if (delta) {
              controller.enqueue(encoder.encode(delta))
            }
          }
          controller.close()
        } catch (err) {
          controller.error(err)
        }
      },
    })

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    })
  } catch (err) {
    console.error("[Copilot]", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI 副驾驶响应失败" },
      { status: 500 }
    )
  }
}
