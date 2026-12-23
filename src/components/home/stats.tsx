import { ScrollAnimate } from "@/components/scroll-animate"
import { Globe, Languages, Wrench, Cpu } from "lucide-react"

const stats = [
  {
    icon: Globe,
    value: "7",
    label: "覆盖全球主流电商平台",
    sub: "Amazon · Shopify · TikTok · eBay · Etsy · Walmart · AliExpress",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Wrench,
    value: "10+",
    label: "内置跨境运营辅助工具",
    sub: "利润定价 · 250-Byte · FBA抛重 · 短视频脚本 · 客服回复",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    icon: Cpu,
    value: "6",
    label: "顶级 AI 模型引擎自由切换",
    sub: "DeepSeek · OpenAI · Gemini · 通义千问 · 硅基流动 · OpenRouter",
    color: "text-sky-600 dark:text-sky-400",
    bg: "bg-sky-500/10",
  },
  {
    icon: Languages,
    value: "8",
    label: "母语级多语言本地化输出",
    sub: "中 · 英 · 德 · 法 · 西 · 日 · 葡 · 阿拉伯语一键切换",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10",
  },
]

export function Stats() {
  return (
    <section className="relative border-t border-border/30 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollAnimate>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => {
              const Icon = s.icon
              return (
                <div
                  key={s.label}
                  className="group rounded-2xl border border-border/60 bg-card p-6 transition-all duration-200 hover:border-primary/30 hover:shadow-md"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground tabular-nums">
                      {s.value}
                    </span>
                    <div
                      className={`flex size-10 items-center justify-center rounded-xl ${s.bg} ${s.color}`}
                    >
                      <Icon className="size-5" />
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-foreground">{s.label}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                    {s.sub}
                  </p>
                </div>
              )
            })}
          </div>
        </ScrollAnimate>
      </div>
    </section>
  )
}
