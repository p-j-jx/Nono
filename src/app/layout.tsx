import type { Metadata } from "next"
import { GeistMono } from "geist/font/mono"
import { GeistSans } from "geist/font/sans"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const siteUrl = "https://www.ai-cea.com"
const siteName = "AI跨境通"
const siteDescription =
  "免登录试算折扣、单品利润和补货量，检查上架文案。登录后可用 AI 生成多平台商品内容并管理项目。"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AI跨境通 · 定价、补货与商品内容工作台",
    template: "%s | AI跨境通",
  },
  description: siteDescription,
  keywords: [
    "跨境电商",
    "AI文案生成",
    "亚马逊listing",
    "Amazon文案",
    "Shopify文案",
    "TikTok Shop",
    "跨境电商工具",
    "商品描述生成",
    "SEO关键词",
    "营销图片生成",
    "AI营销",
    "出海工具",
  ],
  authors: [{ name: "AI跨境通" }],
  creator: "AI跨境通",
  publisher: "AI跨境通",
  applicationName: siteName,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: siteUrl,
    siteName,
    title: "AI跨境通 · 定价、补货与商品内容工作台",
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: "AI跨境通 · 定价、补货与商品内容工作台",
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    telephone: false,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="zh-CN"
      className={`h-full antialiased ${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
