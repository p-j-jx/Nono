"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Boxes, ChartNoAxesCombined, Download, History, Save, SlidersHorizontal, RotateCcw, CircleAlert, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import { fields, forecast, invalid, keys, sample, validPlan, type Key, type Plan } from "@/lib/campaign"

type Snapshot = {data:Plan;saved:string}
const cache = "nono:campaign:demo:1"
const usd = (n:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n)
const tabs = ["活动推演","价格与成本","库存与交期","方案历史"]
const icons = [ChartNoAxesCombined,SlidersHorizontal,Boxes,History]
const btn = "inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition hover:border-primary disabled:opacity-50"
const blank = Object.fromEntries(keys.map(k=>[k,""])) as Plan
function resultsFile(name:string,p:Plan){
  const f=forecast(p)
  const rows = [["商品",/^[\s]*[=+@-]/.test(name)?"'"+name:name],["币种","USD"],
    ...keys.map(k=>[fields[k][0]+" ("+fields[k][1]+")",Number(p[k])]),
    ["活动成交价",f.price],["单件贡献",f.unit.toFixed(2)],["30天贡献（需求全部履约）",f.total.toFixed(2)],
    ["日常30天贡献",f.base.toFixed(2)],["首次缺货日",f.first||"无"],["整箱订货量（件）",f.units],["其中需提前到货（件）",f.gap],
    ["天数","未追加采购的库存余额"],...f.series.map((n,i)=>[i,n.toFixed(2)])]
  const a=document.createElement("a")
  a.href=URL.createObjectURL(new Blob(["\uFEFF",rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}))
  a.download=name+"-30天活动计划.csv"
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}

function Curve({p,f}:{p:Plan;f:ReturnType<typeof forecast>}){
  const [day,choose]=useState<number|null>(null)
  const normal=f.series.map((v,i)=>v+i*(f.demand- +p.daily))
  const low=Math.min(...f.series,0), high=Math.max(...normal,1)
  const x=(i:number)=>i*20
  const y=(v:number)=>12+148*(high-v)/(high-low)
  const line=(a:number[])=>a.map((n,i)=>x(i)+","+y(n)).join(" ")
  const d=day??(f.first||30)
  return <div className="mt-6 border-t border-white/15 pt-5">
    <div className="flex flex-wrap justify-between gap-2 text-xs"><b>库存走势 · 未追加采购</b><span className="text-slate-300">第 {d} 天　<span className="text-[#d6ff77]">● 活动 {+f.series[d].toFixed(1)}</span>　● 日常 {+normal[d].toFixed(1)}</span></div>
    <svg viewBox="0 0 600 176" preserveAspectRatio="none" className="mt-3 h-40 w-full cursor-crosshair sm:h-48" role="img" aria-label="30天库存对比，负数表示待补发数量"
      onPointerMove={e=>{const rect=e.currentTarget.getBoundingClientRect();choose(Math.max(0,Math.min(30,Math.round(30*(e.clientX-rect.left)/rect.width))))}} onPointerLeave={()=>choose(null)}>
      <defs><linearGradient id="stockFill" x2="0" y2="1"><stop stopColor="#ccfc6d" stopOpacity=".28"/><stop offset="1" stopColor="#ccfc6d" stopOpacity="0"/></linearGradient></defs>
      {[0,5,10,15,20,25,30].map(i=><path key={i} d={`M${x(i)} 0v170`} stroke="#ffffff18"/>)}
      <polygon points={"0,170 "+line(f.series)+" 600,170"} fill="url(#stockFill)"/>
      <path d={`M0 ${y(0)}h600`} stroke="#ffa283" strokeDasharray="4 5"/>
      <polyline points={line(normal)} fill="none" stroke="#b6c6fa" strokeDasharray="6 5" strokeWidth="2"/>
      <polyline points={line(f.series)} fill="none" stroke="#d6ff77" strokeWidth="3" strokeLinejoin="round"/>
      <path d={`M${x(d)} 0v170`} stroke="white" opacity=".45"/>
      <circle cx={x(d)} cy={y(f.series[d])} r="6" fill="#d6ff77" stroke="#162346" strokeWidth="3"/>
    </svg>
    <div className="flex justify-between text-[11px] text-slate-300">{[0,5,10,15,20,25,30].map(i=><span key={i}>{i?i+" 天":"今天"}</span>)}</div>
    <p className="mt-4 text-xs leading-5 text-slate-300">橙色虚线为零库存。按固定日销估算，负数表示待补发需求，库存按当日收货前统计，填 0 天则计入现货。</p>
  </div>
}

