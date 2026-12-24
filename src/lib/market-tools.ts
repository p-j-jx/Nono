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
