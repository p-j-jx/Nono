/**
 * Cross-border e-commerce keyword & compliance utility engine — pure client-side.
 *
 * Includes:
 * 1. Amazon 250-Byte Backend Search Terms Optimizer (exact UTF-8 byte counting)
 * 2. Mixed English + Chinese keyword root frequency analyzer
 * 3. Cross-border compliance / banned / medical / trademark-risk scanner
 */

const STOP_WORDS = new Set([
  "a", "an", "and", "or", "the", "for", "with", "in", "on", "at", "to", "of",
  "by", "from", "this", "that", "it", "is", "are", "as", "be", "into", "onto",
  "your", "our", "you", "we", "their", "its", "can", "will", "just", "very",
  "的", "了", "和", "与", "在", "是", "不", "有", "也", "就", "都", "而", "及", "等",
])

export type SensitiveRule = {
  term: string
  category: "promotional" | "medical" | "superlative" | "platform"
  reason: string
}

export const SENSITIVE_RULES: SensitiveRule[] = [
  // Superlatives / absolute claims
  { term: "best", category: "superlative", reason: "绝对化夸大词，Amazon/欧美广告易触发审核" },
  { term: "#1", category: "superlative", reason: "排名第一宣称，无权威背书禁止使用" },
  { term: "number one", category: "superlative", reason: "排名第一宣称，易触犯平台规范" },
  { term: "100%", category: "superlative", reason: "绝对百分比承诺，建议改为具体测试数据" },
  { term: "perfect", category: "superlative", reason: "绝对化形容词，建议替换为精准卖点" },
  { term: "guaranteed", category: "superlative", reason: "绝对担保词，Amazon 标题与五点不建议出现" },
  { term: "miracle", category: "superlative", reason: "夸大功效词，极易触发下架" },
  { term: "最好", category: "superlative", reason: "绝对化用语，违反广告合规要求" },
  { term: "第一", category: "superlative", reason: "极限词，建议删除" },
  { term: "全网最低", category: "superlative", reason: "价格绝对化宣称" },
  { term: "顶级", category: "superlative", reason: "极限修饰词" },

  // Promotional terms disallowed in Amazon listing / search terms
  { term: "free shipping", category: "promotional", reason: "Amazon 禁止在标题/Search Terms 出现运费促销词" },
  { term: "cheap", category: "promotional", reason: "低价促销词，Amazon 后台 Search Terms 禁止" },
  { term: "cheapest", category: "promotional", reason: "低价极限词，Amazon 禁止" },
  { term: "on sale", category: "promotional", reason: "促销词，禁止写入固定 Listing" },
  { term: "discount", category: "promotional", reason: "折扣词，Amazon 标题/Search Terms 禁止" },
  { term: "limited time", category: "promotional", reason: "限时促销语，禁止写入常驻详情" },
  { term: "best seller", category: "promotional", reason: "Amazon 专有徽章词，禁止手动写入" },
  { term: "top rated", category: "promotional", reason: "评价诱导词，Amazon 禁止" },
  { term: "new arrival", category: "promotional", reason: "时效性词汇，Amazon Search Terms 禁止" },

  // Medical / pesticide / regulated claims (FDA / EPA)
  { term: "antibacterial", category: "medical", reason: "EPA 杀菌宣称高危词，无注册号极易触发 Listing 变狗" },
  { term: "antimicrobial", category: "medical", reason: "EPA 抗菌宣称高危词，极易被下架" },
  { term: "kills bacteria", category: "medical", reason: "杀菌医疗宣称，高风险" },
  { term: "fda approved", category: "medical", reason: "FDA 认证词仅限合规医疗/食品类目使用" },
  { term: "cure", category: "medical", reason: "医疗治愈宣称，高风险" },
  { term: "treat", category: "medical", reason: "医疗治疗宣称，美容/保健品慎用" },
  { term: "anti-inflammatory", category: "medical", reason: "抗炎医疗宣称，高风险" },
  { term: "hypoallergenic", category: "medical", reason: "低敏宣称在某些站点需检测报告支撑" },
  { term: "uv sterilizer", category: "medical", reason: "紫外线消毒属于 EPA 强监管词" },
  { term: "杀菌", category: "medical", reason: "医疗/消杀宣称，海外站点易触发合规审查" },
  { term: "治疗", category: "medical", reason: "医疗宣称词，高风险" },

  // Platform / competitor names
  { term: "amazon", category: "platform", reason: "禁止在文案或后台词中滥用平台品牌名" },
  { term: "prime", category: "platform", reason: "Amazon Prime 为受保护商标" },
  { term: "tiktok", category: "platform", reason: "跨平台词，上架其他平台时需清理" },
]

export function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length
}

export type SearchTermsResult = {
  optimized: string
  byteLength: number
  maxBytes: number
  keptWords: string[]
  removedDuplicates: string[]
  removedStopWords: string[]
  removedBannedWords: string[]
  overflowWords: string[]
}

