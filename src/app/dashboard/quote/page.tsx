"use client"

import { useState, useEffect, useMemo } from "react"
import {
  FileSpreadsheet,
  Plus,
  Trash2,
  Printer,
  Download,
  RefreshCw,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScenarioBar } from "@/components/tools/scenario-bar"
import { toast } from "sonner"

type QuoteItem = {
  id: string
  sku: string
  description: string
  costCny: number
  marginPct: number
  qty: number
}

const SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  CAD: "C$",
  AUD: "A$",
}

const DEFAULT_RATES: Record<string, number> = {
  USD: 7.25,
  EUR: 7.85,
  GBP: 9.15,
  JPY: 0.048,
  CAD: 5.25,
  AUD: 4.75,
}

export default function QuoteGeneratorPage() {
  const [rates, setRates] = useState<Record<string, number>>(DEFAULT_RATES)
  const [liveFx, setLiveFx] = useState(false)
  const [currency, setCurrency] = useState("USD")
  const [incoterm, setIncoterm] = useState("FOB Shenzhen")
  const [sellerName, setSellerName] = useState("Shenzhen NovaTech Co., Ltd.")
  const [buyerName, setBuyerName] = useState("Global Retail Partners LLC")
  const [quoteNo, setQuoteNo] = useState(() => {
    const d = new Date()
    return `PI-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
      d.getDate()
    ).padStart(2, "0")}-001`
  })
  const [paymentTerms, setPaymentTerms] = useState("30% T/T Deposit, 70% Balance Before Shipment")
  const [leadTime, setLeadTime] = useState("15-20 Business Days")
  const [freightForeign, setFreightForeign] = useState(280)

  const [items, setItems] = useState<QuoteItem[]>([
    {
      id: "1",
      sku: "SN-ANC-01",
      description: "Active Noise Cancelling Headphones Pro Max (Black)",
      costCny: 68,
      marginPct: 35,
      qty: 500,
    },
    {
      id: "2",
      sku: "SN-CASE-02",
      description: "EVA Hard Travel Carrying Case with Custom Logo",
      costCny: 12,
      marginPct: 40,
      qty: 500,
    },
  ])

  useEffect(() => {
    fetch("/api/tools/fx")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ratesToCny) {
          setRates(data.ratesToCny)
          setLiveFx(Boolean(data.live))
        }
      })
      .catch(() => {})
  }, [])

  const rate = rates[currency] || 7.25
  const sym = SYMBOLS[currency] || "$"

  const computed = useMemo(() => {
    const rows = items.map((it) => {
      const unitPriceCny = it.costCny / Math.max(1 - it.marginPct / 100, 0.05)
      const unitForeign = unitPriceCny / rate
      const lineTotal = unitForeign * it.qty
      return {
        ...it,
        unitForeign: Number(unitForeign.toFixed(currency === "JPY" ? 0 : 2)),
        lineTotal: Number(lineTotal.toFixed(currency === "JPY" ? 0 : 2)),
      }
    })
    const subtotal = rows.reduce((s, r) => s + r.lineTotal, 0)
    const grandTotal = subtotal + Math.max(freightForeign, 0)
    const totalQty = rows.reduce((s, r) => s + r.qty, 0)
    return { rows, subtotal, grandTotal, totalQty }
  }, [items, rate, currency, freightForeign])

  function updateItem(id: string, patch: Partial<QuoteItem>) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  }

  function addItem() {
    setItems((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        sku: `SKU-0${prev.length + 1}`,
        description: "New Product Model",
        costCny: 35,
        marginPct: 35,
        qty: 200,
      },
    ])
  }

  function exportCsv() {
    const headers = [
      "SKU",
      "Description",
      "Qty",
      `Unit Price (${currency})`,
      `Amount (${currency})`,
    ]
    const lines = computed.rows.map(
      (r) => `"${r.sku}","${r.description}",${r.qty},${r.unitForeign},${r.lineTotal}`
    )
    lines.push(`"","Freight & Handling (${incoterm})","","",${freightForeign}`)
    lines.push(`"","TOTAL (${currency})","${computed.totalQty}","",${computed.grandTotal.toFixed(2)}`)
    const blob = new Blob(["\uFEFF" + [headers.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${quoteNo}_${currency}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success("已导出英文报价单 CSV")
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="size-6 text-primary" />
            实时汇率英文商业报价单（Proforma Invoice）
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            自动接入实时汇率（{liveFx ? "实时牌价" : "参考汇率"} · 1 {currency} = ¥{rate}）· 填人民币出厂价与毛利率，一键生成可打印 PDF / CSV 专业英文报价单
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={exportCsv} className="gap-1.5">
            <Download className="size-3.5" />
            导出 CSV
          </Button>
          <Button size="sm" onClick={() => window.print()} className="gap-1.5">
            <Printer className="size-3.5" />
            打印 / 另存 PDF
          </Button>
        </div>
      </div>

      <ScenarioBar
        storageKey="quote-v1"
        currentData={{
          currency,
          incoterm,
          sellerName,
          buyerName,
          paymentTerms,
          leadTime,
          freightForeign,
          items,
        }}
        onLoadData={(saved) => {
          if (saved.currency) setCurrency(saved.currency)
          if (saved.incoterm) setIncoterm(saved.incoterm)
          if (saved.sellerName) setSellerName(saved.sellerName)
          if (saved.buyerName) setBuyerName(saved.buyerName)
          if (saved.paymentTerms) setPaymentTerms(saved.paymentTerms)
          if (saved.leadTime) setLeadTime(saved.leadTime)
          if (typeof saved.freightForeign === "number") setFreightForeign(saved.freightForeign)
          if (Array.isArray(saved.items) && saved.items.length > 0) setItems(saved.items)
        }}
        placeholder="存为报价单模板（如：美国大客户 500pcs FOB）"
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Editor (hidden when printing) */}
        <div className="lg:col-span-5 space-y-4 print:hidden">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">币种、贸易条款与抬头</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">报价币种</Label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-xs font-mono"
                  >
                    {Object.keys(SYMBOLS).map((code) => (
                      <option key={code} value={code}>
                        {code} (1 = ¥{rates[code]})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">贸易术语 (Incoterms)</Label>
                  <select
                    value={incoterm}
                    onChange={(e) => setIncoterm(e.target.value)}
                    className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-xs"
                  >
                    <option value="EXW Factory">EXW Factory</option>
                    <option value="FOB Shenzhen">FOB Shenzhen</option>
                    <option value="FOB Ningbo">FOB Ningbo</option>
                    <option value="CIF Destination">CIF Destination</option>
                    <option value="DDP Door-to-Door">DDP Door-to-Door</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">我方公司名 (Seller)</Label>
                  <Input
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">客户公司名 (Buyer)</Label>
                  <Input
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">报价单号</Label>
                  <Input
                    value={quoteNo}
                    onChange={(e) => setQuoteNo(e.target.value)}
                    className="text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">运费/杂费 ({currency})</Label>
                  <Input
                    type="number"
                    value={freightForeign}
                    onChange={(e) => setFreightForeign(parseFloat(e.target.value) || 0)}
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">付款方式</Label>
                  <Input
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">交期 (Lead Time)</Label>
                  <Input
                    value={leadTime}
                    onChange={(e) => setLeadTime(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">商品明细（填 ¥ 成本自动转外币）</CardTitle>
              <Button size="xs" variant="outline" onClick={addItem} className="gap-1">
                <Plus className="size-3" /> 添加 SKU
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {items.map((it) => (
                <div
                  key={it.id}
                  className="rounded-lg border border-border/60 p-3 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <Input
                      value={it.sku}
                      onChange={(e) => updateItem(it.id, { sku: e.target.value })}
                      placeholder="SKU"
                      className="w-28 h-8 text-xs font-mono"
                    />
                    <Input
                      value={it.description}
                      onChange={(e) =>
                        updateItem(it.id, { description: e.target.value })
                      }
                      placeholder="英文品名规格"
                      className="flex-1 h-8 text-xs"
                    />
                    {items.length > 1 && (
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        onClick={() =>
                          setItems((prev) => prev.filter((x) => x.id !== it.id))
                        }
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] text-muted-foreground">成本 (¥)</label>
                      <Input
                        type="number"
                        value={it.costCny}
                        onChange={(e) =>
                          updateItem(it.id, { costCny: parseFloat(e.target.value) || 0 })
                        }
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-muted-foreground">目标毛利 (%)</label>
                      <Input
                        type="number"
                        value={it.marginPct}
                        onChange={(e) =>
                          updateItem(it.id, {
                            marginPct: Math.min(90, parseFloat(e.target.value) || 0),
                          })
                        }
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-muted-foreground">数量 (PCS)</label>
                      <Input
                        type="number"
                        min={1}
                        value={it.qty}
                        onChange={(e) =>
                          updateItem(it.id, { qty: Math.max(1, parseInt(e.target.value, 10) || 1) })
                        }
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right: Printable Commercial Quotation Sheet */}
        <div className="lg:col-span-7 print:col-span-12">
          <div className="rounded-2xl border border-border bg-white text-slate-900 p-7 sm:p-9 shadow-sm space-y-6">
            <div className="flex items-start justify-between border-b border-slate-200 pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                  PROFORMA INVOICE / QUOTATION
                </p>
                <h2 className="text-xl font-extrabold mt-1 text-slate-900">
                  {sellerName}
                </h2>
              </div>
              <div className="text-right font-mono text-xs text-slate-600 space-y-0.5">
                <p className="font-bold text-slate-900">{quoteNo}</p>
                <p>Date: {new Date().toISOString().slice(0, 10)}</p>
                <p>Terms: {incoterm}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
                <p className="text-[10px] font-bold uppercase text-slate-400">Bill To</p>
                <p className="font-semibold text-slate-900 mt-0.5">{buyerName}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  Currency & FX Reference
                </p>
                <p className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  {currency} ({sym})
                  <span className="text-[10px] font-mono text-slate-500 inline-flex items-center gap-0.5">
                    <RefreshCw className="size-2.5" /> 1 {currency} = ¥{rate}
                  </span>
                </p>
              </div>
            </div>

            <table className="w-full text-xs">
              <thead>
                <tr className="border-y border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-2.5 px-2 text-left font-semibold">SKU</th>
                  <th className="py-2.5 px-2 text-left font-semibold">Product Description</th>
                  <th className="py-2.5 px-2 text-right font-semibold">Qty</th>
                  <th className="py-2.5 px-2 text-right font-semibold">Unit ({currency})</th>
                  <th className="py-2.5 px-2 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {computed.rows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-2 font-mono text-slate-600">{r.sku}</td>
                    <td className="py-3 px-2 font-medium text-slate-900">{r.description}</td>
                    <td className="py-3 px-2 text-right font-mono">{r.qty.toLocaleString()}</td>
                    <td className="py-3 px-2 text-right font-mono">
                      {sym}
                      {r.unitForeign.toFixed(currency === "JPY" ? 0 : 2)}
                    </td>
                    <td className="py-3 px-2 text-right font-mono font-semibold">
                      {sym}
                      {r.lineTotal.toLocaleString(undefined, {
                        minimumFractionDigits: currency === "JPY" ? 0 : 2,
                        maximumFractionDigits: currency === "JPY" ? 0 : 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-64 space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({computed.totalQty} pcs)</span>
                  <span>
                    {sym}
                    {computed.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Freight / Handling</span>
                  <span>
                    {sym}
                    {freightForeign.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-300 pt-2 text-sm font-extrabold text-slate-900">
                  <span>TOTAL ({currency})</span>
                  <span className="text-emerald-700">
                    {sym}
                    {computed.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 text-[11px] text-slate-600 space-y-1">
              <p>
                <strong>Payment Terms:</strong> {paymentTerms}
              </p>
              <p>
                <strong>Estimated Lead Time:</strong> {leadTime}
              </p>
              <p>
                <strong>Validity:</strong> This quotation is valid for 15 days from the issue date.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
