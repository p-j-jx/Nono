/**
 * Platform format export — transforms generated content into
 * platform-specific file formats for direct upload.
 *
 * Supports: Amazon Flat File (TSV), Shopify CSV, generic TXT.
 */

import type { GenerationRecord } from "@/types"

// ─── Types ─────────────────────────────────────────────────────

export type ExportFormat =
  | "amazon-tsv"
  | "shopify-csv"
  | "tiktok-csv"
  | "ebay-csv"
  | "markdown-doc"
  | "generic-txt"

export type ExportResult = {
  filename: string
  mimeType: string
  content: string
}

type ContentMap = Record<string, string>

// ─── Helpers ───────────────────────────────────────────────────

function buildContentMap(records: GenerationRecord[]): ContentMap {
  const map: ContentMap = {}
  // Use the newest record for each content type
  for (const r of records) {
    if (r.content && !map[r.contentType]) {
      map[r.contentType] = r.content
    }
  }
  return map
}

/** Escape a field for TSV (tabs → spaces, newlines → \\n literal) */
function tsvEscape(val: string): string {
  return val.replace(/\t/g, " ").replace(/\n/g, "\\n").replace(/\r/g, "")
}

/** Escape a field for CSV (wrap in quotes, double-quote internal quotes) */
function csvEscape(val: string): string {
  if (val.includes(",") || val.includes('"') || val.includes("\n")) {
    return `"${val.replace(/"/g, '""')}"`
  }
  return val
}

/** Split bullet points from a single text block */
function parseBulletPoints(text: string): string[] {
  return text
    .split(/\n/)
    .map((l) => l.replace(/^[\s•\-\d.、]+/, "").trim())
    .filter((l) => l.length > 0)
}

// ─── Amazon Flat File (TSV) ────────────────────────────────────

function exportAmazonTSV(
  productName: string,
  records: GenerationRecord[],
  meta: { brandName?: string; keywords?: string }
): ExportResult {
  const cm = buildContentMap(records)
  const bullets = cm.bulletPoints ? parseBulletPoints(cm.bulletPoints) : []

  // Amazon Flat File columns (simplified for Listing Loader)
  const headers = [
    "item_name",
    "brand_name",
    "bullet_point1",
    "bullet_point2",
    "bullet_point3",
    "bullet_point4",
    "bullet_point5",
    "product_description",
    "generic_keywords",
  ]

  const values = [
    tsvEscape(cm.title || productName),
    tsvEscape(meta.brandName || ""),
    tsvEscape(bullets[0] || ""),
    tsvEscape(bullets[1] || ""),
    tsvEscape(bullets[2] || ""),
    tsvEscape(bullets[3] || ""),
    tsvEscape(bullets[4] || ""),
    tsvEscape(cm.longDesc || cm.shortDesc || ""),
    tsvEscape(meta.keywords || cm.seoKeywords || ""),
  ]

  const content = headers.join("\t") + "\n" + values.join("\t") + "\n"

  return {
    filename: `${productName}-amazon-flat-file.tsv`,
    mimeType: "text/tab-separated-values;charset=utf-8",
    content,
  }
}

// ─── Shopify CSV ───────────────────────────────────────────────

function exportShopifyCSV(
  productName: string,
  records: GenerationRecord[],
  meta: { brandName?: string; keywords?: string }
): ExportResult {
  const cm = buildContentMap(records)

  // Shopify product CSV columns
  const headers = [
    "Handle",
    "Title",
    "Body (HTML)",
    "Vendor",
    "Tags",
    "SEO Title",
    "SEO Description",
  ]

  // Generate handle from product name
  const handle = productName
    .toLowerCase()
    .replace(/[^a-z0-9一-鿿]+/g, "-")
    .replace(/^-|-$/g, "")

  // Build HTML body from long desc
  let bodyHtml = ""
  if (cm.longDesc) {
    const paragraphs = cm.longDesc.split(/\n\n?/).filter(Boolean)
    bodyHtml = paragraphs.map((p) => `<p>${p.trim()}</p>`).join("\n")
  }

  // Tags from SEO keywords
  const tags = (meta.keywords || cm.seoKeywords || "")
    .split(/[,，、\n]/)
    .map((k) => k.trim())
    .filter(Boolean)
    .join(", ")

  const values = [
    csvEscape(handle),
    csvEscape(cm.title || productName),
    csvEscape(bodyHtml),
    csvEscape(meta.brandName || ""),
    csvEscape(tags),
    csvEscape(cm.title || productName),
    csvEscape(cm.shortDesc || ""),
  ]

  const content = headers.join(",") + "\n" + values.join(",") + "\n"

  return {
    filename: `${productName}-shopify.csv`,
    mimeType: "text/csv;charset=utf-8",
    content,
  }
}

