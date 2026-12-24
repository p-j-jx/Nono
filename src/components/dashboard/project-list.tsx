import Link from "next/link"
import { ArrowRight, Package } from "lucide-react"
import { platformLabels, languageLabels } from "@/types"
import { getProjectReadiness } from "@/lib/project-readiness"

type Project = {
  id: string
  productName: string
  platform: string
  language: string
  _count: { records: number }
  features: string | null
  sellingPoints: string | null
  specifications: string | null
  targetCountry: string | null
  targetAudience: string | null
  useScenario: string | null
  keywords: string | null
  records: Array<{ contentType: string; content: string | null; imageUrl: string | null }>
}

export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <section className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center justify-between border-b p-5">
        <h2 className="font-bold">最近更新的项目</h2>
        <Link href="/dashboard/projects" className="flex items-center gap-1 text-xs text-primary">商品任务中心 <ArrowRight className="size-4"/></Link>
      </div>
      <div className="divide-y">
        {projects.map(p => {
          const readiness = getProjectReadiness(p, p.records)
          return (
            <div key={p.id} className="flex items-center justify-between gap-3 px-4 py-4 hover:bg-muted/50 sm:px-6">
            <Link className="flex min-w-0 flex-1 items-center gap-3" href={`/dashboard/${p.id}`}>
              <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-muted sm:grid"><Package className="size-5"/></span>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold">{p.productName}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{platformLabels[p.platform] || p.platform} · {languageLabels[p.language] || p.language} · 准备度 {readiness.score}% · {readiness.next ? `下一步 ${readiness.next.label}` : "可进入发布前复核"}</p>
              </div>
            </Link>
            <Link href={`/dashboard/${p.id}`} className="flex shrink-0 items-center gap-1 text-xs text-primary">继续 <ArrowRight className="size-4"/></Link>
            </div>
          )
        })}
      </div>
    </section>
  )
}
