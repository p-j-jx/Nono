import assert from "node:assert/strict"
import test from "node:test"
import { planStock, promotion } from "../src/lib/planning.ts"
import { calculateUnitEconomics, countCharacters, parseTermList, simulatePromotion } from "../src/lib/market-tools.ts"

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
