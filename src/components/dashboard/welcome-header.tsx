"use client"

import Link from "next/link"
import { Bot, Plus, CalendarDays, ArrowRight, Sparkles } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { getUpcomingEvents } from "@/lib/marketing-calendar"

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 6) return "夜深了"
  if (hour < 12) return "上午好"
  if (hour < 14) return "中午好"
  if (hour < 18) return "下午好"
  return "晚上好"
}

export function WelcomeHeader({
  userName,
  projectCount,
  todayRecords,
  totalGenerations,
}: {
  userName: string
  projectCount: number
  todayRecords: number
  totalGenerations: number
}) {
  const greeting = getGreeting()
  const nextEvent = getUpcomingEvents()[0]

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card p-6 sm:p-7 shadow-xs">
      {/* Subtle architectural background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-dot-pattern opacity-35 [mask-image:linear-gradient(to_left,#000_10%,transparent_85%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 right-0 h-56 w-80 rounded-full bg-primary/12 blur-3xl"
      />

      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              <Sparkles className="size-3 text-primary" />
              跨境运营工作台
            </span>
            {nextEvent && (
              <Link
                href="/dashboard/tools"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-300 hover:bg-amber-100/80 transition-colors"
              >
                <CalendarDays className="size-3" />
                距「{nextEvent.name}」仅剩 {nextEvent.daysUntil} 天
                <ArrowRight className="size-3" />
              </Link>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {greeting}，<span className="text-primary">{userName}</span>
          </h1>

          <p className="text-sm text-muted-foreground">
            {projectCount > 0
              ? `当前管理 ${projectCount} 个跨境 SKU 项目 · 今日产出 ${todayRecords} 条内容 · 累计生成 ${totalGenerations} 条资产`
              : "欢迎来到全能跨境运营工作台——创建一个产品项目，或直接打开右侧 AI 副驾驶开始高效出海"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("open-ai-copilot"))
            }
            className="gap-2 border-primary/30 bg-background/80 hover:bg-primary/5 text-primary cursor-pointer"
          >
            <Bot className="size-4" />
            问 AI 副驾驶
            <kbd className="hidden sm:inline-flex rounded border border-primary/20 px-1 py-0.5 font-mono text-[10px]">
              ⌘J
            </kbd>
          </Button>
          <Link
            href="/dashboard/new"
            className={buttonVariants({
              className:
                "gap-1.5 bg-foreground text-background hover:bg-foreground/90 shadow-xs",
            })}
          >
            <Plus className="size-4" />
            新建产品项目
          </Link>
        </div>
      </div>
    </div>
  )
}
