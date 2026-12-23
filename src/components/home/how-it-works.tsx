import { ScrollAnimate } from "@/components/scroll-animate"
import { Calculator, Crop, ShieldCheck, Globe } from "lucide-react"

const steps = [
  {
    num: "01",
    icon: Calculator,
    title: "选品核算与报价",
    description: "用 FBA 抛重装箱 + 实时汇率利润计算器算清保本 ACOS 与安全定价，一键输出英文报价单",
  },
  {
    num: "02",
    icon: Crop,
    title: "主图精修与文案创作",
    description: "Canvas 工坊秒出 2000px 纯白合规主图与 4 平台套裁，同步抓取竞品生成多平台 Listing 与短视频分镜",
  },
  {
    num: "03",
    icon: ShieldCheck,
    title: "合规排雷与广告止血",
    description: "250-Byte 关键词去重、EPA/FDA 违禁词扫描 + AI 一键修复；上传广告 CSV 自动导出精确否定词",
  },
  {
    num: "04",
    icon: Globe,
    title: "多站点本地化出海",
    description: "一键克隆并本地化至德/法/日/西语，导出平台 TSV/CSV 上架，搭配多语言客服与 ⌘J AI 副驾驶护航",
  },
]

export function HowItWorks() {
  return (
    <section className="relative overflow-hidden border-t border-border/30 bg-muted/25 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollAnimate>
          <div className="mx-auto max-w-2xl text-center mb-14">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              从选品定价到全球放量，一套工作流跑通
            </h2>
            <p className="mt-4 text-muted-foreground text-base sm:text-lg">
              每个环节都有对应的硬核工具与 AI 副驾驶无缝衔接
            </p>
          </div>
        </ScrollAnimate>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => {
            const Icon = step.icon
            return (
              <ScrollAnimate key={step.num} delay={i * 80}>
                <div className="group h-full rounded-2xl border border-border/60 bg-card p-6 transition-all duration-200 hover:border-primary/35 hover:shadow-md">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </div>
                    <span className="font-mono text-2xl font-extrabold text-muted-foreground/25 group-hover:text-primary/40 transition-colors">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="text-[15px] font-bold mb-2">{step.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </ScrollAnimate>
            )
          })}
        </div>
      </div>
    </section>
  )
}
