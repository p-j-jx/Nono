"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Plus,
  FileText,
  ImageIcon,
  Upload,
  FolderKanban,
  History,
  Star,
  Download,
  LayoutTemplate,
  Settings,
  Sparkles,
  Swords,
  ShieldCheck,
  Shield,
  Calculator,
  PanelLeftClose,
  PanelLeftOpen,
  Wrench,
  DollarSign,
  KeyRound,
  MessageSquareHeart,
  Clapperboard,
  Box,
  BarChart3,
  FileSpreadsheet,
  Crop,
  ChevronDown,
  Search,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useSidebar } from "./sidebar-context"

type NavItem = {
  label: string
  href: string
  icon: typeof LayoutDashboard
  exact?: boolean
}

type NavGroup = {
  id: string
  label: string
  defaultOpen: boolean
  items: NavItem[]
}

const primaryItems: NavItem[] = [
  { label: "运营总览", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "新建项目", href: "/dashboard/new", icon: Plus },
  { label: "工具箱 & 日历", href: "/dashboard/tools", icon: Wrench },
]

const navGroups: NavGroup[] = [
  {
    id: "utilities",
    label: "效率工具",
    defaultOpen: true,
    items: [
      { label: "商品图合规工坊", href: "/dashboard/image-studio", icon: Crop },
      { label: "广告 CSV 诊断", href: "/dashboard/ads-analyzer", icon: BarChart3 },
      { label: "利润与定价", href: "/dashboard/profit", icon: DollarSign },
      { label: "FBA 抛重装箱", href: "/dashboard/logistics", icon: Box },
      { label: "英文报价单", href: "/dashboard/quote", icon: FileSpreadsheet },
      { label: "250-Byte 关键词", href: "/dashboard/keywords", icon: KeyRound },
    ],
  },
  {
    id: "ai-studio",
    label: "AI 创作与分析",
    defaultOpen: true,
    items: [
      { label: "文案生成", href: "/dashboard/copy", icon: FileText },
      { label: "AI 商品图", href: "/dashboard/images", icon: ImageIcon },
      { label: "短视频分镜", href: "/dashboard/video-script", icon: Clapperboard },
      { label: "客服差评回复", href: "/dashboard/support", icon: MessageSquareHeart },
      { label: "竞品抓取对比", href: "/dashboard/competitor", icon: Swords },
      { label: "质检与修复", href: "/dashboard/quality", icon: ShieldCheck },
      { label: "12国税务测算", href: "/dashboard/tax", icon: Calculator },
    ],
  },
  {
    id: "assets",
    label: "资产与管理",
    defaultOpen: false,
    items: [
      { label: "项目列表", href: "/dashboard/projects", icon: FolderKanban },
      { label: "批量生成", href: "/dashboard/batch", icon: Upload },
      { label: "平台模板", href: "/dashboard/templates", icon: LayoutTemplate },
      { label: "历史记录", href: "/dashboard/history", icon: History },
      { label: "收藏内容", href: "/dashboard/favorites", icon: Star },
      { label: "导出中心", href: "/dashboard/exports", icon: Download },
    ],
  },
]

function NavLink({
  href,
  icon: Icon,
  label,
  active,
  collapsed,
  onClick,
}: {
  href: string
  icon: typeof LayoutDashboard
  label: string
  active: boolean
  collapsed: boolean
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={cn(
        "group relative flex items-center gap-2.5 rounded-lg text-[13px] transition-all duration-150",
        collapsed ? "justify-center px-2 py-2" : "px-2.5 py-1.5",
        active
          ? "bg-card text-foreground font-semibold shadow-2xs ring-1 ring-border/80"
          : "text-muted-foreground font-medium hover:bg-background/70 hover:text-foreground"
      )}
    >
      {active && !collapsed && (
        <span
          aria-hidden
          className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r-full bg-primary"
        />
      )}
      <Icon
        className={cn(
          "size-4 shrink-0 transition-colors",
          active ? "text-primary" : "text-muted-foreground/80 group-hover:text-foreground"
        )}
      />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  )
}

