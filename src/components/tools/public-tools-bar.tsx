"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import {
  Wrench,
  Crop,
  BarChart3,
  DollarSign,
  Box,
  FileSpreadsheet,
  KeyRound,
  Sparkles,
  ArrowRight,
} from "lucide-react"

const PUBLIC_TOOLS = [
  { href: "/tools", label: "工具总览 & 日历", icon: Wrench, exact: true },
  { href: "/tools/image-studio", label: "商品图合规工坊", icon: Crop },
  { href: "/tools/ads-analyzer", label: "广告 CSV 诊断", icon: BarChart3 },
  { href: "/tools/profit", label: "利润与定价", icon: DollarSign },
  { href: "/tools/logistics", label: "FBA 抛重装箱", icon: Box },
  { href: "/tools/quote", label: "英文报价单", icon: FileSpreadsheet },
  { href: "/tools/keywords", label: "250-Byte 关键词", icon: KeyRound },
]

export function PublicToolsBar() {
  const pathname = usePathname()
  const { data: session } = useSession()

  return (
    <div className="border-b border-border/60 bg-muted/35 pt-20 print:hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-3 space-y-2.5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 border border-emerald-500/25 px-2.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
              免登录免费使用
            </span>
            <span className="text-muted-foreground hidden sm:inline">
              纯本地零额度工具 · 数据不离浏览器 · 草稿自动保存
            </span>
          </div>
          {session ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              进入完整工作台 <ArrowRight className="size-3" />
            </Link>
          ) : (
            <Link
              href="/register"
              className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/15 transition-colors"
            >
              <Sparkles className="size-3" />
              免费注册解锁 AI 副驾驶 & 云端项目
              <ArrowRight className="size-3" />
            </Link>
          )}
        </div>

        <nav className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {PUBLIC_TOOLS.map((tool) => {
            const Icon = tool.icon
            const active = tool.exact
              ? pathname === tool.href
              : pathname.startsWith(tool.href)
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors shrink-0 ${
                  active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "bg-background border border-border/60 text-muted-foreground hover:text-foreground hover:border-border"
                }`}
              >
                <Icon className="size-3.5" />
                {tool.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
