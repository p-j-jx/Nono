/**
 * Amazon FBA Size Tier, Dimensional Weight & Carton/Container Calculator.
 * Pure deterministic math — zero latency, zero AI quota consumed.
 */

export type UnitSystem = "metric" | "imperial"

export type LogisticsInput = {
  unitSystem: UnitSystem
  // Single unit dimensions & weight (cm/kg in metric, inch/lb in imperial)
  itemLength: number
  itemWidth: number
  itemHeight: number
  itemWeight: number
  // Master carton info
  cartonLength: number
  cartonWidth: number
  cartonHeight: number
  unitsPerCarton: number
  cartonTareWeight: number // empty carton weight (kg or lb)
  totalCartons: number
}

export type FbaTierResult = {
  tierName: string
  tierCode: "small_standard" | "large_standard" | "large_bulky" | "extra_large"
  estimatedFbaFeeUsd: number
  shippingWeightLb: number
  dimWeightLb: number
  actualWeightLb: number
  longestIn: number
  medianIn: number
  shortestIn: number
  lengthPlusGirthIn: number
}

export type FreightResult = {
  cartonCbm: number
  totalCbm: number
  cartonActualKg: number
  cartonExpressVolKg: number // L*W*H / 5000
  cartonAirVolKg: number // L*W*H / 6000
  cartonExpressChargeKg: number
  cartonAirChargeKg: number
  totalActualKg: number
  totalExpressChargeKg: number
  totalAirChargeKg: number
  isExpressVolumetric: boolean
  isAirVolumetric: boolean
  warnings: string[]
  containers: {
    gp20: number
    gp40: number
    hq40: number
  }
}

const CM_PER_INCH = 2.54
const LB_PER_KG = 2.20462262

export function evaluateFbaTier(input: LogisticsInput): FbaTierResult {
  const toInch = (v: number) =>
    input.unitSystem === "metric" ? v / CM_PER_INCH : v
  const toLb = (v: number) =>
    input.unitSystem === "metric" ? v * LB_PER_KG : v

  const dimsIn = [
    Math.max(toInch(input.itemLength), 0),
    Math.max(toInch(input.itemWidth), 0),
    Math.max(toInch(input.itemHeight), 0),
  ].sort((a, b) => b - a)

  const [longestIn, medianIn, shortestIn] = dimsIn
  const lengthPlusGirthIn = longestIn + 2 * (medianIn + shortestIn)

  const actualWeightLb = Math.max(toLb(input.itemWeight), 0)
  // Amazon US DIM divisor = 139 cubic inches per pound
  const dimWeightLb = (longestIn * medianIn * shortestIn) / 139

  let tierCode: FbaTierResult["tierCode"] = "large_standard"
  let tierName = "大号标准尺寸 (Large Standard)"
  let shippingWeightLb = Math.max(actualWeightLb, dimWeightLb)
  let estimatedFbaFeeUsd = 5.4

  // Small Standard: <= 15" x 12" x 0.75", <= 16 oz (1 lb)
  if (
    longestIn <= 15 &&
    medianIn <= 12 &&
    shortestIn <= 0.75 &&
    actualWeightLb <= 1
  ) {
    tierCode = "small_standard"
    tierName = "小号标准尺寸 (Small Standard)"
    shippingWeightLb = actualWeightLb // Small standard uses unit weight
    const oz = shippingWeightLb * 16
    if (oz <= 2) estimatedFbaFeeUsd = 3.06
    else if (oz <= 4) estimatedFbaFeeUsd = 3.15
    else if (oz <= 8) estimatedFbaFeeUsd = 3.33
    else if (oz <= 12) estimatedFbaFeeUsd = 3.58
    else estimatedFbaFeeUsd = 3.77
  } else if (
    longestIn <= 18 &&
    medianIn <= 14 &&
    shortestIn <= 8 &&
    shippingWeightLb <= 20
  ) {
    tierCode = "large_standard"
    tierName = "大号标准尺寸 (Large Standard)"
    if (shippingWeightLb <= 0.25) estimatedFbaFeeUsd = 3.68
    else if (shippingWeightLb <= 0.5) estimatedFbaFeeUsd = 3.9
    else if (shippingWeightLb <= 0.75) estimatedFbaFeeUsd = 4.15
    else if (shippingWeightLb <= 1) estimatedFbaFeeUsd = 4.55
    else if (shippingWeightLb <= 1.5) estimatedFbaFeeUsd = 5.32
    else if (shippingWeightLb <= 2) estimatedFbaFeeUsd = 5.65
    else if (shippingWeightLb <= 3) estimatedFbaFeeUsd = 6.39
    else {
      estimatedFbaFeeUsd = 6.95 + Math.ceil((shippingWeightLb - 3) * 4) * 0.08
    }
  } else if (
    longestIn <= 59 &&
    medianIn <= 33 &&
    shortestIn <= 33 &&
    lengthPlusGirthIn <= 130 &&
    shippingWeightLb <= 50
  ) {
    tierCode = "large_bulky"
    tierName = "大件商品 (Large Bulky)"
    estimatedFbaFeeUsd = 9.61 + Math.max(0, Math.ceil(shippingWeightLb - 1)) * 0.38
  } else {
    tierCode = "extra_large"
    tierName = "超大件 (Extra-Large)"
    estimatedFbaFeeUsd = 26.33 + Math.max(0, Math.ceil(shippingWeightLb - 1)) * 0.38
  }

  return {
    tierName,
    tierCode,
    estimatedFbaFeeUsd: Number(estimatedFbaFeeUsd.toFixed(2)),
    shippingWeightLb: Number(shippingWeightLb.toFixed(2)),
    dimWeightLb: Number(dimWeightLb.toFixed(2)),
    actualWeightLb: Number(actualWeightLb.toFixed(2)),
    longestIn: Number(longestIn.toFixed(2)),
    medianIn: Number(medianIn.toFixed(2)),
    shortestIn: Number(shortestIn.toFixed(2)),
    lengthPlusGirthIn: Number(lengthPlusGirthIn.toFixed(1)),
  }
}

