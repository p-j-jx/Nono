/**
 * Cross-border e-commerce profit & pricing engine — pure math, zero latency.
 */

export type CurrencyCode = "USD" | "EUR" | "GBP" | "JPY" | "CAD" | "AUD"

export type CurrencyInfo = {
  code: CurrencyCode
  symbol: string
  label: string
  defaultRateToCny: number
}

export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  USD: { code: "USD", symbol: "$", label: "美元 (USD)", defaultRateToCny: 7.25 },
  EUR: { code: "EUR", symbol: "€", label: "欧元 (EUR)", defaultRateToCny: 7.85 },
  GBP: { code: "GBP", symbol: "£", label: "英镑 (GBP)", defaultRateToCny: 9.15 },
  JPY: { code: "JPY", symbol: "¥", label: "日元 (JPY)", defaultRateToCny: 0.048 },
  CAD: { code: "CAD", symbol: "C$", label: "加元 (CAD)", defaultRateToCny: 5.25 },
  AUD: { code: "AUD", symbol: "A$", label: "澳元 (AUD)", defaultRateToCny: 4.75 },
}

export type PlatformPreset = {
  id: string
  label: string
  defaultReferralPct: number
  defaultFulfillmentFee: number
  defaultAcosPct: number
  defaultReturnPct: number
  defaultPaymentFeePct: number
  note: string
}

export const PLATFORM_PRESETS: PlatformPreset[] = [
  {
    id: "amazon",
    label: "Amazon FBA",
    defaultReferralPct: 15,
    defaultFulfillmentFee: 4.75,
    defaultAcosPct: 12,
    defaultReturnPct: 5,
    defaultPaymentFeePct: 0,
    note: "标准品类 15% 佣金 + FBA 配送费",
  },
  {
    id: "shopify",
    label: "Shopify 独立站",
    defaultReferralPct: 0,
    defaultFulfillmentFee: 5.5,
    defaultAcosPct: 22,
    defaultReturnPct: 4,
    defaultPaymentFeePct: 2.9,
    note: "2.9% 支付通道费 + 社媒广告投放",
  },
  {
    id: "tiktok",
    label: "TikTok Shop",
    defaultReferralPct: 6,
    defaultFulfillmentFee: 4.5,
    defaultAcosPct: 15,
    defaultReturnPct: 6,
    defaultPaymentFeePct: 0,
    note: "低平台佣金 + 达人分佣/投流成本",
  },
  {
    id: "walmart",
    label: "Walmart",
    defaultReferralPct: 15,
    defaultFulfillmentFee: 4.95,
    defaultAcosPct: 10,
    defaultReturnPct: 5,
    defaultPaymentFeePct: 0,
    note: "WFS 配送费 + 15% 类目佣金",
  },
  {
    id: "ebay",
    label: "eBay",
    defaultReferralPct: 13.25,
    defaultFulfillmentFee: 5.0,
    defaultAcosPct: 8,
    defaultReturnPct: 4,
    defaultPaymentFeePct: 0,
    note: "标准成交费约 13.25%",
  },
]

export type ProfitInput = {
  currency: CurrencyCode
  exchangeRate: number // 1 foreign unit = X CNY
  sellingPrice: number // in foreign currency
  purchaseCostCny: number // product factory cost in CNY
  firstMileShippingCny: number // headhaul shipping per unit in CNY
  fulfillmentFee: number // FBA / last-mile fee in foreign currency
  referralFeePct: number // platform commission %
  paymentFeePct: number // Stripe / PayPal fee %
  acosPct: number // ad spend as % of revenue (TACoS)
  returnRatePct: number // refund / loss rate %
  vatOrTaxPct: number // VAT / customs duty % on revenue
  otherFixedCost: number // packaging / storage per unit in foreign currency
}

export type ProfitResult = {
  revenue: number
  purchaseCostForeign: number
  firstMileForeign: number
  fulfillmentFee: number
  referralFee: number
  paymentFee: number
  adSpend: number
  returnLoss: number
  taxCost: number
  otherFixedCost: number
  totalCostForeign: number
  netProfitForeign: number
  netProfitCny: number
  netMarginPct: number
  roiPct: number
  breakEvenPrice: number
  breakEvenAcosPct: number
  variableRatePct: number
  fixedCostForeign: number
}

