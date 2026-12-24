export type UnitEconomicsInput = {
  price: number
  productCost: number
  shipping: number
  packaging: number
  otherCosts: number
  marketplaceFeePercent: number
  adPercent: number
  taxPercent: number
}

export type PromotionInput = {
  price: number
  fixedCosts: number
  marketplaceFeePercent: number
  adPercent: number
  taxPercent: number
  discountPercent: number
  targetMarginPercent: number
}

export function simulatePromotion(input: PromotionInput) {
  const price = Number.isFinite(input.price) ? Math.max(0, input.price) : 0
  const fixedCosts = Number.isFinite(input.fixedCosts) ? Math.max(0, input.fixedCosts) : 0
  const fees = [input.marketplaceFeePercent, input.adPercent, input.taxPercent]
    .reduce((total, value) => total + (Number.isFinite(value) ? Math.max(0, value) : 0), 0) / 100
  const target = (Number.isFinite(input.targetMarginPercent) ? Math.max(0, input.targetMarginPercent) : 0) / 100
  const quote = (discountPercent: number) => {
    const discount = Math.max(0, Math.min(100, Number.isFinite(discountPercent) ? discountPercent : 0))
    const salePrice = price * (1 - discount / 100)
    const contribution = salePrice * (1 - fees) - fixedCosts
    return { discountPercent: discount, salePrice, contribution, marginPercent: salePrice > 0 ? contribution / salePrice * 100 : 0 }
  }
  const denominator = 1 - fees - target
  const targetDiscountLimit = denominator > 0 && price > 0
    ? (1 - fixedCosts / (price * denominator)) * 100
    : -Infinity
  const breakEvenDiscountLimit = fees < 1 && price > 0
    ? (1 - fixedCosts / (price * (1 - fees))) * 100
    : -Infinity
  return {
    current: quote(input.discountPercent),
    atFullPrice: quote(0),
    atTenPercent: quote(10),
    atFifteenPercent: quote(15),
    targetDiscountLimit,
    breakEvenDiscountLimit,
  }
}

export function calculateUnitEconomics(input: UnitEconomicsInput) {
  const nonNegative = (value: number) => Number.isFinite(value) && value > 0 ? value : 0
  const percent = (value: number) => Math.min(100, nonNegative(value)) / 100
  const price = nonNegative(input.price)
  const fixedCosts = nonNegative(input.productCost) + nonNegative(input.shipping) + nonNegative(input.packaging) + nonNegative(input.otherCosts)
  const marketplaceFeePercent = percent(input.marketplaceFeePercent)
  const adPercent = percent(input.adPercent)
  const taxPercent = percent(input.taxPercent)
  const feeAmount = price * marketplaceFeePercent
  const adsAmount = price * adPercent
  const taxAmount = price * taxPercent
  const contribution = price - fixedCosts - feeAmount - adsAmount - taxAmount
  const margin = price > 0 ? contribution / price * 100 : 0
  const variableRate = marketplaceFeePercent + adPercent + taxPercent
  const breakEvenPrice = variableRate < 1 ? fixedCosts / (1 - variableRate) : Infinity
  const contributionBeforeAds = price * (1 - marketplaceFeePercent - taxPercent) - fixedCosts
  const breakEvenRoas = contributionBeforeAds > 0 ? price / contributionBeforeAds : null

  return {
    price,
    fixedCosts,
    feeAmount,
    adsAmount,
    taxAmount,
    contribution,
    margin,
    breakEvenPrice,
    breakEvenRoas,
  }
}

export function countCharacters(value: string) {
  return Array.from(value).length
}

export function parseTermList(value: string) {
  const terms = value.split(/[\n,，;；]+/).map(term => term.trim()).filter(Boolean)
  return [...new Map(terms.map(term => [term.toLowerCase(), term])).values()]
}

export function evaluateTextCoverage(text: string, terms: string[]) {
  const normalizedText = text.toLowerCase()
  const matched = terms.filter((term) => normalizedText.includes(term.toLowerCase()))
  return { matched, missing: terms.filter((term) => !normalizedText.includes(term.toLowerCase())) }
}
