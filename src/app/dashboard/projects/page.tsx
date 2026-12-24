import { preparedTypes } from "@/lib/portfolio"
import { getProjectReadiness } from "@/lib/project-readiness"
import { auth } from "@/lib/auth"
import { prisma } from "@/db/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Search, Plus, FolderKanban } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ProjectCard } from "@/components/dashboard/project-card"

export const dynamic = "force-dynamic"

const platformOptions = [
  { value: "", label: "全部平台" },
  { value: "amazon", label: "Amazon" },
  { value: "shopify", label: "Shopify" },
  { value: "tiktok", label: "TikTok Shop" },
  { value: "ebay", label: "eBay" },
  { value: "etsy", label: "Etsy" },
  { value: "walmart", label: "Walmart" },
  { value: "aliexpress", label: "AliExpress" },
]

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; platform?: string; sort?: string; stage?: string }>
}) {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const { q, platform, sort, stage } = await searchParams

  const where: Record<string, unknown> = { userId: session.user.id }
  if (platform) where.platform = platform
  if (q) where.productName = { contains: q }

  const orderBy: Record<string, string> = {}
  if (sort === "name") orderBy.productName = "asc"
  else if (sort === "created") orderBy.createdAt = "desc"
  else orderBy.updatedAt = "desc"

  const [all,types] = await Promise.all([prisma.productProject.findMany({
    where: where as any,
    orderBy: orderBy as any,
    select: {id:true,productName:true,platform:true,language:true,updatedAt:true,features:true,sellingPoints:true,specifications:true,targetCountry:true,targetAudience:true,useScenario:true,keywords:true,_count:{select:{records:true}}},
  }),preparedTypes(session.user.id)])
  const stages=[["all","全部"],["edit","待补资料"],["generate","待生成"],["review","待复核"]]
  const active=stages.find(([value])=>value===stage)?.[0]??"all"
  const items=all.map(p=>({...p,progress:getProjectReadiness(p,types.get(p.id)??[])}))
  const filter=(key:string)=>items.filter(p=>key==="all" || (p.progress.next?.kind??"review")===key)
  const projects=filter(active)

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">商品任务中心</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              共 {projects.length} 个项目
            </p>
          </div>
          <Button render={<a href="/dashboard/new" />} className="gap-2 shadow-lg shadow-primary/20">
            <Plus className="size-4" />
            新建项目
          </Button>
        </div>
      </div>

      {/* Search and filters */}
      <form className="flex items-center gap-3 mb-6 flex-wrap">
        <input type="hidden" name="stage" value={active}/>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={q || ""}
            placeholder="搜索项目名称..."
            className="pl-9 h-9 text-sm"
          />
        </div>

        <select
          name="platform"
          defaultValue={platform || ""}
          className="flex h-9 rounded-lg border border-border bg-background px-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          {platformOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          name="sort"
          defaultValue={sort || "updated"}
          className="flex h-9 rounded-lg border border-border bg-background px-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <option value="updated">最近更新</option>
          <option value="created">最新创建</option>
          <option value="name">按名称</option>
        </select>

        <Button type="submit" variant="secondary" size="sm" className="h-9">
          <Search className="size-3.5" />
          搜索
        </Button>
      </form>

      <nav className="mb-6 flex flex-wrap gap-2">
        {stages.map(([key,label])=><Link key={key} aria-current={active===key?"page":undefined} className={"rounded-lg border px-4 py-2 text-sm "+(active===key?"bg-primary text-primary-foreground":"bg-card hover:border-primary")} href={{pathname:"/dashboard/projects",query:{stage:key,q:q||"",platform:platform||"",sort:sort||""}}}>{label} · {filter(key).length}</Link>)}
        <Link className="ml-auto rounded-lg border px-4 py-2 text-sm" href="/dashboard/batch">批量导入 →</Link>
      </nav>
      {projects.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center text-center py-16">
            <div className="size-14 rounded-xl bg-muted/50 flex items-center justify-center mb-4">
              <FolderKanban className="size-7 text-muted-foreground/40" />
            </div>
            <h3 className="text-base font-semibold mb-1">
              {q || platform || active!=="all" ? "没有找到匹配的项目" : "还没有项目"}
            </h3>
            <p className="text-sm text-muted-foreground mb-5 max-w-sm">
              {q || platform
                ? "试试调整搜索或切换任务阶段"
                : "创建你的第一个项目，开始 AI 跨境电商之旅"}
            </p>
            <div className="flex gap-3">
              <Button render={<a href="/dashboard/new" />} className="gap-2">
                <Plus className="size-4" />
                创建项目
              </Button>
              <Button variant="outline" render={<a href="/dashboard/templates" />} className="gap-2">
                浏览模板
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div key={project.id} className="flex flex-col gap-2 rounded-2xl border bg-card p-2">
            <ProjectCard
              id={project.id}
              productName={project.productName}
              platform={project.platform}
              language={project.language}
              recordCount={project._count.records}
              updatedAt={project.updatedAt}
            />
            <div className="flex flex-wrap items-center gap-3 p-2 text-xs">
              <span className="font-mono">{project.progress.score}%</span>
              <div className="h-1.5 min-w-12 flex-1 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{width:project.progress.score+"%"}}/></div>
              <Link className="font-semibold text-primary" href={project.progress.next?.kind==="edit"?`/dashboard/${project.id}/edit`:project.progress.next?`/dashboard/${project.id}`:project.progress.reviewHref}>{project.progress.next?.label??"复核文案"} →</Link>
            </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
