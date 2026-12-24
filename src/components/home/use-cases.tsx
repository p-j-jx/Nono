import { ScrollAnimate } from "@/components/scroll-animate"
import { Rocket, Users, Layers, Globe2 } from "lucide-react"

const cases = [
  {
    icon: Rocket,
    badge: "新品上架",
    title: "从 0 到 1 快速铺货",
    description:
      "把产品资料整理成可编辑的多平台内容草稿，集中检查并导出，减少在不同文档之间来回整理。",
    bullets: [
      "按平台预设生成内容草稿",
      "查看长度与自定义关键词检查",
      "导出支持的 TSV / CSV 格式",
    ],
  },
  {
    icon: Users,
    badge: "中小卖家",
    title: "小团队内容协作",
    description:
      "把产品信息、内容草稿和历史版本放在同一项目中，方便小团队复用资料并完成人工审核。",
    bullets: [
      "集中管理产品资料与版本",
      "保留编辑和复核空间",
      "按账户页面显示的额度使用",
    ],
  },
  {
    icon: Layers,
    badge: "多店铺运营",
    title: "一份信息，多店复用",
    description:
      "在项目中维护产品资料与输出语言，生成不同市场的草稿，再由团队按站点要求复核调整。",
    bullets: [
      "按项目选择输出语言",
      "项目化管理，版本可追溯",
      "历史记录随时复用迭代",
    ],
  },
  {
    icon: Globe2,
    badge: "品牌出海",
    title: "国货品牌的英文表达",
    description:
      "把「性价比高」翻译成西方消费者听得懂的「value for money」。可结合品牌语气与目标市场语境调整表达。",
    bullets: [
      "减少直译腔的草稿起点",
      "按品牌语气调整表达",
      "品牌信息可编辑复核",
    ],
  },
]

export function UseCases() {
  return (
    <section className="relative border-t border-border/30 bg-muted/20 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollAnimate>
          <div className="mx-auto max-w-2xl text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              四种常见的内容运营场景
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              不管你是个人卖家、跨境团队还是品牌方，从产品资料整理到多市场表达，都可以从这里开始
            </p>
          </div>
        </ScrollAnimate>

        <div className="grid gap-px sm:grid-cols-2 rounded-2xl border border-border/50 bg-border/50 overflow-hidden">
          {cases.map((c, i) => {
            const Icon = c.icon
            return (
              <ScrollAnimate key={c.title} delay={i * 80}>
                <div className="bg-card p-8 h-full flex flex-col">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
                      <Icon className="size-5 text-primary" />
                    </div>
                    <span className="inline-flex items-center rounded-md bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground tracking-wider uppercase">
                      {c.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold mb-2.5">{c.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                    {c.description}
                  </p>

                  <ul className="mt-auto space-y-2 pt-4 border-t border-border/40">
                    {c.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2 text-xs text-foreground/75"
                      >
                        <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary/60" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollAnimate>
            )
          })}
        </div>
      </div>
    </section>
  )
}
