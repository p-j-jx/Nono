import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import {
  Plus,
  Wrench,
  DollarSign,
  KeyRound,
  MessageSquareHeart,
  LayoutTemplate,
  ArrowRight,
} from "lucide-react"

const actions = [
  {
    href: "/dashboard/new",
    icon: Plus,
    title: "新建 Listing 项目",
    desc: "一键生成多平台文案、主图并支持多站点本地化",
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
  {
    href: "/dashboard/profit",
    icon: DollarSign,
    title: "利润与定价计算器",
    desc: "实时测算 FBA/独立站净利、ROI、保本 ACOS 与建议售价",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
  {
    href: "/dashboard/keywords",
    icon: KeyRound,
    title: "关键词 & 250-Byte",
    desc: "Amazon 后台词去重、竞品词频分析与 EPA 违禁词扫描",
    iconBg: "bg-sky-500/10",
    iconColor: "text-sky-600 dark:text-sky-400",
  },
  {
    href: "/dashboard/support",
    icon: MessageSquareHeart,
    title: "客服与差评回复",
    desc: "母语级多语言售后回复、中文对照与平台合规避坑提醒",
    iconBg: "bg-rose-500/10",
    iconColor: "text-rose-600 dark:text-rose-400",
  },
  {
    href: "/dashboard/tools",
    icon: Wrench,
    title: "工具箱 & 营销日历",
    desc: "聚合全部运营工具与 Prime Day/黑五等全球大促倒计时",
    iconBg: "bg-platform-amazon-muted",
    iconColor: "text-platform-amazon",
  },
  {
    href: "/dashboard/templates",
    icon: LayoutTemplate,
    title: "平台与行业模板",
    desc: "按品类与目标平台预设最佳实践，30 秒快速起盘",
    iconBg: "bg-platform-shopify-muted",
    iconColor: "text-platform-shopify",
  },
]

export function QuickActions() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {actions.map((action) => {
        const Icon = action.icon
        return (
          <Link key={action.title} href={action.href}>
            <Card className="group relative overflow-hidden transition-colors duration-200 hover:border-primary/20 h-full cursor-pointer">
              <CardContent className="p-5 relative">
                <div
                  className={`flex size-10 items-center justify-center rounded-xl ${action.iconBg} mb-3`}
                >
                  <Icon className={`size-5 ${action.iconColor}`} />
                </div>
                <h3 className="text-sm font-semibold mb-0.5">{action.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {action.desc}
                </p>
                <div className="flex items-center gap-1 mt-3 text-xs font-medium text-primary/70 group-hover:text-primary transition-colors">
                  立即使用{" "}
                  <ArrowRight className="size-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                </div>
              </CardContent>
            </Card>
          </Link>
        )
      })}
    </div>
  )
}
