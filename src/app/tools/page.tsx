import type { Metadata } from "next"
import Link from "next/link"
import {
  Crop,
  BarChart3,
  DollarSign,
  Box,
  FileSpreadsheet,
  KeyRound,
  ArrowRight,
  CalendarDays,
  Clock,
  Flame,
  Sparkles,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { getUpcomingEvents } from "@/lib/marketing-calendar"

export const metadata: Metadata = {
  title: "免费跨境电商卖家工具箱 — 主图精修、广告诊断、FBA 利润抛重与 250-Byte | AI 跨境通",
  description:
    "免登录直接使用的跨境电商实用工具合集：Amazon 2000px 纯白主图合规精修、Search Term CSV 广告诊断、FBA 利润定价、抛重装箱、实时汇率英文报价单与 250-Byte Search Terms 优化。",
}

const FREE_TOOLS = [
  {
    href: "/tools/image-studio",
    title: "电商商品图合规精修工坊",
    badge: "HTML5 Canvas · 零额度",
    desc: "本地 2000×2000 纯白底主图、浅灰底一键提纯 #FFFFFF、85% 黄金占比、WebP 压缩与 4 平台一键套裁",
    icon: Crop,
    color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  },
  {
    href: "/tools/ads-analyzer",
    title: "Amazon PPC 广告报表诊断仪",
    badge: "CSV 大数据 · 免费",
    desc: "上传 Seller Central 搜索词报表 CSV，秒算 ACOS/ROAS/CVR，一键导出精确否定词与黄金扩量词",
    icon: BarChart3,
    color: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  {
    href: "/tools/profit",
    title: "跨境利润与定价计算器",
    badge: "实时汇率 · 多方案保存",
    desc: "覆盖 Amazon FBA / Shopify / TikTok / Walmart / eBay，算清净利、ROI、保本 ACOS 与目标利润率建议售价",
    icon: DollarSign,
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    href: "/tools/logistics",
    title: "FBA 尺寸分段 & 抛重装箱计算",
    badge: "公英制换算 · 预警",
    desc: "判定 Amazon US FBA 尺寸档位与预估尾程费、快递/空派抛重、海运 CBM 与 50 lb 超重预警",
    icon: Box,
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    href: "/tools/quote",
    title: "实时汇率英文商业报价单 (PI)",
    badge: "PDF 打印 · CSV",
    desc: "接入实时牌价，填人民币成本与目标毛利率，一键生成可打印 PDF / CSV 的 FOB/CIF/DDP 英文报价单",
    icon: FileSpreadsheet,
    color: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
  {
    href: "/tools/keywords",
    title: "250-Byte Search Terms & 违禁词扫描",
    badge: "UTF-8 字节计数",
    desc: "Amazon 后台词精准去重、竞品词根词频 TOP 30 分析、EPA 杀菌 / FDA 医疗高危词极速扫描",
    icon: KeyRound,
    color: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
]

export default function PublicToolsHubPage() {
  const upcoming = getUpcomingEvents().slice(0, 6)

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          跨境卖家免费硬核工具箱
        </h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
          全部工具均可在浏览器本地免登录直接使用，零额度不限次、草稿自动防丢失。注册登录后还可解锁 6 大 AI 模型引擎、多站点本地化、短视频分镜与全局流式 AI 副驾驶。
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FREE_TOOLS.map((tool) => {
          const Icon = tool.icon
          return (
            <Link key={tool.href} href={tool.href}>
              <Card className="group h-full transition-all duration-200 hover:border-primary/40 hover:shadow-md cursor-pointer">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-start justify-between gap-2 mb-3.5">
                    <div className={`flex size-10 items-center justify-center rounded-xl ${tool.color}`}>
                      <Icon className="size-5" />
                    </div>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      {tool.badge}
                    </span>
                  </div>
                  <h2 className="text-sm font-bold mb-1.5 group-hover:text-primary transition-colors">
                    {tool.title}
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed flex-1">
                    {tool.desc}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    免登录直接使用 <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Upcoming Global Marketing Calendar */}
      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <CalendarDays className="size-5 text-primary" />
              全球跨境电商大促营销日历
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              提前规划 FBA 入仓备货窗口与旺季大促 Listing 文案
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Sparkles className="size-3.5" /> 免费注册创建大促项目
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((ev) => (
            <Card key={ev.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-sm flex items-center gap-1.5">
                      {ev.name}
                      {ev.tier === "S" && (
                        <Flame className="size-3.5 text-rose-500 shrink-0" />
                      )}
                    </CardTitle>
                    <CardDescription className="text-[11px]">{ev.englishName}</CardDescription>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary shrink-0">
                    <Clock className="size-3" /> {ev.daysUntil}天
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-muted-foreground">
                <p className="leading-relaxed">{ev.tips}</p>
                <p className="text-[11px] font-medium text-foreground/80">
                  建议提前 {ev.fbaCutoffDaysBefore} 天备货 · {ev.prepDaysBefore} 天上线大促文案
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
