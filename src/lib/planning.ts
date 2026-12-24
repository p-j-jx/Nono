export type StockInputs = {
  onHand: number
  incoming: number
  arrival: number
  dailySales: number
  lead: number
  safety: number
  cycle: number
  carton: number
}

// Estimate at the end of each day, with inbound stock available at the
// beginning of the stated day. Negative balance represents backorders.
export function planStock(s: StockInputs) {
  const horizon = s.lead + s.safety + s.cycle
  // Protect stock until the earliest existing inbound or the new order arrives.
  const beforeArrival = s.onHand - s.dailySales * Math.min(s.arrival, s.lead)
  const beforeNext = s.onHand - s.dailySales * Math.min(s.arrival, horizon)
  const atEnd = s.onHand + (s.arrival <= horizon ? s.incoming : 0) - s.dailySales * horizon
  const gap = Math.ceil(Math.max(0, -beforeArrival, s.dailySales * s.lead - s.onHand - (s.arrival <= s.lead ? s.incoming : 0)) - 1e-8)
  const required = Math.max(0, -atEnd, -beforeNext)
  const cartons = Math.max(0, Math.ceil(required / s.carton - 1e-8))
  const units = cartons * s.carton
  return { horizon, gap: Math.max(gap, 0), cartons, units, remaining: atEnd + units }
}

export function promotion(price: number, cost: number, rate: number, discount: number) {
  const sale = Math.round(Math.round(price * 100) * (100 - discount) / 100) / 100
  const profit = sale * (1 - rate / 100) - cost
  const original = price * (1 - rate / 100) - cost
  const lift = profit > 1e-8 && original > 0 ? Math.max(0, Math.ceil((original / profit - 1) * 100 - 1e-8)) : null
  const floor = rate < 100 ? Math.ceil(cost * 100 / (1 - rate / 100) - 1e-8) / 100 : null
  return { sale, profit, lift, floor, margin: sale ? profit / sale * 100 : null }
}
