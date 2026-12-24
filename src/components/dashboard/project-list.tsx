import Link from "next/link"
import { ArrowRight, Package, ScanText } from "lucide-react"
import { platformLabels, languageLabels } from "@/types"

type Project = {
  id: string
  productName: string
  platform: string
  language: string
  _count: { records: number }
}

export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <section className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center justify-between border-b p-5">
        <h2 className="font-bold">最近更新的项目</h2>
        <Link href="/dashboard/projects" className="flex items-center gap-1 text-xs text-primary">全部项目 <ArrowRight className="size-4"/></Link>
      </div>
      <div className="divide-y">
        {projects.map(p => (
          <div key={p.id} className="flex items-center justify-between gap-3 px-4 py-4 hover:bg-muted/50 sm:px-6">
            <Link className="flex min-w-0 flex-1 items-center gap-3" href={`/dashboard/${p.id}`}>
              <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-muted sm:grid"><Package className="size-5"/></span>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold">{p.productName}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{platformLabels[p.platform] || p.platform} · {languageLabels[p.language] || p.language} · {p._count.records} 条内容</p>
              </div>
            </Link>
            {p._count.records ?
              <Link href={`/dashboard/tools?tool=listing&project=${p.id}`} className="flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs hover:border-primary"><ScanText className="size-4"/>检查文案</Link> :
              <Link href={`/dashboard/${p.id}`} className="flex shrink-0 items-center gap-1 text-xs text-primary">开始生成 <ArrowRight className="size-4"/></Link>}
          </div>
        ))}
      </div>
    </section>
  )
}
