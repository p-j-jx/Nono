import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ShieldCheck } from "lucide-react"

export const metadata: Metadata = {
  title: "隐私政策 | AI 跨境通",
  description: "AI 跨境通（ai-cea.com）用户隐私保护与数据安全政策说明。",
}

export default function PrivacyPage() {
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
            <ShieldCheck className="size-3.5" /> 数据安全与隐私承诺
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">隐私政策</h1>
          <p className="text-xs text-muted-foreground">
            最后更新日期：{new Date().getFullYear()} 年 · 适用站点：AI 跨境通（ai-cea.com）
          </p>
        </div>

        <article className="space-y-6 text-sm text-foreground/85 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">1. 本地工具零上传原则</h2>
            <p>
              本站提供的「电商商品图合规精修工坊（HTML5 Canvas）」「Amazon PPC 广告报表 CSV 诊断仪」「利润与定价计算器」「FBA 抛重装箱计算器」「250-Byte Search Terms 优化器」及「英文报价单」等纯本地工具，均在您的浏览器本地内存中完成计算。您的原始商品图片、完整广告 CSV 文件及本地保存的测算方案不会上传至我们的服务器。
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">2. 账户数据与 API 密钥加密</h2>
            <p>
              当您注册账户并创建云端项目时，我们仅收集提供服务所必需的最小信息（邮箱、昵称、您主动录入的产品项目与生成记录）。您在「个人设置」中自行配置的第三方 AI 服务商 API 密钥（如 DeepSeek、OpenAI、Google Gemini 等）在写入数据库前均经由服务端 <strong>AES-256-GCM</strong> 算法加密存储，仅在您主动发起 AI 生成请求时于内存解密并直连对应模型接口，绝不用于任何其他用途。
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">3. 绝不用于模型训练</h2>
            <p>
              您的 SKU 参数、竞品分析数据、Listing 文案及客服对话记录归您本人所有。AI 跨境通不会将您的商业数据出售给任何第三方，也不会用于训练私有或公开 AI 模型。
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">4. 数据导出与删除权</h2>
            <p>
              您随时可以在工作台内删除单个生成记录、项目或分析历史，或通过导出中心打包带走您的全部文案资产。如需彻底注销账户及清除全部云端数据，请发邮件至{" "}
              <a href="mailto:hello@ai-cea.com" className="text-primary hover:underline">
                hello@ai-cea.com
              </a>
              ，我们将在 7 个工作日内处理完毕。
            </p>
          </section>
        </article>
      </div>
    </div>
  )
}
