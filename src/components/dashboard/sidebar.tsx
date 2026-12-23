"use client"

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
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useSidebar } from "./sidebar-context"

const navSections = [
  {
    label: "指挥舱",
    items: [
      { label: "运营总览", href: "/dashboard", icon: LayoutDashboard },
      { label: "工具箱 & 日历", href: "/dashboard/tools", icon: Wrench },
    ],
  },
  {
    label: "硬核效率工具",
    items: [
      { label: "商品图合规工坊", href: "/dashboard/image-studio", icon: Crop, badge: "新" },
      { label: "广告 CSV 诊断", href: "/dashboard/ads-analyzer", icon: BarChart3, badge: "新" },
      { label: "利润与定价", href: "/dashboard/profit", icon: DollarSign },
      { label: "FBA 抛重装箱", href: "/dashboard/logistics", icon: Box },
      { label: "英文报价单", href: "/dashboard/quote", icon: FileSpreadsheet, badge: "新" },
      { label: "关键词 250-Byte", href: "/dashboard/keywords", icon: KeyRound },
    ],
  },
  {
    label: "AI 内容创作",
    items: [
      { label: "新建项目", href: "/dashboard/new", icon: Plus },
      { label: "文案生成", href: "/dashboard/copy", icon: FileText },
      { label: "AI 生图", href: "/dashboard/images", icon: ImageIcon },
      { label: "短视频分镜", href: "/dashboard/video-script", icon: Clapperboard },
      { label: "客服差评回复", href: "/dashboard/support", icon: MessageSquareHeart },
      { label: "批量生成", href: "/dashboard/batch", icon: Upload },
    ],
  },
  {
    label: "分析与合规",
    items: [
      { label: "竞品抓取对比", href: "/dashboard/competitor", icon: Swords },
      { label: "质检与修复", href: "/dashboard/quality", icon: ShieldCheck },
      { label: "12国税务测算", href: "/dashboard/tax", icon: Calculator },
    ],
  },
  {
    label: "资产与设置",
    items: [
      { label: "项目列表", href: "/dashboard/projects", icon: FolderKanban },
      { label: "平台模板", href: "/dashboard/templates", icon: LayoutTemplate },
      { label: "历史记录", href: "/dashboard/history", icon: History },
      { label: "收藏内容", href: "/dashboard/favorites", icon: Star },
      { label: "导出中心", href: "/dashboard/exports", icon: Download },
      { label: "模型与设置", href: "/dashboard/settings", icon: Settings },
    ],
  },
]

function NavLink({
  href,
  icon: Icon,
  label,
  badge,
  active,
  collapsed,
  onClick,
}: {
  href: string
  icon: typeof LayoutDashboard
  label: string
  badge?: string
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
        "group relative flex items-center gap-2.5 rounded-lg text-[13px] font-medium transition-all duration-150",
        collapsed ? "justify-center px-2 py-2" : "px-2.5 py-2",
        active
          ? "bg-emerald-400/15 text-emerald-300 shadow-xs ring-1 ring-emerald-400/20"
          : "text-slate-400 hover:bg-white/[0.06] hover:text-slate-100"
      )}
    >
      <Icon
        className={cn(
          "size-4 shrink-0 transition-colors",
          active ? "text-emerald-400" : "text-slate-400 group-hover:text-slate-200"
        )}
      />
      {!collapsed && (
        <>
          <span className="truncate">{label}</span>
          {badge && !active && (
            <span className="ml-auto rounded bg-emerald-400/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
              {badge}
            </span>
          )}
          {active && (
            <span
              aria-hidden
              className="ml-auto size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
            />
          )}
        </>
      )}
    </Link>
  )
}

function NavSection({
  children,
  label,
  collapsed,
}: {
  children: React.ReactNode
  label: string
  collapsed: boolean
}) {
  return (
    <div>
      {!collapsed && (
        <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          {label}
        </p>
      )}
      <div className={cn("space-y-0.5", collapsed && "pt-1")}>{children}</div>
    </div>
  )
}

export function DashboardSidebar({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname()
  const { open, close, collapsed, toggleCollapsed } = useSidebar()

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard"
    return pathname.startsWith(href)
  }

  function renderContent(forceExpanded = false) {
    const isCollapsed = forceExpanded ? false : collapsed
    return (
      <div className="flex h-full flex-col py-4 gap-5 bg-[#0B101B] text-slate-200">
        {/* Brand Logo */}
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center gap-2.5",
            isCollapsed ? "justify-center px-2" : "px-4"
          )}
          onClick={close}
          title={isCollapsed ? "AI 跨境通" : undefined}
        >
          <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-[#07110E] shadow-lg shadow-emerald-500/20 shrink-0">
            <Sparkles className="size-4" />
          </div>
          {!isCollapsed && (
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-sm font-extrabold tracking-tight text-white truncate">
                AI<span className="text-emerald-400">跨境通</span>
              </span>
              <span className="rounded bg-emerald-400/15 border border-emerald-400/25 px-1 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                PRO
              </span>
            </div>
          )}
        </Link>

        {/* Navigation */}
        <nav
          className={cn(
            "flex-1 flex flex-col gap-5 overflow-y-auto",
            isCollapsed ? "px-2" : "px-2.5"
          )}
        >
          {navSections.map((section) => (
            <NavSection key={section.label} label={section.label} collapsed={isCollapsed}>
              {section.items.map((item) => (
                <NavLink
                  key={item.href + item.label}
                  {...item}
                  active={isActive(item.href)}
                  collapsed={isCollapsed}
                  onClick={close}
                />
              ))}
            </NavSection>
          ))}
        </nav>

        {/* Admin entry */}
        {isAdmin && (
          <div className={cn("border-t border-white/10 pt-3", isCollapsed ? "px-2" : "px-2.5")}>
            <Link
              href="/admin"
              onClick={close}
              title={isCollapsed ? "管理后台" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg text-xs font-medium transition-all duration-200",
                isCollapsed ? "justify-center px-2 py-2" : "px-2.5 py-2",
                pathname.startsWith("/admin")
                  ? "bg-amber-400/15 text-amber-300"
                  : "text-amber-400/75 hover:bg-amber-400/10 hover:text-amber-300"
              )}
            >
              <Shield className="size-4 shrink-0" />
              {!isCollapsed && <span>管理后台</span>}
            </Link>
          </div>
        )}

        {/* Collapse toggle */}
        {!forceExpanded && (
          <div
            className={cn(
              "hidden lg:flex border-t border-white/10 pt-3",
              isCollapsed ? "px-2 justify-center" : "px-3 justify-end"
            )}
          >
            <button
              type="button"
              onClick={toggleCollapsed}
              title={isCollapsed ? "展开侧栏 (Ctrl+B)" : "折叠侧栏 (Ctrl+B)"}
              className="inline-flex items-center justify-center gap-1.5 rounded-md p-1.5 text-slate-400 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
            >
              {isCollapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <>
                  <PanelLeftClose className="size-4" />
                  <span className="text-xs">收起栏</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      {/* Desktop dark-obsidian sidebar */}
      <aside
        className={cn(
          "hidden lg:flex lg:flex-col lg:shrink-0 border-r border-white/10 bg-[#0B101B] transition-[width] duration-200 print:hidden",
          collapsed ? "lg:w-16" : "lg:w-60"
        )}
      >
        {renderContent()}
      </aside>

      {/* Mobile overlay drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/60 backdrop-blur-xs"
          onClick={close}
        >
          <aside
            className="w-64 max-w-[82vw] h-full border-r border-white/10 bg-[#0B101B] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
