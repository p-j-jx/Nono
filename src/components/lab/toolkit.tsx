"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  Boxes,
  ArrowDownRight,
  ArrowUpRight,
  Calculator,
  PackageCheck,
  Check,
  CircleHelp,
  Copy,
  Info,
  RotateCcw,
  SearchCheck,
  Tag,
  WalletCards,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { calculateUnitEconomics, countCharacters, evaluateTextCoverage, parseTermList } from "@/lib/market-tools"

import { Stock } from "./stock"
import { PromoPlanner } from "./promo-planner"

type ToolTab = "margin" | "listing" | "stock" | "promo"

const references: Record<string, { url: string; note: string }> = {
  etsy: { url: "https://help.etsy.com/hc/en-us/articles/115015628707-How-to-Create-a-Listing", note: "Etsy 标题最多 140 字符，官方建议考虑少于 15 个词。" },
  ebay: { url: "https://developer.ebay.com/Devzone/XML/docs/Reference/eBay/AddItem.html", note: "eBay AddItem 的 Item.Title 上限为 80 字符。" },
}

const currencyOptions = [
  { code: "USD", symbol: "$", locale: "en-US" },
  { code: "EUR", symbol: "€", locale: "de-DE" },
  { code: "GBP", symbol: "£", locale: "en-GB" },
  { code: "CAD", symbol: "CA$", locale: "en-CA" },
  { code: "AUD", symbol: "A$", locale: "en-AU" },
]

const presets: Record<string, { title: number; desc: number }> = {
  amazon: { title: 200, desc: 2000 },
  shopify: { title: 255, desc: 5000 },
  tiktok: { title: 150, desc: 3000 },
  ebay: { title: 80, desc: 4000 },
  etsy: { title: 140, desc: 3000 },
  walmart: { title: 200, desc: 4000 },
  aliexpress: { title: 128, desc: 5000 },
}

function numericValue(value: string) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

function formatCurrency(value: number, code: string, locale: string) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: code, maximumFractionDigits: 2 }).format(value)
}

function ResultCard({ label, value, help, tone = "default" }: {
  label: string
  value: string
  help: string
  tone?: "default" | "positive" | "negative"
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-background/80 p-4">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {label}
        <span title={help}><Info className="size-3.5" /></span>
      </div>
      <p className={`mt-2 text-xl font-semibold tracking-tight tabular-nums sm:text-2xl ${tone === "positive" ? "text-emerald-700 dark:text-emerald-400" : tone === "negative" ? "text-destructive" : "text-foreground"}`}>
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{help}</p>
    </div>
  )
}

type Draft = {
  id: string
  productName: string
  platform: string
  title: string
  description: string
  keywords: string | null
  bannedWords: string | null
}

