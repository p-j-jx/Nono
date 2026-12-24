import { Toolkit } from "@/components/lab/toolkit"
import { auth } from "@/lib/auth"
import { prisma } from "@/db/prisma"
import { notFound } from "next/navigation"

export default async function ToolsPage({ searchParams }: { searchParams: Promise<{ tool?: string; project?: string }> }) {
  const { tool, project } = await searchParams
  if (!project) return <Toolkit tool={tool} />

  const session = await auth()
  if (!session?.user?.id || typeof project !== "string") notFound()
  const item = await prisma.productProject.findFirst({
    where: { id: project, userId: session.user.id },
    select: { productName: true, keywords: true, bannedWords: true, platform: true, priceRange: true },
  })
  if (!item) notFound()
  const latest = (types: string[]) => prisma.generationRecord.findFirst({
    where: { projectId: project, contentType: { in: types }, content: { not: null } },
    orderBy: { createdAt: "desc" },
    select: { content: true },
  })
  const [title, description] = await Promise.all([latest(["title"]), latest(["longDesc", "shortDesc", "bulletPoints"])])
  const priceValues = (item.priceRange ?? "").match(/\d+(?:\.\d+)?/g)?.map(Number) ?? []
  const suggestedPrice = priceValues.find(value => value > 0)
  return <Toolkit key={project} tool={tool} productName={item.productName} suggestedPrice={suggestedPrice} draft={{
    ...item, id: project, title: title?.content ?? "", description: description?.content ?? "",
  }}/>
}