export function DashboardSidebar({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname()
  const { open, close, collapsed, toggleCollapsed } = useSidebar()

  const isActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href
    return pathname.startsWith(item.href)
  }

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {}
    for (const g of navGroups) {
      const hasActive = g.items.some((it) => pathname.startsWith(it.href))
      init[g.id] = g.defaultOpen || hasActive
    }
    return init
  })

  function toggleGroup(id: string) {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  function renderContent(forceExpanded = false) {
    const isCollapsed = forceExpanded ? false : collapsed
    return (
      <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
        {/* Top Brand + Quick Search */}
        <div className={cn("pt-4 pb-3 space-y-3", isCollapsed ? "px-2" : "px-3.5")}>
          <Link
            href="/dashboard"
            className={cn(
              "flex items-center gap-2.5",
              isCollapsed ? "justify-center" : "px-1"
            )}
            onClick={close}
            title={isCollapsed ? "AI 跨境通" : undefined}
          >
            <div className="flex size-7 items-center justify-center rounded-lg bg-foreground text-background shadow-xs shrink-0">
              <Sparkles className="size-3.5" />
            </div>
            {!isCollapsed && (
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-sm font-bold tracking-tight text-foreground truncate">
                  AI 跨境通
                </span>
                <span className="rounded border border-border bg-background px-1.5 py-0.2 font-mono text-[9px] font-semibold text-muted-foreground">
                  PRO
                </span>
              </div>
            )}
          </Link>

          {!isCollapsed && (
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("open-command-palette"))
              }
              className="flex w-full items-center justify-between rounded-lg border border-border/80 bg-background/80 px-2.5 py-1.5 text-xs text-muted-foreground hover:border-border hover:text-foreground transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <Search className="size-3.5" />
                搜索工具或页面…
              </span>
              <kbd className="rounded border border-border/70 bg-muted/60 px-1 py-0.2 font-mono text-[10px]">
                ⌘K
              </kbd>
            </button>
          )}
        </div>

        {/* Scrollable Navigation */}
        <nav
          className={cn(
            "flex-1 overflow-y-auto space-y-4 pb-4",
            isCollapsed ? "px-2" : "px-3"
          )}
        >
          {/* Primary pinned items */}
          <div className="space-y-0.5">
            {primaryItems.map((item) => (
              <NavLink
                key={item.href}
                {...item}
                active={isActive(item)}
                collapsed={isCollapsed}
                onClick={close}
              />
            ))}
          </div>

          {/* Collapsible categorized groups */}
          {navGroups.map((group) => {
            const hasActiveChild = group.items.some((it) => isActive(it))
            const isGroupOpen = isCollapsed ? true : Boolean(openGroups[group.id] || hasActiveChild)

            return (
              <div key={group.id} className="space-y-1">
                {!isCollapsed && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="flex w-full items-center justify-between px-2 py-1 text-[11px] font-semibold tracking-wide text-muted-foreground/75 hover:text-foreground transition-colors cursor-pointer"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={cn(
                        "size-3.5 transition-transform duration-150",
                        isGroupOpen ? "rotate-0" : "-rotate-90"
                      )}
                    />
                  </button>
                )}

                {isGroupOpen && (
                  <div className="space-y-0.5">
                    {group.items.map((item) => (
                      <NavLink
                        key={item.href}
                        {...item}
                        active={isActive(item)}
                        collapsed={isCollapsed}
                        onClick={close}
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* Pinned Bottom Utility Footer */}
        <div
          className={cn(
            "border-t border-sidebar-border py-2.5 space-y-0.5",
            isCollapsed ? "px-2" : "px-3"
          )}
        >
          <NavLink
            href="/dashboard/settings"
            icon={Settings}
            label="模型与设置"
            active={pathname.startsWith("/dashboard/settings")}
            collapsed={isCollapsed}
            onClick={close}
          />
          {isAdmin && (
            <NavLink
              href="/admin"
              icon={Shield}
              label="管理后台"
              active={pathname.startsWith("/admin")}
              collapsed={isCollapsed}
              onClick={close}
            />
          )}
          {!forceExpanded && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title={isCollapsed ? "展开侧栏 (Ctrl+B)" : "收起侧栏 (Ctrl+B)"}
              className={cn(
                "hidden lg:flex w-full items-center gap-2 rounded-lg py-1.5 text-xs text-muted-foreground hover:bg-background/70 hover:text-foreground transition-colors cursor-pointer",
                isCollapsed ? "justify-center px-2" : "px-2.5"
              )}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <>
                  <PanelLeftClose className="size-4" />
                  <span>收起导航</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Desktop harmonious pearl-slate sidebar */}
      <aside
        className={cn(
          "hidden lg:flex lg:flex-col lg:shrink-0 border-r border-sidebar-border bg-sidebar transition-[width] duration-200 print:hidden",
          collapsed ? "lg:w-16" : "lg:w-60"
        )}
      >
        {renderContent()}
      </aside>

      {/* Mobile overlay drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/40 backdrop-blur-[2px] print:hidden"
          onClick={close}
        >
          <aside
            className="w-64 max-w-[82vw] h-full border-r border-sidebar-border bg-sidebar shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
