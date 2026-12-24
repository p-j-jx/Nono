"use client"

import { useEffect, useMemo, useState } from "react"
import { BookmarkPlus, Check, Download, RotateCcw, Tag, Trash2 } from "lucide-react"
import { simulatePromotion } from "@/lib/market-tools"

type Scenario = { name: string; price: number; cost: number; fulfilment: number; fee: number; ads: number; tax: number; discount: number; target: number }
const initial: Scenario = { name: "新品首发", price: 39.99, cost: 11.5, fulfilment: 5.4, fee: 15, ads: 10, tax: 0, discount: 10, target: 20 }
const storeKey = "nono-promo-planner-v1"
const money = (n: number) => new Intl.NumberFormat("zh-CN", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n)

function Field({ label, value, suffix, min = 0, max, step = 0.01, onChange }: { label: string; value: number; suffix?: string; min?: number; max?: number; step?: number; onChange: (n: number) => void }) {
  return <label className="block text-sm"><span className="mb-2 block font-medium">{label}</span><span className="flex items-center rounded-lg border bg-background px-3 focus-within:ring-2 focus-within:ring-primary/30"><input aria-label={label} type="number" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} className="h-10 w-full bg-transparent font-mono outline-none"/>{suffix && <span className="text-xs text-muted-foreground">{suffix}</span>}</span></label>
}

