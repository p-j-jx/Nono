import Link from "next/link"
import { ArrowUpRight, Check, ChevronDown, Circle, FileCheck2, Sparkles, Wand2 } from "lucide-react"
import { Button } from "@/components/ui/button"

const platforms = ["Amazon", "Shopify", "TikTok Shop"]

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-32 sm:pb-28 sm:pt-40">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_18%,oklch(0.77_0.15_153_/_0.16),transparent_30%),radial-gradient(circle_at_12%_24%,oklch(0.86_0.12_100_/_0.12),transparent_28%)]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        <div className="absolute right-[8%] top-[8%] size-72 rounded-full border border-primary/10" />
        <div className="absolute right-[11%] top-[12%] size-56 rounded-full border border-primary/10" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-8">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5 text-xs font-medium text-primary opacity-0 animate-fade-up">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/50" /><span className="relative inline-flex size-2 rounded-full bg-primary" /></span>
            为跨境运营而生的 AI 工作台
          </div>
          <h1 className="max-w-xl text-[2.65rem] font-semibold leading-[1.04] tracking-[-0.06em] opacity-0 animate-fade-up sm:text-6xl lg:text-[4.7rem]">
            把一个产品，<br /><span className="text-primary">变成一套能卖的内容。</span>
          </h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-muted-foreground opacity-0 animate-fade-up animation-delay-200 sm:text-lg">
            从产品信息到平台 Listing、关键词、视觉素材和发布前检查。AI 跨境通把重复的运营工作串成一条可复用、可核对、可导出的工作流。
          </p>
          <div className="mt-8 flex flex-col gap-3 opacity-0 animate-fade-up animation-delay-300 sm:flex-row">
            <Link href="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-colors hover:bg-primary/90">
              免费创建第一个项目 <ArrowUpRight className="size-4" />
            </Link>
            <Link href="#workflow" className="inline-flex h-12 items-center justify-center rounded-xl border border-input bg-background px-6 text-sm font-medium transition-colors hover:bg-muted">
              看工作流怎么跑
            </Link>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground opacity-0 animate-fade-in animation-delay-500">
            <span className="font-medium text-foreground">一份信息，多平台复用</span><span className="text-border">/</span><span>规则检查可解释</span><span className="text-border">/</span><span>结果随时可编辑</span>
          </div>
        </div>

        <div className="relative opacity-0 animate-fade-up animation-delay-200">
          <div className="absolute -inset-8 -z-10 rounded-[2rem] bg-primary/10 blur-3xl" />
          <div className="overflow-hidden rounded-[1.4rem] border border-foreground/10 bg-card shadow-[0_24px_80px_-28px_oklch(0.18_0.02_258_/_0.45)]">
            <div className="flex items-center justify-between border-b border-border/60 bg-foreground px-4 py-3 text-background sm:px-5">
              <div className="flex items-center gap-2.5"><span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Sparkles className="size-3.5" /></span><span className="text-sm font-medium">新建运营项目</span></div><span className="rounded-full bg-background/10 px-2.5 py-1 text-[10px] text-background/70">未发布 · 草稿</span>
            </div>
            <div className="grid gap-0 md:grid-cols-[0.86fr_1.14fr]">
              <div className="space-y-5 border-b border-border/60 p-5 md:border-b-0 md:border-r sm:p-6">
                <div><p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">01 · 产品基础</p><div className="rounded-xl border border-primary/40 bg-primary/5 px-3.5 py-3 text-sm font-medium shadow-[0_0_0_3px_oklch(0.57_0.16_153_/_0.08)]">无线蓝牙降噪耳机 Pro Max</div></div>
                <div><p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">02 · 输出平台</p><div className="flex flex-wrap gap-2">{platforms.map((platform, index) => <span key={platform} className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium ${index < 2 ? "border-primary/30 bg-primary/8 text-foreground" : "border-border/70 text-muted-foreground"}`}>{index < 2 ? <Check className="size-3.5 text-primary" /> : <Circle className="size-3 text-muted-foreground/40" />}{platform}</span>)}</div></div>
                <div><p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">03 · 核心卖点</p><div className="space-y-2 text-xs text-muted-foreground"><p className="rounded-lg bg-muted/60 px-3 py-2">40 小时续航 · 主动降噪 · 折叠便携</p><p className="rounded-lg bg-muted/60 px-3 py-2">通勤、差旅、远程办公使用场景</p></div></div>
                <Button className="h-11 w-full gap-2 rounded-xl"><Wand2 className="size-4" />生成一套内容</Button>
              </div>
              <div className="bg-muted/25 p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between"><div><p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-primary">示意内容 · 非实时生成</p><h2 className="mt-1 text-sm font-semibold">Amazon · English</h2></div><span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-400"><span className="size-1.5 rounded-full bg-emerald-500" />示例</span></div>
                <div className="space-y-3"><div className="rounded-xl border border-border/70 bg-card p-4 shadow-sm"><div className="mb-2 flex items-center justify-between"><span className="text-[11px] font-semibold text-muted-foreground">商品标题</span><span className="text-[10px] text-emerald-600">示意长度</span></div><p className="text-sm font-medium leading-6">Wireless Bluetooth Headphones with Active Noise Cancelling, 40Hr Playtime and Foldable Over-Ear Design</p></div><div className="rounded-xl border border-border/70 bg-card p-4 shadow-sm"><div className="mb-2 flex items-center justify-between"><span className="text-[11px] font-semibold text-muted-foreground">发布前检查</span><span className="inline-flex items-center gap-1 text-[10px] text-emerald-600"><FileCheck2 className="size-3" />检查示例</span></div><div className="space-y-2">{["标题长度可在工作台检查", "可配置关键词检查项", "自定义用词检查示例"].map((item) => <p key={item} className="flex items-center gap-2 text-xs text-muted-foreground"><Check className="size-3.5 text-emerald-600" />{item}</p>)}</div></div><div className="flex items-center justify-between rounded-xl border border-dashed border-border bg-background/70 px-4 py-3 text-xs text-muted-foreground"><span>界面示意 · 结果以实际生成为准</span><ChevronDown className="size-4" /></div></div>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-xl border border-border/70 bg-card px-3 py-2.5 text-xs shadow-lg sm:flex"><span className="flex size-7 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600"><FileCheck2 className="size-3.5" /></span><span><strong className="block text-foreground">发布前更有把握</strong><span className="text-muted-foreground">规则、关键词、格式一起看</span></span></div>
        </div>
      </div>
    </section>
  )
}
