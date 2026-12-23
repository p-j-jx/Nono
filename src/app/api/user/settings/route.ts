import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/db/prisma"
import { AI_PROVIDERS } from "@/lib/ai-providers"
import { encryptSecret } from "@/lib/crypto"

export async function PUT(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { apiKey, apiKeyProvider, imageApiKey, name } = body as {
      apiKey?: string | null
      apiKeyProvider?: string
      imageApiKey?: string | null
      name?: string | null
    }

    // Partial update: only touch fields explicitly provided in payload
    const data: Record<string, unknown> = {}

    if (apiKey !== undefined) {
      data.apiKey =
        typeof apiKey === "string" && apiKey.trim()
          ? encryptSecret(apiKey.trim())
          : null
    }
    if (apiKeyProvider !== undefined) {
      data.apiKeyProvider =
        apiKeyProvider in AI_PROVIDERS ? apiKeyProvider : "deepseek"
    }
    if (imageApiKey !== undefined) {
      data.imageApiKey =
        typeof imageApiKey === "string" && imageApiKey.trim()
          ? encryptSecret(imageApiKey.trim())
          : null
    }
    if (name !== undefined) {
      data.name = typeof name === "string" && name.trim() ? name.trim() : null
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "没有需要更新的字段" }, { status: 400 })
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data,
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[Settings]", err)
    return NextResponse.json({ error: "保存失败" }, { status: 500 })
  }
}