export function calculateFreightAndCartons(input: LogisticsInput): FreightResult {
  const toCm = (v: number) =>
    input.unitSystem === "imperial" ? v * CM_PER_INCH : v
  const toKg = (v: number) =>
    input.unitSystem === "imperial" ? v / LB_PER_KG : v

  const cL = Math.max(toCm(input.cartonLength), 0)
  const cW = Math.max(toCm(input.cartonWidth), 0)
  const cH = Math.max(toCm(input.cartonHeight), 0)
  const units = Math.max(input.unitsPerCarton, 1)
  const cartons = Math.max(input.totalCartons, 1)

  const itemKg = Math.max(toKg(input.itemWeight), 0)
  const tareKg = Math.max(toKg(input.cartonTareWeight), 0)

  const cartonCbm = (cL * cW * cH) / 1_000_000
  const totalCbm = cartonCbm * cartons

  const cartonActualKg = itemKg * units + tareKg
  const cartonExpressVolKg = (cL * cW * cH) / 5000
  const cartonAirVolKg = (cL * cW * cH) / 6000

  const cartonExpressChargeKg = Math.max(cartonActualKg, cartonExpressVolKg)
  const cartonAirChargeKg = Math.max(cartonActualKg, cartonAirVolKg)

  const warnings: string[] = []
  const maxSideCm = Math.max(cL, cW, cH)

  if (cartonActualKg > 22.7) {
    warnings.push(
      `单箱实重 ${cartonActualKg.toFixed(1)} kg 超过 Amazon 美国站 50 lb (22.7 kg) 上限！必须减箱或贴「Team Lift」超重标签，否则可能被拒收。`
    )
  } else if (cartonActualKg > 15) {
    warnings.push(
      `单箱实重 ${cartonActualKg.toFixed(1)} kg 超过欧洲/日本站 15 kg 建议线，发欧洲站需在箱体四面张贴「Heavy Package」标签。`
    )
  }

  if (maxSideCm > 63.5) {
    warnings.push(
      `外箱最长边 ${maxSideCm.toFixed(1)} cm 超过 Amazon FBA 标准纸箱 63.5 cm (25 英寸) 限制，易产生超长附加费。`
    )
  }

  if (cartonAirVolKg > cartonActualKg * 1.25) {
    warnings.push(
      `当前为明显「抛货」（体积重比实重高 ${Math.round((cartonAirVolKg / Math.max(cartonActualKg, 0.01) - 1) * 100)}%），建议压缩彩盒体积或改走海运/卡派按方计费。`
    )
  }

  // Usable container CBM estimates (accounting for loading efficiency)
  const safeCbm = Math.max(cartonCbm, 0.0001)
  const containers = {
    gp20: Math.floor(28 / safeCbm),
    gp40: Math.floor(58 / safeCbm),
    hq40: Math.floor(68 / safeCbm),
  }

  return {
    cartonCbm: Number(cartonCbm.toFixed(4)),
    totalCbm: Number(totalCbm.toFixed(3)),
    cartonActualKg: Number(cartonActualKg.toFixed(2)),
    cartonExpressVolKg: Number(cartonExpressVolKg.toFixed(2)),
    cartonAirVolKg: Number(cartonAirVolKg.toFixed(2)),
    cartonExpressChargeKg: Number(cartonExpressChargeKg.toFixed(2)),
    cartonAirChargeKg: Number(cartonAirChargeKg.toFixed(2)),
    totalActualKg: Number((cartonActualKg * cartons).toFixed(1)),
    totalExpressChargeKg: Number((cartonExpressChargeKg * cartons).toFixed(1)),
    totalAirChargeKg: Number((cartonAirChargeKg * cartons).toFixed(1)),
    isExpressVolumetric: cartonExpressVolKg > cartonActualKg,
    isAirVolumetric: cartonAirVolKg > cartonActualKg,
    warnings,
    containers,
  }
}
