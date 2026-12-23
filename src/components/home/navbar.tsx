"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu, Moon, Sparkles, Sun, X, LayoutDashboard, ArrowUpRight } from "lucide-react"
import { useTheme } from "next-themes"
import { useSession } from "next-auth/react"
import { Button, buttonVariants } from "@/components/ui/button"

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
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3">
      <div className="mx-auto max-w-7xl rounded-2xl border border-white/10 bg-[#0B101B]/80 text-white backdrop-blur-xl shadow-2xl shadow-black/25">
        <div className="flex h-14 items-center justify-between px-4 sm:px-5">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-[#07110E] shadow-lg shadow-emerald-500/25">
              <Sparkles className="size-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-white">
                AI<span className="text-emerald-400">跨境通</span>
              </span>
              <span className="hidden sm:inline-flex rounded-md border border-emerald-400/25 bg-emerald-400/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                PRO
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/8 hover:text-white"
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
              aria-label="Toggle theme"
              className="text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            </Button>
            {session ? (
              <Link
                href="/dashboard"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-400 px-3.5 text-xs font-bold text-[#07110E] hover:bg-emerald-300 transition-colors shadow-sm shadow-emerald-400/20"
              >
                <LayoutDashboard className="size-3.5" />
                进入工作台
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-8 items-center rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
                >
                  登录
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-400 px-3.5 text-xs font-bold text-[#07110E] hover:bg-emerald-300 transition-colors shadow-sm shadow-emerald-400/20"
                >
                  免费使用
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
              aria-label="Toggle theme"
              className="text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setOpen(!open)}
              aria-label={open ? "关闭菜单" : "打开菜单"}
              className="text-slate-200 hover:bg-white/10"
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </Button>
          </div>
        </div>

        {open && (
          <div className="border-t border-white/10 md:hidden px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/8 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 mt-2 border-t border-white/10 flex flex-col gap-2">
              {session ? (
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className={buttonVariants({ className: "w-full gap-2 bg-emerald-400 text-[#07110E] hover:bg-emerald-300" })}
                >
                  <LayoutDashboard className="size-4" />
                  进入工作台
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="w-full rounded-lg border border-white/15 py-2 text-center text-xs font-medium text-white"
                  >
                    登录
                  </Link>
                  <Link
                    href="/register"
                    className="w-full rounded-lg bg-emerald-400 py-2 text-center text-xs font-bold text-[#07110E]"
                  >
                    免费注册使用
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
