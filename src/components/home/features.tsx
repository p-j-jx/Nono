import { ScrollAnimate } from "@/components/scroll-animate"
import {
  FileText,
  DollarSign,
  KeyRound,
  MessageSquareHeart,
  Globe,
  ShieldCheck,
  CalendarDays,
  Swords,
} from "lucide-react"

export function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden border-t border-border/30 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollAnimate>
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              不止于生成文案，更是全能跨境工具助手
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              集 AI 内容创作、所见即所得前台预览、利润定价、关键词优化、合规修复与多语言客服于一体
            </p>
          </div>
        </ScrollAnimate>

        {/* Row 1: Hero feature + Storefront Preview & Localization */}
        <div className="grid gap-px lg:grid-cols-12 rounded-2xl border border-border/50 bg-border/50 overflow-hidden mb-px">
          <ScrollAnimate className="lg:col-span-7">
            <div className="bg-card p-8 h-full">
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 mb-5">
                <FileText className="size-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">
                多模型 AI 内容引擎 & 平台前台实时预览
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5 max-w-lg">
                自由切换 DeepSeek、OpenAI、Gemini、通义千问等 6 大模型引擎；一键生成 7 大平台 Listing 与商品视觉图，并实时预览 Amazon PDP、Google SERP 与 TikTok 移动端效果
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                {["6 大 AI 引擎", "Amazon/Shopify/TikTok 预览", "多站点一键本地化"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-primary/8 px-2.5 py-1 text-primary font-medium"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>
          </ScrollAnimate>

          <ScrollAnimate className="lg:col-span-5" delay={100}>
            <div className="bg-card p-8 h-full">
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-500/10 mb-5">
                <DollarSign className="size-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                跨境利润定价 & 12 国税务落地测算
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                实时核算 FBA/独立站单件净利、ROI、保本 ACOS 与目标利润率反推建议售价，联动 12 国关税与 VAT 成本评估，选品定价心中有数
              </p>
            </div>
          </ScrollAnimate>
        </div>

        {/* Row 2: Three core seller utilities */}
        <div className="grid gap-px sm:grid-cols-3 rounded-2xl border border-border/50 bg-border/50 overflow-hidden mb-px">
          <ScrollAnimate delay={150}>
            <div className="bg-card p-6 h-full">
              <div className="flex size-10 items-center justify-center rounded-lg bg-sky-500/10 mb-3">
                <KeyRound className="size-5 text-sky-600 dark:text-sky-400" />
              </div>
              <h3 className="font-semibold text-sm mb-1">
                250-Byte Search Terms & 词频工具
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                UTF-8 精准字节计数、自动去重与 EPA/FDA 违禁词扫描，一键 AI 拓展长尾词与 PPC 否定词
              </p>
            </div>
          </ScrollAnimate>

          <ScrollAnimate delay={220}>
            <div className="bg-card p-6 h-full">
              <div className="flex size-10 items-center justify-center rounded-lg bg-rose-500/10 mb-3">
                <MessageSquareHeart className="size-5 text-rose-600 dark:text-rose-400" />
              </div>
              <h3 className="font-semibold text-sm mb-1">
                多语言客服与差评回复助手
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                粘贴买家消息或差评，生成母语级礼貌回复 + 中文对照翻译 + 平台合规避坑提醒
              </p>
            </div>
          </ScrollAnimate>

          <ScrollAnimate delay={290}>
            <div className="bg-card p-6 h-full">
              <div className="flex size-10 items-center justify-center rounded-lg bg-amber-500/10 mb-3">
                <CalendarDays className="size-5 text-amber-600 dark:text-amber-400" />
              </div>
              <h3 className="font-semibold text-sm mb-1">
                全球跨境营销节点日历
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Prime Day、黑五网一、返校季等大促实时倒计时与 FBA 入仓提醒，一键带入节日场景建项目
              </p>
            </div>
          </ScrollAnimate>
        </div>

        {/* Row 3: AI Closed-Loop Optimization & Localization */}
        <div className="grid gap-px sm:grid-cols-3 rounded-2xl border border-border/50 bg-border/50 overflow-hidden">
          <ScrollAnimate delay={350}>
            <div className="bg-card p-7 h-full">
              <div className="flex size-11 items-center justify-center rounded-xl bg-teal-500/10 mb-4">
                <ShieldCheck className="size-5 text-teal-600 dark:text-teal-400" />
              </div>
              <h3 className="text-base font-semibold mb-2">质检 → AI 一键合规修复</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                规则引擎检测违禁词、字数上限与关键词覆盖后，直接由 AI 原地重写生成合规新版本
              </p>
            </div>
          </ScrollAnimate>

          <ScrollAnimate delay={420}>
            <div className="bg-card p-7 h-full">
              <div className="flex size-11 items-center justify-center rounded-xl bg-platform-amazon/10 mb-4">
                <Swords className="size-5 text-platform-amazon" />
              </div>
              <h3 className="text-base font-semibold mb-2">竞品诊断 → 一键融合反超</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                中英文混合分词对比竞品关键词缺口与卖点差异，一键吸收高价值词根重写标题与五点
              </p>
            </div>
          </ScrollAnimate>

          <ScrollAnimate delay={490}>
            <div className="bg-card p-7 h-full">
              <div className="flex size-11 items-center justify-center rounded-xl bg-platform-shopify/10 mb-4">
                <Globe className="size-5 text-platform-shopify" />
              </div>
              <h3 className="text-base font-semibold mb-2">一键多站点本地化出海</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                将美国站 Listing 一键克隆并地道本地化至德/法/日/西语及多平台格式导出（TSV/CSV/MD）
              </p>
            </div>
          </ScrollAnimate>
        </div>
      </div>
    </section>
  )
}
