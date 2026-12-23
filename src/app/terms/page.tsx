import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, FileText } from "lucide-react"

export const metadata: Metadata = {
  title: "服务条款 | AI 跨境通",
  description: "AI 跨境通（ai-cea.com）用户服务协议与免责声明。",
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background py-14 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> 返回首页
        </Link>

        <div className="space-y-2 border-b border-border pb-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
            <FileText className="size-3.5" /> 服务协议
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">服务条款</h1>
          <p className="text-xs text-muted-foreground">
            最后更新日期：{new Date().getFullYear()} 年 · 适用站点：AI 跨境通（ai-cea.com）
          </p>
        </div>

        <article className="space-y-6 text-sm text-foreground/85 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">1. 服务说明</h2>
            <p>
              AI 跨境通（ai-cea.com）为跨境电商卖家提供多平台文案创作、商品图合规精修、广告 CSV 诊断、利润与 FBA 抛重核算、实时汇率报价单、关键词工具及 AI 运营副驾驶服务。使用本网站即表示您同意遵守本服务条款。
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">2. 合规与参考性免责声明</h2>
            <p>
              本站提供的跨境税率、FBA 配送费估算、实时汇率换算、违禁词与 EPA/FDA 敏感词扫描、以及 AI 生成的文案与客服建议均作为运营辅助参考。各国海关税则、平台政策（Amazon / Shopify / TikTok 等）及物流报价随时可能调整，请您在正式上架、报关或投放前以平台官方与清关行最新标准为准。
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">3. 知识产权归属</h2>
            <p>
              您在本站上传的商品图片、产品资料以及通过本站工具生成的 Listing 文案、报价单与导出表格，其商业使用权归您本人所有。请确保您提交的产品资料及抓取的公开参考信息不侵犯第三方商标权、版权或专利权。
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">4. 合理使用规范</h2>
            <p>
              禁止利用本站接口进行恶意自动化刷量、攻击第三方网站或生成违法违规内容。对于违反合理使用原则或滥用配额的账号，我们保留暂停或终止服务的权利。
            </p>
          </section>
        </article>
      </div>
    </div>
  )
}
