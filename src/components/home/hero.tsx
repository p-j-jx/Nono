"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ImageIcon,
  BarChart3,
  DollarSign,
  Link2,
  Sparkles,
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
    <section className="relative overflow-hidden bg-[#070B14] text-white pt-28 pb-20 sm:pt-36 sm:pb-28 border-b border-white/10">
      {/* Cinematic obsidian lighting & architectural perspective grid */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse 80% 70% at 50% 20%, #000 35%, transparent 100%)",
          }}
        />
        <div className="absolute -top-32 left-1/4 h-[520px] w-[520px] rounded-full bg-emerald-500/20 blur-[140px]" />
        <div className="absolute top-20 right-1/6 h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-[140px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Centered Editorial Header */}
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-4 py-1.5 text-xs font-medium text-emerald-300 mb-7">
            <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
            拒绝空壳套娃 · 专为跨境卖家打造的硬核全能工作台
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-tight leading-[1.06] text-white">
            不止会写文案的
            <br />
            <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-indigo-300 bg-clip-text text-transparent">
              下一代跨境电商操作系统
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-300/90 max-w-2xl mx-auto leading-relaxed">
            把 <strong className="text-white font-semibold">电商主图合规精修</strong>、
            <strong className="text-white font-semibold">Amazon 广告 CSV 流血词诊断</strong>、
            <strong className="text-white font-semibold">竞品链接一键抓取</strong>、
            <strong className="text-white font-semibold">实时汇率报价单</strong> 与{" "}
            <strong className="text-white font-semibold">6 大 AI 模型引擎</strong>{" "}
            装进同一个工作台——打开浏览器就能干完一整天的运营重活。
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/tools"
              className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-400 px-8 text-sm sm:text-base font-bold text-[#07110E] hover:bg-emerald-300 transition-all shadow-xl shadow-emerald-400/20"
            >
              <Sparkles className="size-4" />
              免登录直接用 6 大免费工具
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-7 text-sm sm:text-base font-semibold text-white hover:bg-white/10 transition-colors"
            >
              进入完整 AI 工作台
            </Link>
          </div>
        </div>

        {/* Flagship Interactive Product Stage (Real Non-Wrapper Utility Previews) */}
        <div className="mt-14 mx-auto max-w-5xl">
          <div className="rounded-3xl border border-white/12 bg-[#0E1525]/90 p-2 sm:p-3 shadow-2xl shadow-black/60 backdrop-blur-xl">
            {/* Interactive Module Switcher Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/[0.04] p-2 border border-white/8 mb-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: "ads", label: "广告报表诊断仪", icon: BarChart3, badge: "真实 CSV" },
                    { key: "image", label: "商品图合规工坊", icon: ImageIcon, badge: "Canvas 引擎" },
                    { key: "profit", label: "FBA 利润 & 抛重", icon: DollarSign, badge: "实时算" },
                    { key: "scrape", label: "竞品链接抓取", icon: Link2, badge: "免粘贴" },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon
                  const active = tab === item.key
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTab(item.key)}
                      className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-emerald-400 text-[#07110E] shadow-md shadow-emerald-400/20"
                          : "text-slate-300 hover:bg-white/8 hover:text-white"
                      }`}
                    >
                      <Icon className="size-3.5" />
                      {item.label}
                      <span
                        className={`hidden sm:inline rounded px-1.5 py-0.5 text-[10px] ${
                          active
                            ? "bg-black/15 text-[#07110E]"
                            : "bg-white/10 text-slate-400"
                        }`}
                      >
                        {item.badge}
                      </span>
                    </button>
                  )
                })}
              </div>
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 text-[11px] font-mono text-slate-400">
                <Layers className="size-3.5 text-emerald-400" />
                点击上方标签交互体验
              </span>
            </div>

            {/* Interactive Showcase Panel */}
            <div className="rounded-2xl border border-white/10 bg-[#0A0F1C] p-5 sm:p-7 min-h-[290px]">
              {tab === "ads" && (
                <div className="grid gap-6 md:grid-cols-12 items-center">
                  <div className="md:col-span-5 space-y-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                      <AlertTriangle className="size-3" /> 自动揪出烧钱流血词
                    </span>
                    <h3 className="text-xl font-bold text-white">
                      上传 Seller Central 广告 CSV，3 秒导出精确否定词表
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      纯本地大数据引擎自动解析 Search Term Report：实时算出整体 ACOS / ROAS / CVR，一键筛出「高花费零转化流血词」与「高转化低 ACOS 黄金出单词」，直接导出表格回传亚马逊后台。
                    </p>
                    <Link
                      href="/tools/ads-analyzer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                    >
                      免登录打开广告报表诊断仪 <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                  <div className="md:col-span-7 space-y-3">
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl bg-white/[0.04] border border-white/8 p-3">
                        <p className="text-[11px] text-slate-400">识别流血花费</p>
                        <p className="text-lg font-bold font-mono text-rose-400 mt-0.5">$418.60</p>
                      </div>
                      <div className="rounded-xl bg-white/[0.04] border border-white/8 p-3">
                        <p className="text-[11px] text-slate-400">建议精确否定</p>
                        <p className="text-lg font-bold font-mono text-amber-300 mt-0.5">14 词</p>
                      </div>
                      <div className="rounded-xl bg-white/[0.04] border border-white/8 p-3">
                        <p className="text-[11px] text-slate-400">黄金扩量词</p>
                        <p className="text-lg font-bold font-mono text-emerald-400 mt-0.5">9 词</p>
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden text-xs">
                      <div className="grid grid-cols-12 px-3.5 py-2 bg-white/[0.04] text-[10px] font-semibold text-slate-400">
                        <span className="col-span-5">搜索词 (Search Term)</span>
                        <span className="col-span-2 text-right">花费</span>
                        <span className="col-span-2 text-right">ACOS</span>
                        <span className="col-span-3 text-right">系统动作</span>
                      </div>
                      {[
                        { term: "cheap wired headset", spend: "$64.20", acos: "∞ (0单)", tag: "精确否定", cls: "bg-rose-500/20 text-rose-300" },
                        { term: "anc bluetooth 5.4 travel", spend: "$38.50", acos: "11.4%", tag: "精准加投", cls: "bg-emerald-500/20 text-emerald-300" },
                        { term: "free headphones kids", spend: "$51.90", acos: "∞ (0单)", tag: "精确否定", cls: "bg-rose-500/20 text-rose-300" },
                      ].map((row) => (
                        <div key={row.term} className="grid grid-cols-12 items-center px-3.5 py-2.5 border-t border-white/6 font-mono text-[11px]">
                          <span className="col-span-5 truncate text-slate-200 font-sans">{row.term}</span>
                          <span className="col-span-2 text-right text-slate-300">{row.spend}</span>
                          <span className="col-span-2 text-right text-slate-300">{row.acos}</span>
                          <span className="col-span-3 text-right">
                            <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-sans font-semibold ${row.cls}`}>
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
                <div className="grid gap-6 md:grid-cols-12 items-center">
                  <div className="md:col-span-5 space-y-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                      <CheckCircle2 className="size-3" /> 纯本地 Canvas 零压缩损耗
                    </span>
                    <h3 className="text-xl font-bold text-white">
                      不用开 PS！一键处理 Amazon 2000px 白底主图 & 多平台套裁
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      上传真实商品图，自动检测分辨率合规性、一键纯白底 85% 占比居中、添加卖点角标与品牌水印、实时对比 WebP 压缩体积，一次导出 Amazon / Shopify / TikTok / 广告 4 套标准尺寸。
                    </p>
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-[11px] text-slate-300">
                        <span>拖动体验商品画面占比（Amazon 规范 ≥ 85%）</span>
                        <span className="font-mono text-emerald-400">{paddingPct}%</span>
                      </div>
                      <input
                        type="range"
                        min={65}
                        max={95}
                        value={paddingPct}
                        onChange={(e) => setPaddingPct(parseInt(e.target.value, 10))}
                        className="w-full accent-emerald-400 cursor-pointer"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-7 flex items-center justify-center gap-4">
                    <div className="relative size-52 sm:size-56 rounded-2xl bg-white p-3 flex items-center justify-center shadow-2xl">
                      <div
                        className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 flex flex-col items-center justify-center text-white shadow-lg transition-all duration-200 border border-slate-600/40"
                        style={{
                          width: `${paddingPct}%`,
                          height: `${paddingPct}%`,
                        }}
                      >
                        <ImageIcon className="size-8 text-emerald-400 mb-1.5" />
                        <span className="text-[11px] font-bold">PRODUCT</span>
                        <span className="text-[9px] font-mono text-slate-300">2000 × 2000 px</span>
                      </div>
                      <span className="absolute top-2 left-2 rounded bg-emerald-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                        #FFFFFF 纯白合规
                      </span>
                      <span className="absolute bottom-2 right-2 rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">
                        占比 {paddingPct}%
                      </span>
                    </div>
                    <div className="hidden sm:flex flex-col gap-2 text-[11px]">
                      {[
                        { label: "Amazon 主图", size: "2000 × 2000" },
                        { label: "Shopify 竖图", size: "1200 × 1500" },
                        { label: "TikTok 封面", size: "1080 × 1920" },
                        { label: "Meta 信息流", size: "1200 × 628" },
                      ].map((p) => (
                        <div key={p.label} className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                          <p className="font-semibold text-white">{p.label}</p>
                          <p className="font-mono text-[10px] text-slate-400">{p.size}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === "profit" && (
                <div className="grid gap-6 md:grid-cols-12 items-center">
                  <div className="md:col-span-5 space-y-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <TrendingUp className="size-3" /> 选品定价不踩坑
                    </span>
                    <h3 className="text-xl font-bold text-white">
                      实时算清 FBA 净利、保本 ACOS 与空海运抛重
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      拖动右侧售价滑块，实时感受采购、头程、15% 佣金、FBA 配送费与广告占比对净利率的影响。工作台内更支持 6 大币种、目标利润率反推与 FBA 50 lb 装箱超重预警。
                    </p>
                  </div>
                  <div className="md:col-span-7 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-300">拖动测试售价（采购 ¥48 + 头程 ¥18）</span>
                      <span className="font-mono text-2xl font-extrabold text-emerald-400">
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
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-xl bg-white/[0.04] border border-white/8 p-3.5">
                        <p className="text-[11px] text-slate-400">单件净利润</p>
                        <p className={`text-xl font-bold font-mono mt-1 ${netUsd >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                          ${netUsd.toFixed(2)}
                        </p>
                        <p className="text-[10px] font-mono text-slate-400">≈ ¥{(netUsd * rate).toFixed(1)}</p>
                      </div>
                      <div className="rounded-xl bg-white/[0.04] border border-white/8 p-3.5">
                        <p className="text-[11px] text-slate-400">销售净利率</p>
                        <p className={`text-xl font-bold font-mono mt-1 ${marginPct >= 20 ? "text-emerald-400" : marginPct >= 10 ? "text-amber-300" : "text-rose-400"}`}>
                          {marginPct.toFixed(1)}%
                        </p>
                        <p className="text-[10px] text-slate-400">健康线 ≥ 20%</p>
                      </div>
                      <div className="rounded-xl bg-white/[0.04] border border-white/8 p-3.5">
                        <p className="text-[11px] text-slate-400">保本 ACOS</p>
                        <p className="text-xl font-bold font-mono text-white mt-1">
                          {Math.max(0, marginPct + 12).toFixed(1)}%
                        </p>
                        <p className="text-[10px] text-slate-400">广告盈亏红线</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === "scrape" && (
                <div className="grid gap-6 md:grid-cols-12 items-center">
                  <div className="md:col-span-5 space-y-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                      <Link2 className="size-3" /> 真实商品页数据抓取
                    </span>
                    <h3 className="text-xl font-bold text-white">
                      粘贴 Shopify / 独立站 / 电商链接，一键拆解竞品全貌
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      不再手动一段段复制粘贴！直接把竞品网址丢进解析引擎，自动抓取真实标题、售价、卖点结构、SEO Meta 与主图，一键送入竞品词根对比与 AI 优势融合重写。
                    </p>
                  </div>
                  <div className="md:col-span-7 space-y-3">
                    <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 font-mono text-xs text-slate-300">
                      <Link2 className="size-4 text-emerald-400 shrink-0" />
                      <span className="truncate">https://brandstore.com/products/portable-espresso-pro</span>
                      <span className="ml-auto rounded-md bg-emerald-400 px-2 py-0.5 text-[10px] font-sans font-bold text-[#07110E] shrink-0">
                        已解析
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[10px] text-slate-400">提取标题与价格</p>
                        <p className="font-semibold text-white mt-1 line-clamp-1">BrewGo Portable Espresso Pro</p>
                        <p className="font-mono text-emerald-400 mt-0.5">$69.99 USD · 4 Variants</p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[10px] text-slate-400">自动识别缺失高价值词</p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {["20-bar", "self-heating", "usb-c", "camping"].map((kw) => (
                            <span key={kw} className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] text-indigo-200">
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
