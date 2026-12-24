"use client"

import { useState } from "react"
import { Boxes, Download, RotateCcw } from "lucide-react"
import { planStock } from "@/lib/planning"

const fields = [
  ["onHand", "可售库存", "件", 0, 10000000],
  ["dailySales", "预计日均销量", "件", 0, 100000],
  ["incoming", "在途数量", "件", 0, 10000000],
  ["arrival", "在途还有几天到", "天", 0, 365],
  ["lead", "新订单交期", "天", 0, 365],
  ["cycle", "到货后覆盖", "天", 1, 365],
  ["safety", "安全库存天数", "天", 0, 365],
  ["carton", "每箱装量", "件", 1, 100000],
] as const

const example = { onHand: "180", dailySales: "12", incoming: "60", arrival: "8", lead: "18", cycle: "21", safety: "7", carton: "24" }

export function Stock() {
  const [data, setData] = useState(example)
  const invalid = fields.filter(([k,,, min, max]) => {
    const n = Number(data[k])
    return !data[k] || !Number.isFinite(n) || n < min || n > max ||
      (k === "dailySales" ? !/^\d+(\.\d{1,2})?$/.test(data[k]) : !Number.isInteger(n))
  })
  const result = planStock({
    onHand: +data.onHand, dailySales: +data.dailySales, incoming: +data.incoming,
    arrival: +data.arrival, lead: +data.lead, safety: +data.safety,
    cycle: +data.cycle, carton: +data.carton || 1,
  })
  const { gap, cartons, units, horizon, remaining } = result
  const segments = [
    ["现货", +data.onHand, "bg-[#92a4ff]"],
    ["周期内在途", +data.arrival > 0 && +data.arrival <= horizon ? +data.incoming : 0, "bg-[#ffbf7b]"],
    ["新订单", units, "bg-[#deff74]"],
  ] as const
  const total = segments.reduce((sum, [, value]) => sum + value, 0)

  function exportPlan() {
    const rows = [
      ["补货试算", "数值"],
      ...fields.map(([k, label, unit]) => [label + " (" + unit + ")", Number(data[k])]),
      ["测算周期 (天)", horizon], ["到货前最大缺口 (件)", gap],
      ["建议订货 (箱)", cartons], ["建议订货 (件)", units], ["期末结余 (件)", remaining.toFixed(2)],
    ]
    const url = URL.createObjectURL(new Blob(["\uFEFF", rows.map(row => row.join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = "补货计划.csv"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border bg-card p-5 sm:p-7">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-bold">库存与交期</h2>
          <button onClick={() => setData(example)} className="flex items-center gap-2 text-xs text-muted-foreground"><RotateCcw className="size-4"/> 恢复示例</button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {fields.map(([k, label, unit, min, max]) => (
            <label key={k} className="min-w-0 text-sm font-medium">
              {label}
              <span className="mt-2 flex items-center gap-1 rounded-lg border bg-background px-3 focus-within:border-primary">
                <input type="number" min={min} max={max} step={k === "dailySales" ? 0.01 : 1} value={data[k]}
                  onChange={e => setData({ ...data, [k]: e.target.value })}
                  className="h-10 w-full min-w-0 font-mono focus:outline-none"/>
                <span className="text-xs text-muted-foreground">{unit}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-6 text-xs leading-6 text-muted-foreground">按日均销量恒定、单批在途和缺货订单可补发估算。到货天数为 0 表示立即可用。新订单按整箱向上取整。</p>
      </div>
      {invalid.length ? <p role="alert" className="rounded-xl border p-6 text-sm">请检查{invalid.map(([k, label,, min, max]) => `「${label}」需为 ${min}–${max} ${k === "dailySales" ? "（最多两位小数）" : "的整数"}`).join("，")}</p> :
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#151b36] p-6 text-white sm:p-8">
            <div className="flex items-center gap-2 text-sm"><Boxes className="size-5 text-[#deff74]"/> 今天建议下单</div>
            <p aria-live="polite" className="my-6"><b className="font-mono text-4xl text-[#deff74]">{units}</b> 件　共 {cartons} 箱</p>
            <div aria-hidden className="flex h-3 overflow-hidden rounded bg-white/15">
              {segments.map(([label, n, color]) => <div key={label} className={color + " transition-all"} style={{ width: 100 * n / (total || 1) + "%" }}/>)}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs">
              {segments.map(([label, n, color]) => <span key={label} className="flex items-center gap-1"><i className={color + " size-2 rounded-full"}/>{label} {n}</span>)}
            </div>
            <p className="mt-6 border-t border-white/20 pt-4 text-sm leading-6">交期、周转和安全库存共 {horizon} 天，预计需求 {+(horizon * +data.dailySales).toFixed(2)} 件，期末结余 {+remaining.toFixed(2)} 件。</p>
          </div>
          <div role="status" className={`rounded-xl border p-5 text-sm leading-6 ${gap ? "border-orange-500/50 bg-orange-400/10" : "bg-card"}`}>
            {gap ? `新订单到货前最多缺 ${gap} 件。建议从订货量中调拨或加急这部分，避免重复采购。` : "按当前到货时间，预计新订单抵达前不会缺货。"}
            {+data.incoming > 0 && +data.arrival > horizon && " 在途货物晚于本周期，未抵扣。"}
          </div>
          <button onClick={exportPlan} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"><Download className="size-4"/> 导出补货计划 CSV</button>
        </div>}
    </div>
  )
}
