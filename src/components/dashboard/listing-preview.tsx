"use client"

import { useState, useMemo } from "react"
import {
  Star,
  ShoppingBag,
  Globe,
  Smartphone,
  ShieldCheck,
  Check,
  Sparkles,
  ImageIcon,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import type { Project, GenerationRecord } from "@/types"

type PreviewPlatform = "amazon" | "shopify" | "tiktok"

function utf8ByteLength(str: string): number {
  return new TextEncoder().encode(str).length
}

function parseBullets(text: string): string[] {
  return text
    .split(/\n/)
    .map((line) => line.replace(/^[\s•\-\d.、*]+/, "").trim())
    .filter(Boolean)
}

export function ListingPreview({
  project,
  records,
}: {
  project: Project
  records: GenerationRecord[]
}) {
  const defaultTab: PreviewPlatform =
    project.platform === "shopify"
      ? "shopify"
      : project.platform === "tiktok"
        ? "tiktok"
        : "amazon"

  const [tab, setTab] = useState<PreviewPlatform>(defaultTab)

  const latest = useMemo(() => {
    const map: Record<string, GenerationRecord> = {}
    for (const r of records) {
      if (!map[r.contentType]) {
        map[r.contentType] = r
      }
    }
    return map
  }, [records])

  const title = latest.title?.content || project.productName
  const bullets = latest.bulletPoints?.content
    ? parseBullets(latest.bulletPoints.content)
    : []
  const shortDesc = latest.shortDesc?.content || ""
  const longDesc = latest.longDesc?.content || ""
  const adCopy = latest.adCopy?.content || ""
  const seoKeywords = latest.seoKeywords?.content || project.keywords || ""
  const mainImage = latest.mainImage?.imageUrl || latest.sceneImage?.imageUrl || null
  const brand = project.brandName || "Your Brand"
  const priceDisplay = project.priceRange || "$29.99"

  const titleLen = title.length
  const searchTermsBytes = utf8ByteLength(seoKeywords)

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/50">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <CardTitle className="text-sm flex items-center gap-2">
              <ShoppingBag className="size-4 text-primary" />
              平台前台所见即所得预览
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              模拟买家在真实电商平台看到的商品详情页与搜索引擎展示效果
            </CardDescription>
          </div>
          <div className="inline-flex rounded-lg border border-border/60 bg-muted/40 p-0.5 text-xs">
            {(
              [
                { key: "amazon", label: "Amazon PDP", icon: ShoppingBag },
                { key: "shopify", label: "Shopify & SEO", icon: Globe },
                { key: "tiktok", label: "TikTok 移动端", icon: Smartphone },
              ] as const
            ).map((item) => {
              const Icon = item.icon
              const active = tab === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5">
        {tab === "amazon" && (
          <div className="space-y-4">
            {/* Length & byte gauges */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border/50 bg-muted/20 px-3 py-2">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Amazon 标题字符数</span>
                  <span
                    className={`font-mono font-medium ${
                      titleLen > 200
                        ? "text-red-600 dark:text-red-400"
                        : titleLen >= 80
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {titleLen} / 200
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      titleLen > 200
                        ? "bg-red-500"
                        : titleLen >= 80
                          ? "bg-emerald-500"
                          : "bg-amber-500"
                    }`}
                    style={{ width: `${Math.min((titleLen / 200) * 100, 100)}%` }}
                  />
                </div>
              </div>
              <div className="rounded-lg border border-border/50 bg-muted/20 px-3 py-2">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Search Terms 字节数</span>
                  <span
                    className={`font-mono font-medium ${
                      searchTermsBytes > 250
                        ? "text-red-600 dark:text-red-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {searchTermsBytes} / 250 bytes
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      searchTermsBytes > 250 ? "bg-red-500" : "bg-emerald-500"
                    }`}
                    style={{
                      width: `${Math.min((searchTermsBytes / 250) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Simulated Amazon Product Detail Page */}
            <div className="rounded-xl border border-border/70 bg-background p-5 grid gap-6 md:grid-cols-12">
              {/* Left: Product image placeholder */}
              <div className="md:col-span-4">
                <div className="aspect-square rounded-lg border border-border/50 bg-muted/30 flex flex-col items-center justify-center overflow-hidden">
                  {mainImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={mainImage}
                      alt={project.productName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4 text-muted-foreground">
                      <ImageIcon className="size-10 mx-auto mb-2 opacity-30" />
                      <p className="text-xs">生成商品主图后将自动展示</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Listing details */}
              <div className="md:col-span-8 space-y-3">
                <div>
                  <p className="text-xs text-sky-600 dark:text-sky-400 font-medium">
                    Visit the {brand} Store
                  </p>
                  <h3 className="text-base font-semibold leading-snug mt-0.5 text-foreground">
                    {title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1.5 text-xs">
                    <div className="flex items-center text-amber-500">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="size-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-sky-600 dark:text-sky-400">4.8 (128 ratings)</span>
                    <span className="rounded bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 text-[10px] font-semibold">
                      Prime
                    </span>
                  </div>
                </div>

                <div className="border-y border-border/50 py-2.5 flex items-baseline gap-2">
                  <span className="text-xl font-bold text-foreground">{priceDisplay}</span>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                    <Check className="size-3" /> In Stock
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold text-foreground mb-1.5">
                    About this item
                  </p>
                  {bullets.length > 0 ? (
                    <ul className="space-y-1.5 text-xs text-foreground/85 leading-relaxed list-disc pl-4">
                      {bullets.slice(0, 5).map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">
                      尚未生成要点描述（Bullet Points），点击上方「要点描述」生成后将自动预览。
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "shopify" && (
          <div className="space-y-5">
            {/* Google SERP Preview */}
            <div className="rounded-xl border border-border/70 bg-background p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                  <Globe className="size-3" /> Google 搜索结果预览 (SERP)
                </span>
                <span className="text-[11px] font-mono text-muted-foreground">
                  SEO 标题 {title.length}/60 · 描述 {(shortDesc || longDesc).slice(0, 160).length}/160
                </span>
              </div>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 truncate">
                https://yourstore.com/products/
                {project.productName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "product"}
              </p>
              <h4 className="text-base font-medium text-blue-700 dark:text-blue-400 line-clamp-1">
                {title.slice(0, 65)}
                {title.length > 65 ? "…" : ""}
              </h4>
              <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {shortDesc || longDesc || "生成短描述或长描述后，这里将展示独立站 Meta Description 预览效果。"}
              </p>
            </div>

            {/* Brand PDP Preview */}
            <div className="rounded-xl border border-border/70 bg-background p-5 grid gap-5 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="aspect-[4/5] rounded-lg bg-muted/30 border border-border/50 flex items-center justify-center overflow-hidden">
                  {mainImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={mainImage}
                      alt={project.productName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4 text-muted-foreground">
                      <ImageIcon className="size-10 mx-auto mb-2 opacity-30" />
                      <p className="text-xs">品牌主图预览区</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
                    {brand}
                  </span>
                  <h3 className="text-lg font-bold tracking-tight leading-snug">
                    {title}
                  </h3>
                  <p className="text-base font-semibold">{priceDisplay}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {shortDesc || "生成短描述后展示商品核心定位与品牌主张。"}
                  </p>
                  {bullets.length > 0 && (
                    <div className="space-y-1 pt-1">
                      {bullets.slice(0, 4).map((b, i) => (
                        <div key={i} className="flex items-start gap-1.5 text-xs">
                          <ShieldCheck className="size-3.5 text-primary shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="rounded-lg bg-foreground text-background py-2.5 text-center text-xs font-semibold">
                  Add to Cart — {priceDisplay}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "tiktok" && (
          <div className="flex justify-center">
            <div className="w-full max-w-[320px] rounded-3xl border-4 border-foreground/15 bg-background overflow-hidden shadow-lg">
              {/* Mobile image area */}
              <div className="relative aspect-[4/3] bg-muted/40 flex items-center justify-center overflow-hidden">
                {mainImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mainImage}
                    alt={project.productName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="text-center p-4 text-muted-foreground">
                    <Sparkles className="size-8 mx-auto mb-1.5 opacity-40" />
                    <p className="text-[11px]">TikTok 商品卡视觉区</p>
                  </div>
                )}
                <span className="absolute top-2.5 left-2.5 rounded-full bg-rose-500 text-white px-2 py-0.5 text-[10px] font-semibold">
                  Flash Deal
                </span>
              </div>
              {/* Mobile card details */}
              <div className="p-4 space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-lg font-bold text-rose-600 dark:text-rose-400">
                    {priceDisplay}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    1.2K sold · ★ 4.9
                  </span>
                </div>
                <h4 className="text-sm font-semibold leading-snug line-clamp-2">
                  {title}
                </h4>
                <div className="rounded-lg bg-muted/40 p-2.5 text-xs text-foreground/85 leading-relaxed">
                  <p className="text-[10px] font-semibold text-primary mb-1">
                    短视频种草钩子 / 广告文案
                  </p>
                  <p className="line-clamp-4 whitespace-pre-wrap">
                    {adCopy || shortDesc || "生成广告文案或短描述后，这里将展示 TikTok 带货钩子预览。"}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="rounded-full border border-rose-500/40 text-rose-600 dark:text-rose-400 py-1.5 text-center text-xs font-medium">
                    Add to cart
                  </div>
                  <div className="rounded-full bg-rose-500 text-white py-1.5 text-center text-xs font-semibold">
                    Buy now
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
