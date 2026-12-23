/**
 * Global cross-border e-commerce marketing & promotion calendar.
 */

export type CalendarRegion = "US" | "EU" | "UK" | "JP" | "GLOBAL"

export type MarketingEvent = {
  id: string
  name: string
  englishName: string
  month: number // 1-12
  day: number // 1-31
  region: CalendarRegion
  tier: "S" | "A" | "B"
  prepDaysBefore: number // recommended listing & ad prep lead time
  fbaCutoffDaysBefore: number // recommended FBA inbound deadline
  hotCategories: string[]
  tips: string
  recommendedPlatform: string
}

export const MARKETING_EVENTS: MarketingEvent[] = [
  {
    id: "new-year-fitness",
    name: "新年健身与整理季",
    englishName: "New Year Resolution & Fitness",
    month: 1,
    day: 1,
    region: "GLOBAL",
    tier: "A",
    prepDaysBefore: 35,
    fbaCutoffDaysBefore: 50,
    hotCategories: ["运动户外", "家居收纳", "健康个护"],
    tips: "主打习惯养成、居家健身与收纳整理场景，强调「New Year New You」",
    recommendedPlatform: "amazon",
  },
  {
    id: "valentines-day",
    name: "情人节",
    englishName: "Valentine's Day",
    month: 2,
    day: 14,
    region: "GLOBAL",
    tier: "A",
    prepDaysBefore: 30,
    fbaCutoffDaysBefore: 45,
    hotCategories: ["礼盒首饰", "美容个护", "家居氛围灯", "时尚配饰"],
    tips: "提前 3 周在标题与五点嵌入 Gift for Her/Him 关键词，主图增加礼盒感",
    recommendedPlatform: "shopify",
  },
  {
    id: "spring-sale",
    name: "Amazon 春季大促",
    englishName: "Amazon Big Spring Sale",
    month: 3,
    day: 20,
    region: "US",
    tier: "A",
    prepDaysBefore: 30,
    fbaCutoffDaysBefore: 45,
    hotCategories: ["园艺户外", "清洁家电", "春装鞋帽", "旅行出行"],
    tips: "聚焦春季换新、庭院整理与户外露营刚需词",
    recommendedPlatform: "amazon",
  },
  {
    id: "mothers-day",
    name: "母亲节",
    englishName: "Mother's Day",
    month: 5,
    day: 10,
    region: "US",
    tier: "A",
    prepDaysBefore: 30,
    fbaCutoffDaysBefore: 45,
    hotCategories: ["美妆护肤", "厨房家居", "定制礼品", "按摩个护"],
    tips: "强化情感共鸣文案与礼赠属性，TikTok 短视频开箱效果极佳",
    recommendedPlatform: "tiktok",
  },
  {
    id: "fathers-day",
    name: "父亲节",
    englishName: "Father's Day",
    month: 6,
    day: 21,
    region: "US",
    tier: "B",
    prepDaysBefore: 25,
    fbaCutoffDaysBefore: 40,
    hotCategories: ["电子数码", "工具五金", "户外烧烤", "男士理容"],
    tips: "突出实用科技感与耐用参数，布局 Dad Gifts 长尾词",
    recommendedPlatform: "amazon",
  },
  {
    id: "prime-day",
    name: "Amazon Prime Day 会员日",
    englishName: "Amazon Prime Day",
    month: 7,
    day: 15,
    region: "GLOBAL",
    tier: "S",
    prepDaysBefore: 45,
    fbaCutoffDaysBefore: 60,
    hotCategories: ["消费电子", "家居家电", "运动户外", "美妆个护"],
    tips: "全年仅次于黑五的流量高峰！务必提前 6 周完成 A+ 页面优化、Coupon 配置与站外预热",
    recommendedPlatform: "amazon",
  },
  {
    id: "back-to-school",
    name: "欧美返校季",
    englishName: "Back to School",
    month: 8,
    day: 15,
    region: "US",
    tier: "A",
    prepDaysBefore: 35,
    fbaCutoffDaysBefore: 50,
    hotCategories: ["数码配件", "文具背包", "宿舍收纳", "服饰鞋包"],
    tips: "锁定大学生宿舍 (Dorm Essentials) 与家长采购词，客单价与复购率高",
    recommendedPlatform: "amazon",
  },
  {
    id: "prime-big-deal-days",
    name: "秋季 Prime 大促",
    englishName: "Prime Big Deal Days",
    month: 10,
    day: 8,
    region: "GLOBAL",
    tier: "A",
    prepDaysBefore: 35,
    fbaCutoffDaysBefore: 55,
    hotCategories: ["秋冬家居", "消费电子", "早鸟圣诞礼品"],
    tips: "Q4 旺季第一枪，用来拉升 BSR 排名与积累黑五前的 Review",
    recommendedPlatform: "amazon",
  },
  {
    id: "halloween",
    name: "万圣节",
    englishName: "Halloween",
    month: 10,
    day: 31,
    region: "US",
    tier: "A",
    prepDaysBefore: 40,
    fbaCutoffDaysBefore: 55,
    hotCategories: ["派对装饰", "Cosplay 服饰", "灯饰道具", "宠物装扮"],
    tips: "TikTok 视觉冲击力极强，提前 40 天起量短视频种草",
    recommendedPlatform: "tiktok",
  },
  {
    id: "black-friday",
    name: "黑五网一 (BFCM)",
    englishName: "Black Friday & Cyber Monday",
    month: 11,
    day: 27,
    region: "GLOBAL",
    tier: "S",
    prepDaysBefore: 50,
    fbaCutoffDaysBefore: 70,
    hotCategories: ["全品类爆发", "电子数码", "家居家电", "服饰美妆"],
    tips: "全年最大流量爆发期！独立站做好邮件预热，Amazon 提前锁定促销位与广告预算",
    recommendedPlatform: "amazon",
  },
  {
    id: "christmas",
    name: "圣诞购物季",
    englishName: "Christmas Holiday Season",
    month: 12,
    day: 25,
    region: "EU",
    tier: "S",
    prepDaysBefore: 45,
    fbaCutoffDaysBefore: 65,
    hotCategories: ["节日礼盒", "玩具游戏", "家居装饰", "冬季保暖"],
    tips: "重点覆盖 Stocking Stuffers、Christmas Gift Ideas 等高转化礼品词，注意 12 月中旬后物流截单时间",
    recommendedPlatform: "shopify",
  },
  {
    id: "jp-winter-bonus",
    name: "日本年终大促 & 福袋季",
    englishName: "Japan Year-End & Fukubukuro",
    month: 12,
    day: 10,
    region: "JP",
    tier: "A",
    prepDaysBefore: 35,
    fbaCutoffDaysBefore: 50,
    hotCategories: ["精致小家电", "保暖家居", "美妆礼盒", "收纳用品"],
    tips: "日本站重视敬语表达、详细尺寸规格表与细节图说明",
    recommendedPlatform: "amazon",
  },
]

export type UpcomingEvent = MarketingEvent & {
  nextDate: Date
  daysUntil: number
  phase: "urgent" | "prep" | "upcoming"
  phaseLabel: string
}

export function getUpcomingEvents(now = new Date()): UpcomingEvent[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  return MARKETING_EVENTS.map((ev) => {
    let target = new Date(today.getFullYear(), ev.month - 1, ev.day)
    if (target.getTime() < today.getTime()) {
      target = new Date(today.getFullYear() + 1, ev.month - 1, ev.day)
    }
    const daysUntil = Math.round(
      (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    )

    let phase: UpcomingEvent["phase"] = "upcoming"
    let phaseLabel = "远期规划"
    if (daysUntil <= ev.prepDaysBefore) {
      phase = "urgent"
      phaseLabel = "文案/广告冲刺期"
    } else if (daysUntil <= ev.fbaCutoffDaysBefore + 15) {
      phase = "prep"
      phaseLabel = "备货/入仓窗口"
    }

    return {
      ...ev,
      nextDate: target,
      daysUntil,
      phase,
      phaseLabel,
    }
  }).sort((a, b) => a.daysUntil - b.daysUntil)
}
