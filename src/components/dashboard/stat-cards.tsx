import { Card, CardContent } from "@/components/ui/card"
import { Package, Sparkles, BarChart3, Star, Wrench } from "lucide-react"

type StatDef = {
  key: string
  icon: typeof Package
  label: string
  value: string
  sub: string
}

function buildStats(props: {
  projectCount: number
  totalGenerations: number
  todayRecords: number
  favoritedCount: number
}): StatDef[] {
  return [
    {
      key: "projects",
      icon: Package,
      label: "活跃 SKU 项目",
      value: String(props.projectCount),
      sub: "7 大平台全覆盖",
    },
    {
      key: "generations",
      icon: Sparkles,
      label: "累计内容资产",
      value: String(props.totalGenerations),
      sub: "文案与视觉 Prompt",
    },
    {
      key: "today",
      icon: BarChart3,
      label: "今日新增产出",
      value: String(props.todayRecords),
      sub: "实时统计",
    },
    {
      key: "favorites",
      icon: Star,
      label: "精选收藏",
      value: String(props.favoritedCount),
      sub: "高转化模板库",
    },
    {
      key: "tools",
      icon: Wrench,
      label: "可用跨境工具",
      value: "12",
      sub: "主图·广告·利润·FBA",
    },
  ]
}

type StatCardsProps = {
  projectCount: number
  totalGenerations: number
  todayRecords: number
  favoritedCount: number
}

export function StatCards(props: StatCardsProps) {
  const stats = buildStats(props)

  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <Card
            key={stat.key}
            className="group relative overflow-hidden border-border/80 transition-all duration-200 hover:border-border hover:shadow-sm"
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold tracking-tight mt-1 tabular-nums text-foreground">
                    {stat.value}
                  </p>
                </div>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/70 text-muted-foreground group-hover:text-primary transition-colors">
                  <Icon className="size-4" />
                </div>
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground/80 truncate">
                {stat.sub}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