export function Toolkit({ tool, draft, productName, suggestedPrice }: { tool?: string; draft?: Draft; productName?: string; suggestedPrice?: number }) {
  const [activeTool, setActiveTool] = useState<ToolTab>(tool === "stock" || tool === "listing" || tool === "promo" ? tool : "margin")
  const [currency, setCurrency] = useState("USD")
  const [price, setPrice] = useState("39.99")
  const [productCost, setProductCost] = useState("11.50")
  const [shipping, setShipping] = useState("4.20")
  const [packaging, setPackaging] = useState("1.20")
  const [otherCosts, setOtherCosts] = useState("0")
  const [marketplaceFee, setMarketplaceFee] = useState("15")
  const [adRate, setAdRate] = useState("10")
  const [taxRate, setTaxRate] = useState("0")

  const [platform, setPlatform] = useState(draft?.platform ?? "amazon")
  const [titleLimit, setTitleLimit] = useState(String(presets[platform]?.title ?? 200))
  const [descriptionLimit, setDescriptionLimit] = useState(String(presets[platform]?.desc ?? 2000))
  const [title, setTitle] = useState(draft?.title ?? "")
  const [description, setDescription] = useState(draft?.description ?? "")
  const [keywords, setKeywords] = useState(draft?.keywords ?? "")
  const [bannedWords, setBannedWords] = useState(draft?.bannedWords ?? "")

  const reference = references[platform]
  const validAmount = (v: string) => /^\d{1,8}(\.\d{0,2})?$/.test(v)
  const validCosts = [price, productCost, shipping, packaging, otherCosts].every(validAmount) && +price > 0 &&
    [marketplaceFee, adRate, taxRate].every(v => validAmount(v) && +v <= 100)

  const selectedCurrency = currencyOptions.find((option) => option.code === currency) || currencyOptions[0]
  const calculations = useMemo(() => {
    return calculateUnitEconomics({
      price: numericValue(price),
      productCost: numericValue(productCost),
      shipping: numericValue(shipping),
      packaging: numericValue(packaging),
      otherCosts: numericValue(otherCosts),
      marketplaceFeePercent: numericValue(marketplaceFee),
      adPercent: numericValue(adRate),
      taxPercent: numericValue(taxRate),
    })
  }, [price, productCost, shipping, packaging, otherCosts, marketplaceFee, adRate, taxRate])

  const listingCheck = useMemo(() => {
    const cleanTitle = title.trim()
    const cleanDescription = description.trim()
    const titleLength = cleanTitle ? countCharacters(title) : 0
    const descriptionLength = cleanDescription ? countCharacters(description) : 0
    const keywordList = parseTermList(keywords)
    const bannedList = parseTermList(bannedWords)
    const allText = `${cleanTitle} ${cleanDescription}`
    const matchedKeywords = evaluateTextCoverage(allText, keywordList).matched
    const flaggedWords = evaluateTextCoverage(allText, bannedList).matched
    const targetTitle = numericValue(titleLimit)
    const targetDescription = numericValue(descriptionLimit)
    const hasContent = Boolean(cleanTitle || cleanDescription)
    const lengthCheck = (name: string, length: number, target: number) => {
      const valid = Number.isInteger(target) && target > 0 && target <= 20000
      return {
        label: name + "长度",
        passed: valid && length > 0 && length <= target,
        detail: !valid ? "上限需为 1–20000 的整数" : !length ? "待填写" :
          length + " / " + target + " 字符" + (length > target ? "，请精简 " + (length - target) + " 字符" : ""),
      }
    }
    const checks = [
      lengthCheck("标题", titleLength, targetTitle),
      lengthCheck("描述", descriptionLength, targetDescription),
      ...(keywordList.length ? [{ label: "目标关键词", passed: matchedKeywords.length === keywordList.length, detail: `覆盖 ${matchedKeywords.length} / ${keywordList.length} 个` }] : []),
      ...(bannedList.length ? [{ label: "自定义禁用词", passed: flaggedWords.length === 0, detail: `发现 ${flaggedWords.length} 个词` }] : []),
    ]
    return { titleLength, descriptionLength, keywordList, matchedKeywords, flaggedWords, checks, hasContent }
  }, [title, description, keywords, bannedWords, titleLimit, descriptionLimit])

  function applyPlatformPreset(value: string) {
    setPlatform(value)
    setTitleLimit(String(presets[value]?.title || 200))
    setDescriptionLimit(String(presets[value]?.desc || 2000))
  }

  function resetCalculator() {
    setCurrency("USD")
    setPrice("39.99")
    setProductCost("11.50")
    setShipping("4.20")
    setPackaging("1.20")
    setOtherCosts("0")
    setMarketplaceFee("15")
    setAdRate("10")
    setTaxRate("0")
  }

  async function copySummary() {
    const lines = [
      `售价：${formatCurrency(calculations.price, selectedCurrency.code, selectedCurrency.locale)}`,
      `单件变动成本：${formatCurrency(calculations.fixedCosts + calculations.feeAmount + calculations.adsAmount + calculations.taxAmount, selectedCurrency.code, selectedCurrency.locale)}`,
      `单件预估贡献利润：${formatCurrency(calculations.contribution, selectedCurrency.code, selectedCurrency.locale)}`,
      `贡献利润率：${calculations.margin.toFixed(1)}%`,
      `盈亏平衡广告 ROAS：${calculations.breakEvenRoas ? `${calculations.breakEvenRoas.toFixed(2)}x` : "无法计算"}`,
    ].join("\n")
    try {
      await navigator.clipboard.writeText(lines)
      toast.success("测算摘要已复制")
    } catch {
      toast.error("复制失败，请检查浏览器剪贴板权限")
    }
  }

  const toolTabs = [
    { id: "margin" as const, label: "单品利润测算", icon: WalletCards },
    { id: "promo" as const, label: "活动定价", icon: Tag },
    { id: "stock" as const, label: "补货计划", icon: Boxes },
    { id: "listing" as const, label: "上架自检", icon: PackageCheck },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            <Calculator className="size-4" /> 运营工具箱
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{activeTool === "margin" ? "一件商品能赚多少？" : activeTool === "promo" ? "这场折扣值得报吗？" : activeTool === "stock" ? "今天需要补多少货？" : "发布前，再核对一遍"}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {activeTool === "promo" ? "把售价、费率和目标利润放在一起，先看折扣对单件利润的影响。" : "按你填写的成本和费率即时计算，结果会明确标出假设与风险。"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 self-start rounded-xl border border-border/60 bg-card p-1 sm:self-auto" role="group" aria-label="运营工具">
          {toolTabs.map((tool) => {
            const Icon = tool.icon
            const selected = activeTool === tool.id
            return (
              <button
                key={tool.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setActiveTool(tool.id)
                  const url = new URL(window.location.href)
                  url.searchParams.set("tool", tool.id)
                  window.history.replaceState(null, "", url)
                }}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${selected ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                <Icon className="size-4" />{tool.label}
              </button>
            )
          })}
        </div>
      </div>

      {draft && activeTool === "listing" && (
        <p className="mb-5 rounded-xl border bg-card p-4 text-sm leading-6">
          <Link className="font-semibold text-primary underline" href={`/dashboard/${draft.id}`}>{draft.productName}</Link>
          {" · 已带入最新标题及最近一条描述或要点，缺失项留空。检查不会改动原项目。"}
        </p>
      )}
      <div hidden={activeTool !== "stock"}><Stock /></div>
      {activeTool === "promo" && <PromoPlanner productName={productName} suggestedPrice={suggestedPrice} />}
      {activeTool === "stock" ? null : activeTool === "margin" ? (
        <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
          <Card>
            <CardContent className="space-y-5 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold">每件商品成本</h2>
                  <p className="mt-1 text-xs text-muted-foreground">示例费率可改，按售价计算。切换币种不换汇。</p>
                </div>
                <Button variant="ghost" size="sm" onClick={resetCalculator} className="gap-1.5 text-xs">
                  <RotateCcw className="size-3.5" /> 重置
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="tool-currency">结算币种</Label>
                  <select id="tool-currency" value={currency} onChange={(event) => setCurrency(event.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring">
                    {currencyOptions.map((option) => <option key={option.code} value={option.code}>{option.code} · {option.symbol}</option>)}
                  </select>
                </div>
                <MoneyField id="tool-price" label="售价" value={price} onChange={setPrice} symbol={selectedCurrency.symbol} />
                <MoneyField id="tool-product-cost" label="产品采购成本" value={productCost} onChange={setProductCost} symbol={selectedCurrency.symbol} />
                <MoneyField id="tool-shipping" label="头程与履约运费" value={shipping} onChange={setShipping} symbol={selectedCurrency.symbol} />
                <MoneyField id="tool-packaging" label="包装与处理" value={packaging} onChange={setPackaging} symbol={selectedCurrency.symbol} />
                <MoneyField id="tool-other-costs" label="其他固定成本" value={otherCosts} onChange={setOtherCosts} symbol={selectedCurrency.symbol} />
                <PercentField id="tool-fee" label="平台佣金率" value={marketplaceFee} onChange={setMarketplaceFee} />
                <PercentField id="tool-ads" label="广告占售价比例" value={adRate} onChange={setAdRate} />
                <PercentField id="tool-tax" label="税费占售价比例" value={taxRate} onChange={setTaxRate} />
              </div>
              <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
                <CircleHelp className="mt-0.5 size-4 shrink-0" />
                <p>这是单件贡献利润的快速估算。税费、平台佣金及履约费用会因国家、品类、仓配方式和账户而异，请使用你的实际费率并对照平台账单核算。</p>
              </div>
            </CardContent>
          </Card>

          {!validCosts ? <p className="rounded-xl border p-5 text-sm" role="alert">请填写全部金额和费率，最多两位小数。售价须大于 0，成本不能为负，费率范围为 0–100%。</p> :
          <div className="space-y-4">
            <Card className="overflow-hidden">
              <div className="border-b border-border/50 bg-muted/25 px-5 py-4 sm:px-6">
                <h2 className="text-base font-semibold">单件经营预估</h2>
                <p className="mt-1 text-xs text-muted-foreground">按当前售价及成本估算，每售出一件商品的结果</p>
              </div>
              <CardContent className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
                <ResultCard label="单件贡献利润" value={formatCurrency(calculations.contribution, selectedCurrency.code, selectedCurrency.locale)} help="售价扣除已填写的成本与费率" tone={calculations.contribution >= 0 ? "positive" : "negative"} />
                <ResultCard label="贡献利润率" value={`${calculations.margin.toFixed(1)}%`} help="单件贡献利润 ÷ 售价" tone={calculations.margin >= 0 ? "positive" : "negative"} />
                <ResultCard label="建议保本售价" value={Number.isFinite(calculations.breakEvenPrice) ? formatCurrency(Math.ceil(calculations.breakEvenPrice * 100 - 1e-8) / 100, selectedCurrency.code, selectedCurrency.locale) : "无法计算"} help="覆盖已填写成本与比例的最低售价" />
                <ResultCard label="盈亏平衡广告 ROAS" value={calculations.breakEvenRoas ? `${calculations.breakEvenRoas.toFixed(2)}x` : "无法计算"} help="低于此广告回报率时，广告后可能亏损" />
              </CardContent>
              <div className="mx-4 mb-4 rounded-xl border border-border/50 bg-muted/25 p-4 sm:mx-5 sm:mb-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium">每件成本拆分</span>
                  <Button variant="outline" size="sm" onClick={copySummary} className="h-8 gap-1.5 text-xs"><Copy className="size-3.5" />复制摘要</Button>
                </div>
                <CostLine label="采购、运费、包装及其他" value={calculations.fixedCosts} code={selectedCurrency.code} locale={selectedCurrency.locale} />
                <CostLine label={`平台佣金（${numericValue(marketplaceFee)}%）`} value={calculations.feeAmount} code={selectedCurrency.code} locale={selectedCurrency.locale} />
                <CostLine label={`广告预算（${numericValue(adRate)}%）`} value={calculations.adsAmount} code={selectedCurrency.code} locale={selectedCurrency.locale} />
                <CostLine label={`预留税费（${numericValue(taxRate)}%）`} value={calculations.taxAmount} code={selectedCurrency.code} locale={selectedCurrency.locale} />
                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-sm font-semibold">
                  <span>当前售价</span><span className="tabular-nums">{formatCurrency(calculations.price, selectedCurrency.code, selectedCurrency.locale)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">预估成本合计</span>
                  <span className="font-medium tabular-nums">{formatCurrency(calculations.fixedCosts + calculations.feeAmount + calculations.adsAmount + calculations.taxAmount, selectedCurrency.code, selectedCurrency.locale)}</span>
                </div>
              </div>
            </Card>
            <div className={`rounded-xl border p-4 ${calculations.contribution > 0 ? "border-emerald-600/20 bg-emerald-600/5" : "border-destructive/20 bg-destructive/5"}`}>
              <div className="flex items-start gap-3">
                {calculations.contribution > 0 ? <ArrowUpRight className="mt-0.5 size-4 text-emerald-700 dark:text-emerald-400" /> : <ArrowDownRight className="mt-0.5 size-4 text-destructive" />}
                <div>
                  <p className="text-sm font-medium">{calculations.contribution > 0 ? "当前输入下有正向贡献" : "当前输入下无正利润"}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">这里的利润不包含团队、人力、仓储等未填写费用。调低广告比例或核对实际费率后再做备货决策。</p>
                </div>
              </div>
            </div>
          </div>}
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
          <Card>
            <CardContent className="space-y-5 p-5 sm:p-6">
              <div>
                <h2 className="text-base font-semibold">检查商品文案</h2>
                <p className="mt-1 text-xs text-muted-foreground">检查字符长度、关键词覆盖和你自定义的禁用词。平台长度为可调整的参考值。</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="listing-platform">平台参考</Label>
                  <select id="listing-platform" value={platform} onChange={(event) => applyPlatformPreset(event.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <option value="amazon">Amazon</option><option value="shopify">Shopify</option><option value="tiktok">TikTok Shop</option><option value="ebay">eBay</option><option value="etsy">Etsy</option><option value="walmart">Walmart</option><option value="aliexpress">AliExpress</option>
                  </select>
                </div>
                <NumberField id="listing-title-limit" label="标题参考上限" value={titleLimit} onChange={setTitleLimit} suffix="字符" />
                <NumberField id="listing-description-limit" label="描述参考上限" value={descriptionLimit} onChange={setDescriptionLimit} suffix="字符" />
              </div>
              <p className="rounded-lg bg-muted/60 p-3 text-xs leading-6">
                {reference ? <>{reference.note} <a href={reference.url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline">查阅官方说明 ↗</a></> : "当前长度为编辑参考值，实际限制请查阅目标站点和类目要求。"}
                <br/>下方按所填上限统计字符。关键词按连续文本匹配，忽略大小写。
              </p>
              <div className="space-y-2">
                <div className="flex items-center justify-between"><Label htmlFor="listing-title">商品标题</Label><span className={`text-xs tabular-nums ${listingCheck.titleLength > numericValue(titleLimit) ? "text-destructive" : "text-muted-foreground"}`}>{listingCheck.titleLength} / {numericValue(titleLimit)}</span></div>
                <Input id="listing-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="粘贴你的商品标题" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between"><Label htmlFor="listing-description">商品描述</Label><span className={`text-xs tabular-nums ${listingCheck.descriptionLength > numericValue(descriptionLimit) ? "text-destructive" : "text-muted-foreground"}`}>{listingCheck.descriptionLength} / {numericValue(descriptionLimit)}</span></div>
                <Textarea id="listing-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="粘贴你的要点或商品描述" rows={7} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="listing-keywords">目标关键词</Label><Textarea id="listing-keywords" value={keywords} onChange={(event) => setKeywords(event.target.value)} placeholder="逗号或换行分隔" rows={3} /></div>
                <div className="space-y-2"><Label htmlFor="listing-banned-words">自定义禁用词</Label><Textarea id="listing-banned-words" value={bannedWords} onChange={(event) => setBannedWords(event.target.value)} placeholder="逗号或换行分隔" rows={3} /></div>
              </div>
            </CardContent>
          </Card>

          <Card className="h-fit">
            <div className="border-b border-border/50 bg-muted/25 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2"><SearchCheck className="size-4 text-primary" /><h2 className="text-base font-semibold">检查结果</h2></div>
              <p className="mt-1 text-xs text-muted-foreground">在本地即时检查，无需等待生成。</p>
            </div>
            <CardContent className="space-y-2 p-4 sm:p-5">
              {!listingCheck.hasContent && <div className="mb-3 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">输入标题或描述后，会在这里显示检查结果。</div>}
              {listingCheck.hasContent && listingCheck.checks.map((check) => (
                <div key={check.label} className="flex items-start gap-3 rounded-lg border border-border/50 px-3 py-3">
                  <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${check.passed ? "bg-emerald-600/10 text-emerald-700 dark:text-emerald-400" : "bg-amber-500/10 text-amber-700 dark:text-amber-400"}`}>
                    {check.passed ? <Check className="size-3" /> : <Info className="size-3" />}
                  </span>
                  <div className="min-w-0 flex-1"><p className="text-sm font-medium">{check.label}</p><p className="mt-0.5 text-xs text-muted-foreground">{check.detail}</p></div>
                </div>
              ))}
              {listingCheck.keywordList.length > 0 && (
                <div className="mt-4 rounded-lg bg-muted/40 p-3">
                  <p className="text-xs font-medium">关键词逐项覆盖</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {listingCheck.keywordList.map((keyword, index) => {
                      const matched = listingCheck.matchedKeywords.includes(keyword)
                      return <span key={`${keyword}-${index}`} className={`rounded-md px-2 py-1 text-[11px] ${matched ? "bg-emerald-600/10 text-emerald-800 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}>{matched ? "✓ " : "· "}{keyword}</span>
                    })}
                  </div>
                </div>
              )}
              {listingCheck.flaggedWords.length > 0 && <p className="mt-3 rounded-lg border border-amber-600/20 bg-amber-600/5 p-3 text-xs leading-relaxed text-amber-800 dark:text-amber-300">包含你设置的词语：{listingCheck.flaggedWords.join("、")}。请根据产品事实和目标市场规则人工复核。</p>}
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0" />
                这是一项文字辅助检查，不会判断产品合规、事实准确度或实时平台规则。请按目标站点的最新要求调整参考长度并人工复核。
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

function MoneyField({ id, label, value, onChange, symbol }: { id: string; label: string; value: string; onChange: (value: string) => void; symbol: string }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label><div className="relative"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{symbol}</span><Input id={id} type="number" min="0" step="0.01" inputMode="decimal" value={value} onChange={(event) => onChange(event.target.value)} className="pl-9 tabular-nums" /></div></div>
}

function PercentField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label><div className="relative"><Input id={id} type="number" min="0" max="100" step="0.1" inputMode="decimal" value={value} onChange={(event) => onChange(event.target.value)} className="pr-8 tabular-nums" /><span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">%</span></div></div>
}

function NumberField({ id, label, value, onChange, suffix }: { id: string; label: string; value: string; onChange: (value: string) => void; suffix: string }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label><div className="relative"><Input id={id} type="number" min="1" max="20000" value={value} onChange={(event) => onChange(event.target.value)} className="pr-14 tabular-nums" /><span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{suffix}</span></div></div>
}

function CostLine({ label, value, code, locale }: { label: string; value: number; code: string; locale: string }) {
  return <div className="mt-2 flex items-center justify-between gap-3 text-xs"><span className="text-muted-foreground">{label}</span><span className="shrink-0 tabular-nums">{formatCurrency(value, code, locale)}</span></div>
}
