import { ScrollAnimate } from "@/components/scroll-animate"

const stats = [
  {
    value: "03",
    label: "平台内容预设",
    sub: "Amazon · Shopify · TikTok Shop",
  },
  {
    value: "02",
    label: "结构化导出格式",
    sub: "Amazon TSV · Shopify CSV",
  },
  {
    value: "CSV",
    label: "批量资料导入",
    sub: "下载模板、预览后创建项目",
  },
  {
    value: "可复用",
    label: "项目与历史记录",
    sub: "继续编辑、收藏和整理内容",
  },
]

export function Stats() {
  return (
    <section className="relative border-t border-border/30 py-12 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollAnimate>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl border border-border/50 bg-border/50 overflow-hidden">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className="bg-card p-6 sm:p-8 flex flex-col"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <span className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground tabular-nums">
                  {s.value}
                </span>
                <span className="mt-2 text-sm font-medium text-foreground">
                  {s.label}
                </span>
                <span className="mt-1 text-xs text-muted-foreground/80">
                  {s.sub}
                </span>
              </div>
            ))}
          </div>
        </ScrollAnimate>
      </div>
    </section>
  )
}
