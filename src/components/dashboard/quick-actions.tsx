import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import {
  Crop,
  BarChart3,
  DollarSign,
  Box,
  FileSpreadsheet,
  KeyRound,
  ArrowRight,
} from "lucide-react"

const actions = [
  {
    href: "/dashboard/image-studio",
    icon: Crop,
    tag: "Canvas 引擎",
    title: "商品图合规精修工坊",
    desc: "本地 2000px 纯白底主图、85% 占比、4 平台一键套裁与 WebP 压缩",
    iconBg: "bg-indigo-500/10",
    iconColor: "text-indigo-600 dark:text-indigo-400",
  },
  {
    href: "/dashboard/ads-analyzer",
    icon: BarChart3,
    tag: "CSV 大数据",
    title: "Amazon 广告报表诊断",
    desc: "上传搜索词 CSV，自动抓出流血零转化词并导出精确否定词表",
    iconBg: "bg-rose-500/10",
    iconColor: "text-rose-600 dark:text-rose-400",
  },
  {
    href: "/dashboard/profit",
    icon: DollarSign,
    tag: "零额度",
    title: "利润与定价计算器",
    desc: "实时测算 FBA/独立站净利、ROI、保本 ACOS 与目标利润率定价",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
  {
    href: "/dashboard/logistics",
    icon: Box,
    tag: "零额度",
    title: "FBA 尺寸与抛重装箱",
    desc: "判定 Amazon US FBA 尺寸分段、快递空运抛重与 50 lb 超重预警",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-600 dark:text-amber-400",
  },
  {
    href: "/dashboard/quote",
    icon: FileSpreadsheet,
    tag: "实时汇率",
    title: "英文商业报价单 (PI)",
    desc: "接入实时汇率，填人民币成本自动生成可打印 PDF/CSV 英文报价单",
    iconBg: "bg-teal-500/10",
    iconColor: "text-teal-600 dark:text-teal-400",
  },
  {
    href: "/dashboard/keywords",
    icon: KeyRound,
    tag: "Amazon 必用",
    title: "关键词 & 250-Byte",
    desc: "后台词 UTF-8 去重、竞品词频统计与 EPA/FDA 违禁词极速扫描",
    iconBg: "bg-sky-500/10",
    iconColor: "text-sky-600 dark:text-sky-400",
  },
]

export function QuickActions() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
      {actions.map((action) => {
        const Icon = action.icon
        return (
          <Link key={action.title} href={action.href}>
            <Card className="group relative overflow-hidden transition-all duration-200 hover:border-primary/35 hover:shadow-md h-full cursor-pointer">
              <CardContent className="p-5 relative flex flex-col h-full">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div
                    className={`flex size-10 items-center justify-center rounded-xl ${action.iconBg}`}
                  >
                    <Icon className={`size-5 ${action.iconColor}`} />
                  </div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                    {action.tag}
                  </span>
                </div>
                <h3 className="text-sm font-bold mb-1 group-hover:text-primary transition-colors">
                  {action.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed flex-1">
                  {action.desc}
                </p>
                <div className="flex items-center gap-1 mt-3.5 text-xs font-semibold text-primary/80 group-hover:text-primary transition-colors">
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
