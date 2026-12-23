import type { MetadataRoute } from "next"

const siteUrl = "https://ai-cea.com"

/**
 * 站点地图：收录首页、全部公开免登录跨境工具页以及合规文档页。
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const routes: Array<{
    path: string
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
    priority: number
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    { path: "/tools", changeFrequency: "weekly", priority: 0.95 },
    { path: "/tools/image-studio", changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools/ads-analyzer", changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools/profit", changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools/logistics", changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools/quote", changeFrequency: "weekly", priority: 0.85 },
    { path: "/tools/keywords", changeFrequency: "weekly", priority: 0.9 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
    { path: "/login", changeFrequency: "monthly", priority: 0.4 },
    { path: "/register", changeFrequency: "monthly", priority: 0.5 },
  ]

  return routes.map((r) => ({
    url: `${siteUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }))
}
