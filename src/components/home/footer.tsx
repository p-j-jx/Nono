import { Sparkles } from "lucide-react"
import Link from "next/link"

const footerLinks = [
  {
    title: "硬核工具",
    links: [
      { label: "商品图合规精修工坊", href: "/dashboard/image-studio" },
      { label: "Amazon 广告 CSV 诊断", href: "/dashboard/ads-analyzer" },
      { label: "利润定价 & FBA 抛重", href: "/dashboard/profit" },
      { label: "实时汇率英文报价单", href: "/dashboard/quote" },
    ],
  },
  {
    title: "AI 运营引擎",
    links: [
      { label: "多平台 Listing 创作", href: "/dashboard/new" },
      { label: "关键词 250-Byte 工具", href: "/dashboard/keywords" },
      { label: "TikTok 短视频分镜", href: "/dashboard/video-script" },
      { label: "多语言客服回复助手", href: "/dashboard/support" },
    ],
  },
  {
    title: "账户与支持",
    links: [
      { label: "免费注册", href: "/register" },
      { label: "立即登录", href: "/login" },
      { label: "常见问题", href: "/#faq" },
      { label: "联系我们", href: "mailto:hello@ai-cea.com" },
    ],
  },
]

export function Footer() {
  return (
    <footer id="about" className="border-t border-border/40 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link href="/" className="mb-4 flex items-center gap-2.5 group">
              <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
                <Sparkles className="size-4" />
              </div>
              <span className="text-base font-extrabold tracking-tight">
                AI<span className="text-primary">跨境通</span>
              </span>
            </Link>
            <p className="max-w-xs text-xs sm:text-sm leading-relaxed text-muted-foreground">
              新一代跨境电商全能工具台——集商品图合规精修、广告 CSV 诊断、利润抛重核算、实时汇率报价与 6 大 AI 模型引擎于一体。
            </p>
          </div>

          {footerLinks.map((group) => (
            <div key={group.title}>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-foreground/80">
                {group.title}
              </h4>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-border/30 pt-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground/70">
          <p>&copy; {new Date().getFullYear()} AI跨境通 (ai-cea.com). All rights reserved.</p>
          <p>Built for global Chinese cross-border sellers</p>
        </div>
      </div>
    </footer>
  )
}
