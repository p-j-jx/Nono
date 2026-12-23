"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Box,
  Plane,
  Ship,
  AlertTriangle,
  CheckCircle2,
  Ruler,
  PackageCheck,
  RotateCcw,
  ArrowRight,
  DollarSign,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScenarioBar } from "@/components/tools/scenario-bar"
import {
  evaluateFbaTier,
  calculateFreightAndCartons,
  type LogisticsInput,
  type UnitSystem,
} from "@/lib/logistics-calculator"

const INITIAL_INPUT: LogisticsInput = {
  unitSystem: "metric",
  itemLength: 22,
  itemWidth: 18,
  itemHeight: 9,
  itemWeight: 0.45,
  cartonLength: 56,
  cartonWidth: 46,
  cartonHeight: 38,
  unitsPerCarton: 24,
  cartonTareWeight: 0.8,
  totalCartons: 10,
}

export default function LogisticsCalculatorPage() {
  const pathname = usePathname()
  const isPublicTools = pathname.startsWith("/tools")
  const [input, setInput] = useState<LogisticsInput>(INITIAL_INPUT)

  const fba = useMemo(() => evaluateFbaTier(input), [input])
  const freight = useMemo(() => calculateFreightAndCartons(input), [input])

  const lenUnit = input.unitSystem === "metric" ? "cm" : "in"
  const wtUnit = input.unitSystem === "metric" ? "kg" : "lb"

  function updateNum(field: keyof LogisticsInput, val: string) {
    const parsed = parseFloat(val)
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? parsed : 0,
    }))
  }

  function switchUnit(system: UnitSystem) {
    if (system === input.unitSystem) return
    const toImperial = system === "imperial"
    const lenFactor = toImperial ? 1 / 2.54 : 2.54
    const wtFactor = toImperial ? 2.20462 : 1 / 2.20462
    const r = (n: number) => Number(n.toFixed(2))
    setInput((prev) => ({
      ...prev,
      unitSystem: system,
      itemLength: r(prev.itemLength * lenFactor),
      itemWidth: r(prev.itemWidth * lenFactor),
      itemHeight: r(prev.itemHeight * lenFactor),
      itemWeight: r(prev.itemWeight * wtFactor),
      cartonLength: r(prev.cartonLength * lenFactor),
      cartonWidth: r(prev.cartonWidth * lenFactor),
      cartonHeight: r(prev.cartonHeight * lenFactor),
      cartonTareWeight: r(prev.cartonTareWeight * wtFactor),
    }))
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Box className="size-6 text-primary" />
            FBA 尺寸分段 & 头程抛重装箱计算器
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            纯本地零额度实时测算 · 自动判定 Amazon US FBA 尺寸档位与预估配送费、快递/空运抛重、海运方数与 FBA 装箱超重预警
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border/60 bg-muted/40 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => switchUnit("metric")}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                input.unitSystem === "metric"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground"
              }`}
            >
              公制 (cm / kg)
            </button>
            <button
              type="button"
              onClick={() => switchUnit("imperial")}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                input.unitSystem === "imperial"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground"
              }`}
            >
              英制 (in / lb)
            </button>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setInput(INITIAL_INPUT)}
            className="gap-1.5"
          >
            <RotateCcw className="size-3.5" />
            重置
          </Button>
        </div>
      </div>

      <ScenarioBar
        storageKey="logistics-v1"
        currentData={input}
        onLoadData={(saved) => setInput(saved)}
        placeholder="存为箱规方案（如：咖啡机 24件/箱）"
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Ruler className="size-4 text-primary" />
                单件商品包装尺寸与重量（用于 FBA 分段）
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <Label className="text-xs">长 ({lenUnit})</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={input.itemLength}
                    onChange={(e) => updateNum("itemLength", e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">宽 ({lenUnit})</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={input.itemWidth}
                    onChange={(e) => updateNum("itemWidth", e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">高 ({lenUnit})</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={input.itemHeight}
                    onChange={(e) => updateNum("itemHeight", e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单件含彩盒实重 ({wtUnit})</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={input.itemWeight}
                  onChange={(e) => updateNum("itemWeight", e.target.value)}
                  className="font-mono"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Box className="size-4 text-primary" />
                外箱箱规与发货批次（用于头程抛重 & 装箱）
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <Label className="text-xs">外箱长 ({lenUnit})</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={input.cartonLength}
                    onChange={(e) => updateNum("cartonLength", e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">外箱宽 ({lenUnit})</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={input.cartonWidth}
                    onChange={(e) => updateNum("cartonWidth", e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">外箱高 ({lenUnit})</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={input.cartonHeight}
                    onChange={(e) => updateNum("cartonHeight", e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <Label className="text-xs">装箱数 (件/箱)</Label>
                  <Input
                    type="number"
                    min={1}
                    value={input.unitsPerCarton}
                    onChange={(e) => updateNum("unitsPerCarton", e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">纸箱自重 ({wtUnit})</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={input.cartonTareWeight}
                    onChange={(e) => updateNum("cartonTareWeight", e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">总箱数 (箱)</Label>
                  <Input
                    type="number"
                    min={1}
                    value={input.totalCartons}
                    onChange={(e) => updateNum("totalCartons", e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4">
          {/* Compliance Warnings */}
          {freight.warnings.length > 0 ? (
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/25 p-4 space-y-2">
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="size-4 shrink-0" />
                FBA 装箱与物流合规提醒
              </p>
              <ul className="space-y-1 text-xs text-amber-900/80 dark:text-amber-200/80 list-disc list-inside">
                {freight.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/60 dark:bg-emerald-950/25 p-3.5 flex items-center gap-2.5 text-xs text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-4 shrink-0" />
              外箱尺寸与单箱重量完全符合 Amazon FBA 标准入仓规范（≤ 22.7 kg 且单边 ≤ 63.5 cm）
            </div>
          )}

          {/* Amazon FBA Size Tier Card */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <PackageCheck className="size-4 text-primary" />
                    Amazon 美国站 FBA 尺寸分段判定
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    自动换算为英制（{fba.longestIn}&quot; × {fba.medianIn}&quot; × {fba.shortestIn}&quot;，围长 {fba.lengthPlusGirthIn}&quot;）并按 ÷139 规则核算体积重
                  </CardDescription>
                </div>
                <Link
                  href={`${isPublicTools ? "/tools" : "/dashboard"}/profit?fba=${fba.estimatedFbaFeeUsd}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15 transition-colors shrink-0"
                >
                  <DollarSign className="size-3.5" />
                  带入利润计算器
                  <ArrowRight className="size-3" />
                </Link>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="col-span-2 rounded-xl border border-primary/25 bg-primary/5 p-3.5">
                <p className="text-[11px] text-muted-foreground">判定尺寸分段</p>
                <p className="text-base font-bold text-primary mt-1">{fba.tierName}</p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  实重 {fba.actualWeightLb} lb · 体积重 {fba.dimWeightLb} lb
                </p>
              </div>
              <div className="rounded-xl border border-border/60 p-3.5">
                <p className="text-[11px] text-muted-foreground">FBA 计费重</p>
                <p className="text-xl font-bold font-mono mt-1">
                  {fba.shippingWeightLb} <span className="text-xs font-normal">lb</span>
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">取大计费</p>
              </div>
              <div className="rounded-xl border border-border/60 p-3.5">
                <p className="text-[11px] text-muted-foreground">预估 FBA 尾程</p>
                <p className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                  ${fba.estimatedFbaFeeUsd}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">非旺季参考价</p>
              </div>
            </CardContent>
          </Card>

          {/* International Headhaul / Freight Weight Comparison */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Plane className="size-4 text-primary" />
                国际头程抛重与总方数测算（共 {input.totalCartons} 箱 ·{" "}
                {input.totalCartons * input.unitsPerCarton} 件）
              </CardTitle>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-border/60 p-3.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">国际快递 (÷5000)</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      freight.isExpressVolumetric
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                        : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                    }`}
                  >
                    {freight.isExpressVolumetric ? "按抛重" : "按实重"}
                  </span>
                </div>
                <p className="text-xl font-bold font-mono">
                  {freight.totalExpressChargeKg} <span className="text-xs font-normal">kg</span>
                </p>
                <p className="text-[11px] text-muted-foreground">
                  单箱抛重 {freight.cartonExpressVolKg} kg / 实重 {freight.cartonActualKg} kg
                </p>
              </div>

              <div className="rounded-xl border border-border/60 p-3.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">空派专线 (÷6000)</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      freight.isAirVolumetric
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                        : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                    }`}
                  >
                    {freight.isAirVolumetric ? "按抛重" : "按实重"}
                  </span>
                </div>
                <p className="text-xl font-bold font-mono">
                  {freight.totalAirChargeKg} <span className="text-xs font-normal">kg</span>
                </p>
                <p className="text-[11px] text-muted-foreground">
                  单箱抛重 {freight.cartonAirVolKg} kg / 实重 {freight.cartonActualKg} kg
                </p>
              </div>

              <div className="rounded-xl border border-border/60 p-3.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold flex items-center gap-1">
                    <Ship className="size-3.5 text-sky-500" /> 海运方数 (CBM)
                  </span>
                </div>
                <p className="text-xl font-bold font-mono text-sky-600 dark:text-sky-400">
                  {freight.totalCbm} <span className="text-xs font-normal">m³</span>
                </p>
                <p className="text-[11px] text-muted-foreground">
                  单箱 {freight.cartonCbm} m³ · 总实重 {freight.totalActualKg} kg
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Container Capacity */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">整柜最大装柜估算（参考可用容积）</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: "20GP 小柜 (≈28 m³)", boxes: freight.containers.gp20 },
                { label: "40GP 平柜 (≈58 m³)", boxes: freight.containers.gp40 },
                { label: "40HQ 高柜 (≈68 m³)", boxes: freight.containers.hq40 },
              ].map((c) => (
                <div key={c.label} className="rounded-xl bg-muted/30 border border-border/50 p-3">
                  <p className="text-[11px] text-muted-foreground">{c.label}</p>
                  <p className="text-lg font-bold font-mono mt-1">
                    约 {c.boxes} <span className="text-xs font-normal">箱</span>
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    ≈ {(c.boxes * input.unitsPerCarton).toLocaleString()} 件
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
