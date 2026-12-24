"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ImageIcon,
  BarChart3,
  DollarSign,
  Link2,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Layers,
} from "lucide-react"

type StageTab = "ads" | "image" | "profit" | "scrape"

export function Hero() {
  const [tab, setTab] = useState<StageTab>("ads")
  const [price, setPrice] = useState(39.99)
  const [paddingPct, setPaddingPct] = useState(85)

  const rate = 7.25
  const unitCostUsd = (48 + 18) / rate
  const fbaUsd = 4.95
  const refUsd = price * 0.15
  const adUsd = price * 0.12
  const netUsd = price - unitCostUsd - fbaUsd - refUsd - adUsd
  const marginPct = price > 0 ? (netUsd / price) * 100 : 0

  return (
    <section className="relative overflow-hidden bg-background pt-28 pb-20 sm:pt-36 sm:pb-28 border-b border-border/50">
      {/* Subtle porcelain architectural backdrop (harmonious in both light & dark) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-pattern opacity-45 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_15%,#000_35%,transparent_100%)]" />
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-[420px] w-[780px] rounded-full bg-gradient-to-b from-primary/[0.09] via-sky-500/[0.04] to-transparent blur-[110px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-2xs mb-7">
            <span className="size-1.5 rounded-full bg-primary" />
            <span>跨境电商全能工作台 · 6 大本地硬核工具免登录免费用</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-tight leading-[1.08] text-foreground">
            实用、克制、有质感的
            <br />
            <span className="text-primary">跨境电商运营工作台</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            融合 <strong className="text-foreground font-semibold">电商主图合规精修</strong>、
            <strong className="text-foreground font-semibold">Amazon 广告 CSV 诊断</strong>、
            <strong className="text-foreground font-semibold">实时汇率利润与 FBA 抛重</strong>、
            <strong className="text-foreground font-semibold">英文商业报价单</strong> 与{" "}
            <strong className="text-foreground font-semibold">多模型 AI 创作</strong>——在一个安静高效的界面里完成整天运营重活。
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/tools"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-foreground px-7 text-sm font-semibold text-background hover:bg-foreground/90 transition-all shadow-md shadow-foreground/10"
            >
              免登录直接用 6 大免费工具
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-border bg-card px-7 text-sm font-semibold text-foreground hover:bg-muted/60 transition-colors shadow-2xs"
            >
              进入完整 AI 工作台
            </Link>
          </div>
        </div>

        {/* Crisp Elevated Workbench Preview Card (Light-native, matches real app) */}
        <div className="mt-14 mx-auto max-w-5xl">
          <div className="rounded-2xl border border-border/80 bg-card shadow-[0_8px_40px_-12px_rgba(15,23,42,0.12)] dark:shadow-black/40 overflow-hidden">
            {/* Subtle window header & module tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-muted/40 px-4 py-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: "ads", label: "广告报表诊断", icon: BarChart3 },
                    { key: "image", label: "商品图合规工坊", icon: ImageIcon },
                    { key: "profit", label: "利润 & 抛重", icon: DollarSign },
                    { key: "scrape", label: "竞品链接抓取", icon: Link2 },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon
                  const active = tab === item.key
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTab(item.key)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-card text-foreground shadow-2xs ring-1 ring-border"
                          : "text-muted-foreground hover:text-foreground hover:bg-background/60"
                      }`}
                    >
                      <Icon className={`size-3.5 ${active ? "text-primary" : ""}`} />
                      {item.label}
                    </button>
                  )
                })}
              </div>
              <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Layers className="size-3.5 text-primary" />
                点击标签直接交互体验
              </span>
            </div>

            {/* Interactive Preview Stage */}
            <div className="p-6 sm:p-8 min-h-[290px] bg-card">
              {tab === "ads" && (
                <div className="grid gap-8 md:grid-cols-12 items-center">
                  <div className="md:col-span-5 space-y-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      <AlertTriangle className="size-3" /> 真实 Search Term CSV 解析
                    </span>
                    <h3 className="text-xl font-bold tracking-tight text-foreground">
                      3 秒揪出零转化烧钱词，一键导出精确否定词表
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      在本地浏览器直接解析亚马逊搜索词报表：自动聚合重复词、核算 ACOS / ROAS / CVR，筛出高花费流血词与黄金扩量词，并给出建议新竞价。
                    </p>
                    <Link
                      href="/tools/ads-analyzer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline pt-1"
                    >
                      免登录打开广告报表诊断仪 <ArrowRight className="size-3.5" />
                    </Link>
                  </div>

                  <div className="md:col-span-7 space-y-3">
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl border border-border/70 bg-muted/25 p-3">
                        <p className="text-[11px] text-muted-foreground">识别流血花费</p>
                        <p className="text-lg font-bold font-mono text-rose-600 dark:text-rose-400 mt-0.5">$418.60</p>
                      </div>
                      <div className="rounded-xl border border-border/70 bg-muted/25 p-3">
                        <p className="text-[11px] text-muted-foreground">建议精确否定</p>
                        <p className="text-lg font-bold font-mono text-foreground mt-0.5">14 词</p>
                      </div>
                      <div className="rounded-xl border border-border/70 bg-muted/25 p-3">
                        <p className="text-[11px] text-muted-foreground">黄金扩量词</p>
                        <p className="text-lg font-bold font-mono text-primary mt-0.5">9 词</p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border/70 overflow-hidden text-xs">
                      <div className="grid grid-cols-12 px-3.5 py-2 bg-muted/40 text-[10px] font-semibold text-muted-foreground">
                        <span className="col-span-5">搜索词 (Search Term)</span>
                        <span className="col-span-2 text-right">花费</span>
                        <span className="col-span-2 text-right">ACOS</span>
                        <span className="col-span-3 text-right">建议动作</span>
                      </div>
                      {[
                        { term: "cheap wired headset", spend: "$64.20", acos: "∞ (0单)", tag: "精确否定", cls: "bg-rose-500/10 text-rose-700 dark:text-rose-300" },
                        { term: "anc bluetooth 5.4 travel", spend: "$38.50", acos: "11.4%", tag: "精准加投", cls: "bg-primary/10 text-primary" },
                        { term: "free headphones kids", spend: "$51.90", acos: "∞ (0单)", tag: "精确否定", cls: "bg-rose-500/10 text-rose-700 dark:text-rose-300" },
                      ].map((row) => (
                        <div key={row.term} className="grid grid-cols-12 items-center px-3.5 py-2.5 border-t border-border/50 font-mono text-[11px]">
                          <span className="col-span-5 truncate text-foreground font-sans font-medium">{row.term}</span>
                          <span className="col-span-2 text-right text-muted-foreground">{row.spend}</span>
                          <span className="col-span-2 text-right text-muted-foreground">{row.acos}</span>
                          <span className="col-span-3 text-right">
                            <span className={`inline-block rounded px-2 py-0.5 text-[10px] font-sans font-semibold ${row.cls}`}>
                              {row.tag}
                            </span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === "image" && (
                <div className="grid gap-8 md:grid-cols-12 items-center">
                  <div className="md:col-span-5 space-y-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      <CheckCircle2 className="size-3" /> 本地 HTML5 Canvas 处理
                    </span>
                    <h3 className="text-xl font-bold tracking-tight text-foreground">
                      不用开 PS，一键出 2000px 纯白合规主图与 4 平台套裁
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      上传商品原图即可完成浅灰底像素级提纯 `#FFFFFF`、85% 黄金占比居中、副图卖点角标与 WebP 压缩，原图不离开本地浏览器。
                    </p>
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>拖动预览商品画面占比（Amazon 建议 85%）</span>
                        <span className="font-mono font-semibold text-primary">{paddingPct}%</span>
                      </div>
                      <input
                        type="range"
                        min={65}
                        max={95}
                        value={paddingPct}
                        onChange={(e) => setPaddingPct(parseInt(e.target.value, 10))}
                        className="w-full accent-primary cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-7 flex items-center justify-center gap-5">
                    <div className="relative size-52 sm:size-56 rounded-2xl bg-white border border-border shadow-md p-3 flex items-center justify-center">
                      <div
                        className="rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col items-center justify-center text-white shadow-sm transition-all duration-200"
                        style={{ width: `${paddingPct}%`, height: `${paddingPct}%` }}
                      >
                        <ImageIcon className="size-7 text-slate-300 mb-1.5" />
                        <span className="text-[11px] font-bold tracking-wide">PRODUCT</span>
                        <span className="text-[9px] font-mono text-slate-400">2000 × 2000 px</span>
                      </div>
                      <span className="absolute top-2 left-2 rounded bg-slate-900 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                        #FFFFFF 合规
                      </span>
                      <span className="absolute bottom-2 right-2 rounded bg-muted px-1.5 py-0.5 font-mono text-[9px] text-slate-700 border border-slate-200">
                        占比 {paddingPct}%
                      </span>
                    </div>
                    <div className="hidden sm:flex flex-col gap-2 text-xs">
                      {[
                        { label: "Amazon 主图", size: "2000 × 2000" },
                        { label: "Shopify 竖图", size: "1200 × 1500" },
                        { label: "TikTok 封面", size: "1080 × 1920" },
                        { label: "Meta 广告图", size: "1200 × 628" },
                      ].map((p) => (
                        <div key={p.label} className="rounded-lg border border-border/70 bg-muted/25 px-3 py-2">
                          <p className="font-semibold text-foreground text-xs">{p.label}</p>
                          <p className="font-mono text-[10px] text-muted-foreground">{p.size}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === "profit" && (
                <div className="grid gap-8 md:grid-cols-12 items-center">
                  <div className="md:col-span-5 space-y-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      <TrendingUp className="size-3" /> 接入实时外汇牌价
                    </span>
                    <h3 className="text-xl font-bold tracking-tight text-foreground">
                      一秒算清 FBA 单件净利、保本 ACOS 与安全定价
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      联动 FBA 尺寸分段与抛重计算器，支持保存多套 SKU 测算方案，随时对比不同定价与物流方式下的真实毛利。
                    </p>
                    <Link
                      href="/tools/profit"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline pt-1"
                    >
                      免登录打开完整利润计算器 <ArrowRight className="size-3.5" />
                    </Link>
                  </div>

                  <div className="md:col-span-7 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">拖动测试售价（采购 ¥48 + 头程 ¥18）</span>
                      <span className="font-mono text-2xl font-extrabold text-foreground">
                        ${price.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={22}
                      max={65}
                      step={0.5}
                      value={price}
                      onChange={(e) => setPrice(parseFloat(e.target.value))}
                      className="w-full accent-primary cursor-pointer"
                    />
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
                        <p className="text-[11px] text-muted-foreground">单件净利润</p>
                        <p className={`text-xl font-bold font-mono mt-1 ${netUsd >= 0 ? "text-foreground" : "text-rose-600"}`}>
                          ${netUsd.toFixed(2)}
                        </p>
                        <p className="text-[10px] font-mono text-muted-foreground">≈ ¥{(netUsd * rate).toFixed(1)}</p>
                      </div>
                      <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
                        <p className="text-[11px] text-muted-foreground">销售净利率</p>
                        <p className={`text-xl font-bold font-mono mt-1 ${marginPct >= 20 ? "text-primary" : marginPct >= 10 ? "text-amber-600" : "text-rose-600"}`}>
                          {marginPct.toFixed(1)}%
                        </p>
                        <p className="text-[10px] text-muted-foreground">健康线 ≥ 20%</p>
                      </div>
                      <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
                        <p className="text-[11px] text-muted-foreground">保本 ACOS</p>
                        <p className="text-xl font-bold font-mono text-foreground mt-1">
                          {Math.max(0, marginPct + 12).toFixed(1)}%
                        </p>
                        <p className="text-[10px] text-muted-foreground">广告盈亏红线</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === "scrape" && (
                <div className="grid gap-8 md:grid-cols-12 items-center">
                  <div className="md:col-span-5 space-y-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      <Link2 className="size-3" /> 商品页结构自动解析
                    </span>
                    <h3 className="text-xl font-bold tracking-tight text-foreground">
                      粘贴竞品链接，自动提取标题、卖点与词根缺口
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      原生解析 Shopify / 独立站商品结构，无需手动复制粘贴，直接送入竞品词根对比与 AI 优势融合重写。
                    </p>
                  </div>

                  <div className="md:col-span-7 space-y-3">
                    <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 font-mono text-xs text-muted-foreground">
                      <Link2 className="size-4 text-primary shrink-0" />
                      <span className="truncate">https://brandstore.com/products/portable-espresso-pro</span>
                      <span className="ml-auto rounded-md bg-foreground px-2 py-0.5 text-[10px] font-sans font-semibold text-background shrink-0">
                        已提取
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5">
                        <p className="text-[10px] text-muted-foreground">提取标题与价格</p>
                        <p className="font-semibold text-foreground mt-1 line-clamp-1">BrewGo Portable Espresso Pro</p>
                        <p className="font-mono text-primary font-medium mt-0.5">$69.99 USD · 4 Variants</p>
                      </div>
                      <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5">
                        <p className="text-[10px] text-muted-foreground">缺失高价值词根</p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {["20-bar", "self-heating", "usb-c", "camping"].map((kw) => (
                            <span key={kw} className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                              +{kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
