/**
 * Amazon Sponsored Products / Search Term Report CSV Analyzer.
 * Pure deterministic analytics engine — zero AI credits required.
 */

export type SearchTermRow = {
  term: string
  impressions: number
  clicks: number
  spend: number
  sales: number
  orders: number
  ctrPct: number
  cpc: number
  cvrPct: number
  acosPct: number | null // null when sales === 0
  roas: number
  verdict: "bleeder" | "winner" | "high_acos" | "observe"
  actionLabel: string
  suggestedBid: number | null
}

export type AdsSummary = {
  totalTerms: number
  totalImpressions: number
  totalClicks: number
  totalSpend: number
  totalSales: number
  totalOrders: number
  overallCtrPct: number
  overallCvrPct: number
  overallAcosPct: number
  overallRoas: number
  wastedSpend: number
  bleederCount: number
  winnerCount: number
  highAcosCount: number
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = []
  let current = ""
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim())
      current = ""
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

function parseNum(raw?: string): number {
  if (!raw) return 0
  const cleaned = raw.replace(/[$¥€£,%\s]/g, "")
  const val = parseFloat(cleaned)
  return Number.isFinite(val) ? val : 0
}

export function analyzeAdsReport(
  rawText: string,
  options: { targetAcosPct: number; bleedSpendThreshold: number; minWinnerOrders: number }
): { rows: SearchTermRow[]; summary: AdsSummary; error?: string } {
  const cleanText = rawText.replace(/^\uFEFF/, "").trim()
  const lines = cleanText.split(/\r?\n/).filter((l) => l.trim().length > 0)

  if (lines.length < 2) {
    return {
      rows: [],
      summary: emptySummary(),
      error: "报表至少需要包含表头与一行数据",
    }
  }

  const delimiter = lines[0].includes("\t") ? "\t" : ","
  const headers = parseCsvLine(lines[0], delimiter).map((h) => h.toLowerCase())

  const findCol = (patterns: string[]) =>
    headers.findIndex((h) => patterns.some((p) => h.includes(p)))

  const termIdx = findCol(["search term", "搜索词", "keyword", "关键词", "targeting"])
  const impIdx = findCol(["impression", "展示"])
  const clickIdx = findCol(["click", "点击"])
  const spendIdx = findCol(["spend", "cost", "花费", "支出"])
  const salesIdx = findCol(["sales", "销售", "revenue"])
  const orderIdx = findCol(["order", "订单", "units", "转化"])

  if (termIdx === -1 || spendIdx === -1) {
    return {
      rows: [],
      summary: emptySummary(),
      error: "未识别到「Customer Search Term / 搜索词」或「Spend / 花费」列，请检查表头格式或使用下方示例数据",
    }
  }

  // Aggregate duplicate search terms across ad groups
  const agg = new Map<
    string,
    { impressions: number; clicks: number; spend: number; sales: number; orders: number }
  >()

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i], delimiter)
    const term = (cols[termIdx] || "").trim()
    if (!term) continue

    const cur = agg.get(term) || {
      impressions: 0,
      clicks: 0,
      spend: 0,
      sales: 0,
      orders: 0,
    }
    cur.impressions += impIdx >= 0 ? parseNum(cols[impIdx]) : 0
    cur.clicks += clickIdx >= 0 ? parseNum(cols[clickIdx]) : 0
    cur.spend += parseNum(cols[spendIdx])
    cur.sales += salesIdx >= 0 ? parseNum(cols[salesIdx]) : 0
    cur.orders += orderIdx >= 0 ? parseNum(cols[orderIdx]) : 0
    agg.set(term, cur)
  }

  const rows: SearchTermRow[] = []
  let totalImpressions = 0
  let totalClicks = 0
  let totalSpend = 0
  let totalSales = 0
  let totalOrders = 0
  let wastedSpend = 0
  let bleederCount = 0
  let winnerCount = 0
  let highAcosCount = 0

  for (const [term, m] of agg.entries()) {
    totalImpressions += m.impressions
    totalClicks += m.clicks
    totalSpend += m.spend
    totalSales += m.sales
    totalOrders += m.orders

    const ctrPct = m.impressions > 0 ? (m.clicks / m.impressions) * 100 : 0
    const cpc = m.clicks > 0 ? m.spend / m.clicks : 0
    const cvrPct = m.clicks > 0 ? (m.orders / m.clicks) * 100 : 0
    const acosPct = m.sales > 0 ? (m.spend / m.sales) * 100 : null
    const roas = m.spend > 0 ? m.sales / m.spend : 0

    let verdict: SearchTermRow["verdict"] = "observe"
    let actionLabel = "继续观察"
    let suggestedBid: number | null = null

    if (m.sales === 0 && m.spend >= options.bleedSpendThreshold) {
      verdict = "bleeder"
      actionLabel = "建议精确否定"
      wastedSpend += m.spend
      bleederCount++
    } else if (
      acosPct !== null &&
      acosPct <= options.targetAcosPct &&
      m.orders >= options.minWinnerOrders
    ) {
      verdict = "winner"
      actionLabel = "拉入精准扩量"
      suggestedBid = cpc > 0 ? Number((cpc * 1.15).toFixed(2)) : null
      winnerCount++
    } else if (acosPct !== null && acosPct > options.targetAcosPct * 1.25) {
      verdict = "high_acos"
      actionLabel = "下调竞价 / 降权"
      suggestedBid =
        cpc > 0 && acosPct > 0
          ? Number(Math.max(0.15, cpc * (options.targetAcosPct / acosPct)).toFixed(2))
          : null
      highAcosCount++
    }

    rows.push({
      term,
      impressions: m.impressions,
      clicks: m.clicks,
      spend: Number(m.spend.toFixed(2)),
      sales: Number(m.sales.toFixed(2)),
      orders: m.orders,
      ctrPct: Number(ctrPct.toFixed(2)),
      cpc: Number(cpc.toFixed(2)),
      cvrPct: Number(cvrPct.toFixed(1)),
      acosPct: acosPct !== null ? Number(acosPct.toFixed(1)) : null,
      roas: Number(roas.toFixed(2)),
      verdict,
      actionLabel,
      suggestedBid,
    })
  }

  rows.sort((a, b) => b.spend - a.spend)

  return {
    rows,
    summary: {
      totalTerms: rows.length,
      totalImpressions,
      totalClicks,
      totalSpend: Number(totalSpend.toFixed(2)),
      totalSales: Number(totalSales.toFixed(2)),
      totalOrders,
      overallCtrPct:
        totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : 0,
      overallCvrPct:
        totalClicks > 0 ? Number(((totalOrders / totalClicks) * 100).toFixed(1)) : 0,
      overallAcosPct:
        totalSales > 0 ? Number(((totalSpend / totalSales) * 100).toFixed(1)) : 0,
      overallRoas:
        totalSpend > 0 ? Number((totalSales / totalSpend).toFixed(2)) : 0,
      wastedSpend: Number(wastedSpend.toFixed(2)),
      bleederCount,
      winnerCount,
      highAcosCount,
    },
  }
}

