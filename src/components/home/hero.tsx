"use client"

import { useState } from "react"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import {
  ArrowRight,
  Check,
  Sparkles,
  DollarSign,
  Bot,
  ShoppingBag,
  Globe,
  ShieldCheck,
  Zap,
} from "lucide-react"

type DemoProductKey = "headphones" | "coffee" | "charger"
type DemoTab = "listing" | "profit" | "copilot"

const DEMO_PRODUCTS: Record<
  DemoProductKey,
  {
    name: string
    tag: string
    amazonTitle: string
    bullets: string[]
    bytes: number
    costCny: number
    shipCny: number
    fbaUsd: number
    defaultPrice: number
    copilotQ: string
    copilotA: string
  }
> = {
  headphones: {
    name: "主动降噪耳机 Pro Max",
    tag: "消费电子",
    amazonTitle:
      "SoundNova Active Noise Cancelling Headphones, Bluetooth 5.4 Over-Ear Wireless Headset with 60H Playtime, Hi-Res Spatial Audio & Memory Foam",
    bullets: [
      "HYBRID 45dB ANC: Blocks aircraft cabin & subway roar with dual-feed acoustic chambers.",
      "60-HOUR MARATHON BATTERY: 5-min USB-C fast charge unlocks 6 hours of uninterrupted playback.",
    ],
    bytes: 218,
    costCny: 68,
    shipCny: 22,
    fbaUsd: 5.4,
    defaultPrice: 49.99,
    copilotQ: "这款耳机在 Amazon 德国站上架有哪些合规红线？",
    copilotA:
      "1) 必须完成德国 WEEE 电子电器注册与包装法 LUCID 备案；2) 蓝牙设备需具备 CE-RED 认证与德语说明书；3) 标题避免出现「100% 静音 / Beste」等绝对化表述。",
  },
  coffee: {
    name: "便携意式浓缩咖啡机",
    tag: "户外/家居",
    amazonTitle:
      "BrewGo Portable Espresso Maker, 20 Bar Electric Travel Coffee Machine for Ground Coffee & NS Capsules, USB-C Self-Heating for Camping & Car",
    bullets: [
      "20-BAR RICH CREMA: Barista-grade extraction pressure unlocks full-bodied espresso anywhere.",
      "SELF-HEATING IN 4 MINS: Built-in 7500mAh battery heats cold water on road trips & campsites.",
    ],
    bytes: 234,
    costCny: 95,
    shipCny: 28,
    fbaUsd: 6.15,
    defaultPrice: 69.99,
    copilotQ: "给这款便携咖啡机写一个 TikTok 3 秒爆款开场钩子",
    copilotA:
      "「POV: You're 10 miles from the nearest café, yet pulling a 20-bar golden crema espresso right on your car hood.」配合倒出浓密油脂的微距特写，完播率提升 2 倍以上。",
  },
  charger: {
    name: "Qi2 三合一磁吸折叠充",
    tag: "3C 配件",
    amazonTitle:
      "VoltFold Qi2 Certified 15W 3-in-1 MagSafe Travel Charger Stand, Ultra-Slim Foldable Wireless Charging Station for iPhone, Watch & Earbuds",
    bullets: [
      "OFFICIAL Qi2 15W FAST CHARGE: 2x faster magnetic alignment charging without overheating.",
      "POCKET-SIZED FOLDABLE DESIGN: Weighs only 165g—replaces 3 tangled cables in your carry-on.",
    ],
    bytes: 206,
    costCny: 42,
    shipCny: 14,
    fbaUsd: 4.35,
    defaultPrice: 35.99,
    copilotQ: "为什么广告 ACOS 高达 42%，怎么快速压到 20% 以下？",
    copilotA:
      "建议立刻做三步：① 用关键词工具提取过去 14 天高点击零转化词加入精确否定；② 拆分大词「wireless charger」与高转化长尾词「qi2 travel magsafe charger」独立预算；③ 主图突出 Qi2 15W 认证角标拉升 CTR。",
  },
}

