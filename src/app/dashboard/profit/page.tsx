"use client"

import { useState, useMemo, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import {
  DollarSign,
  TrendingUp,
  Scale,
  RotateCcw,
  Target,
  AlertTriangle,
  CheckCircle2,
  Percent,
  RefreshCw,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScenarioBar } from "@/components/tools/scenario-bar"
import {
  CURRENCIES,
  PLATFORM_PRESETS,
  calculateProfit,
  calculateRecommendedPrice,
  buildPriceLadder,
  type CurrencyCode,
  type ProfitInput,
} from "@/lib/profit-calculator"

const INITIAL_INPUT: ProfitInput = {
  currency: "USD",
  exchangeRate: 7.25,
  sellingPrice: 29.99,
  purchaseCostCny: 38,
  firstMileShippingCny: 16,
  fulfillmentFee: 4.75,
  referralFeePct: 15,
  paymentFeePct: 0,
  acosPct: 12,
  returnRatePct: 5,
  vatOrTaxPct: 0,
  otherFixedCost: 0.5,
}

function ProfitCalculatorInner() {
  const searchParams = useSearchParams()
  const fbaParam = searchParams.get("fba")
  const costParam = searchParams.get("cost")
  const shipParam = searchParams.get("ship")

  const [input, setInput] = useState<ProfitInput>(() => {
    const fbaNum = fbaParam ? parseFloat(fbaParam) : NaN
    const costNum = costParam ? parseFloat(costParam) : NaN
    const shipNum = shipParam ? parseFloat(shipParam) : NaN
    return {
      ...INITIAL_INPUT,
      fulfillmentFee: Number.isFinite(fbaNum) && fbaNum > 0 ? fbaNum : INITIAL_INPUT.fulfillmentFee,
      purchaseCostCny: Number.isFinite(costNum) && costNum > 0 ? costNum : INITIAL_INPUT.purchaseCostCny,
      firstMileShippingCny: Number.isFinite(shipNum) && shipNum > 0 ? shipNum : INITIAL_INPUT.firstMileShippingCny,
    }
  })
  const [liveRates, setLiveRates] = useState<Record<string, number> | null>(null)
  const [activePreset, setActivePreset] = useState<string>("amazon")
  const [targetMargin, setTargetMargin] = useState<number>(25)

  useEffect(() => {
    fetch("/api/tools/fx")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ratesToCny) {
          setLiveRates(data.ratesToCny)
          setInput((prev) => ({
            ...prev,
            exchangeRate: data.ratesToCny[prev.currency] ?? prev.exchangeRate,
          }))
        }
      })
      .catch(() => {})
  }, [])

  const currency = CURRENCIES[input.currency]
  const result = useMemo(() => calculateProfit(input), [input])
  const recommendedPrice = useMemo(
    () => calculateRecommendedPrice(input, targetMargin),
    [input, targetMargin]
  )
  const ladder = useMemo(() => buildPriceLadder(input), [input])

  function updateNum(field: keyof ProfitInput, val: string) {
    const parsed = parseFloat(val)
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? parsed : 0,
    }))
  }

  function applyPlatformPreset(presetId: string) {
    const preset = PLATFORM_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    setActivePreset(preset.id)
    setInput((prev) => ({
      ...prev,
      referralFeePct: preset.defaultReferralPct,
      fulfillmentFee: preset.defaultFulfillmentFee,
      acosPct: preset.defaultAcosPct,
      returnRatePct: preset.defaultReturnPct,
      paymentFeePct: preset.defaultPaymentFeePct,
    }))
  }

  function switchCurrency(code: CurrencyCode) {
    setInput((prev) => ({
      ...prev,
      currency: code,
      exchangeRate: liveRates?.[code] ?? CURRENCIES[code].defaultRateToCny,
    }))
  }

  const fmtForeign = (n: number) =>
    `${currency.symbol}${n.toFixed(input.currency === "JPY" ? 0 : 2)}`

  // Breakdown segments for visual stacked bar
  const breakdownSegments = useMemo(() => {
    const rev = Math.max(result.revenue, 0.01)
    const items = [
      {
        label: "采购+头程",
        value: result.purchaseCostForeign + result.firstMileForeign,
        color: "bg-slate-500",
      },
      {
        label: "尾程/FBA",
        value: result.fulfillmentFee + result.otherFixedCost,
        color: "bg-sky-500",
      },
      {
        label: "佣金+支付",
        value: result.referralFee + result.paymentFee,
        color: "bg-amber-500",
      },
      {
        label: "广告投放",
        value: result.adSpend,
        color: "bg-violet-500",
      },
      {
        label: "退货+税费",
        value: result.returnLoss + result.taxCost,
        color: "bg-rose-500",
      },
      {
        label: "净利润",
        value: Math.max(result.netProfitForeign, 0),
        color: "bg-emerald-500",
      },
    ]
    return items.map((item) => ({
      ...item,
      pct: Math.max(0, Math.min(100, (item.value / rev) * 100)),
    }))
  }, [result])

  const healthStatus =
    result.netMarginPct >= 20
      ? {
          label: "利润健康",
          desc: "净利率 ≥ 20%，具备充足抗风险与广告放量空间",
          color: "text-emerald-600 dark:text-emerald-400",
          bg: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50",
          icon: CheckCircle2,
        }
      : result.netMarginPct >= 10
        ? {
            label: "利润偏薄",
            desc: "净利率 10%-20%，建议控制 ACOS 或优化头程物流成本",
            color: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50",
            icon: AlertTriangle,
          }
        : {
            label: "亏损/高风险",
            desc: "净利率低于 10%，请尽快上调定价或降低采购与广告占比",
            color: "text-red-600 dark:text-red-400",
            bg: "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50",
            icon: AlertTriangle,
          }

  const HealthIcon = healthStatus.icon

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <DollarSign className="size-6 text-primary" />
            跨境利润与定价计算器
          </h1>
          <p className="mt-1 text-sm text-muted-foreground flex items-center gap-2 flex-wrap">
            <span>纯本地毫秒级实时核算，不消耗 AI 额度 · 覆盖 Amazon FBA / Shopify / TikTok Shop / Walmart / eBay</span>
            {liveRates && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 text-[11px] font-medium">
                <RefreshCw className="size-3" /> 实时牌价已同步
              </span>
            )}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setInput(INITIAL_INPUT)
            setActivePreset("amazon")
          }}
          className="gap-1.5"
        >
          <RotateCcw className="size-3.5" />
          恢复示例
        </Button>
      </div>

      {/* Platform quick presets */}
      <ScenarioBar
        storageKey="profit-v1"
        currentData={input}
        onLoadData={(saved) => setInput(saved)}
        placeholder="存为 SKU 利润方案（如：耳机美亚 $49.99）"
        skipAutoRestore={Boolean(fbaParam)}
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {PLATFORM_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPlatformPreset(p.id)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activePreset === p.id
                ? "border-primary bg-primary/10 text-primary"
                : "border-border/60 bg-card text-muted-foreground hover:text-foreground hover:border-border"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Input Form */}
        <div className="lg:col-span-5 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">币种与售价设置</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => switchCurrency(code)}
                    className={`rounded-md border py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      input.currency === code
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {CURRENCIES[code].symbol} {code}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">目标售价 ({input.currency})</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={input.sellingPrice}
                    onChange={(e) => updateNum("sellingPrice", e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">汇率 (1 {input.currency} = ¥)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={input.exchangeRate}
                    onChange={(e) => updateNum("exchangeRate", e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">采购与物流成本</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">工厂采购价 (¥ CNY)</Label>
                <Input
                  type="number"
                  step="1"
                  value={input.purchaseCostCny}
                  onChange={(e) => updateNum("purchaseCostCny", e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">头程运费/件 (¥ CNY)</Label>
                <Input
                  type="number"
                  step="1"
                  value={input.firstMileShippingCny}
                  onChange={(e) => updateNum("firstMileShippingCny", e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">FBA / 尾程配送 ({input.currency})</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={input.fulfillmentFee}
                  onChange={(e) => updateNum("fulfillmentFee", e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">仓储/包材杂费 ({input.currency})</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={input.otherFixedCost}
                  onChange={(e) => updateNum("otherFixedCost", e.target.value)}
                  className="font-mono"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">平台费率与运营占比 (%)</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">平台佣金 (%)</Label>
                <Input
                  type="number"
                  step="0.5"
                  value={input.referralFeePct}
                  onChange={(e) => updateNum("referralFeePct", e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">广告占比 TACoS (%)</Label>
                <Input
                  type="number"
                  step="1"
                  value={input.acosPct}
                  onChange={(e) => updateNum("acosPct", e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">预估退货损耗 (%)</Label>
                <Input
                  type="number"
                  step="0.5"
                  value={input.returnRatePct}
                  onChange={(e) => updateNum("returnRatePct", e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">支付手续费 (%)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={input.paymentFeePct}
                  onChange={(e) => updateNum("paymentFeePct", e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label className="text-xs">VAT / 综合税率占比 (%)</Label>
                <Input
                  type="number"
                  step="0.5"
                  value={input.vatOrTaxPct}
                  onChange={(e) => updateNum("vatOrTaxPct", e.target.value)}
                  className="font-mono"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Live Results */}
        <div className="lg:col-span-7 space-y-4">
          {/* Health banner */}
          <div className={`rounded-xl border p-4 flex items-start gap-3 ${healthStatus.bg}`}>
            <HealthIcon className={`size-5 shrink-0 mt-0.5 ${healthStatus.color}`} />
            <div>
              <p className={`text-sm font-semibold ${healthStatus.color}`}>
                {healthStatus.label}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {healthStatus.desc}
              </p>
            </div>
          </div>

          {/* 4 KPI cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">单件净利润</p>
                <p
                  className={`text-xl font-bold font-mono mt-1 ${
                    result.netProfitForeign >= 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {fmtForeign(result.netProfitForeign)}
                </p>
                <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                  ≈ ¥{result.netProfitCny.toFixed(2)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">销售净利率</p>
                <p
                  className={`text-xl font-bold font-mono mt-1 ${
                    result.netMarginPct >= 20
                      ? "text-emerald-600 dark:text-emerald-400"
                      : result.netMarginPct >= 10
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {result.netMarginPct.toFixed(1)}%
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  行业健康线 ≥ 20%
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">货款 ROI</p>
                <p className="text-xl font-bold font-mono mt-1 text-foreground">
                  {result.roiPct.toFixed(0)}%
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  净利 / (采购+头程)
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">保本售价 / ACOS</p>
                <p className="text-xl font-bold font-mono mt-1 text-foreground">
                  {fmtForeign(result.breakEvenPrice)}
                </p>
                <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                  保本 ACOS {result.breakEvenAcosPct.toFixed(1)}%
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Visual Cost Structure Stacked Bar */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Scale className="size-4 text-primary" />
                单件成本结构拆解
              </CardTitle>
              <CardDescription className="text-xs">
                售价 {fmtForeign(result.revenue)} 中各项成本与净利润占比
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-muted">
                {breakdownSegments.map((seg) =>
                  seg.pct > 0 ? (
                    <div
                      key={seg.label}
                      className={`${seg.color} h-full transition-all duration-300`}
                      style={{ width: `${seg.pct}%` }}
                      title={`${seg.label}: ${fmtForeign(seg.value)} (${seg.pct.toFixed(1)}%)`}
                    />
                  ) : null
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                {breakdownSegments.map((seg) => (
                  <div
                    key={seg.label}
                    className="flex items-center justify-between rounded-lg border border-border/50 px-2.5 py-2"
                  >
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <span className={`size-2.5 rounded-full ${seg.color}`} />
                      {seg.label}
                    </span>
                    <span className="font-mono font-medium">
                      {fmtForeign(seg.value)} ({seg.pct.toFixed(0)}%)
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Reverse Target Margin Calculator */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Target className="size-4 text-primary" />
                目标利润率反推建议售价
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <Label className="text-xs whitespace-nowrap">期望净利率</Label>
                  <div className="relative w-24">
                    <Input
                      type="number"
                      min={1}
                      max={80}
                      value={targetMargin}
                      onChange={(e) =>
                        setTargetMargin(Math.max(1, parseFloat(e.target.value) || 0))
                      }
                      className="pr-6 font-mono text-sm"
                    />
                    <Percent className="size-3.5 text-muted-foreground absolute right-2 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <div className="flex-1 min-w-[200px] flex items-center justify-between rounded-lg bg-primary/5 border border-primary/20 px-4 py-2.5">
                  <div>
                    <p className="text-[11px] text-muted-foreground">建议定价</p>
                    <p className="text-lg font-bold font-mono text-primary">
                      {recommendedPrice !== null
                        ? fmtForeign(recommendedPrice)
                        : "费率过高无法达成"}
                    </p>
                  </div>
                  {recommendedPrice !== null && (
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() =>
                        setInput((prev) => ({
                          ...prev,
                          sellingPrice: Number(recommendedPrice.toFixed(2)),
                        }))
                      }
                    >
                      应用此售价
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Price Sensitivity Ladder */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="size-4 text-primary" />
                多梯队售价敏感度测算
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border/60 text-muted-foreground">
                      <th className="py-2 text-left font-medium">调价幅度</th>
                      <th className="py-2 text-right font-medium">售价</th>
                      <th className="py-2 text-right font-medium">单件净利</th>
                      <th className="py-2 text-right font-medium">净利 (¥)</th>
                      <th className="py-2 text-right font-medium">净利率</th>
                      <th className="py-2 text-right font-medium">ROI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40 font-mono">
                    {ladder.map((row) => (
                      <tr
                        key={row.label}
                        className={row.factor === 1 ? "bg-primary/5 font-semibold" : ""}
                      >
                        <td className="py-2 font-sans">{row.label}</td>
                        <td className="py-2 text-right">{fmtForeign(row.price)}</td>
                        <td
                          className={`py-2 text-right ${
                            row.netProfitForeign >= 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {fmtForeign(row.netProfitForeign)}
                        </td>
                        <td className="py-2 text-right">¥{row.netProfitCny.toFixed(2)}</td>
                        <td className="py-2 text-right">{row.netMarginPct.toFixed(1)}%</td>
                        <td className="py-2 text-right">{row.roiPct.toFixed(0)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function ProfitCalculatorPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">加载利润计算器…</div>}>
      <ProfitCalculatorInner />
    </Suspense>
  )
}
