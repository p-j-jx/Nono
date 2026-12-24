import test from "node:test"
import assert from "node:assert/strict"

import {
  calculateProfit,
  calculateRecommendedPrice,
} from "../src/lib/profit-calculator.ts"
import {
  evaluateFbaTier,
  calculateFreightAndCartons,
} from "../src/lib/logistics-calculator.ts"
import {
  analyzeAdsReport,
  SAMPLE_ADS_CSV,
} from "../src/lib/ads-analyzer.ts"
import {
  optimizeAmazonSearchTerms,
  scanSensitiveTerms,
  utf8ByteLength,
} from "../src/lib/keyword-tools.ts"
import {
  encryptSecret,
  decryptSecret,
  isEncryptedSecret,
} from "../src/lib/crypto.ts"
import {
  parseCsvLine,
  splitCsvLines,
  escapeCsvCell,
} from "../src/lib/csv-utils.ts"

test("profit calculator: net profit, break-even, and reverse target margin pricing", () => {
  const input = {
    currency: "USD",
    exchangeRate: 7.25,
    sellingPrice: 39.99,
    purchaseCostCny: 48,
    firstMileShippingCny: 18,
    fulfillmentFee: 4.95,
    referralFeePct: 15,
    paymentFeePct: 0,
    acosPct: 12,
    returnRatePct: 5,
    vatOrTaxPct: 0,
    otherFixedCost: 0.5,
  }

  const res = calculateProfit(input)
  assert.ok(res.netProfitForeign > 10, "expected healthy positive net profit")
  assert.ok(res.netMarginPct > 25, "expected net margin > 25%")
  assert.ok(res.breakEvenPrice > 0 && res.breakEvenPrice < input.sellingPrice)

  // Reverse recommended price for 25% margin should yield ~25% when plugged back in
  const recPrice = calculateRecommendedPrice(input, 25)
  assert.ok(recPrice !== null && recPrice > 0)
  const verified = calculateProfit({ ...input, sellingPrice: recPrice })
  assert.ok(Math.abs(verified.netMarginPct - 25) < 0.05)
})

test("FBA logistics calculator: size tiering, volumetric weight & 50 lb warning", () => {
  const standard = evaluateFbaTier({
    unitSystem: "metric",
    itemLength: 22,
    itemWidth: 18,
    itemHeight: 9,
    itemWeight: 0.45,
    cartonLength: 56,
    cartonWidth: 46,
    cartonHeight: 38,
    unitsPerCarton: 24,
    cartonTareWeight: 0.8,
    totalCartons: 10,
  })
  assert.equal(standard.tierCode, "large_standard")
  assert.ok(standard.estimatedFbaFeeUsd > 3 && standard.estimatedFbaFeeUsd < 10)

  const overweightFreight = calculateFreightAndCartons({
    unitSystem: "metric",
    itemLength: 22,
    itemWidth: 18,
    itemHeight: 9,
    itemWeight: 1.2,
    cartonLength: 70,
    cartonWidth: 50,
    cartonHeight: 40,
    unitsPerCarton: 25,
    cartonTareWeight: 1,
    totalCartons: 5,
  })
  assert.ok(overweightFreight.cartonActualKg > 22.7)
  assert.ok(
    overweightFreight.warnings.some((w) => w.includes("50 lb")),
    "expected 50 lb overweight warning"
  )
  assert.ok(
    overweightFreight.warnings.some((w) => w.includes("63.5 cm")),
    "expected 63.5 cm oversize warning"
  )
})

test("Amazon Ads CSV analyzer: detects bleeders, winners, and wasted spend", () => {
  const result = analyzeAdsReport(SAMPLE_ADS_CSV, {
    targetAcosPct: 25,
    bleedSpendThreshold: 20,
    minWinnerOrders: 2,
  })
  assert.equal(result.error, undefined)
  assert.equal(result.rows.length, 18)
  assert.ok(result.summary.bleederCount >= 5, "should identify zero-order bleeders")
  assert.ok(result.summary.winnerCount >= 5, "should identify low-ACOS winners")
  assert.ok(result.summary.wastedSpend > 200, "should sum wasted bleeder spend")
})

test("keyword tools: 250-byte UTF-8 deduplication and EPA/FDA compliance scanner", () => {
  const st = optimizeAmazonSearchTerms(
    "wireless earbuds, bluetooth headphones, best cheap free shipping, wireless earbuds, workout gym running",
    "Wireless Bluetooth Headphones",
    249
  )
  assert.ok(st.byteLength <= 249)
  assert.equal(utf8ByteLength(st.optimized), st.byteLength)
  assert.ok(!st.keptWords.includes("wireless"), "should exclude title word")
  assert.ok(!st.keptWords.includes("cheap"), "should strip banned promotional word")
  assert.ok(st.keptWords.includes("earbuds"))

  const hits = scanSensitiveTerms(
    "Our best antibacterial UV sterilizer kills bacteria 100% guaranteed!"
  )
  assert.ok(hits.some((h) => h.category === "medical"))
  assert.ok(hits.some((h) => h.category === "superlative"))
})

test("crypto: AES-256-GCM round-trip encryption & legacy plaintext compatibility", () => {
  process.env.AUTH_SECRET = "test-secret-key-for-ci-unit-testing-32bytes"
  const raw = "sk-live-test-key-1234567890"
  const enc = encryptSecret(raw)
  assert.ok(isEncryptedSecret(enc), "encrypted output must carry enc:v1: prefix")
  assert.notEqual(enc, raw)
  assert.equal(decryptSecret(enc), raw)

  // Legacy plaintext compatibility
  assert.equal(decryptSecret("sk-legacy-plaintext"), "sk-legacy-plaintext")
})

test("csv-utils: RFC 4180 quoted commas, escaped quotes, BOM & CRLF handling", () => {
  const sample =
    '\uFEFF商品名称,目标平台,语言,产品特点,核心卖点\r\n"Headphones, Pro ""Max""",amazon,en,"ANC, 40H Battery",Fast Charge\r\nYoga Set,shopify,zh,高弹面料,轻盈透气'
  const lines = splitCsvLines(sample)
  assert.equal(lines.length, 3)

  const row1 = parseCsvLine(lines[1])
  assert.equal(row1[0], 'Headphones, Pro "Max"')
  assert.equal(row1[1], "amazon")
  assert.equal(row1[3], "ANC, 40H Battery")

  assert.equal(escapeCsvCell('A, "B"'), '"A, ""B"""')
  assert.equal(escapeCsvCell("plain"), "plain")
})
