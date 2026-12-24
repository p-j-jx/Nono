"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  KeyRound,
  Copy,
  Check,
  Sparkles,
  ShieldAlert,
  BarChart3,
  Loader2,
  Wand2,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Lock,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import {
  optimizeAmazonSearchTerms,
  analyzeRootFrequency,
  scanSensitiveTerms,
} from "@/lib/keyword-tools"
import { languageLabels, platformLabels } from "@/types"

type TabKey = "search-terms" | "frequency" | "compliance" | "ai-expand"

type AiKeywordResult = {
  coreKeywords: string[]
  longTailKeywords: string[]
  scenarioKeywords: string[]
  negativeKeywords: string[]
  optimizedSearchTerms: string
  searchTermsBytes: number
}

const CATEGORY_BADGES: Record<string, { label: string; cls: string }> = {
  medical: {
    label: "EPA/FDA 医疗高危",
    cls: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300",
  },
  promotional: {
    label: "违规促销词",
    cls: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  },
  superlative: {
    label: "极限绝对词",
    cls: "bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300",
  },
  platform: {
    label: "平台/敏感词",
    cls: "bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300",
  },
}

export default function KeywordsToolboxPage() {
  const pathname = usePathname()
  const isPublicTools = pathname.startsWith("/tools")
  const [tab, setTab] = useState<TabKey>("search-terms")
  const [copied, setCopied] = useState(false)

  // Tab 1: Search Terms Optimizer
  const [rawKeywords, setRawKeywords] = useState("")
  const [existingTitle, setExistingTitle] = useState("")
  const [maxBytes, setMaxBytes] = useState(249)

  // Tab 2: Root frequency
  const [freqText, setFreqText] = useState("")

  // Tab 3: Sensitive / Banned scanner
  const [scanText, setScanText] = useState("")
  const [customBanned, setCustomBanned] = useState("")

  // Tab 4: AI Expander
  const [aiProduct, setAiProduct] = useState("")
  const [aiPlatform, setAiPlatform] = useState("amazon")
  const [aiLanguage, setAiLanguage] = useState("en")
  const [aiAudience, setAiAudience] = useState("")
  const [aiLoading, setAiLoading] = useState(false)
  const [aiResult, setAiResult] = useState<AiKeywordResult | null>(null)

  const stResult = useMemo(
    () => optimizeAmazonSearchTerms(rawKeywords, existingTitle, maxBytes),
    [rawKeywords, existingTitle, maxBytes]
  )

  const freqResult = useMemo(
    () => (freqText.trim() ? analyzeRootFrequency(freqText, 30) : []),
    [freqText]
  )

  const scanHits = useMemo(
    () => (scanText.trim() ? scanSensitiveTerms(scanText, customBanned) : []),
    [scanText, customBanned]
  )

  function copyText(text: string) {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success("已复制到剪贴板")
    setTimeout(() => setCopied(false), 1800)
  }

  async function handleAiExpand() {
    if (!aiProduct.trim()) {
      toast.error("请输入产品名称或核心词")
      return
    }
    setAiLoading(true)
    try {
      const res = await fetch("/api/tools/keywords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: aiProduct.trim(),
          platform: aiPlatform,
          language: aiLanguage,
          audience: aiAudience.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "拓展失败")
        return
      }
      setAiResult(data)
      toast.success("AI 关键词拓词完成")
    } catch {
      toast.error("网络异常，请重试")
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <KeyRound className="size-6 text-primary" />
          跨境关键词 & 合规工具箱
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Amazon 250-Byte Search Terms 精准去重优化 · 竞品词根词频分析 · EPA/FDA 违禁词极速扫描 · AI 长尾拓词
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-border/60 pb-3">
        {(
          [
            { key: "search-terms", label: "250-Byte Search Terms 优化", icon: KeyRound },
            { key: "frequency", label: "词根词频分析", icon: BarChart3 },
            { key: "compliance", label: "违禁词/EPA 扫描", icon: ShieldAlert },
            { key: "ai-expand", label: "AI 智能拓词", icon: Sparkles },
          ] as const
        ).map((item) => {
          const Icon = item.icon
          const active = tab === item.key
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className="size-3.5" />
              {item.label}
            </button>
          )
        })}
      </div>

      {/* Tab 1: Search Terms Optimizer */}
      {tab === "search-terms" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">输入原始关键词</CardTitle>
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setRawKeywords(
                      "wireless earbuds, bluetooth 5.3 headphones, active noise cancelling earbuds, gym workout earphones, waterproof bluetooth earbuds, best gift for men, running sports headphones, long battery life wireless earbuds, usb-c fast charge earbuds, free shipping, ergonomic in-ear headphones, noise canceling travel earbuds"
                    )
                    setExistingTitle("Wireless Bluetooth 5.3 Earbuds Active Noise Cancelling Headphones")
                    toast.success("已载入示例关键词与标题")
                  }}
                  className="text-xs text-primary h-7"
                >
                  填入示例
                </Button>
              </div>
              <CardDescription className="text-xs">
                自动去除重复词、标点符号、英文停用词及常见违禁词，并按 UTF-8 字节数精准截断
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">原始关键词（支持换行、逗号或空格分隔）</Label>
                <Textarea
                  rows={7}
                  value={rawKeywords}
                  onChange={(e) => setRawKeywords(e.target.value)}
                  placeholder="wireless earbuds, bluetooth 5.3 headphones, noise cancelling earbuds, gym workout earphones, waterproof bluetooth earbuds, best gift for men..."
                  className="text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">
                  已有商品标题（可选 — 自动剔除标题里已包含的词，避免浪费 250 字节额度）
                </Label>
                <Textarea
                  rows={2}
                  value={existingTitle}
                  onChange={(e) => setExistingTitle(e.target.value)}
                  placeholder="粘贴你当前的 Amazon 标题..."
                  className="text-sm resize-none"
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">字节上限（Amazon 建议 ≤ 249 bytes）</span>
                <Input
                  type="number"
                  min={50}
                  max={500}
                  value={maxBytes}
                  onChange={(e) => setMaxBytes(Math.max(50, parseInt(e.target.value) || 249))}
                  className="w-24 h-8 font-mono text-xs"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">优化结果 (可直接填入 Seller Central)</CardTitle>
                <Button
                  size="xs"
                  variant="outline"
                  disabled={!stResult.optimized}
                  onClick={() => copyText(stResult.optimized)}
                  className="gap-1"
                >
                  {copied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                  一键复制
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Byte progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">UTF-8 字节使用量</span>
                  <span className="font-mono font-semibold text-primary">
                    {stResult.byteLength} / {stResult.maxBytes} bytes
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{
                      width: `${Math.min((stResult.byteLength / stResult.maxBytes) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="min-h-[120px] rounded-lg border border-border/60 bg-muted/20 p-3 font-mono text-xs leading-relaxed break-words">
                {stResult.optimized || (
                  <span className="text-muted-foreground font-sans">
                    在左侧粘贴关键词后，这里将实时生成去重、去标点、符合 250 字节规范的 Search Terms…
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted/30 p-2.5">
                  <p className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">
                    {stResult.keptWords.length}
                  </p>
                  <p className="text-[11px] text-muted-foreground">保留有效词</p>
                </div>
                <div className="rounded-lg bg-muted/30 p-2.5">
                  <p className="text-base font-bold font-mono text-amber-600 dark:text-amber-400">
                    {stResult.removedDuplicates.length}
                  </p>
                  <p className="text-[11px] text-muted-foreground">已去重词</p>
                </div>
                <div className="rounded-lg bg-muted/30 p-2.5">
                  <p className="text-base font-bold font-mono text-red-600 dark:text-red-400">
                    {stResult.removedBannedWords.length}
                  </p>
                  <p className="text-[11px] text-muted-foreground">过滤违禁词</p>
                </div>
              </div>

              {stResult.overflowWords.length > 0 && (
                <div className="rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-3">
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-300 mb-1">
                    超出 {maxBytes} 字节被截断的词（{stResult.overflowWords.length} 个）：
                  </p>
                  <p className="text-xs text-muted-foreground break-words">
                    {stResult.overflowWords.join(", ")}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 2: Root Frequency */}
      {tab === "frequency" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">粘贴竞品标题 / 评论 / 关键词表</CardTitle>
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setFreqText(
                      "Portable Espresso Maker Travel Coffee Machine 20 Bar Self Heating USB-C\nMini Portable Coffee Maker for Camping Car Espresso Machine Compatible with Capsules\nHandheld Travel Espresso Maker 20 Bar Electric Coffee Brewer for Outdoor RV Camping"
                    )
                    toast.success("已载入 3 条竞品标题示例")
                  }}
                  className="text-xs text-primary h-7"
                >
                  填入示例
                </Button>
              </div>
              <CardDescription className="text-xs">
                支持中英文混合分词，快速提炼出高频核心词根与买点词
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={12}
                value={freqText}
                onChange={(e) => setFreqText(e.target.value)}
                placeholder="粘贴多条 Top 10 竞品标题或买家评价，自动统计最高频核心词根..."
                className="text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">高频词根 TOP 30</CardTitle>
                {freqResult.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        setRawKeywords(freqResult.map((r) => r.word).join(", "))
                        setTab("search-terms")
                        toast.success("已将高频词根导入 250-Byte 去重工具")
                      }}
                      className="gap-1"
                    >
                      导入 250-Byte <ArrowRight className="size-3" />
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => copyText(freqResult.map((r) => r.word).join(", "))}
                      className="gap-1"
                    >
                      <Copy className="size-3" /> 复制词根
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {freqResult.length === 0 ? (
                <div className="py-16 text-center text-xs text-muted-foreground">
                  在左侧粘贴文本即可实时展示高频词根分布
                </div>
              ) : (
                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {freqResult.map((item) => {
                    const maxCount = freqResult[0]?.count || 1
                    const widthPct = Math.max(8, Math.round((item.count / maxCount) * 100))
                    return (
                      <div key={item.word} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-medium">{item.word}</span>
                          <span className="text-muted-foreground">{item.count} 次</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary/80"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 3: Compliance / EPA Scanner */}
      {tab === "compliance" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">待检测文案</CardTitle>
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setScanText(
                      "Best #1 Antibacterial Water Bottle with 100% Guaranteed Leakproof Design! Kills 99.9% of bacteria, cures fatigue, FDA approved material, Free Shipping on Sale today — better than Yeti!"
                    )
                    setCustomBanned("Yeti, Hydro Flask")
                    toast.success("已载入含典型风险词的测试文案")
                  }}
                  className="text-xs text-primary h-7"
                >
                  填入示例
                </Button>
              </div>
              <CardDescription className="text-xs">
                实时扫描 Amazon 极限词、违规促销词、EPA 杀菌宣称词、FDA 医疗风险词及自定义品牌词
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                rows={9}
                value={scanText}
                onChange={(e) => setScanText(e.target.value)}
                placeholder="粘贴待上架的标题、五点描述、A+ 文案或后台关键词..."
                className="text-sm"
              />
              <div className="space-y-1.5">
                <Label className="text-xs">自定义排查词（如竞品品牌名、商标词，逗号分隔）</Label>
                <Input
                  value={customBanned}
                  onChange={(e) => setCustomBanned(e.target.value)}
                  placeholder="例如：Apple, AirPods, Dyson, Nike"
                  className="text-sm"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">合规风险扫描报告</CardTitle>
            </CardHeader>
            <CardContent>
              {!scanText.trim() ? (
                <div className="py-16 text-center text-xs text-muted-foreground">
                  在左侧粘贴文案，毫秒级自动检测潜在合规与下架风险
                </div>
              ) : scanHits.length === 0 ? (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 p-6 text-center">
                  <CheckCircle2 className="size-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                    未检测到高危违禁词与 EPA/FDA 敏感词
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    当前文案符合常见跨境平台合规规范
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                    <AlertTriangle className="size-4 shrink-0" />
                    共发现 <strong>{scanHits.length}</strong> 类潜在风险词，建议修改后再上架
                  </div>
                  <div className="space-y-2 max-h-[340px] overflow-y-auto">
                    {scanHits.map((hit) => {
                      const badge = CATEGORY_BADGES[hit.category]
                      return (
                        <div
                          key={`${hit.category}-${hit.term}`}
                          className="rounded-lg border border-border/60 p-3 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-sm font-semibold text-red-600 dark:text-red-400">
                              {hit.term}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] text-muted-foreground">
                                出现 {hit.occurrences} 次
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${badge.cls}`}
                              >
                                {badge.label}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground">{hit.reason}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 4: AI Keyword Expander */}
      {tab === "ai-expand" && (
        <div className="space-y-6">
          {isPublicTools ? (
            <Card className="border-dashed">
              <CardContent className="py-14 flex flex-col items-center justify-center text-center">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
                  <Lock className="size-5" />
                </div>
                <h3 className="text-base font-semibold">AI 智能长尾拓词需登录后使用</h3>
                <p className="mt-1.5 text-xs text-muted-foreground max-w-md leading-relaxed">
                  前 3 项（250-Byte Search Terms 去重、竞品词根词频分析、EPA/FDA 违禁词扫描）均为纯本地免费工具，无需登录即可无限次使用；登录工作台后可调用 AI 模型一键生成核心词、长尾词、场景词与 PPC 建议否定词。
                </p>
                <div className="mt-5 flex items-center gap-2.5 flex-wrap justify-center">
                  <Link
                    href="/login?callbackUrl=/dashboard/keywords"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-4 py-2 text-xs font-semibold text-background hover:bg-foreground/90 transition-colors"
                  >
                    登录解锁 AI 拓词 <ArrowRight className="size-3.5" />
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTab("search-terms")}
                  >
                    返回免费 250-Byte 工具
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
          <Card>
            <CardContent className="p-5 grid gap-4 sm:grid-cols-12 items-end">
              <div className="sm:col-span-4 space-y-1.5">
                <Label className="text-xs">产品名称 / 种子关键词 *</Label>
                <Input
                  value={aiProduct}
                  onChange={(e) => setAiProduct(e.target.value)}
                  placeholder="例如：便携式迷你意式咖啡机"
                />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <Label className="text-xs">目标平台</Label>
                <select
                  value={aiPlatform}
                  onChange={(e) => setAiPlatform(e.target.value)}
                  className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-sm"
                >
                  {Object.entries(platformLabels).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <Label className="text-xs">目标语言</Label>
                <select
                  value={aiLanguage}
                  onChange={(e) => setAiLanguage(e.target.value)}
                  className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-sm"
                >
                  {Object.entries(languageLabels).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <Label className="text-xs">人群/场景 (可选)</Label>
                <Input
                  value={aiAudience}
                  onChange={(e) => setAiAudience(e.target.value)}
                  placeholder="户外露营/自驾"
                />
              </div>
              <div className="sm:col-span-2">
                <Button
                  onClick={handleAiExpand}
                  disabled={aiLoading}
                  className="w-full h-9 gap-1.5"
                >
                  {aiLoading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Wand2 className="size-4" />
                  )}
                  {aiLoading ? "拓词中..." : "AI 拓词"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {aiResult && (
            <div className="grid gap-4 md:grid-cols-2">
              {(
                [
                  {
                    title: "高搜索量核心词",
                    items: aiResult.coreKeywords,
                    cls: "border-primary/30 bg-primary/5 text-primary",
                  },
                  {
                    title: "高转化长尾词",
                    items: aiResult.longTailKeywords,
                    cls: "border-emerald-300/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300",
                  },
                  {
                    title: "使用场景 / 送礼词",
                    items: aiResult.scenarioKeywords,
                    cls: "border-sky-300/60 bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300",
                  },
                  {
                    title: "PPC 广告建议否定词 (Negative)",
                    items: aiResult.negativeKeywords,
                    cls: "border-red-300/60 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300",
                  },
                ] as const
              ).map((group) => (
                <Card key={group.title}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">{group.title}</CardTitle>
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => copyText((group.items || []).join(", "))}
                      >
                        <Copy className="size-3" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1.5">
                      {(group.items || []).map((kw) => (
                        <span
                          key={kw}
                          className={`rounded-full border px-2.5 py-0.5 text-xs ${group.cls}`}
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Card className="md:col-span-2">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">
                      一键生成的合规 Backend Search Terms ({aiResult.searchTermsBytes} / 249 bytes)
                    </CardTitle>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => copyText(aiResult.optimizedSearchTerms)}
                      className="gap-1"
                    >
                      <Copy className="size-3" /> 复制后台词
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="rounded-lg bg-muted/30 p-3 font-mono text-xs leading-relaxed">
                    {aiResult.optimizedSearchTerms}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
