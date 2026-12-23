import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/db/prisma"
import { checkMonthlyQuota } from "@/lib/quota"
import { resolveUserAIClient, generateChatText } from "@/lib/ai-client"
import { contentTypeLabels, languageLabels, platformLabels } from "@/types"

const LOCALIZABLE_TYPES = [
  "title",
  "bulletPoints",
  "shortDesc",
  "longDesc",
  "adCopy",
  "seoKeywords",
  "brandStory",
]

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  const { id } = await params

  try {
    const body = (await req.json()) as {
      targetPlatform: string
      targetLanguage: string
      targetCountry?: string
      localizeCopy?: boolean
    }

    const {
      targetPlatform,
      targetLanguage,
      targetCountry,
      localizeCopy = true,
    } = body

    if (!targetPlatform || !targetLanguage) {
      return NextResponse.json(
        { error: "请选择目标平台和目标语言" },
        { status: 400 }
      )
    }

    const source = await prisma.productProject.findUnique({
      where: { id },
      include: {
        records: {
          orderBy: { createdAt: "desc" },
        },
      },
    })

    if (!source || source.userId !== session.user.id) {
      return NextResponse.json({ error: "项目不存在" }, { status: 404 })
    }

    const langLabel = languageLabels[targetLanguage] || targetLanguage
    const platLabel = platformLabels[targetPlatform] || targetPlatform

    // Create localized clone project
    const newProject = await prisma.productProject.create({
      data: {
        userId: session.user.id,
        productName: `${source.productName} [${platLabel}·${langLabel}]`,
        category: source.category,
        features: source.features,
        sellingPoints: source.sellingPoints,
        keywords: source.keywords,
        useScenario: source.useScenario,
        targetAudience: source.targetAudience,
        priceRange: source.priceRange,
        brandTone: source.brandTone,
        platform: targetPlatform,
        language: targetLanguage,
        brandName: source.brandName,
        material: source.material,
        specifications: source.specifications,
        targetCountry: targetCountry || source.targetCountry,
        painPoints: source.painPoints,
        competitiveAdvantages: source.competitiveAdvantages,
        festivalScenario: source.festivalScenario,
        copyStyle: source.copyStyle,
        bannedWords: source.bannedWords,
        isPromotional: source.isPromotional,
        isBrandFocused: source.isBrandFocused,
        visualStyle: source.visualStyle,
        generationIntensity: source.generationIntensity,
      },
    })

    let localizedCount = 0
    let aiSkippedReason: string | null = null

    if (localizeCopy) {
      // Pick newest record per localizable contentType
      const latestByType: Record<string, string> = {}
      for (const r of source.records) {
        if (
          r.content &&
          LOCALIZABLE_TYPES.includes(r.contentType) &&
          !latestByType[r.contentType]
        ) {
          latestByType[r.contentType] = r.content
        }
      }

      const entries = Object.entries(latestByType)
      if (entries.length > 0) {
        const quota = await checkMonthlyQuota(session.user.id)
        const resolved = await resolveUserAIClient(session.user.id)

        if (!quota.allowed) {
          aiSkippedReason = "本月额度已用完，仅完成了项目克隆"
        } else if (!resolved) {
          aiSkippedReason = "未配置 AI 密钥，仅完成了项目克隆"
        } else {
          // Localize up to 5 latest text types in parallel batches to stay fast
          const targetEntries = entries.slice(0, 6)
          const results = await Promise.all(
            targetEntries.map(async ([contentType, rawContent]) => {
              try {
                const typeLabel = contentTypeLabels[contentType] || contentType
                const { content: translated } = await generateChatText({
                  resolved,
                  intensity: "balanced",
                  system: `你是一位精通目标市场消费心理的母语级跨境电商本地化专家。
请将用户的「${typeLabel}」深度本地化适配为【${platLabel}】平台的【${langLabel}】版本${targetCountry ? `（目标市场：${targetCountry}）` : ""}。

要求：
1. 绝非机械直译，需符合当地买家的搜索词习惯、度量单位与表达风格；
2. 遵循 ${platLabel} 平台的格式与字数规范；
3. 保留核心卖点与品牌名${source.brandName ? `（${source.brandName}）` : ""}，规避平台违禁词；
4. 只输出本地化后的最终文案，不要解释。`,
                  user: rawContent,
                })
                return { contentType, content: translated }
              } catch (e) {
                console.error(`[Localize:${contentType}]`, e)
                return null
              }
            })
          )

          for (const item of results) {
            if (item) {
              await prisma.generationRecord.create({
                data: {
                  projectId: newProject.id,
                  contentType: item.contentType,
                  content: item.content,
                  prompt: `从「${source.productName}」一键本地化至 ${platLabel} (${langLabel})`,
                },
              })
              localizedCount++
            }
          }
        }
      }
    }

    return NextResponse.json({
      project: newProject,
      projectId: newProject.id,
      localizedCount,
      aiSkippedReason,
    })
  } catch (err) {
    console.error("[Projects/localize]", err)
    return NextResponse.json({ error: "多站点本地化失败" }, { status: 500 })
  }
}