// ─── Generic TXT ───────────────────────────────────────────────

function exportGenericTXT(
  productName: string,
  records: GenerationRecord[],
  meta: { platform?: string }
): ExportResult {
  const cm = buildContentMap(records)
  const platformLabel = meta.platform || "通用"

  const sections: string[] = []
  sections.push(`# ${productName}`)
  sections.push(`# 平台: ${platformLabel}`)
  sections.push(`# 导出时间: ${new Date().toLocaleString("zh-CN")}`)
  sections.push("")

  const typeLabels: Record<string, string> = {
    title: "商品标题",
    bulletPoints: "要点描述",
    shortDesc: "短描述",
    longDesc: "长描述",
    adCopy: "广告文案",
    seoKeywords: "SEO关键词",
    brandStory: "品牌故事",
  }

  const order = ["title", "bulletPoints", "shortDesc", "longDesc", "adCopy", "seoKeywords", "brandStory"]

  for (const key of order) {
    if (cm[key]) {
      sections.push(`═══ ${typeLabels[key] || key} ═══`)
      sections.push(cm[key])
      sections.push("")
    }
  }

  return {
    filename: `${productName}-${platformLabel}-全部内容.txt`,
    mimeType: "text/plain;charset=utf-8",
    content: sections.join("\n"),
  }
}

// ─── TikTok Shop CSV ──────────────────────────────────────────

function exportTikTokCSV(
  productName: string,
  records: GenerationRecord[],
  meta: { brandName?: string; keywords?: string }
): ExportResult {
  const cm = buildContentMap(records)
  const headers = [
    "Product Name",
    "Brand",
    "Short Description",
    "Product Description",
    "Marketing Hook / Ad Copy",
    "Hashtags / Keywords",
  ]
  const values = [
    csvEscape(cm.title || productName),
    csvEscape(meta.brandName || ""),
    csvEscape(cm.shortDesc || ""),
    csvEscape(cm.longDesc || cm.bulletPoints || cm.shortDesc || ""),
    csvEscape(cm.adCopy || ""),
    csvEscape(meta.keywords || cm.seoKeywords || ""),
  ]
  return {
    filename: `${productName}-tiktok-shop.csv`,
    mimeType: "text/csv;charset=utf-8",
    content: headers.join(",") + "\n" + values.join(",") + "\n",
  }
}

// ─── eBay CSV ─────────────────────────────────────────────────

function exportEbayCSV(
  productName: string,
  records: GenerationRecord[],
  meta: { brandName?: string; keywords?: string }
): ExportResult {
  const cm = buildContentMap(records)
  const headers = ["Action", "Title", "Brand", "Description", "Keywords"]
  const descriptionParts = [cm.shortDesc, cm.bulletPoints, cm.longDesc].filter(Boolean)
  const values = [
    "Add",
    csvEscape((cm.title || productName).slice(0, 80)),
    csvEscape(meta.brandName || ""),
    csvEscape(descriptionParts.join("\n\n")),
    csvEscape(meta.keywords || cm.seoKeywords || ""),
  ]
  return {
    filename: `${productName}-ebay-listing.csv`,
    mimeType: "text/csv;charset=utf-8",
    content: headers.join(",") + "\n" + values.join(",") + "\n",
  }
}

// ─── Markdown Full Operating Doc ──────────────────────────────

