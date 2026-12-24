import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Package, Sparkles, BarChart3, Star } from "lucide-react"

type StatDef = {
  key: string
  href: string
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
      href: "/dashboard/projects",
      icon: Package,
      label: "活跃 SKU 项目",
      value: String(props.projectCount),
      sub: "查看全部项目",
    },
    {
      key: "generations",
      href: "/dashboard/history",
      icon: Sparkles,
      label: "累计内容资产",
      value: String(props.totalGenerations),
      sub: "查看生成历史",
    },
    {
      key: "today",
      href: "/dashboard/history",
      icon: BarChart3,
      label: "今日新增产出",
      value: String(props.todayRecords),
      sub: "实时统计",
    },
    {
      key: "favorites",
      href: "/dashboard/favorites",
      icon: Star,
      label: "精选收藏",
      value: String(props.favoritedCount),
      sub: "高转化素材库",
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
    <div className="grid gap-3.5 grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <Link key={stat.key} href={stat.href} className="block">
            <Card className="group relative overflow-hidden transition-all duration-150 hover:border-primary/35 hover:shadow-sm cursor-pointer">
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
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/70 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                    <Icon className="size-4" />
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground/80 group-hover:text-primary/80 transition-colors truncate">
                  {stat.sub}
                </p>
              </CardContent>
            </Card>
          </Link>
        )
      })}
    </div>
  )
}
