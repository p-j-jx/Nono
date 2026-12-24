import Link from "next/link"
import { ArrowUpRight, Upload, ScanText, Boxes, Calculator } from "lucide-react"

const actions = [
  ["/dashboard/tools", Calculator, "核算利润", "保本价与广告预算", "bg-[#dce4ff]"],
  ["/dashboard/tools?tool=stock", Boxes, "补货计划", "在途缺口与箱数", "bg-[#e0f7a5]"],
  ["/dashboard/tools?tool=listing", ScanText, "上架自检", "标题与关键词", "bg-[#ffddbd]"],
  ["/dashboard/batch", Upload, "批量建品", "导入 CSV 文件", "bg-[#e9dcff]"],
] as const

export function QuickActions() {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {actions.map(([href, Icon, title, desc, color]) => (
        <Link key={href} href={href} className="group flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 transition-transform hover:-translate-y-1">
          <span className={`grid size-10 place-items-center rounded-xl text-slate-900 ${color}`}><Icon className="size-5"/></span>
          <div><h2 className="text-sm font-semibold">{title}</h2><p className="mt-1 text-xs text-muted-foreground">{desc}</p></div>
          <ArrowUpRight className="ml-auto hidden size-4 text-muted-foreground group-hover:text-primary sm:block"/>
        </Link>
      ))}
    </div>
  )
}