export function calculateProfit(input: ProfitInput): ProfitResult {
  const rate = Math.max(input.exchangeRate, 0.0001)
  const revenue = Math.max(input.sellingPrice, 0)

  const purchaseCostForeign = Math.max(input.purchaseCostCny, 0) / rate
  const firstMileForeign = Math.max(input.firstMileShippingCny, 0) / rate
  const fulfillmentFee = Math.max(input.fulfillmentFee, 0)
  const otherFixedCost = Math.max(input.otherFixedCost, 0)

  const referralFee = revenue * (Math.max(input.referralFeePct, 0) / 100)
  const paymentFee = revenue * (Math.max(input.paymentFeePct, 0) / 100)
  const adSpend = revenue * (Math.max(input.acosPct, 0) / 100)
  const returnLoss = revenue * (Math.max(input.returnRatePct, 0) / 100)
  const taxCost = revenue * (Math.max(input.vatOrTaxPct, 0) / 100)

  const fixedCostForeign =
    purchaseCostForeign + firstMileForeign + fulfillmentFee + otherFixedCost
  const variableRatePct =
    Math.max(input.referralFeePct, 0) +
    Math.max(input.paymentFeePct, 0) +
    Math.max(input.acosPct, 0) +
    Math.max(input.returnRatePct, 0) +
    Math.max(input.vatOrTaxPct, 0)

  const totalCostForeign =
    fixedCostForeign + referralFee + paymentFee + adSpend + returnLoss + taxCost

  const netProfitForeign = revenue - totalCostForeign
  const netProfitCny = netProfitForeign * rate
  const netMarginPct = revenue > 0 ? (netProfitForeign / revenue) * 100 : 0

  // ROI = Net Profit / Capital Invested (Purchase + First-mile)
  const investedForeign = purchaseCostForeign + firstMileForeign
  const roiPct =
    investedForeign > 0 ? (netProfitForeign / investedForeign) * 100 : 0

  const contributionRatio = 1 - variableRatePct / 100
  const breakEvenPrice =
    contributionRatio > 0.01 ? fixedCostForeign / contributionRatio : 0

  // Break-even ACOS = netMarginPct + acosPct (max ad spend % before losing money)
  const breakEvenAcosPct = Math.max(netMarginPct + Math.max(input.acosPct, 0), 0)

  return {
    revenue,
    purchaseCostForeign,
    firstMileForeign,
    fulfillmentFee,
    referralFee,
    paymentFee,
    adSpend,
    returnLoss,
    taxCost,
    otherFixedCost,
    totalCostForeign,
    netProfitForeign,
    netProfitCny,
    netMarginPct,
    roiPct,
    breakEvenPrice,
    breakEvenAcosPct,
    variableRatePct,
    fixedCostForeign,
  }
}

/**
 * Reverse-calculates the required selling price to achieve a desired net profit margin %.
 */
export function calculateRecommendedPrice(
  input: ProfitInput,
  targetMarginPct: number
): number | null {
  const result = calculateProfit(input)
  const denom = 1 - (result.variableRatePct + targetMarginPct) / 100
  if (denom <= 0.01) return null
  return result.fixedCostForeign / denom
}

/**
 * Generates a sensitivity ladder across -20%, -10%, current, +10%, +20% prices.
 */
export function buildPriceLadder(input: ProfitInput) {
  const factors = [0.8, 0.9, 1.0, 1.1, 1.2]
  return factors.map((factor) => {
    const price = Number((input.sellingPrice * factor).toFixed(2))
    const res = calculateProfit({ ...input, sellingPrice: price })
    return {
      factor,
      label:
        factor === 1
          ? "当前定价"
          : `${factor > 1 ? "+" : ""}${Math.round((factor - 1) * 100)}%`,
      price,
      netProfitForeign: res.netProfitForeign,
      netProfitCny: res.netProfitCny,
      netMarginPct: res.netMarginPct,
      roiPct: res.roiPct,
    }
  })
}
