"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { signOut, useSession } from "next-auth/react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Sparkles,
  Moon,
  Sun,
  History,
  LogOut,
  User,
  Settings,
  Menu,
  X,
  Search,
  Bot,
  TrendingUp,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSidebar } from "./sidebar-context"

const PAGE_TITLES: Array<{ prefix: string; title: string; exact?: boolean }> = [
  { prefix: "/dashboard", title: "运营总览", exact: true },
  { prefix: "/dashboard/new", title: "新建项目" },
  { prefix: "/dashboard/tools", title: "工具箱 & 营销日历" },
  { prefix: "/dashboard/image-studio", title: "商品图合规工坊" },
  { prefix: "/dashboard/ads-analyzer", title: "广告 CSV 诊断" },
  { prefix: "/dashboard/profit", title: "利润与定价" },
  { prefix: "/dashboard/logistics", title: "FBA 抛重装箱" },
  { prefix: "/dashboard/quote", title: "英文报价单" },
  { prefix: "/dashboard/keywords", title: "250-Byte 关键词" },
  { prefix: "/dashboard/video-script", title: "短视频分镜" },
  { prefix: "/dashboard/support", title: "客服差评回复" },
  { prefix: "/dashboard/competitor", title: "竞品抓取对比" },
  { prefix: "/dashboard/quality", title: "质检与修复" },
  { prefix: "/dashboard/tax", title: "12国税务测算" },
  { prefix: "/dashboard/projects", title: "项目列表" },
  { prefix: "/dashboard/batch", title: "批量导入与生成" },
  { prefix: "/dashboard/templates", title: "平台模板" },
  { prefix: "/dashboard/history", title: "历史记录" },
  { prefix: "/dashboard/favorites", title: "收藏内容" },
  { prefix: "/dashboard/exports", title: "导出中心" },
  { prefix: "/dashboard/settings", title: "模型与设置" },
]

export function DashboardHeader() {
  const { theme, setTheme } = useTheme()
  const { data: session } = useSession()
  const pathname = usePathname()
  const router = useRouter()
  const { open, toggle } = useSidebar()
  const [fx, setFx] = useState<{ USD: number; EUR: number; GBP: number } | null>(null)

  const currentPageTitle =
    PAGE_TITLES.find((p) =>
      p.exact ? pathname === p.prefix : pathname.startsWith(p.prefix)
    )?.title || "项目详情"

  useEffect(() => {
    let active = true
    fetch("/api/tools/fx")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.ratesToCny) {
          setFx({
            USD: data.ratesToCny.USD,
            EUR: data.ratesToCny.EUR,
            GBP: data.ratesToCny.GBP,
          })
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl print:hidden">
      <div className="flex h-13 items-center justify-between px-4 sm:px-6 gap-3">
        {/* Left: mobile hamburger + Live FX Ticker */}
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden -ml-1.5"
            onClick={toggle}
            aria-label={open ? "关闭菜单" : "打开菜单"}
            aria-expanded={open}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </Button>

          <Link href="/dashboard" className="flex items-center gap-2 lg:hidden">
            <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="size-3" />
            </div>
            <span className="text-sm font-bold">
              AI<span className="text-primary">跨境通</span>
            </span>
          </Link>

          {/* Contextual Breadcrumb */}
          <div className="hidden lg:flex items-center gap-2 text-xs text-muted-foreground min-w-0">
            <Link href="/dashboard" className="hover:text-foreground transition-colors">
              工作台
            </Link>
            {pathname !== "/dashboard" && (
              <>
                <span className="text-border">/</span>
                <span className="font-medium text-foreground truncate">{currentPageTitle}</span>
              </>
            )}
          </div>

          {/* Live cross-border FX ticker */}
          {fx && (
            <Link
              href="/dashboard/quote"
              title="点击进入实时汇率报价单"
              className="hidden xl:inline-flex items-center gap-2.5 rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-[11px] font-mono text-muted-foreground hover:border-primary/30 hover:text-foreground transition-colors"
            >
              <span className="inline-flex items-center gap-1 font-sans font-semibold text-primary">
                <TrendingUp className="size-3" /> 实时牌价
              </span>
              <span>USD/CNY <strong className="text-foreground">{fx.USD.toFixed(2)}</strong></span>
              <span className="text-border">|</span>
              <span>EUR/CNY <strong className="text-foreground">{fx.EUR.toFixed(2)}</strong></span>
              <span className="text-border">|</span>
              <span>GBP/CNY <strong className="text-foreground">{fx.GBP.toFixed(2)}</strong></span>
            </Link>
          )}
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-ai-copilot"))}
            aria-label="打开 AI 副驾驶 (Ctrl+J)"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border bg-card hover:bg-muted/60 h-8 pl-2.5 pr-2 text-xs font-medium text-foreground transition-colors cursor-pointer shadow-2xs"
          >
            <Bot className="size-3.5 text-primary" />
            <span>AI 副驾驶</span>
            <kbd className="hidden md:inline-flex items-center gap-0.5 rounded border border-border bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              ⌘J
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
            aria-label="搜索功能 (Ctrl+K)"
            className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 hover:bg-muted h-8 pl-2.5 pr-2 text-xs text-muted-foreground transition-colors cursor-pointer"
          >
            <Search className="size-3.5" />
            <span>快速跳转</span>
            <kbd className="hidden md:inline-flex items-center gap-0.5 rounded border border-border/60 bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-ai-copilot"))}
            aria-label="打开 AI 副驾驶"
            className="sm:hidden inline-flex items-center justify-center rounded-md size-8 text-primary hover:bg-primary/10 transition-colors"
          >
            <Bot className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
            aria-label="搜索"
            className="sm:hidden inline-flex items-center justify-center rounded-md size-8 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Search className="size-4" />
          </button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="切换主题"
          >
            <Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
            <Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              className="flex size-9 items-center justify-center rounded-full hover:bg-muted transition-colors outline-none cursor-pointer"
              aria-label="用户菜单"
            >
              <div className="flex size-8 items-center justify-center rounded-full bg-foreground text-background text-xs font-semibold shadow-xs">
                {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>
                <div className="text-sm font-medium">{session?.user?.name || "用户"}</div>
                <div className="text-xs text-muted-foreground font-normal">
                  {session?.user?.email}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/dashboard")}>
                <User className="size-4" />
                运营总览
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/dashboard/history")}>
                <History className="size-4" />
                历史记录
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
                <Settings className="size-4" />
                模型与设置
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-destructive focus:text-destructive"
              >
                <LogOut className="size-4" />
                退出登录
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
