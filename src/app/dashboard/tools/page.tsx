"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import {
  Wrench,
  DollarSign,
  KeyRound,
  MessageSquareHeart,
  Swords,
  ShieldCheck,
  Calculator,
  Upload,
  CalendarDays,
  ArrowRight,
  Clock,
  Flame,
  Sparkles,
  Clapperboard,
  Box,
  Crop,
  BarChart3,
  FileSpreadsheet,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  getUpcomingEvents,
  type CalendarRegion,
} from "@/lib/marketing-calendar"

const SELLER_TOOLS = [
  {
    href: "/dashboard/image-studio",
    title: "电商商品图合规精修工坊",
    badge: "Canvas · 零额度",
    desc: "本地处理 Amazon 2000px 纯白主图、85% 占比居中、卖点角标、WebP 压缩与 4 平台一键套裁",
    icon: Crop,
    iconBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  },
  {
    href: "/dashboard/ads-analyzer",
    title: "Amazon PPC 广告报表诊断仪",
    badge: "CSV 大数据",
    desc: "上传 Search Term CSV，自动识别烧钱零转化流血词并导出精确否定词表与黄金扩量词表",
    icon: BarChart3,
    iconBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  {
    href: "/dashboard/quote",
    title: "实时汇率英文商业报价单",
    badge: "实时汇率 · PDF",
    desc: "自动拉取实时外汇牌价，填人民币成本与毛利率，一键生成 FOB/CIF/DDP 英文报价单",
    icon: FileSpreadsheet,
    iconBg: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
  {
    href: "/dashboard/profit",
    title: "利润与定价计算器",
    badge: "零额度 · 实时",
    desc: "核算 Amazon FBA / Shopify / TikTok 净利润、ROI、保本 ACOS 与目标利润率反推售价",
    icon: DollarSign,
    iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    href: "/dashboard/logistics",
    title: "FBA 尺寸与抛重装箱计算器",
    badge: "零额度 · 必用",
    desc: "自动判定 Amazon FBA 尺寸分段与尾程费、快递/空运抛重、海运方数与超重预警",
    icon: Box,
    iconBg: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
  {
    href: "/dashboard/video-script",
    title: "TikTok / Reels 短视频分镜",
    badge: "AI 导演",
    desc: "生成带时间轴、镜头指导、3 秒爆款钩子、母语口播与中文字幕的实拍分镜表",
    icon: Clapperboard,
    iconBg: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  },
  {
    href: "/dashboard/keywords",
    title: "关键词 & 250-Byte 工具箱",
    badge: "Amazon 必用",
    desc: "250 字节后台 Search Terms 精准去重、竞品词根词频分析、EPA/FDA 违禁词扫描与 AI 拓词",
    icon: KeyRound,
    iconBg: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    href: "/dashboard/support",
    title: "多语言客服与差评回复",
    badge: "AI 助手",
    desc: "一键起草母语级差评挽回、物流安抚、退换货协商邮件，附中文对照与合规避坑提示",
    icon: MessageSquareHeart,
    iconBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  {
    href: "/dashboard/competitor",
    title: "竞品分析 & 一键反超",
    badge: "规则 + AI",
    desc: "中英文词根对比、标题长度与卖点差距诊断，并支持 AI 一键融合竞品优势重写 Listing",
    icon: Swords,
    iconBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    href: "/dashboard/quality",
    title: "Listing 合规质检 & 修复",
    badge: "一键修复",
    desc: "按平台规范检测违禁词、字数限制和关键词覆盖率，支持 AI 一键生成合规优化新版本",
    icon: ShieldCheck,
    iconBg: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
  {
    href: "/dashboard/tax",
    title: "跨境税务与落地成本",
    badge: "12 国市场",
    desc: "估算欧盟/英国/北美/日本/澳洲关税、VAT、头程运费对比及综合落地成本策略报告",
    icon: Calculator,
    iconBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  },
  {
    href: "/dashboard/batch",
    title: "CSV 批量导入与生成",
    badge: "多 SKU 提效",
    desc: "批量上传 SKU 表格，一次性自动创建项目并批量生成多平台 Listing 文案",
    icon: Upload,
    iconBg: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
]

const REGION_FILTERS: Array<{ value: "ALL" | CalendarRegion; label: string }> = [
  { value: "ALL", label: "全部站点" },
  { value: "GLOBAL", label: "全球大促" },
  { value: "US", label: "北美" },
  { value: "EU", label: "欧洲" },
  { value: "JP", label: "日本" },
]

export default function ToolsHubPage() {
  const [regionFilter, setRegionFilter] = useState<"ALL" | CalendarRegion>("ALL")

  const upcomingEvents = useMemo(() => {
    const all = getUpcomingEvents()
    if (regionFilter === "ALL") return all
    return all.filter((e) => e.region === regionFilter || e.region === "GLOBAL")
  }, [regionFilter])

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Wrench className="size-6 text-primary" />
          跨境卖家全能工具箱
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          从选品定价、关键词优化、合规质检、竞品分析到海外售后与旺季大促备战，一站式覆盖跨境日常运营
        </p>
      </div>

      {/* Tool Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SELLER_TOOLS.map((tool) => {
          const Icon = tool.icon
          return (
            <Link key={tool.href} href={tool.href}>
              <Card className="group h-full transition-colors duration-200 hover:border-primary/40 hover:bg-muted/15 cursor-pointer">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div
                      className={`flex size-10 items-center justify-center rounded-xl ${tool.iconBg}`}
                    >
                      <Icon className="size-5" />
                    </div>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {tool.badge}
                    </span>
                  </div>
                  <h2 className="text-sm font-semibold mb-1.5 group-hover:text-primary transition-colors">
                    {tool.title}
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed flex-1">
                    {tool.desc}
                  </p>
                  <div className="mt-4 flex items-center gap-1 text-xs font-medium text-primary/80 group-hover:text-primary">
                    立即使用
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Global Marketing Calendar */}
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
              <CalendarDays className="size-5 text-primary" />
              全球跨境电商营销节点日历
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              实时计算距下一波海外大促倒计时、FBA 备货窗口与文案启动时机，一键带入节日场景创建项目
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {REGION_FILTERS.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRegionFilter(r.value)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  regionFilter === r.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {upcomingEvents.slice(0, 8).map((ev) => {
            const dateStr = `${ev.nextDate.getFullYear()}-${String(
              ev.nextDate.getMonth() + 1
            ).padStart(2, "0")}-${String(ev.nextDate.getDate()).padStart(2, "0")}`
            const phaseStyle =
              ev.phase === "urgent"
                ? "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300"
                : ev.phase === "prep"
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                  : "bg-muted text-muted-foreground"

            return (
              <Card key={ev.id} className="overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-sm">{ev.name}</CardTitle>
                        {ev.tier === "S" && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                            <Flame className="size-3" /> S 级大促
                          </span>
                        )}
                      </div>
                      <CardDescription className="text-[11px] mt-0.5">
                        {ev.englishName} · {dateStr}
                      </CardDescription>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2 py-1 font-mono text-xs font-bold text-primary">
                        <Clock className="size-3" />
                        {ev.daysUntil === 0 ? "今天" : `${ev.daysUntil} 天`}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${phaseStyle}`}>
                      {ev.phaseLabel}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      建议提前 {ev.fbaCutoffDaysBefore} 天备货 · 提前 {ev.prepDaysBefore} 天上线大促文案
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {ev.tips}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                    <div className="flex flex-wrap gap-1">
                      {ev.hotCategories.map((cat) => (
                        <span
                          key={cat}
                          className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                    <Link
                      href={`/dashboard/new?festival=${encodeURIComponent(
                        `${ev.name} (${ev.englishName})`
                      )}&platform=${ev.recommendedPlatform}`}
                    >
                      <Button size="xs" variant="outline" className="gap-1">
                        <Sparkles className="size-3 text-primary" />
                        备战此节点
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>
    </div>
  )
}