export function ProductOperationsHub({projectId,name,priceRange}:{projectId?:string;name:string;priceRange?:string|null}){
  const endpoint=projectId?"/api/projects/"+encodeURIComponent(projectId)+"/plans":""
  const initial=projectId?blank:sample
  const [p,set]=useState(initial)
  const [tab,go]=useState(projectId?1:0)
  const [history,saveHistory]=useState<Snapshot[]>([])
  const [busy,wait]=useState(true)
  const [error,fail]=useState(false)
  useEffect(()=>{
    let alive=true
    async function load(){
      try{
        const response=endpoint?await fetch(endpoint):null
        if(response && !response.ok) throw Error()
        const rows:Snapshot[]=response?await response.json():JSON.parse(localStorage.getItem(cache)||"[]")
        if(!alive)return
        const items=rows.filter(row=>validPlan(row.data)&&typeof row.saved==="string")
        saveHistory(items)
        if(items.length){set(items[0].data);go(0)}
      }catch{if(alive)fail(true)}
      finally{if(alive)wait(false)}
    }
    load()
    return ()=>{alive=false}
  },[endpoint])
  async function save(){
    wait(true)
    try{
      let rows=[{data:p,saved:new Date().toISOString()},...history].slice(0,20)
      if(endpoint){
        const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)})
        if(!res.ok) throw Error()
        rows=await res.json()
      }else localStorage.setItem(cache,JSON.stringify(rows))
      saveHistory(rows);fail(false);toast.success(endpoint?"方案已保存至商品项目":"方案已保存在此浏览器")
    }catch{toast.error("保存失败，请先导出 CSV 备份")}
    finally{wait(false)}
  }
  const bad=invalid(p)
  const f=bad.length?null:forecast(p)
  const group=(list:Key[])=><div className="grid grid-cols-2 gap-4 sm:grid-cols-3">{list.map(k=>{
    const [label,unit,min,max]=fields[k]
    return <label key={k} className="min-w-0 text-sm">{label}
      <span className="mt-2 flex items-center rounded-lg border bg-background px-3 focus-within:border-primary">
      <input aria-label={label} className="h-10 w-full min-w-0 bg-transparent font-mono outline-none" type="number" min={min} max={max} step="any" value={p[k]} onChange={e=>set({...p,[k]:e.target.value})}/>
      <small className="text-muted-foreground">{unit}</small></span>
      {bad.includes(k)&&<small className="text-amber-700 dark:text-amber-400">{min}–{max} {["price","cost","freight","fee","ads","target","daily"].includes(k)?"最多两位小数":"整数"}</small>}
    </label>
  })}</div>
  return <section className="min-w-0 space-y-5" id="features">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-1 rounded-xl border bg-card p-1">{tabs.map((label,i)=>{
        const Icon=icons[i]
        return <button key={label} onClick={()=>go(i)} aria-pressed={tab===i} className={"flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm "+(tab===i?"bg-foreground text-background":"text-muted-foreground hover:bg-muted")}><Icon className="hidden size-4 sm:block"/>{label}</button>
      })}</div>
      <div className="flex flex-wrap gap-2">
        <button className={btn} disabled={busy} onClick={()=>{set(initial);go(projectId?1:0)}}><RotateCcw size={15}/>{projectId?"新方案":"恢复示例"}</button>
        <button className={btn} disabled={!f||busy} onClick={()=>resultsFile(name,p)}><Download size={15}/>导出 CSV</button>
        <button className={btn+" bg-primary text-primary-foreground"} disabled={!f||busy} onClick={save}><Save size={15}/>{projectId?"保存到项目":"保存方案"}</button>
      </div>
    </div>
    {error&&<p role="alert">历史加载失败，请刷新重试。可先导出本次测算。</p>}
    <fieldset disabled={busy} className="min-w-0">
    {tab===3?<div className="rounded-2xl border bg-card p-5">
      <h3 className="mb-4 font-bold">{projectId?"当前项目":"本浏览器"} · 最近 20 份方案</h3>
      {!history.length&&<p>还没有方案。完成试算后，点上方保存即可在这里比较。</p>}
      {history.map(({saved,data},i)=>{
        const result=forecast(data)
        return <button className="flex w-full flex-wrap items-center justify-between gap-3 border-t py-4 text-left text-sm hover:text-primary" key={i} onClick={()=>{set(data);go(0)}}>
          <span>{new Date(saved).toLocaleString("zh-CN")}</span><span>降价 {data.discount}% · 增长 {data.growth}%</span><b>{usd(result.total)} · 补 {result.units} 件</b><span>载入 →</span>
        </button>
      })}
    </div>:<>
      {tab!==0&&<div className="mb-5 space-y-5 rounded-2xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">{tab===1?"金额统一使用 USD，费率按成交价计算。请使用实际账单，未计入的退货和仓储费会影响结果。":"到货天数填 0 表示立即可用。新订单按整箱采购，活动为期 30 天。"}</p>
        {tab===1&&priceRange&&<p className="text-sm">项目原始价格范围为 {priceRange}，请核对币种并填入实际美元售价。</p>}
        {group(tab===1?["price","cost","freight","fee","ads","target","discount","growth"]:["daily","stock","transit","eta","lead","carton"])}
        <button className={btn} onClick={()=>go(tab===1?2:0)}>{tab===1?"下一步 · 库存与交期":"返回活动推演"}<ArrowRight size={16}/></button>
      </div>}
      {!f?<p className="rounded-xl border p-5 text-sm leading-7">还需填写或修正 {bad.map(k=>fields[k][0]).join("、")}。<button className="text-primary underline" onClick={()=>go(keys.indexOf(bad[0])<8?1:2)}>去填写</button></p>:
      <div className="grid items-stretch gap-5 lg:grid-cols-[1.45fr_1fr]">
        <div className="min-w-0 rounded-[22px] bg-[radial-gradient(ellipse_at_top_right,#35458e,#121e40_65%)] p-5 text-white shadow-lg sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-200"><span>30 天预计贡献利润 · USD</span><span className="rounded-full border border-white/20 px-3 py-1 text-xs">按全部需求履约</span></div>
          <div className="mt-3 flex flex-wrap items-end gap-3" aria-live="polite">
            <strong className="break-all text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">{usd(f.total)}</strong>
            <span className={"mb-1 text-sm "+(f.total>=f.base?"text-[#dcff82]":"text-[#ffb69d]")}>较日常 {f.total>=f.base?"+":""}{usd(f.total-f.base)}</span>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2">{[["活动售价",usd(f.price)],["单件贡献",usd(f.unit)],["贡献率",f.margin.toFixed(1)+"%"]].map(([l,v])=><div key={l}><p className="text-xs text-slate-300">{l}</p><b className="mt-1 block break-all text-lg tabular-nums sm:text-xl">{v}</b></div>)}</div>
          <Curve f={f} p={p}/>
        </div>
        <div className="rounded-[22px] border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between"><h2 className="text-lg font-bold">模拟这场活动</h2><button className="text-xs font-semibold text-primary" onClick={()=>go(1)}>调整成本 ↗</button></div>
          {(["discount","growth"] as const).map(k=><label key={k} className="mt-4 block text-sm">
            <span className="flex justify-between">{fields[k][0]}<b className="font-mono text-base text-primary">{p[k]}%</b></span>
            <input aria-label={fields[k][0]+"滑块"} className="mt-2 w-full cursor-pointer accent-primary" type="range" max={fields[k][3]} value={p[k]} onChange={e=>set({...p,[k]:e.target.value})}/>
          </label>)}
          <div className="mt-4 space-y-4 border-t pt-4 text-sm leading-6">
            <Advice ok={f.unit>0&&f.total>=f.base&&f.margin>=+p.target} title={f.unit<=0?"单件没有盈利空间":f.total<f.base?"活动利润低于日常":f.margin<+p.target?"低于目标贡献率":"利润达到预期"}>
              {f.floor===null?"费率过高，请核对成本。":"要达到 "+p.target+"% 贡献率，成交价至少 "+usd(f.floor)+"。"}
              {f.lift!==null&&+p.daily>0&&<>销量需增长 {f.lift}% 才能追平日常利润。{f.lift>+p.growth&&f.lift<=500&&<button className="font-semibold text-primary" onClick={()=>set({...p,growth:String(f.lift)})}>试算 {f.lift}% →</button>}</>}
            </Advice>
            <Advice ok={!f.first} title={f.first?"预计第 "+f.first+" 天缺货":"本期库存足够"}>
              预计每天售出 {+f.demand.toFixed(2)} 件。{f.first?`建议补 ${f.boxes} 箱（${f.units} 件），其中 ${f.gap} 件需在常规交期前到货。`:"按当前到货计划无需追加采购。"}
              <button className="font-semibold text-primary" onClick={()=>go(2)}>调整库存 →</button>
            </Advice>
          </div>
        </div>
      </div>}
    </>}
    </fieldset>
  </section>
}

function Advice({ok,title,children}:{ok:boolean;title:string;children:React.ReactNode}){
  const Icon=ok?CheckCircle2:CircleAlert
  return <div className="flex gap-3"><Icon className={"mt-1 size-4 shrink-0 "+(ok?"text-emerald-600":"text-orange-500")}/><div><h3 className="font-semibold">{title}</h3><div className="mt-1 text-muted-foreground">{children}</div></div></div>
}
