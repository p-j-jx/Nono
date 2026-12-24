export const fields = {
  price: ["日常售价", "$", 0.01, 999999], cost: ["采购成本", "$", 0, 999999],
  freight: ["物流与包装", "$", 0, 999999], fee: ["佣金及税费", "%", 0, 100],
  ads: ["广告占比", "%", 0, 100], target: ["目标贡献率", "%", 0, 100],
  discount: ["降价幅度", "%", 0, 90], growth: ["预计销量增长", "%", 0, 500],
  daily: ["平日日销", "件", 0, 100000], stock: ["可售库存", "件", 0, 10000000],
  transit: ["在途数量", "件", 0, 10000000], eta: ["在途到货", "天", 0, 365],
  lead: ["采购交期", "天", 0, 365], carton: ["每箱数量", "件", 1, 100000],
} as const
export type Key = keyof typeof fields
export type Plan = Record<Key,string>
export const keys = Object.keys(fields) as Key[]
export const sample: Plan = {price:"49.90",cost:"14",freight:"4.5",fee:"15",ads:"5",target:"30",discount:"15",growth:"30",daily:"10",stock:"120",transit:"60",eta:"10",lead:"14",carton:"24"}
export function invalid(p:Plan){
  return keys.filter(k=>{
    const [, ,min,max]=fields[k]
    return typeof p[k]!=="string" || !(["cost","freight","price","fee","ads","target","daily"].includes(k)?/^\d{1,8}(\.\d{1,2})?$/:/^\d{1,8}$/).test(p[k]) || +p[k]<min || +p[k]>max
  })
}
export function validPlan(p:unknown):p is Plan {
  return !!p && typeof p==="object" && Object.keys(p).length===keys.length && invalid(p as Plan).length===0
}

// A 30-day sale starts today. Receipts are available after n days of demand.
export function forecast(p:Plan){
  const net = 1-(+p.fee + +p.ads)/100
  const fixed = +p.cost + +p.freight
  const price = Math.round(Math.round(+p.price*100)*(100- +p.discount)/100)/100
  const unit = price*net-fixed
  const normal = +p.price*net-fixed
  const base = normal*30*+p.daily
  const demand = +p.daily*(1+ +p.growth/100)
  const total = demand*30*unit
  const lift = normal>0 && unit>0 ? Math.ceil((normal/unit-1)*100-1e-8):null
  const floor = net>+p.target/100 ? Math.max(.01,Math.ceil(fixed*100/(net- +p.target/100)-1e-8)/100):null
  const available = (day:number)=>+p.stock+(day>=+p.eta ? +p.transit : 0)
  const series = Array.from({length:31},(_,day)=>available(Math.max(0,day-1))-day*demand)
  const before = series.slice(1)
  const gap = Math.max(0,Math.ceil(-Math.min(0,...before.slice(0,+p.lead))-1e-8))
  const boxes = Math.max(0,Math.ceil(-Math.min(0,...before)/+p.carton-1e-8))
  const first = before.findIndex(x=>x< -1e-8)+1
  return {price,unit,normal,base,total,lift,floor,demand,series,first,gap,boxes,units:boxes*+p.carton,margin:unit/price*100}
}
