import { NextResponse } from "next/server"

const FALLBACK_RATES: Record<string, number> = {
  USD: 7.25,
  EUR: 7.85,
  GBP: 9.15,
  JPY: 0.048,
  CAD: 5.25,
  AUD: 4.75,
}

let cached: {
  ratesToCny: Record<string, number>
  updatedAt: string
  live: boolean
  expiresAt: number
} | null = null

/**
 * GET /api/tools/fx
 * Returns live exchange rates to CNY (1 foreign currency unit = X CNY)
 * Cached in-memory for 1 hour with graceful fallback.
 */
export async function GET() {
  const now = Date.now()
  if (cached && now < cached.expiresAt) {
    return NextResponse.json({
      ratesToCny: cached.ratesToCny,
      updatedAt: cached.updatedAt,
      live: cached.live,
    })
  }

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/CNY", {
      next: { revalidate: 3600 },
    })
    if (!res.ok) throw new Error("FX API unavailable")
    const data = (await res.json()) as {
      result?: string
      time_last_update_utc?: string
      rates?: Record<string, number>
    }

    if (data.result === "success" && data.rates) {
      const r = data.rates
      const inv = (code: string, fallback: number) =>
        r[code] && r[code] > 0 ? Number((1 / r[code]).toFixed(code === "JPY" ? 4 : 3)) : fallback

      const ratesToCny: Record<string, number> = {
        USD: inv("USD", FALLBACK_RATES.USD),
        EUR: inv("EUR", FALLBACK_RATES.EUR),
        GBP: inv("GBP", FALLBACK_RATES.GBP),
        JPY: inv("JPY", FALLBACK_RATES.JPY),
        CAD: inv("CAD", FALLBACK_RATES.CAD),
        AUD: inv("AUD", FALLBACK_RATES.AUD),
      }

      cached = {
        ratesToCny,
        updatedAt: data.time_last_update_utc || new Date().toISOString(),
        live: true,
        expiresAt: now + 60 * 60 * 1000,
      }

      return NextResponse.json({
        ratesToCny,
        updatedAt: cached.updatedAt,
        live: true,
      })
    }
  } catch {
    // Graceful fallback
  }

  return NextResponse.json({
    ratesToCny: FALLBACK_RATES,
    updatedAt: new Date().toISOString(),
    live: false,
  })
}
