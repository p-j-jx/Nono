import assert from "node:assert/strict"
import test from "node:test"
import { planStock, promotion } from "../src/lib/planning.ts"
import { calculateUnitEconomics, countCharacters, parseTermList, simulatePromotion } from "../src/lib/market-tools.ts"
import { getProjectReadiness } from "../src/lib/project-readiness.ts"

const stock = { onHand: 180, dailySales: 12, incoming: 60, arrival: 8, lead: 18, safety: 7, cycle: 21, carton: 24 }

test("order rounds up to full cartons", () => {
  assert.deepEqual(planStock(stock), { horizon: 46, units: 312, cartons: 13, gap: 0, remaining: 0 })
  assert.equal(planStock({ ...stock, onHand: 179 }).units, 336)
})
test("a late shipment cannot cover the shortage before it arrives", () => {
  assert.equal(planStock({ ...stock, arrival: 17 }).gap, 24)
  assert.equal(planStock({ ...stock, arrival: 60 }).units, 384)
  assert.equal(planStock({ ...stock, arrival: 30, incoming: 800 }).units, 192)
})
test("no demand or immediate stock", () => {
  assert.equal(planStock({ ...stock, dailySales: 0 }).units, 0)
  assert.equal(planStock({ ...stock, arrival: 0, incoming: 500 }).units, 0)
})
test("promotional price rounds to cents, lift rounds up", () => {
  const r = promotion(49.90, 18.50, 20, 15)
  assert.equal(r.sale, 42.42)
  assert.equal(r.floor, 23.13)
  assert.equal(r.lift, 39)
  assert.equal(promotion(100, 80, 20, 10).lift, null)
  assert.equal(promotion(100, 80, 100, 0).floor, null)
})
test("mixed language listing counts Unicode characters and unique keywords", () => {
  assert.equal(countCharacters("红色🚲"), 3)
  assert.equal(parseTermList("USB，usb;红色").length, 2)
})
test("break-even ROAS excludes the entered advertising spend", () => {
  const r = calculateUnitEconomics({price:100, productCost:40, shipping:10, packaging:0, otherCosts:0, marketplaceFeePercent:15, adPercent:10, taxPercent:10})
  assert.equal(r.contribution, 15)
  assert.equal(r.breakEvenRoas, 4)
})
test("promotion simulation identifies target-margin and break-even discount limits", () => {
  const result = simulatePromotion({ price: 100, fixedCosts: 40, marketplaceFeePercent: 15, adPercent: 10, taxPercent: 0, discountPercent: 20, targetMarginPercent: 20 })
  assert.equal(result.current.salePrice, 80)
  assert.equal(result.current.contribution, 20)
  assert.equal(result.current.marginPercent, 25)
  assert.equal(result.targetDiscountLimit, 27.27272727272728)
  assert.equal(result.breakEvenDiscountLimit, 46.666666666666664)
})
test("project readiness adapts the required copy to the chosen sales channel", () => {
  const project = { id: "p1", platform: "tiktok", features: "", sellingPoints: "", specifications: "", targetCountry: "", targetAudience: "", useScenario: "", keywords: "" }
  const empty = getProjectReadiness(project, [])
  assert.equal(empty.score, 0)
  assert.equal(empty.next.key, "facts")
  const records = [
    { contentType: "title", content: "Product name", imageUrl: null },
    { contentType: "shortDesc", content: "Description", imageUrl: null },
  ]
  const withCopy = getProjectReadiness(project, records)
  assert.equal(withCopy.steps.find(step => step.key === "title").complete, true)
  assert.equal(withCopy.steps.find(step => step.key === "body").complete, true)
  assert.equal(withCopy.steps.find(step => step.key === "body").contentType, "adCopy")
  assert.equal(withCopy.score, 35)
})
import { forecast, sample, validPlan } from "../src/lib/campaign.ts"

test("campaign compares like periods and counts stock needed before delivery",()=>{
  const f=forecast(sample)
  assert.equal(f.price,42.42)
  assert.equal(f.first,10)
  assert.equal(f.series[10],-10)
  assert.equal(f.series[11],37)
  assert.equal(f.gap,10)
  assert.equal(f.units,216)
  assert.equal(f.lift,39)
  assert.ok(f.total<f.base)
  assert.ok(forecast({...sample,growth:String(f.lift)}).total>=f.base)
})
test("a late inbound cannot erase the earlier shortfall",()=>{
  const f=forecast({...sample,transit:"800",eta:"20",lead:"5"})
  assert.equal(f.units,144)
  assert.equal(f.gap,0)
  assert.equal(forecast({...sample,transit:"800",eta:"0"}).first,0)
  assert.equal(planStock({...stock,incoming:0,arrival:0}).gap,36)
})
test("reject incomplete or malformed snapshots and unreachable margins",()=>{
  assert.ok(validPlan(sample))
  for(const patch of [{price:""},{carton:"0"},{stock:"1.1"},{ads:"NaN"},{discount:"99"}]) assert.ok(!validPlan({...sample,...patch}))
  assert.equal(forecast({...sample,target:"85"}).floor,null)
})