function emptySummary(): AdsSummary {
  return {
    totalTerms: 0,
    totalImpressions: 0,
    totalClicks: 0,
    totalSpend: 0,
    totalSales: 0,
    totalOrders: 0,
    overallCtrPct: 0,
    overallCvrPct: 0,
    overallAcosPct: 0,
    overallRoas: 0,
    wastedSpend: 0,
    bleederCount: 0,
    winnerCount: 0,
    highAcosCount: 0,
  }
}

export const SAMPLE_ADS_CSV = `Customer Search Term,Impressions,Clicks,Spend,7 Day Total Sales,7 Day Total Orders
noise cancelling headphones travel,14200,196,158.40,1249.75,25
wireless bluetooth 5.4 over ear headphones,9800,142,119.20,999.80,20
anc headphones 60h battery,5600,88,68.50,649.87,13
cheap wired earbuds under 10,8400,64,59.80,0.00,0
kids cartoon headphones pink,6200,52,48.90,0.00,0
free music headphones app,5100,41,38.40,0.00,0
headphones for airplane sleeping,7100,104,89.60,699.86,14
bluetooth headphones,32000,260,312.00,649.87,13
sony wh1000xm5 replacement pads,4900,39,42.10,0.00,0
foldable wireless headset with case,4400,72,54.00,499.90,10
gaming headset ps5 wired,7800,55,51.70,0.00,0
over ear headphones for office work,6100,84,66.40,549.89,11
apple airpods max case only,3900,31,29.80,0.00,0
hi-res audio wireless headphones,5200,68,58.90,449.91,9
headphones wireless,24000,190,224.50,499.90,10
waterproof swimming headphones,4100,35,34.65,0.00,0
memory foam travel headphones,3700,59,44.25,399.92,8
bose quietcomfort charger cable,2900,24,23.50,0.00,0`
