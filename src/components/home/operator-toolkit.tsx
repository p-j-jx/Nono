import Link from "next/link"
import { ArrowRight, Calculator, ClipboardCheck, SearchCheck, Tag } from "lucide-react"
import { ScrollAnimate } from "@/components/scroll-animate"

const tools = [
  {
    icon: Calculator,
    label: "算清单品账",
    title: "上架前先看利润",
    description: "把采购、履约、平台佣金、广告与税费放在一起，估算单件贡献利润和保本 ROAS。",
    href: "/lab",
    accent: "text-emerald-700 dark:text-emerald-400",
    background: "bg-emerald-600/10",
  },
  {
    icon: ClipboardCheck,
    label: "发布前自检",
    title: "让 Listing 更完整",
    description: "复核标题与描述长度、关键词覆盖和自定义用词，及时发现需要补齐的内容。",
    href: "/lab?tool=listing",
    accent: "text-primary",
    background: "bg-primary/10",
  },
  {
    icon: Tag,
    label: "活动前测算",
    title: "折扣空间有多大？",
    description: "比较不同活动折扣下的贡献利润，反推不低于目标利润率的折扣边界。",
    href: "/lab?tool=promo",
    accent: "text-amber-700 dark:text-amber-400",
    background: "bg-amber-600/10",
  },
  {
    icon: SearchCheck,
    label: "复用已生成内容",
    title: "从生成走向运营",
    description: "生成记录、收藏内容与质量检查集中在一个工作区，方便整理、迭代和导出。",
    href: "/dashboard/history",
    accent: "text-sky-700 dark:text-sky-400",
    background: "bg-sky-500/10",
  },
]

export function OperatorToolkit() {
  return (
    <section id="operator-toolkit" className="relative border-t border-border/30 bg-muted/20 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollAnimate>
          <div className="mb-10 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">不止生成文案</p>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">把运营中的判断也做得更顺手</h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">从生成内容、发布前检查到成本测算，把常用的跨境运营辅助工具放进同一个工作台。</p>
            </div>
            <Link href="/lab" className="inline-flex min-h-10 w-fit items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium transition-colors hover:border-primary/40 hover:text-primary">
              打开免登录工具箱 <ArrowRight className="size-4" />
            </Link>
          </div>
        </ScrollAnimate>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {tools.map((tool, index) => {
            const Icon = tool.icon
            return (
              <ScrollAnimate key={tool.title} delay={index * 100}>
                <Link href={tool.href} className="group block h-full rounded-2xl border border-border/60 bg-card p-5 transition-colors hover:border-primary/30 sm:p-6">
                  <span className={`flex size-10 items-center justify-center rounded-xl ${tool.background}`}><Icon className={`size-5 ${tool.accent}`} /></span>
                  <p className="mt-5 text-xs font-medium text-muted-foreground">{tool.label}</p>
                  <h3 className="mt-1.5 text-lg font-semibold tracking-tight">{tool.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tool.description}</p>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-primary">工作台中使用 <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span>
                </Link>
              </ScrollAnimate>
            )
          })}
        </div>
      </div>
    </section>
  )
}
