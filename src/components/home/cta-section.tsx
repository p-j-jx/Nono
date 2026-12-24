import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

export function CTASection() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-slate-900 dark:bg-card px-6 py-16 sm:px-16 sm:py-20 lg:px-24 text-white dark:text-foreground shadow-xl">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[560px] rounded-full bg-indigo-500/20 blur-[110px]"
          />

          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.75rem] leading-[1.15]">
              把繁琐的跨境日常
              <br />
              收进一个安静高效的工作台
            </h2>

            <p className="mt-4 text-sm sm:text-base text-slate-300 dark:text-muted-foreground max-w-lg mx-auto leading-relaxed">
              6 大本地工具免登录直接体验，注册后解锁云端项目管理、6 大 AI 模型引擎与全局流式 AI 副驾驶。
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-300/80 dark:text-muted-foreground">
              {["本地工具零额度不限次", "API 密钥 AES-256-GCM 加密", "兼容 Excel & 亚马逊后台"].map(
                (feature) => (
                  <span key={feature} className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-indigo-400" />
                    {feature}
                  </span>
                )
              )}
            </div>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/tools"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white text-slate-900 px-7 text-sm font-semibold hover:bg-slate-100 transition-colors shadow-sm"
              >
                先免登录体验工具
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-xl border border-white/20 bg-white/5 px-7 text-sm font-semibold text-white dark:text-foreground dark:border-border hover:bg-white/10 transition-colors"
              >
                免费注册完整工作台
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