/**
 * Optimizes raw keyword lists into Amazon-compliant space-separated Backend Search Terms
 * strictly within maxBytes (default 249 bytes to stay safely under Amazon's 250-byte limit).
 */
export function optimizeAmazonSearchTerms(
  rawInput: string,
  excludeTitleText = "",
  maxBytes = 249
): SearchTermsResult {
  const bannedSet = new Set(
    SENSITIVE_RULES.filter((r) => r.category !== "medical").map((r) =>
      r.term.toLowerCase()
    )
  )

  const titleTokens = new Set(
    excludeTitleText
      .toLowerCase()
      .split(/[\s,，、;；|·\-—()（）【】\[\]\/"“”'’!?！？.:：]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2)
  )

  const rawTokens = rawInput
    .toLowerCase()
    .split(/[\s,，、;；|·\-—()（）【】\[\]\/"“”'’!?！？.:：\n\r]+/)
    .map((t) => t.trim())
    .filter(Boolean)

  const seen = new Set<string>()
  const keptWords: string[] = []
  const removedDuplicates: string[] = []
  const removedStopWords: string[] = []
  const removedBannedWords: string[] = []
  const overflowWords: string[] = []

  let currentStr = ""

  for (const token of rawTokens) {
    if (token.length < 2) {
      removedStopWords.push(token)
      continue
    }
    if (STOP_WORDS.has(token)) {
      if (!removedStopWords.includes(token)) removedStopWords.push(token)
      continue
    }
    if (bannedSet.has(token)) {
      if (!removedBannedWords.includes(token)) removedBannedWords.push(token)
      continue
    }
    if (seen.has(token) || titleTokens.has(token)) {
      if (!removedDuplicates.includes(token)) removedDuplicates.push(token)
      continue
    }

    seen.add(token)
    const candidate = currentStr ? `${currentStr} ${token}` : token
    if (utf8ByteLength(candidate) <= maxBytes) {
      currentStr = candidate
      keptWords.push(token)
    } else {
      overflowWords.push(token)
    }
  }

  return {
    optimized: currentStr,
    byteLength: utf8ByteLength(currentStr),
    maxBytes,
    keptWords,
    removedDuplicates,
    removedStopWords,
    removedBannedWords,
    overflowWords,
  }
}

export type WordFrequency = {
  word: string
  count: number
}

/**
 * Extracts word/root frequencies from English + Chinese mixed product copy.
 */
export function analyzeRootFrequency(text: string, limit = 30): WordFrequency[] {
  const counts = new Map<string, number>()

  // 1. English / alphanumeric tokens
  const enMatches = text.toLowerCase().match(/[a-z0-9][a-z0-9\-']{1,}/g) || []
  for (const w of enMatches) {
    const clean = w.replace(/^['\-]+|['\-]+$/g, "")
    if (clean.length >= 2 && !STOP_WORDS.has(clean)) {
      counts.set(clean, (counts.get(clean) || 0) + 1)
    }
  }

  // 2. Chinese segments: extract 2-char and 3-char meaningful n-grams
  const zhSegments = text.match(/[\u4e00-\u9fa5]{2,}/g) || []
  for (const seg of zhSegments) {
    if (seg.length <= 4) {
      if (!STOP_WORDS.has(seg)) {
        counts.set(seg, (counts.get(seg) || 0) + 1)
      }
    } else {
      for (let i = 0; i <= seg.length - 2; i++) {
        const bi = seg.slice(i, i + 2)
        if (!STOP_WORDS.has(bi)) {
          counts.set(bi, (counts.get(bi) || 0) + 1)
        }
      }
    }
  }

  return Array.from(counts.entries())
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, limit)
}

export type ComplianceScanHit = SensitiveRule & {
  occurrences: number
}

/**
 * Scans copy for cross-border prohibited, superlative, promotional, or medical/EPA risk terms.
 */
export function scanSensitiveTerms(
  text: string,
  customBanned = ""
): ComplianceScanHit[] {
  const lower = text.toLowerCase()
  const hits: ComplianceScanHit[] = []

  const allRules: SensitiveRule[] = [...SENSITIVE_RULES]
  if (customBanned.trim()) {
    const customs = customBanned
      .split(/[,，、\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
    for (const term of customs) {
      allRules.push({
        term,
        category: "platform",
        reason: "用户自定义违禁词/竞品品牌词",
      })
    }
  }

  for (const rule of allRules) {
    const needle = rule.term.toLowerCase()
    const isAsciiWord = /^[a-z0-9\s#-]+$/i.test(needle)
    let count = 0

    if (isAsciiWord && !needle.startsWith("#")) {
      const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      const regex = new RegExp(`\\b${escaped}\\b`, "gi")
      const matches = text.match(regex)
      count = matches ? matches.length : 0
    } else {
      let idx = lower.indexOf(needle)
      while (idx !== -1) {
        count++
        idx = lower.indexOf(needle, idx + needle.length)
      }
    }

    if (count > 0) {
      hits.push({ ...rule, occurrences: count })
    }
  }

  return hits
}
