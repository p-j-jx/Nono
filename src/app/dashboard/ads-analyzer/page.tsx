"use client"

import { useState, useMemo, useRef } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  BarChart3,
  Upload,
  Download,
  AlertTriangle,
  Trophy,
  TrendingDown,
  Sparkles,
  FileSpreadsheet,
  Bot,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import {
  analyzeAdsReport,
  SAMPLE_ADS_CSV,
  type SearchTermRow,
} from "@/lib/ads-analyzer"

type FilterMode = "all" | "bleeder" | "winner" | "high_acos"

export default function AdsAnalyzerPage() {
  const pathname = usePathname()
  const router = useRouter()
  const isPublicTools = pathname.startsWith("/tools")
  const fileRef = useRef<HTMLInputElement>(null)
  const [rawCsv, setRawCsv] = useState("")
  const [fileName, setFileName] = useState<string | null>(null)
  const [targetAcos, setTargetAcos] = useState(25)
  const [bleedSpend, setBleedSpend] = useState(20)
  const [minOrders, setMinOrders] = useState(2)
  const [filter, setFilter] = useState<FilterMode>("all")

  const analysis = useMemo(() => {
    if (!rawCsv.trim()) return null
    return analyzeAdsReport(rawCsv, {
      targetAcosPct: targetAcos,
      bleedSpendThreshold: bleedSpend,
      minWinnerOrders: minOrders,
    })
  }, [rawCsv, targetAcos, bleedSpend, minOrders])

  const filteredRows = useMemo(() => {
    if (!analysis) return []
    if (filter === "all") return analysis.rows
    return analysis.rows.filter((r) => r.verdict === filter)
  }, [analysis, filter])

  function handleUpload(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = (e.target?.result as string) || ""
      setRawCsv(text)
      setFileName(file.name)
      toast.success(`已导入报表：${file.name}`)
    }
    reader.readAsText(file)
  }

  function loadSample() {
    setRawCsv(SAMPLE_ADS_CSV)
    setFileName("Amazon_Search_Term_Report_Sample.csv")
    toast.success("已加载 18 条真实模拟 Amazon 广告搜索词报表")
  }

  function sendReportToCopilot() {
    if (!analysis) return
    if (isPublicTools) {
      toast.info("AI 副驾驶深度诊断需要登录后使用，正在前往登录…")
      router.push("/login?callbackUrl=/dashboard/ads-analyzer")
      return
    }
    const bleeders = analysis.rows
      .filter((r) => r.verdict === "bleeder")
      .slice(0, 6)
      .map((r) => `${r.term} (花费 $${r.spend}, 0单)`)
      .join("；")
    const winners = analysis.rows
      .filter((r) => r.verdict === "winner")
      .slice(0, 6)
      .map((r) => `${r.term} (${r.orders}单, ACOS ${r.acosPct}%)`)
      .join("；")
    const prompt = `请帮我深度诊断这份 Amazon PPC 搜索词报表并给出下周实操调优方案：
- 整体数据：花费 $${analysis.summary.totalSpend}，销售额 $${analysis.summary.totalSales}，整体 ACOS ${analysis.summary.overallAcosPct}%，ROAS ${analysis.summary.overallRoas}x，CTR ${analysis.summary.overallCtrPct}%，CVR ${analysis.summary.overallCvrPct}%（目标 ACOS ${targetAcos}%）
- 识别流血浪费金额：$${analysis.summary.wastedSpend}（${analysis.summary.bleederCount} 词）
- 主要流血词：${bleeders || "无"}
- 主要黄金出单词：${winners || "无"}
请按：1) 核心问题诊断；2) 立即否词与分广告组结构建议；3) 预算倾斜策略，给出简洁可落地建议。`
    window.dispatchEvent(
      new CustomEvent("open-ai-copilot", { detail: { prompt, autoSend: true } })
    )
  }

  function exportActionList(type: "bleeder" | "winner") {
    if (!analysis) return
    const targetRows = analysis.rows.filter((r) => r.verdict === type)
    if (targetRows.length === 0) {
      toast.warning("当前筛选条件下没有可导出的词")
      return
    }
    const header =
      type === "bleeder"
        ? "Search Term,Match Type,Spend,Clicks,Orders,Action"
        : "Search Term,Match Type,Orders,Sales,ACOS %,Suggested Bid"
    const lines = targetRows.map((r) =>
      type === "bleeder"
        ? `"${r.term}",Negative Exact,${r.spend},${r.clicks},${r.orders},Add Negative Exact`
        : `"${r.term}",Exact,${r.orders},${r.sales},${r.acosPct ?? ""},${r.suggestedBid ?? ""}`
    )
    const blob = new Blob(["\uFEFF" + [header, ...lines].join("\n")], {
      type: "text/csv;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download =
      type === "bleeder"
        ? `Amazon精确否定词表_${targetRows.length}词.csv`
        : `Amazon精准扩量词表_${targetRows.length}词.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success(`已导出 ${targetRows.length} 个词到 CSV`)
  }

  const verdictBadge = (v: SearchTermRow["verdict"]) => {
    if (v === "bleeder")
      return "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300"
    if (v === "winner")
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
    if (v === "high_acos")
      return "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
    return "bg-muted text-muted-foreground"
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BarChart3 className="size-6 text-primary" />
            Amazon PPC 广告报表智能诊断仪
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            纯本地大数据解析引擎 · 上传 Seller Central Search Term CSV（中英文表头均支持），一键揪出流血烧钱词与高转化黄金出单词
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.tsv,.txt"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files?.[0])}
          />
          <Button variant="outline" size="sm" onClick={loadSample} className="gap-1.5">
            <Sparkles className="size-3.5 text-primary" />
            一键体验示例报表
          </Button>
          <Button size="sm" onClick={() => fileRef.current?.click()} className="gap-1.5">
            <Upload className="size-3.5" />
            上传广告 CSV
          </Button>
        </div>
      </div>

      {/* Diagnostic Threshold Bar */}
      <Card>
        <CardContent className="p-4 grid gap-4 sm:grid-cols-4 items-end">
          <div className="space-y-1">
            <Label className="text-xs">目标 ACOS 红线 (%)</Label>
            <Input
              type="number"
              min={5}
              max={100}
              value={targetAcos}
              onChange={(e) => setTargetAcos(Math.max(5, parseFloat(e.target.value) || 25))}
              className="font-mono h-9"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">0 转化止损花费 ($)</Label>
            <Input
              type="number"
              min={1}
              value={bleedSpend}
              onChange={(e) => setBleedSpend(Math.max(1, parseFloat(e.target.value) || 20))}
              className="font-mono h-9"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">黄金词最低出单数</Label>
            <Input
              type="number"
              min={1}
              value={minOrders}
              onChange={(e) => setMinOrders(Math.max(1, parseInt(e.target.value, 10) || 2))}
              className="font-mono h-9"
            />
          </div>
          <div className="text-xs text-muted-foreground">
            {fileName ? (
              <span className="inline-flex items-center gap-1.5 text-foreground font-medium">
                <FileSpreadsheet className="size-4 text-primary shrink-0" />
                <span className="truncate">{fileName}</span>
              </span>
            ) : (
              "支持直接导出亚马逊后台「搜索词报告」CSV/TSV 上传"
            )}
          </div>
        </CardContent>
      </Card>

      {!analysis ? (
        <Card className="border-dashed">
          <CardContent className="py-20 text-center space-y-3">
            <BarChart3 className="size-12 text-muted-foreground/25 mx-auto" />
            <h3 className="text-base font-semibold">上传 Amazon 搜索词报表，秒级完成广告体检</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
              无需手动做 Excel 透视表！自动合并重复词、计算 ACOS/ROAS/CVR、抓出烧钱零转化词并直接导出「精确否定词表」与「精准扩量词表」。
            </p>
            <div className="flex justify-center gap-2.5 pt-2">
              <Button onClick={() => fileRef.current?.click()} className="gap-1.5">
                <Upload className="size-4" /> 上传本地 CSV
              </Button>
              <Button variant="outline" onClick={loadSample} className="gap-1.5">
                <Sparkles className="size-4 text-primary" /> 加载示例报表试试
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : analysis.error ? (
        <Card className="border-destructive/40">
          <CardContent className="p-6 text-sm text-destructive flex items-center gap-2">
            <AlertTriangle className="size-5 shrink-0" />
            {analysis.error}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">总广告花费 / 销售</p>
                <p className="text-lg font-bold font-mono mt-1">
                  ${analysis.summary.totalSpend.toFixed(0)} / ${analysis.summary.totalSales.toFixed(0)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  ROAS {analysis.summary.overallRoas}x · {analysis.summary.totalOrders} 单
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">整体 ACOS / CVR</p>
                <p
                  className={`text-lg font-bold font-mono mt-1 ${
                    analysis.summary.overallAcosPct <= targetAcos
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {analysis.summary.overallAcosPct}%
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  CTR {analysis.summary.overallCtrPct}% · CVR {analysis.summary.overallCvrPct}%
                </p>
              </CardContent>
            </Card>
            <Card className="border-red-200 dark:border-red-900/50 bg-red-50/40 dark:bg-red-950/20">
              <CardContent className="p-4">
                <p className="text-xs text-red-700 dark:text-red-300 font-medium">
                  识别流血浪费金额
                </p>
                <p className="text-lg font-bold font-mono text-red-600 dark:text-red-400 mt-1">
                  ${analysis.summary.wastedSpend.toFixed(2)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {analysis.summary.bleederCount} 个零转化烧钱词
                </p>
              </CardContent>
            </Card>
            <Card className="border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20">
              <CardContent className="p-4">
                <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                  黄金出单词 (扩量)
                </p>
                <p className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                  {analysis.summary.winnerCount} 个
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  ACOS ≤ {targetAcos}% 且 ≥ {minOrders} 单
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                  高 ACOS 需降价词
                </p>
                <p className="text-lg font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
                  {analysis.summary.highAcosCount} 个
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  已自动算出建议新竞价
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Action Toolbar + Export */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { key: "all", label: `全部词 (${analysis.rows.length})` },
                  { key: "bleeder", label: `🔴 流血否定词 (${analysis.summary.bleederCount})` },
                  { key: "winner", label: `🟢 黄金扩量词 (${analysis.summary.winnerCount})` },
                  { key: "high_acos", label: `🟡 高 ACOS 降价 (${analysis.summary.highAcosCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    filter === f.key
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/60 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                size="xs"
                variant="outline"
                onClick={sendReportToCopilot}
                className="gap-1.5 border-primary/30 text-primary hover:bg-primary/5"
              >
                <Bot className="size-3.5" />
                AI 副驾驶深度诊断
              </Button>
              <Button
                size="xs"
                variant="destructive"
                onClick={() => exportActionList("bleeder")}
                className="gap-1.5"
              >
                <Download className="size-3.5" />
                导出精确否定词 CSV
              </Button>
              <Button
                size="xs"
                onClick={() => exportActionList("winner")}
                className="gap-1.5"
              >
                <Trophy className="size-3.5" />
                导出黄金扩量词 CSV
              </Button>
            </div>
          </div>

          {/* Diagnostic Data Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">搜索词逐条诊断明细（按花费降序）</CardTitle>
              <CardDescription className="text-xs">
                系统已自动合并重复词并计算建议竞价调整方向
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-y border-border/60 bg-muted/35 text-muted-foreground">
                      <th className="py-2.5 pl-4 pr-2 text-left font-medium">搜索词</th>
                      <th className="py-2.5 px-2 text-right font-medium">点击</th>
                      <th className="py-2.5 px-2 text-right font-medium">花费</th>
                      <th className="py-2.5 px-2 text-right font-medium">销售额</th>
                      <th className="py-2.5 px-2 text-right font-medium">订单</th>
                      <th className="py-2.5 px-2 text-right font-medium">CPC</th>
                      <th className="py-2.5 px-2 text-right font-medium">CVR</th>
                      <th className="py-2.5 px-2 text-right font-medium">ACOS</th>
                      <th className="py-2.5 pl-2 pr-4 text-right font-medium">执行建议</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40 font-mono">
                    {filteredRows.map((r) => (
                      <tr key={r.term} className="hover:bg-muted/25 transition-colors">
                        <td className="py-2.5 pl-4 pr-2 font-sans font-medium text-foreground max-w-[240px] truncate">
                          {r.term}
                        </td>
                        <td className="py-2.5 px-2 text-right">{r.clicks}</td>
                        <td className="py-2.5 px-2 text-right">${r.spend.toFixed(2)}</td>
                        <td className="py-2.5 px-2 text-right">${r.sales.toFixed(2)}</td>
                        <td className="py-2.5 px-2 text-right">{r.orders}</td>
                        <td className="py-2.5 px-2 text-right">${r.cpc.toFixed(2)}</td>
                        <td className="py-2.5 px-2 text-right">{r.cvrPct}%</td>
                        <td className="py-2.5 px-2 text-right">
                          {r.acosPct !== null ? `${r.acosPct}%` : "∞"}
                        </td>
                        <td className="py-2.5 pl-2 pr-4 text-right font-sans">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${verdictBadge(
                              r.verdict
                            )}`}
                          >
                            {r.verdict === "high_acos" && (
                              <TrendingDown className="size-2.5" />
                            )}
                            {r.actionLabel}
                            {r.suggestedBid !== null && ` ($${r.suggestedBid})`}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
