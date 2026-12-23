import { Card, CardContent } from "@/components/ui/card"
import { Package, Sparkles, BarChart3, Star, Wrench } from "lucide-react"

type StatDef = {
  key: string
  icon: typeof Package
  label: string
  value: string
  sub: string
  accentBar: string
  iconBg: string
  iconColor: string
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
      accentBar: "from-primary to-emerald-400",
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      key: "generations",
      icon: Sparkles,
      label: "累计内容资产",
      value: String(props.totalGenerations),
      sub: "文案与视觉 Prompt",
      accentBar: "from-amber-500 to-orange-400",
      iconBg: "bg-platform-amazon-muted",
      iconColor: "text-platform-amazon",
    },
    {
      key: "today",
      icon: BarChart3,
      label: "今日新增产出",
      value: String(props.todayRecords),
      sub: "实时统计",
      accentBar: "from-emerald-500 to-teal-400",
      iconBg: "bg-platform-shopify-muted",
      iconColor: "text-platform-shopify",
    },
    {
      key: "favorites",
      icon: Star,
      label: "精选收藏",
      value: String(props.favoritedCount),
      sub: "高转化模板库",
      accentBar: "from-violet-500 to-purple-400",
      iconBg: "bg-violet-500/10",
      iconColor: "text-violet-600 dark:text-violet-400",
    },
    {
      key: "tools",
      icon: Wrench,
      label: "可用跨境工具",
      value: "10+",
      sub: "利润·关键词·分镜·FBA",
      accentBar: "from-sky-500 to-cyan-400",
      iconBg: "bg-sky-500/10",
      iconColor: "text-sky-600 dark:text-sky-400",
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
            className="group relative overflow-hidden transition-all duration-200 hover:border-primary/25 hover:shadow-sm"
          >
            <div
              className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${stat.accentBar} opacity-75`}
            />
            <CardContent className="p-4 pt-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-extrabold tracking-tight mt-1 tabular-nums">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${stat.iconBg}`}
                >
                  <Icon className={`size-4 ${stat.iconColor}`} />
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
