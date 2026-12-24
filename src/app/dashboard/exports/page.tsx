import { auth } from "@/lib/auth"
import { prisma } from "@/db/prisma"
import { redirect } from "next/navigation"
import { Database } from "lucide-react"
import { ExportsClient } from "./exports-client"

export const dynamic = "force-dynamic"

export default async function ExportsPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const [projectCount, recordCount, copyCount, projects] = await Promise.all([
    prisma.productProject.count({ where: { userId: session.user.id } }),
    prisma.generationRecord.count({
      where: { project: { userId: session.user.id } },
    }),
    prisma.generationRecord.count({
      where: {
        project: { userId: session.user.id },
        contentType: {
          in: ["title", "bulletPoints", "shortDesc", "longDesc", "adCopy", "seoKeywords", "brandStory"],
        },
      },
    }),
    prisma.productProject.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        productName: true,
        platform: true,
        language: true,
        updatedAt: true,
        _count: { select: { records: true } },
      },
    }),
  ])

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">导出中心</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            一键导出全部项目台账、Markdown 文档或单项目多平台 Listing 文案包
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-card px-3 py-1.5 text-xs text-muted-foreground">
          <Database className="size-3.5 text-primary" />
          <span>
            共 <strong className="text-foreground tabular-nums">{projectCount}</strong> 个项目 ·{" "}
            <strong className="text-foreground tabular-nums">{copyCount}</strong> 条文案 ·{" "}
            <strong className="text-foreground tabular-nums">{recordCount}</strong> 条总记录
          </span>
        </div>
      </div>

      <ExportsClient
        projects={projects.map((p) => ({
          id: p.id,
          productName: p.productName,
          platform: p.platform,
          language: p.language,
          recordCount: p._count.records,
          updatedAt: p.updatedAt.toISOString(),
        }))}
        stats={{ projectCount, recordCount, copyCount }}
      />
    </div>
  )
}
