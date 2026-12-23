import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import {
  DollarSign,
  KeyRound,
  MessageSquareHeart,
  Clapperboard,
  Box,
  Wrench,
  ArrowRight,
} from "lucide-react"

const actions = [
  {
    href: "/dashboard/profit",
    icon: DollarSign,
    tag: "零额度",
    title: "利润与定价计算器",
    desc: "实时测算 FBA/独立站净利、ROI、保本 ACOS 与建议定价",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
  {
    href: "/dashboard/keywords",
    icon: KeyRound,
    tag: "Amazon 必用",
    title: "关键词 & 250-Byte",
    desc: "后台词 UTF-8 去重、竞品词频与 EPA/FDA 违禁词扫描",
    iconBg: "bg-sky-500/10",
    iconColor: "text-sky-600 dark:text-sky-400",
  },
  {
    href: "/dashboard/video-script",
    icon: Clapperboard,
    tag: "新功能",
    title: "TikTok 短视频分镜",
    desc: "一键生成 3 秒爆款钩子、镜头指导、母语口播与字幕表",
    iconBg: "bg-platform-tiktok-muted",
    iconColor: "text-platform-tiktok",
  },
  {
    href: "/dashboard/logistics",
    icon: Box,
    tag: "零额度",
    title: "FBA 尺寸与抛重装箱",
    desc: "自动判定 FBA 尺寸档位与尾程费、快递/空运抛重与装柜数",
    iconBg: "bg-platform-amazon-muted",
    iconColor: "text-platform-amazon",
  },
  {
    href: "/dashboard/support",
    icon: MessageSquareHeart,
    tag: "AI 助手",
    title: "多语言客服与差评回复",
    desc: "母语级售后回复 + 中文对照 + 平台政策红线避坑提醒",
    iconBg: "bg-rose-500/10",
    iconColor: "text-rose-600 dark:text-rose-400",
  },
  {
    href: "/dashboard/tools",
    icon: Wrench,
    tag: "全部工具",
    title: "工具箱 & 全球营销日历",
    desc: "一站聚合全部运营工具与 Prime Day / 黑五大促倒计时",
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
]

export function QuickActions() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
      {actions.map((action) => {
        const Icon = action.icon
        return (
          <Link key={action.title} href={action.href}>
            <Card className="group relative overflow-hidden transition-all duration-200 hover:border-primary/30 hover:shadow-md h-full cursor-pointer">
              <CardContent className="p-5 relative flex flex-col h-full">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div
                    className={`flex size-10 items-center justify-center rounded-xl ${action.iconBg}`}
                  >
                    <Icon className={`size-5 ${action.iconColor}`} />
                  </div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {action.tag}
                  </span>
                </div>
                <h3 className="text-sm font-semibold mb-1 group-hover:text-primary transition-colors">
                  {action.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed flex-1">
                  {action.desc}
                </p>
                <div className="flex items-center gap-1 mt-3.5 text-xs font-medium text-primary/75 group-hover:text-primary transition-colors">
                  打开工具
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
