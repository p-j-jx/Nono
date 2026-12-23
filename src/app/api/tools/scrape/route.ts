import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { rateLimit } from "@/lib/rate-limit"

function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase()
  if (
    h === "localhost" ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    h === "0.0.0.0" ||
    h === "::1" ||
    /^127\./.test(h) ||
    /^10\./.test(h) ||
    /^192\.168\./.test(h) ||
    /^169\.254\./.test(h) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(h)
  ) {
    return true
  }
  return false
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function extractMeta(html: string, key: string): string {
  const r1 = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
    "i"
  )
  const r2 = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
    "i"
  )
  return (html.match(r1)?.[1] || html.match(r2)?.[1] || "").trim()
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  const { success, retryAfterMs } = rateLimit(
    `tools-scrape:${session.user.id}`,
    15,
    60_000
  )
  if (!success) {
    return NextResponse.json(
      { error: `请求过于频繁，请 ${Math.ceil(retryAfterMs / 1000)} 秒后再试` },
      { status: 429 }
    )
  }

  try {
    const { url: rawUrl } = (await req.json()) as { url?: string }
    if (!rawUrl?.trim()) {
      return NextResponse.json({ error: "请输入商品网页链接" }, { status: 400 })
    }

    let parsedUrl: URL
    try {
      parsedUrl = new URL(
        /^https?:\/\//i.test(rawUrl.trim()) ? rawUrl.trim() : `https://${rawUrl.trim()}`
      )
    } catch {
      return NextResponse.json({ error: "链接格式不正确" }, { status: 400 })
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol) || isBlockedHost(parsedUrl.hostname)) {
      return NextResponse.json({ error: "不支持抓取内网或非 HTTP 链接" }, { status: 400 })
    }

    const headers = {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9,zh-CN;q=0.8",
    }

    // Fast-path 1: Shopify native product JSON endpoint (/products/<handle>.json)
    if (parsedUrl.pathname.includes("/products/")) {
      const cleanPath = parsedUrl.pathname.replace(/\/$/, "")
      const jsonUrl = `${parsedUrl.origin}${cleanPath}.json`
      try {
        const jRes = await fetch(jsonUrl, {
          headers,
          signal: AbortSignal.timeout(6000),
        })
        if (jRes.ok && (jRes.headers.get("content-type") || "").includes("json")) {
          const jData = (await jRes.json()) as {
            product?: {
              title?: string
              vendor?: string
              body_html?: string
              tags?: string
              variants?: Array<{ price?: string }>
              images?: Array<{ src?: string }>
            }
          }
          if (jData.product?.title) {
            const p = jData.product
            const cleanBody = stripHtml(p.body_html || "")
            const bulletLines = cleanBody
              .split("\n")
              .filter((l) => l.trim().startsWith("•") || l.trim().length > 18)
              .slice(0, 6)
              .join("\n")

            return NextResponse.json({
              source: "shopify_json",
              title: p.title,
              brand: p.vendor || "",
              price: p.variants?.[0]?.price ? `$${p.variants[0].price}` : "",
              bullets: bulletLines,
              description: cleanBody.slice(0, 2000),
              tags: p.tags || "",
              image: p.images?.[0]?.src || "",
            })
          }
        }
      } catch {
        // Fall through to HTML parsing
      }
    }

    // Path 2: Generic HTML + JSON-LD + OpenGraph extraction
    const res = await fetch(parsedUrl.toString(), {
      headers,
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    })

    if (!res.ok) {
      return NextResponse.json(
        {
          error: `目标网页返回 HTTP ${res.status}（部分平台如 Amazon 有严格反爬拦截，建议直接复制标题与五点粘贴）`,
        },
        { status: 422 }
      )
    }

    const html = await res.text()

    let title = ""
    let brand = ""
    let price = ""
    let description = ""
    let image = ""
    const bullets: string[] = []

    // Try JSON-LD schema.org/Product
    const ldMatches = html.matchAll(
      /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
    )
    for (const m of ldMatches) {
      try {
        const rawJson = JSON.parse(m[1].trim())
        const items = Array.isArray(rawJson) ? rawJson : rawJson["@graph"] || [rawJson]
        for (const item of items) {
          if (item && String(item["@type"]).toLowerCase().includes("product")) {
            if (!title && item.name) title = String(item.name)
            if (!description && item.description) description = stripHtml(String(item.description))
            if (!brand && item.brand) {
              brand = typeof item.brand === "string" ? item.brand : item.brand.name || ""
            }
            if (!price && item.offers) {
              const offer = Array.isArray(item.offers) ? item.offers[0] : item.offers
              if (offer?.price) {
                price = `${offer.priceCurrency || ""} ${offer.price}`.trim()
              }
            }
            if (!image && item.image) {
              image = Array.isArray(item.image) ? String(item.image[0]) : String(item.image)
            }
          }
        }
      } catch {
        // Ignore invalid JSON-LD blocks
      }
    }

    // Fallbacks from OpenGraph / HTML <title>
    if (!title) {
      title =
        extractMeta(html, "og:title") ||
        stripHtml(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "")
    }
    if (!description) {
      description =
        extractMeta(html, "og:description") || extractMeta(html, "description")
    }
    if (!image) {
      image = extractMeta(html, "og:image")
    }

    // Extract Amazon feature-bullets if present
    const amazonBulletsBlock = html.match(
      /id=["']feature-bullets["'][\s\S]{0,6000}?<\/ul>/i
    )?.[0]
    if (amazonBulletsBlock) {
      const liMatches = amazonBulletsBlock.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)
      for (const li of liMatches) {
        const text = stripHtml(li[1])
        if (text.length >= 12 && text.length <= 500) {
          bullets.push(`• ${text}`)
        }
      }
    }

    if (!title && !description) {
      return NextResponse.json(
        { error: "未能从该页面提取到商品信息（可能受反爬或登录限制），请直接手动粘贴文本" },
        { status: 422 }
      )
    }

    return NextResponse.json({
      source: "html_meta",
      title: title.slice(0, 300),
      brand,
      price,
      bullets: bullets.slice(0, 6).join("\n"),
      description: description.slice(0, 2000),
      image,
    })
  } catch (err) {
    console.error("[Tools/scrape]", err)
    return NextResponse.json(
      { error: "抓取超时或目标站拦截访问，建议直接复制商品文案粘贴分析" },
      { status: 422 }
    )
  }
}
