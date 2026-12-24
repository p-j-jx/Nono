"use client"

import { useState } from "react"
import { ChartNoAxesCombined, RotateCcw } from "lucide-react"
import { promotion } from "@/lib/planning"
import { Parcel } from "./parcel"

const defaults = ["49.90", "18.50", "20"]
const money = (value: number) => (value < -0.00499 ? "−" : "") + "$" + Math.abs(value).toFixed(2)

export function PriceBoard() {
  const [values, setValues] = useState(defaults)
  const [discount, setDiscount] = useState(15)
  const [price, cost, rate] = values.map(Number)
  const invalid = values.some(v => !/^\d{1,5}(\.\d{0,2})?$/.test(v)) || price < 0.01 || rate > 100
  const { profit, sale, lift, floor, margin } = promotion(price, cost, rate, discount)
  const loss = profit < -1e-8
  return (
    <section aria-label="促销试算" className="relative isolate scroll-mt-24 overflow-hidden rounded-[26px] bg-[#151b36] p-5 text-white shadow-[0_28px_55px_-25px_#11183b66] sm:p-7">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_84%_8%,#384993,transparent_49%)]" />
      <Parcel />
      <div className="flex items-center gap-2 text-sm font-semibold"><ChartNoAxesCombined className="size-5 text-[#dcff67]" /> 促销试算
        <button aria-label="恢复示例" title="恢复示例" className="rounded-full p-1.5 text-white/70 hover:bg-white/15" onClick={() => { setValues(defaults); setDiscount(15) }}><RotateCcw className="size-3.5"/></button>
      </div>
      <div className="relative mt-6 pb-5" aria-live="polite">
        <p className="text-xs text-slate-300">折后单件贡献利润 · USD</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono">
          <strong className={`tracking-[-.06em] ${loss ? "text-[#ffae93]" : "text-[#deff74]"} ${Math.abs(profit) > 999 ? "text-3xl" : "text-[clamp(2.4rem,4vw,3.6rem)]"}`}>{invalid ? "—" : money(profit)}</strong>
          <span className="rounded-md bg-white/10 px-2 py-1 text-sm">{!invalid && margin !== null ? margin.toFixed(1) + "%" : "—"}</span>
        </div>
      </div>
      <div className="relative grid grid-cols-3 gap-2 sm:gap-3">
        {["标价（USD）", "单件成本（USD）", "综合费率（%）"].map((label, i) =>
          <label key={label} className="min-w-0 rounded-xl border border-white/15 bg-white/6 px-2.5 py-2.5 text-xs text-slate-300 focus-within:border-[#deff74] sm:px-4">
            {label}
            <input inputMode="decimal" className="mt-1 block w-full font-mono text-lg font-semibold text-white focus:outline-none" value={values[i]} onChange={e => setValues(values.map((v, j) => i === j ? e.target.value : v))}/>
          </label>
        )}
      </div>
      <div className="mt-5 flex items-center justify-between text-sm">
        <label htmlFor="discount">降价 <b className="font-mono text-[#deff74]">{discount}%</b></label>
        <span className="text-slate-300">到手价 <b className="font-mono text-white">{invalid ? "—" : money(sale)}</b></span>
      </div>
      <input id="discount" type="range" min="0" max="70" value={discount} onChange={e => setDiscount(Number(e.target.value))} className="my-2 block h-5 w-full cursor-pointer accent-[#deff74]"/>
      <p className="border-t border-white/15 pt-3 text-sm leading-6" role="status">
        {invalid ? "请填写非负数，最多五位整数、两位小数。标价须大于 0，费率不超过 100%。" :
          <>保本价 <b className="font-mono">{floor === null ? "—" : money(floor)}</b>　·　{lift === null ? (loss ? "每售出一件都会亏损" : "当前折扣下利润为零") : lift === 0 ? "当前为原价销售" : <>总利润持平需多卖 <b className="text-[#deff74]">{lift}%</b></>}</>}
      </p>
      <p className="mt-2 text-xs leading-5 text-slate-300">示例可改。成本含采购和履约，综合费率按折后价计，销量增幅向上取整。</p>
    </section>
  )
}