function exportMarkdownDoc(
  productName: string,
  records: GenerationRecord[],
  meta: { brandName?: string; keywords?: string; platform?: string }
): ExportResult {
  const cm = buildContentMap(records)
  const sections: string[] = [
    `# ${productName} — 跨境运营完整 Listing 文档`,
    "",
    `- **目标平台**：${meta.platform || "通用"}`,
    `- **品牌名称**：${meta.brandName || "未指定"}`,
    `- **导出时间**：${new Date().toLocaleString("zh-CN")}`,
    "",
    "---",
    "",
  ]

  const order: Array<[string, string]> = [
    ["title", "商品标题 (Title)"],
    ["bulletPoints", "五点卖点 (Bullet Points)"],
    ["shortDesc", "短描述 / Meta Description"],
    ["longDesc", "长描述 / A+ 详情文案"],
    ["adCopy", "广告与种草文案"],
    ["seoKeywords", "SEO / Backend 关键词"],
    ["brandStory", "品牌故事"],
    ["mainImage", "商品主图 AI Prompt"],
    ["sceneImage", "场景图 AI Prompt"],
  ]

  for (const [key, label] of order) {
    if (cm[key]) {
      sections.push(`## ${label}`, "", cm[key], "")
    }
  }

  return {
    filename: `${productName}-运营文档.md`,
    mimeType: "text/markdown;charset=utf-8",
    content: sections.join("\n"),
  }
}

// ─── Main export function ──────────────────────────────────────

export function exportForPlatform(
  format: ExportFormat,
  productName: string,
  records: GenerationRecord[],
  meta: {
    brandName?: string
    keywords?: string
    platform?: string
  } = {}
): ExportResult {
  // Sort records by newest first so buildContentMap picks newest
  const sorted = [...records].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  switch (format) {
    case "amazon-tsv":
      return exportAmazonTSV(productName, sorted, meta)
    case "shopify-csv":
      return exportShopifyCSV(productName, sorted, meta)
    case "tiktok-csv":
      return exportTikTokCSV(productName, sorted, meta)
    case "ebay-csv":
      return exportEbayCSV(productName, sorted, meta)
    case "markdown-doc":
      return exportMarkdownDoc(productName, sorted, meta)
    case "generic-txt":
      return exportGenericTXT(productName, sorted, meta)
    default:
      return exportGenericTXT(productName, sorted, meta)
  }
}

/** Trigger a browser download from an ExportResult */
export function downloadExport(result: ExportResult) {
  const bom = "﻿" // BOM for Excel compatibility
  const blob = new Blob([bom + result.content], { type: result.mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = result.filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/** Get available export formats for a given platform */
export function getAvailableFormats(platform: string): Array<{
  format: ExportFormat
  label: string
  desc: string
}> {
  const formats: Array<{ format: ExportFormat; label: string; desc: string }> = []

  if (platform === "amazon") {
    formats.push({
      format: "amazon-tsv",
      label: "Amazon Flat File (TSV)",
      desc: "可直接导入 Seller Central 的 Listing Loader 格式",
    })
  }

  if (platform === "shopify") {
    formats.push({
      format: "shopify-csv",
      label: "Shopify 产品 CSV",
      desc: "可直接导入 Shopify 后台的产品 CSV 格式",
    })
  }

  if (platform === "tiktok") {
    formats.push({
      format: "tiktok-csv",
      label: "TikTok Shop 商品 CSV",
      desc: "包含标题、种草钩子与标签的 TikTok 商品表",
    })
  }

  if (platform === "ebay") {
    formats.push({
      format: "ebay-csv",
      label: "eBay Listing CSV",
      desc: "符合 eBay 80 字符标题限制的上传表格",
    })
  }

  formats.push({
    format: "markdown-doc",
    label: "完整运营文档 (Markdown)",
    desc: "结构化汇总文案与生图 Prompt，方便团队评审与归档",
  })

  // Always available
  formats.push({
    format: "generic-txt",
    label: "全部内容 (TXT)",
    desc: "所有文案内容的纯文本汇总",
  })

  return formats
}
