import test from "node:test"
import assert from "node:assert/strict"
import { demos, economics, parseAds, validate } from "../src/lib/studio.ts"

test("CNY costs, return provision and target price rounded up to cents",()=>{
 const p=demos[0],f=economics(p)
 assert.equal(f.profit.toFixed(2),"7.69")
 assert.equal(f.target,29.54)
 assert.ok(economics({...p,price:f.target}).margin>=25)
 assert.ok(economics({...p,price:f.target-.01}).margin<25)
 assert.equal(economics({...p,target:75}).target,null)
})
test("dimensional weight and full carton demand with delayed receipt",()=>{
 const p=demos[0],f=economics(p)
 assert.equal(f.freight,16)
 assert.equal(f.gap,60)
 assert.equal(f.units,240)
 assert.equal(economics({...p,transit:300,eta:12}).gap,40)
 assert.equal(economics({...p,transit:300,eta:30}).units,240)
 assert.equal(economics({...p,transit:300,eta:0}).units,0)
 assert.equal(economics({...p,daily:12}).units,288)
})
test("reject invalid inputs",()=>{
 for(const p of demos)assert.equal(validate(p),"")
 for(const change of [{fx:0},{stock:.5},{fee:99},{carton:0},{price:NaN},{sku:" "}])assert.ok(validate({...demos[0],...change}))
})
test("quoted CSV, merged terms, localized tab export and malformed money",()=>{
 assert.deepEqual(parseAds('\uFEFFCustomer Search Term,Spend,7 Day Total Sales\r\n"Tea, Cup",$3,"1,000.20"\r\n"tea, cup",4,0'),[{word:"tea, cup",cost:7,revenue:1000.2}])
 assert.equal(parseAds("搜索词\t花费\t销售额\n灯\t2\t0")[0].cost,2)
 assert.throws(()=>parseAds("搜索词,花费,销售额\n灯,€,1"))
 assert.throws(()=>parseAds("搜索词,花费,销售额\n灯,1,"))
})