export function PromoPlanner({ productName, suggestedPrice }: { productName?: string; suggestedPrice?: number }) {
  const seeded = { ...initial, name: productName?.trim() ? `${productName.trim()} 活动方案` : initial.name, price: suggestedPrice && Number.isFinite(suggestedPrice) && suggestedPrice > 0 ? suggestedPrice : initial.price }
  const [data, setData] = useState(seeded)
  const [saved, setSaved] = useState<Scenario[]>([])
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try { const stored = JSON.parse(localStorage.getItem(storeKey) || "{}"); if (stored.data) setData({ ...seeded, ...stored.data }); if (Array.isArray(stored.saved)) setSaved(stored.saved) } catch { /* Ignore unavailable or malformed local storage. */ }
    setReady(true)
  }, [])
  useEffect(() => { if (ready) localStorage.setItem(storeKey, JSON.stringify({ data, saved })) }, [data, saved, ready])

  const valid = data.price > 0 && data.cost >= 0 && data.fulfilment >= 0 && [data.fee, data.ads, data.tax, data.discount, data.target].every(n => n >= 0 && n <= 100) && data.fee + data.ads + data.tax < 100
  const results = useMemo(() => {
    const simulation = simulatePromotion({ price: data.price, fixedCosts: data.cost + data.fulfilment, marketplaceFeePercent: data.fee, adPercent: data.ads, taxPercent: data.tax, discountPercent: data.discount, targetMarginPercent: data.target })
    const rows = [simulation.atFullPrice, simulation.atTenPercent, simulation.atFifteenPercent, simulation.current]
      .filter((row, index, all) => all.findIndex(item => item.discountPercent === row.discountPercent) === index)
      .map(row => ({ discount: row.discountPercent, sell: row.salePrice, profit: row.contribution, margin: row.marginPercent }))
    return { current: { profit: simulation.current.contribution, margin: simulation.current.marginPercent, sell: simulation.current.salePrice }, rows, maxSafeDiscount: simulation.targetDiscountLimit, breakEvenDiscount: simulation.breakEvenDiscountLimit }
  }, [data])

  const update = (key: keyof Scenario, value: number | string) => setData(current => ({ ...current, [key]: value }))
  const save = () => {
    const name = data.name.trim() || "未命名活动"
    setSaved(current => [{ ...data, name }, ...current.filter(item => item.name !== name)].slice(0, 6))
  }
  const exportPlan = () => {
    if (!valid) return
    const rows = [
      ["活动测算", data.name], ["日常售价 (USD)", data.price], ["折扣 (%)", data.discount],
      ["折后售价 (USD)", results.current.sell], ["单件贡献利润 (USD)", results.current.profit],
      ["折后贡献利润率 (%)", results.current.margin], ["保本折扣上限 (%)", Math.max(0, results.breakEvenDiscount)],
      ["目标利润折扣上限 (%)", Math.max(0, results.maxSafeDiscount)], ["采购成本 (USD)", data.cost],
      ["头程与履约 (USD)", data.fulfilment], ["平台费率 (%)", data.fee], ["广告费率 (%)", data.ads],
      ["税费率 (%)", data.tax], ["目标利润率 (%)", data.target],
    ]
    const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`
    const blob = new Blob(["\uFEFF", rows.map(row => row.map(escape).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `${data.name.trim() || "活动测算"}.csv`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  return <div className="grid gap-5 xl:grid-cols-[.95fr_1.05fr]">
    <section className="rounded-2xl border bg-card p-5 sm:p-7" aria-labelledby="promo-input-title">
      <div className="mb-6 flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wider text-primary">活动决策</p><h2 id="promo-input-title" className="mt-1 text-lg font-bold">先算清折扣，再报名活动</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">测算折扣后的单件贡献利润，并反推可承受的优惠上限。</p></div><button type="button" onClick={() => setData(initial)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-muted-foreground hover:bg-muted"><RotateCcw className="size-3.5"/>重置</button></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm sm:col-span-2"><span className="mb-2 block font-medium">测算名称</span><input value={data.name} onChange={e => update("name", e.target.value)} className="h-10 w-full rounded-lg border bg-background px-3 outline-none focus:ring-2 focus:ring-primary/30"/></label>
        <Field label="日常售价" value={data.price} suffix="USD" onChange={n => update("price", n)}/>
        <Field label="本次折扣" value={data.discount} suffix="%" max={90} step={1} onChange={n => update("discount", n)}/>
        <Field label="采购成本" value={data.cost} suffix="USD" onChange={n => update("cost", n)}/>
        <Field label="头程与履约" value={data.fulfilment} suffix="USD" onChange={n => update("fulfilment", n)}/>
        <Field label="平台费率" value={data.fee} suffix="%" max={99} step={0.1} onChange={n => update("fee", n)}/>
        <Field label="广告费率" value={data.ads} suffix="%" max={99} step={0.1} onChange={n => update("ads", n)}/>
        <Field label="税费率" value={data.tax} suffix="%" max={99} step={0.1} onChange={n => update("tax", n)}/>
        <Field label="目标利润率" value={data.target} suffix="%" max={99} step={1} onChange={n => update("target", n)}/>
      </div>
      <div className="mt-5 flex items-start gap-2 rounded-xl bg-muted/55 p-3 text-xs leading-5 text-muted-foreground"><Tag className="mt-0.5 size-4 shrink-0"/><p>输入商品实际成本及平台费率。结果只估算你填写的成本项，优惠券、仓储、退货等未填费用可能继续压低利润。</p></div>
      <button type="button" onClick={save} className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-semibold transition hover:border-primary hover:text-primary"><BookmarkPlus className="size-4"/>保存测算</button>
      {saved.length > 0 && <div className="mt-5 border-t pt-4"><div className="mb-2 flex items-center justify-between"><h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">已保存 · 仅此浏览器</h3><button aria-label="清除全部保存测算" onClick={() => setSaved([])} className="rounded p-1 text-muted-foreground hover:bg-muted"><Trash2 className="size-3.5"/></button></div><div className="flex flex-wrap gap-2">{saved.map((item, i) => <button key={`${item.name}-${i}`} onClick={() => setData(item)} className="rounded-full border bg-background px-3 py-1.5 text-xs hover:border-primary">{item.name} · {item.discount}%</button>)}</div></div>}
    </section>

    <section className="space-y-4" aria-live="polite">
      {!valid ? <div role="alert" className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-5 text-sm leading-6">请检查输入：售价必须大于 0，成本不能为负，各费率在 0–100% 之间，平台、广告与税费率合计须小于 100%。</div> : <>
        <div className={`rounded-2xl p-6 text-white sm:p-8 ${results.current.profit < 0 ? "bg-[#6c2633]" : results.current.margin < data.target ? "bg-[#75502b]" : "bg-[#16213a]"}`}>
          <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-sm font-semibold">{data.name || "本次活动"} · 折后预估</span><span className="rounded-full bg-white/10 px-3 py-1 text-xs">{data.discount}% OFF</span></div>
          <div className="mt-7 grid grid-cols-2 gap-5"><div><p className="text-xs text-white/65">活动成交价</p><p className="mt-1 text-3xl font-bold tabular-nums">{money(results.current.sell)}</p></div><div><p className="text-xs text-white/65">单件贡献利润</p><p className="mt-1 text-3xl font-bold tabular-nums">{money(results.current.profit)}</p></div><div><p className="text-xs text-white/65">折后贡献利润率</p><p className="mt-1 text-xl font-semibold tabular-nums">{results.current.margin.toFixed(1)}%</p></div><div><p className="text-xs text-white/65">保本折扣上限</p><p className="mt-1 text-xl font-semibold tabular-nums">{Math.max(0, results.breakEvenDiscount).toFixed(1)}%</p></div></div>
          <p className="mt-6 border-t border-white/15 pt-4 text-sm leading-6">{results.current.profit < 0 ? "当前折扣下单件预计亏损。建议缩小优惠或重新核对成本和费率。" : results.current.margin < data.target ? `利润为正，但低于你设定的 ${data.target}% 目标。满足目标利润率的折扣上限约为 ${Math.max(0, results.maxSafeDiscount).toFixed(1)}%。` : `当前折扣预计仍达到目标利润率。按已填费率，建议折扣不要超过 ${Math.max(0, results.maxSafeDiscount).toFixed(1)}%。`}</p>
        </div>
        <div className="overflow-hidden rounded-2xl border bg-card"><div className="border-b px-5 py-4"><h3 className="font-semibold">折扣敏感度</h3><p className="mt-1 text-xs text-muted-foreground">比较不同优惠深度下的利润，金额按 USD 计算</p></div><div className="overflow-x-auto"><table className="w-full min-w-[420px] text-left text-sm"><thead className="bg-muted/40 text-xs text-muted-foreground"><tr><th className="px-5 py-3 font-medium">折扣</th><th className="px-3 py-3 font-medium">成交价</th><th className="px-3 py-3 font-medium">单件利润</th><th className="px-5 py-3 text-right font-medium">利润率</th></tr></thead><tbody>{results.rows.map(row => <tr key={row.discount} className={`border-t ${row.discount === data.discount ? "bg-primary/5 font-semibold" : ""}`}><td className="px-5 py-3">{row.discount}% {row.discount === data.discount && <Check className="ml-1 inline size-3.5 text-primary"/>}</td><td className="px-3 py-3 tabular-nums">{money(row.sell)}</td><td className={`px-3 py-3 tabular-nums ${row.profit < 0 ? "text-red-600" : ""}`}>{money(row.profit)}</td><td className="px-5 py-3 text-right tabular-nums">{row.margin.toFixed(1)}%</td></tr>)}</tbody></table></div></div>
        <button type="button" onClick={exportPlan} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"><Download className="size-4"/>导出活动测算 CSV</button>
        <div className="rounded-xl border bg-card p-4 text-xs leading-5 text-muted-foreground">平台费率按折后售价计取。此处为经营测算，不代表平台的官方活动资格或最终结算规则，请以目标站点当前条款及实际账单为准。</div>
      </>}
    </section>
  </div>
}
