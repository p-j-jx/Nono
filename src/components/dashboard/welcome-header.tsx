import Link from "next/link"
import { ArrowRight, Layers3, Sparkles } from "lucide-react"

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 6) return "夜深了"
  if (hour < 12) return "上午好"
  if (hour < 14) return "中午好"
  if (hour < 18) return "下午好"
  return "晚上好"
}

export function WelcomeHeader({
  userName,
  projectCount,
  todayRecords,
  totalGenerations,
}: {
  userName: string
  projectCount: number
  todayRecords: number
  totalGenerations: number
}) {
  const greeting = getGreeting()

  return (
    <div className="relative isolate overflow-hidden rounded-[1.6rem] border border-border/70 bg-card shadow-sm">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-2/3 bg-[radial-gradient(ellipse_at_top_right,oklch(0.78_0.14_145_/_0.15),transparent_66%)]" />
      <div className="grid gap-7 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:p-9">
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-primary">
            <span className="size-1.5 rounded-full bg-primary" />
            运营工作台
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            {greeting}，{userName}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            从产品资料出发，整理平台内容、检查重点并保存可复用版本。今天想先处理哪件事？
          </p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Layers3 className="size-3.5 text-primary" />{projectCount} 个项目</span>
            <span>今日新增 {todayRecords} 条生成记录</span>
            <span>累计 {totalGenerations} 条记录</span>
          </div>
        </div>
        <Link href="/dashboard/new" className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/15 transition-transform hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <Sparkles className="size-4" />
          建立内容项目
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  )
}
