"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu, Moon, Sparkles, Sun, X, LayoutDashboard, ArrowUpRight } from "lucide-react"
import { useTheme } from "next-themes"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"

const navLinks = [
  { label: "免费工具箱", href: "/tools" },
  { label: "核心能力", href: "/#features" },
  { label: "平台生态", href: "/#platforms" },
  { label: "常见问题", href: "/#faq" },
]

export function Navbar() {
  const [open, setOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const { data: session } = useSession()

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-15 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background shadow-xs">
            <Sparkles className="size-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold tracking-tight text-foreground">
              AI 跨境通
            </span>
            <span className="hidden sm:inline-flex rounded border border-border bg-muted/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
              PRO
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="切换主题"
          >
            <Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
            <Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
          </Button>
          {session ? (
            <Link
              href="/dashboard"
              className="inline-flex h-8.5 items-center gap-1.5 rounded-lg bg-foreground px-3.5 text-xs font-semibold text-background hover:bg-foreground/90 transition-colors shadow-xs"
            >
              <LayoutDashboard className="size-3.5" />
              进入工作台
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-8.5 items-center rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground hover:bg-muted/60 transition-colors"
              >
                登录
              </Link>
              <Link
                href="/register"
                className="inline-flex h-8.5 items-center gap-1 rounded-lg bg-foreground px-3.5 text-xs font-semibold text-background hover:bg-foreground/90 transition-colors shadow-xs"
              >
                免费开始
                <ArrowUpRight className="size-3.5" />
              </Link>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="切换主题"
          >
            <Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
            <Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setOpen(!open)}
            aria-label={open ? "关闭菜单" : "打开菜单"}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border/60 bg-background md:hidden px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 mt-2 border-t border-border/60 flex flex-col gap-2">
            {session ? (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="w-full rounded-lg bg-foreground py-2 text-center text-xs font-semibold text-background"
              >
                进入工作台
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="w-full rounded-lg border border-border py-2 text-center text-xs font-medium text-foreground"
                >
                  登录
                </Link>
                <Link
                  href="/register"
                  className="w-full rounded-lg bg-foreground py-2 text-center text-xs font-semibold text-background"
                >
                  免费注册使用
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