export function Hero() {
  const [productKey, setProductKey] = useState<DemoProductKey>("headphones")
  const [tab, setTab] = useState<DemoTab>("listing")
  const product = DEMO_PRODUCTS[productKey]
  const [customPrice, setCustomPrice] = useState<number | null>(null)

  const sellingPrice = customPrice ?? product.defaultPrice
  const rate = 7.25
  const costUsd = (product.costCny + product.shipCny) / rate
  const referralUsd = sellingPrice * 0.15
  const adUsd = sellingPrice * 0.12
  const netUsd = sellingPrice - costUsd - product.fbaUsd - referralUsd - adUsd
  const marginPct = sellingPrice > 0 ? (netUsd / sellingPrice) * 100 : 0
  const roiPct = costUsd > 0 ? (netUsd / costUsd) * 100 : 0

  return (
    <section className="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28">
      {/* Architectural grid + refined ambient glow */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-pattern opacity-45 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_15%,#000_40%,transparent_100%)]" />
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[960px] h-[520px] rounded-full bg-gradient-to-tr from-primary/18 via-teal-400/10 to-amber-400/10 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: High-impact editorial copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/8 px-3.5 py-1.5 text-xs font-medium text-primary mb-6 opacity-0 animate-fade-in">
              <span className="relative flex size-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full size-2 bg-primary" />
              </span>
              V3.0 全新升级 · AI 跨境副驾驶 + 10 大卖家工具箱
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.1] opacity-0 animate-fade-up">
              新一代跨境卖家的
              <br />
              <span className="bg-gradient-to-r from-primary via-emerald-500 to-teal-500 bg-clip-text text-transparent">
                全能 AI 运营工作台
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed opacity-0 animate-fade-up animation-delay-200">
              从多平台 Listing 创作、前台实时预览、250-Byte 关键词、利润与 FBA 装箱核算，到短视频分镜、差评挽回与 6 大 AI 引擎自由切换——让一个人拥有一整支专业跨境团队。
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 opacity-0 animate-fade-up animation-delay-400">
              <Link
                href="/register"
                className={buttonVariants({
                  size: "lg",
                  className:
                    "h-12 px-7 text-sm sm:text-base font-semibold gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all duration-300",
                })}
              >
                <Sparkles className="size-4" />
                免费开启全能工作台
                <ArrowRight className="size-4" />
              </Link>
              <a
                href="#features"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "h-12 px-7 text-sm sm:text-base font-medium gap-2 bg-background/70 backdrop-blur",
                })}
              >
                探索 10+ 运营工具
              </a>
            </div>

            {/* Trust / Capability Pills */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-lg opacity-0 animate-fade-in animation-delay-600">
              {[
                { icon: Globe, text: "7 大平台 · 8 种语言" },
                { icon: ShieldCheck, text: "EPA/违禁词自动拦截" },
                { icon: Zap, text: "6 大 AI 引擎自由切换" },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.text}
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                  >
                    <Icon className="size-3.5 text-primary shrink-0" />
                    <span>{item.text}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right: Interactive Live Mini-Workbench */}
          <div className="lg:col-span-6 opacity-0 animate-fade-up animation-delay-300">
            <div className="relative rounded-2xl border border-border/70 bg-card/95 shadow-2xl shadow-primary/10 overflow-hidden backdrop-blur">
              {/* Window chrome */}
              <div className="flex items-center justify-between px-4 h-11 border-b border-border/60 bg-muted/40">
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-red-400/80" />
                  <span className="size-2.5 rounded-full bg-amber-400/80" />
                  <span className="size-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="text-[11px] font-mono text-muted-foreground">
                  ai-cea.com · 交互式实时体验
                </span>
                <span className="rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 text-[10px] font-semibold">
                  LIVE
                </span>
              </div>

              {/* Product switcher */}
              <div className="px-5 pt-4 pb-3 border-b border-border/40 bg-muted/15 flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-medium text-muted-foreground">
                  点击切换演示商品：
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(DEMO_PRODUCTS) as DemoProductKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setProductKey(key)
                        setCustomPrice(null)
                      }}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                        productKey === key
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "bg-background border border-border/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {DEMO_PRODUCTS[key].name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mode switcher tabs */}
              <div className="px-5 pt-3 flex items-center gap-1.5">
                {(
                  [
                    { key: "listing", label: "Listing 生成", icon: ShoppingBag },
                    { key: "profit", label: "实时利润测算", icon: DollarSign },
                    { key: "copilot", label: "AI 副驾驶", icon: Bot },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon
                  const active = tab === t.key
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setTab(t.key)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-primary/10 text-primary ring-1 ring-primary/25"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <Icon className="size-3.5" />
                      {t.label}
                    </button>
                  )
                })}
              </div>

              {/* Dynamic Interactive Stage */}
              <div className="p-5 min-h-[300px]">
                {tab === "listing" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                        <span className="rounded bg-platform-amazon-muted text-platform-amazon px-1.5 py-0.5 text-[10px]">
                          Amazon US
                        </span>
                        A9 优化标题 & 卖点
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <Check className="size-3.5" /> 合规评分 98/100
                      </span>
                    </div>

                    <div className="rounded-xl border border-border/60 bg-background p-3.5">
                      <p className="text-xs font-semibold leading-relaxed text-foreground">
                        {product.amazonTitle}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted-foreground font-mono">
                        <span>标题字符 {product.amazonTitle.length}/200</span>
                        <span>Search Terms {product.bytes}/250 bytes</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {product.bullets.map((b, i) => (
                        <div
                          key={i}
                          className="rounded-lg bg-muted/35 border border-border/40 px-3 py-2 text-xs text-foreground/85 leading-relaxed"
                        >
                          • {b}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "profit" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold">拖动售价滑块，实时测算 FBA 净利</p>
                        <p className="text-[11px] text-muted-foreground">
                          采购 ¥{product.costCny} + 头程 ¥{product.shipCny} · FBA ${product.fbaUsd} · 佣金 15% · ACOS 12%
                        </p>
                      </div>
                      <span className="font-mono text-lg font-bold text-primary">
                        ${sellingPrice.toFixed(2)}
                      </span>
                    </div>

                    <input
                      type="range"
                      min={Math.round(product.defaultPrice * 0.6)}
                      max={Math.round(product.defaultPrice * 1.5)}
                      step={0.5}
                      value={sellingPrice}
                      onChange={(e) => setCustomPrice(parseFloat(e.target.value))}
                      className="w-full accent-primary cursor-pointer"
                    />

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl border border-border/60 bg-background p-3">
                        <p className="text-[11px] text-muted-foreground">单件净利</p>
                        <p
                          className={`text-lg font-bold font-mono mt-0.5 ${
                            netUsd >= 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          ${netUsd.toFixed(2)}
                        </p>
                        <p className="text-[10px] font-mono text-muted-foreground">
                          ≈ ¥{(netUsd * rate).toFixed(1)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border/60 bg-background p-3">
                        <p className="text-[11px] text-muted-foreground">销售净利率</p>
                        <p
                          className={`text-lg font-bold font-mono mt-0.5 ${
                            marginPct >= 20
                              ? "text-emerald-600 dark:text-emerald-400"
                              : marginPct >= 10
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {marginPct.toFixed(1)}%
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {marginPct >= 20 ? "利润健康" : marginPct >= 10 ? "利润偏薄" : "需提价"}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border/60 bg-background p-3">
                        <p className="text-[11px] text-muted-foreground">货款 ROI</p>
                        <p className="text-lg font-bold font-mono mt-0.5 text-foreground">
                          {roiPct.toFixed(0)}%
                        </p>
                        <p className="text-[10px] text-muted-foreground">投资回报率</p>
                      </div>
                    </div>

                    <div className="text-[11px] text-muted-foreground flex items-center justify-between pt-1">
                      <span>完整版支持 6 大币种、目标利润率反推与 FBA 装箱抛重</span>
                      <Link href="/dashboard/profit" className="text-primary font-medium hover:underline">
                        打开完整计算器 →
                      </Link>
                    </div>
                  </div>
                )}

                {tab === "copilot" && (
                  <div className="space-y-3.5">
                    <div className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary text-primary-foreground px-3.5 py-2.5 text-xs leading-relaxed">
                        {product.copilotQ}
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary mt-0.5">
                        <Bot className="size-4" />
                      </div>
                      <div className="flex-1 rounded-2xl rounded-tl-sm border border-border/60 bg-background p-3.5 text-xs leading-relaxed text-foreground/90">
                        <p className="text-[10px] font-semibold text-primary mb-1">
                          AI 跨境副驾驶 · 实时流式解答
                        </p>
                        {product.copilotA}
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground text-center pt-1">
                      登录后在工作台任意页面按 <kbd className="rounded border border-border px-1 py-0.5 font-mono text-[10px]">⌘J</kbd> 随时唤起 AI 副驾驶
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
