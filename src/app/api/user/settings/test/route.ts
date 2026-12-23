import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { createOpenAIClient, getProviderConfig } from "@/lib/ai-client"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  try {
    const { apiKey, apiKeyProvider } = (await req.json()) as {
      apiKey?: string
      apiKeyProvider?: string
    }

    const trimmedKey = apiKey?.trim()
    if (!trimmedKey) {
      return NextResponse.json({ error: "请先输入 API 密钥" }, { status: 400 })
    }

    const provider = getProviderConfig(apiKeyProvider)
    const client = createOpenAIClient(trimmedKey, provider)
    const model = provider.models.fast

    const start = Date.now()
    const res = await client.chat.completions.create({
      model,
      messages: [{ role: "user", content: "Reply with OK only." }],
      max_tokens: 10,
      temperature: 0,
    })
    const latencyMs = Date.now() - start

    const reply = res.choices[0]?.message?.content?.trim() || "OK"

    return NextResponse.json({
      ok: true,
      provider: provider.label,
      model,
      latencyMs,
      reply,
    })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "连接失败，请检查密钥或网络"
    return NextResponse.json(
      { ok: false, error: `连接测试失败：${message}` },
      { status: 400 }
    )
  }
}
