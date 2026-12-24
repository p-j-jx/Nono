import { ScrollAnimate } from "@/components/scroll-animate"

const steps = [
  {
    num: "01",
    title: "建立产品底稿",
    description: "一次填写品类、卖点、受众、关键词和合规边界",
  },
  {
    num: "02",
    title: "设定市场语境",
    description: "选择平台、目标国家、语言和品牌表达方式",
  },
  {
    num: "03",
    title: "生成并比较版本",
    description: "同时获得平台内容、视觉提示词和可编辑版本",
  },
  {
    num: "04",
    title: "检查后再发布",
    description: "看长度、关键词和用词提醒，再导出到运营流程",
  },
]

export function HowItWorks() {
  return (
    <section id="workflow" className="relative overflow-hidden border-t border-border/30 bg-muted/20 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollAnimate>
          <div className="mx-auto max-w-2xl text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              从产品底稿到发布前确认
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              把 AI 的速度和运营人员的判断放在同一条工作流里
            </p>
          </div>
        </ScrollAnimate>

        <div className="grid gap-px md:grid-cols-4 rounded-2xl border border-border/50 bg-border/50 overflow-hidden">
          {steps.map((step, i) => (
            <ScrollAnimate key={step.num} delay={i * 100}>
              <div className="bg-card p-8 h-full">
                <span className="text-3xl font-bold text-primary/25 tabular-nums">
                  {step.num}
                </span>
                <h3 className="mt-3 text-[15px] font-semibold">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </ScrollAnimate>
          ))}
        </div>
      </div>
    </section>
  )
}
