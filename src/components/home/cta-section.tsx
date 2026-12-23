import Link from "next/link"
import { ArrowRight, Check, Sparkles } from "lucide-react"

export function CTASection() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#070B14] px-6 py-16 sm:px-16 sm:py-20 lg:px-24 text-white shadow-2xl">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[640px] rounded-full bg-gradient-to-r from-emerald-500/25 via-teal-400/20 to-indigo-500/25 blur-[100px]"
          />

          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300 mb-5">
              <Sparkles className="size-3.5" />
              全链路跨境卖家工具站
            </span>

            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl leading-[1.12]">
              把繁琐的跨境日常
              <br />
              <span className="bg-gradient-to-r from-emerald-300 to-indigo-300 bg-clip-text text-transparent">
                全部交给 AI 跨境通
              </span>
            </h2>

            <p className="mt-5 text-base text-slate-300 max-w-lg mx-auto leading-relaxed">
              商品图合规精修、广告 CSV 诊断、FBA 利润抛重、英文报价单、250-Byte 关键词与多模型 AI 创作，注册即可免费使用。
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
              {["本地工具零额度不限次", "支持自带 6 大 AI 密钥", "导出表格兼容 Excel & 亚马逊"].map(
                (feature) => (
                  <span key={feature} className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-emerald-400" />
                    {feature}
                  </span>
                )
              )}
            </div>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                href="/register"
                className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-400 px-8 text-sm sm:text-base font-bold text-[#07110E] hover:bg-emerald-300 transition-colors shadow-xl shadow-emerald-400/20"
              >
                免费开启工作台
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-xl border border-white/15 bg-white/5 px-8 text-sm sm:text-base font-semibold text-white hover:bg-white/10 transition-colors"
              >
                已有账号直接登录
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
