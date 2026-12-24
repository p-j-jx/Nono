import Link from "next/link"
import { ScrollAnimate } from "@/components/scroll-animate"
import {
  Crop,
  BarChart3,
  FileSpreadsheet,
  DollarSign,
  KeyRound,
  Box,
  Bot,
  Link2,
  Clapperboard,
  ArrowRight,
} from "lucide-react"

const bentoTools = [
  {
    href: "/tools/image-studio",
    cta: "免登录立即体验",
    icon: Crop,
    badge: "非套壳 · HTML5 Canvas",
    title: "电商商品图合规精修工坊",
    desc: "本地浏览器直接完成 Amazon 2000px 纯白合规主图、浅灰底提纯、85% 黄金占比与 4 平台一键套裁，支持 WebP 极速压缩。",
    accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
    span: "lg:col-span-6",
  },
  {
    href: "/tools/ads-analyzer",
    cta: "免登录立即体验",
    icon: BarChart3,
    badge: "非套壳 · CSV 诊断引擎",
    title: "Amazon 广告报表智能诊断仪",
    desc: "上传 Seller Central 搜索词 CSV，秒级算清 ACOS/ROAS/CVR，自动揪出烧钱零转化流血词并导出精确否定词表。",
    accent: "text-rose-600 dark:text-rose-400 bg-rose-500/10",
    span: "lg:col-span-6",
  },
  {
    href: "/tools/profit",
    cta: "免登录使用",
    icon: DollarSign,
    badge: "零额度 · 实时核算",
    title: "跨境利润 & 定价计算器",
    desc: "覆盖 5 大平台费率预设与 6 币种实时汇率，测算净利、ROI、保本 ACOS 与目标利润率反推建议定价。",
    accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    span: "lg:col-span-4",
  },
  {
    href: "/tools/logistics",
    cta: "免登录使用",
    icon: Box,
    badge: "零额度 · 装箱预警",
    title: "FBA 尺寸与头程抛重计算",
    desc: "自动判定 Amazon FBA 尺寸分段与预估配送费，测算快递/空派抛重、海运 CBM 与 50 lb 超重预警。",
    accent: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
    span: "lg:col-span-4",
  },
  {
    href: "/tools/quote",
    cta: "免登录使用",
    icon: FileSpreadsheet,
    badge: "实时牌价 · 可打印 PDF",
    title: "实时汇率英文商业报价单",
    desc: "自动接入实时外汇牌价，输入人民币成本与毛利，一键输出 FOB/CIF/DDP 英文 Proforma Invoice。",
    accent: "text-teal-600 dark:text-teal-400 bg-teal-500/10",
    span: "lg:col-span-4",
  },
  {
    href: "/dashboard/competitor",
    cta: "进入工作台",
    icon: Link2,
    badge: "真实网页解析",
    title: "竞品链接抓取 & 优势反超",
    desc: "粘贴 Shopify / 独立站商品链接直接抓出标题、价格与卖点，对比关键词缺口并一键 AI 融合重写。",
    accent: "text-sky-600 dark:text-sky-400 bg-sky-500/10",
    span: "lg:col-span-4",
  },
  {
    href: "/tools/keywords",
    cta: "免登录使用",
    icon: KeyRound,
    badge: "UTF-8 精准字节",
    title: "250-Byte Search Terms 工具箱",
    desc: "Amazon 后台词去重、竞品词根词频 TOP 30、EPA/FDA 高危医疗违禁词极速扫描与 AI 拓词。",
    accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
    span: "lg:col-span-4",
  },
  {
    href: "/dashboard/video-script",
    cta: "进入工作台",
    icon: Clapperboard,
    badge: "流式 AI + 6 大引擎",
    title: "TikTok 分镜 & 全局 AI 副驾驶",
    desc: "逐秒短视频分镜表、多语言差评合规回复，工作台任意页面按 ⌘J 随时唤起流式 AI 跨境副驾驶。",
    accent: "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10",
    span: "lg:col-span-4",
  },
]

export function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden py-20 sm:py-28 bg-background"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollAnimate>
          <div className="mx-auto max-w-2xl text-center mb-14">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/8 px-3 py-1 text-xs font-semibold text-primary mb-4">
              <Bot className="size-3.5" />
              真生产力 · 非套壳工具矩阵
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              把卖家每天要开 8 个软件的活，收进一个工作台
            </h2>
            <p className="mt-4 text-muted-foreground text-base sm:text-lg">
              结合纯本地硬核工具引擎与多模型 AI 能力，不消耗额度也能解决 80% 日常运营重活
            </p>
          </div>
        </ScrollAnimate>

        <div className="grid gap-4 lg:grid-cols-12">
          {bentoTools.map((tool, i) => {
            const Icon = tool.icon
            return (
              <ScrollAnimate key={tool.title} delay={i * 50} className={tool.span}>
                <Link
                  href={tool.href}
                  className="group flex flex-col h-full rounded-2xl border border-border/80 bg-card p-6 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 hover:border-primary/40 hover:shadow-md cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div
                      className={`flex size-10 items-center justify-center rounded-xl ${tool.accent}`}
                    >
                      <Icon className="size-5" />
                    </div>
                    <span className="rounded-md bg-muted px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {tool.badge}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold mb-2 group-hover:text-primary transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed flex-1">
                    {tool.desc}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary/80 group-hover:text-primary transition-colors">
                    {tool.cta}
                    <ArrowRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </div>
                </Link>
              </ScrollAnimate>
            )
          })}
        </div>
      </div>
    </section>
  )
}
