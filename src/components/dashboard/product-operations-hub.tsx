"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight, Boxes, Calculator, ChevronDown, ChevronUp, CircleHelp, Download, PackageCheck, Sparkles, Tag } from "lucide-react"
import { getProjectReadiness } from "@/lib/project-readiness"
import type { GenerationRecord, Project } from "@/types"

function valuePreview(value: string | null | undefined, limit = 180) {
  const clean = value?.trim().replace(/\s+/g, " ")
  return clean ? clean.length > limit ? `${clean.slice(0, limit).trim()}…` : clean : "尚未填写"
}

export function ProductOperationsHub({ project, records, onGenerate, onExport }: {
  project: Project
  records: GenerationRecord[]
  onGenerate: (contentType: string) => void
  onExport: () => void
}) {
  const [factsOpen, setFactsOpen] = useState(true)
  const readiness = getProjectReadiness(project, records)
  const latest = (types: string[]) => records.find(record => types.includes(record.contentType) && record.content?.trim())
  const content = [
    { label: "商品标题", types: ["title"] },
    { label: project.platform === "tiktok" ? "短视频 / 广告文案" : "商品描述", types: project.platform === "tiktok" ? ["adCopy", "shortDesc"] : ["longDesc", "shortDesc", "bulletPoints"] },
    { label: "搜索词", types: ["seoKeywords"] },
  ].map(item => ({ ...item, record: latest(item.types) }))
  const next = readiness.next
  const actionHref = next?.kind === "edit" ? `/dashboard/${project.id}/edit` : null
  const action = next?.kind === "generate" && next.contentType
    ? <button onClick={() => onGenerate(next.contentType!)} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground"><Sparkles className="size-4"/>生成{next.label}<ArrowRight className="size-4"/></button>
    : actionHref ? <Link href={actionHref} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground">完善资料<ArrowRight className="size-4"/></Link>
    : <Link href={readiness.reviewHref} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground"><PackageCheck className="size-4"/>检查上架文案<ArrowRight className="size-4"/></Link>

  return <div className="space-y-5 pb-12">
    <section className="overflow-hidden rounded-[1.4rem] border bg-card">
      <div className="border-b bg-muted/20 px-5 py-5 sm:px-7 sm:py-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><Link href="/dashboard" className="text-xs font-medium text-muted-foreground hover:text-foreground">运营工作台</Link><h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{project.productName}</h1><p className="mt-2 text-sm text-muted-foreground">{project.platform.toUpperCase()} · {project.language.toUpperCase()}{project.targetCountry ? ` · ${project.targetCountry}` : " · 目标国家未填写"}{project.category ? ` · ${project.category}` : ""}</p></div><div className="flex flex-wrap gap-2"><Link href={`/dashboard/${project.id}/edit`} className="inline-flex min-h-10 items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium hover:border-primary"><PackageCheck className="size-4"/>编辑资料</Link><Link href={`/dashboard/${project.id}/edit`} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Sparkles className="size-4"/>生成内容</Link></div></div></div>
      <div className="grid gap-0 lg:grid-cols-[1fr_320px]">
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.13em] text-primary">上架准备</p><h2 className="mt-1 text-lg font-bold">离一份可复核的商品内容还有多远？</h2></div><span className="font-mono text-2xl font-bold tabular-nums">{readiness.score}<span className="ml-1 text-sm text-muted-foreground">/100</span></span></div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="商品内容准备度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={readiness.score}><div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${readiness.score}%` }}/></div>
          <div className="mt-5 grid gap-x-5 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">{readiness.steps.map(step => <div key={step.key} className="flex items-start gap-2.5"><span className={`mt-1 size-2.5 shrink-0 rounded-full ${step.complete ? "bg-emerald-600" : "bg-amber-500"}`}/><div><p className="text-xs font-semibold">{step.label}<span className="ml-1.5 font-normal text-muted-foreground">{step.complete ? "已准备" : "待补充"}</span></p><p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{step.detail}</p></div></div>)}</div>
          <p className="mt-5 flex items-start gap-1.5 border-t pt-3 text-xs leading-5 text-muted-foreground"><CircleHelp className="mt-0.5 size-3.5 shrink-0"/>准备度只统计本项目中的资料和草稿，不等同平台审核、合规结果或销售表现。</p>
        </div>
        <aside className="border-t bg-[#15203a] p-5 text-white lg:border-l lg:border-t-0 sm:p-6"><p className="text-[11px] font-semibold uppercase tracking-[.14em] text-[#c9d69b]">当前建议</p><h2 className="mt-3 text-xl font-bold">{next?.label ?? "进入发布前检查"}</h2><p className="mt-2 text-sm leading-6 text-white/70">{next?.detail ?? "基础资料与核心草稿已齐。检查字符长度、目标关键词和自定义风险词，再人工复核商品事实。"}</p>{action}</aside>
      </div>
    </section>

    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="商品运营决策工具">
      <Link href={`/dashboard/tools?tool=margin&project=${project.id}`} className="group rounded-xl border bg-card p-4 transition hover:border-primary/50 hover:shadow-sm"><span className="grid size-9 place-items-center rounded-lg bg-emerald-600/10 text-emerald-700"><Calculator className="size-4.5"/></span><p className="mt-3 text-sm font-semibold">单品利润</p><p className="mt-1 text-xs leading-5 text-muted-foreground">带入售价与成本假设，估算贡献利润。</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">开始测算<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5"/></span></Link>
      <Link href={`/dashboard/tools?tool=promo&project=${project.id}`} className="group rounded-xl border bg-card p-4 transition hover:border-primary/50 hover:shadow-sm"><span className="grid size-9 place-items-center rounded-lg bg-amber-600/10 text-amber-700"><Tag className="size-4.5"/></span><p className="mt-3 text-sm font-semibold">活动折扣</p><p className="mt-1 text-xs leading-5 text-muted-foreground">比较折扣深度与目标利润边界。</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">模拟活动<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5"/></span></Link>
      <Link href={`/dashboard/tools?tool=stock&project=${project.id}`} className="group rounded-xl border bg-card p-4 transition hover:border-primary/50 hover:shadow-sm"><span className="grid size-9 place-items-center rounded-lg bg-lime-600/15 text-lime-800"><Boxes className="size-4.5"/></span><p className="mt-3 text-sm font-semibold">补货计划</p><p className="mt-1 text-xs leading-5 text-muted-foreground">按销量、交期和安全库存计算建议量。</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">规划补货<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5"/></span></Link>
      <button onClick={onExport} className="group rounded-xl border bg-card p-4 text-left transition hover:border-primary/50 hover:shadow-sm"><span className="grid size-9 place-items-center rounded-lg bg-sky-600/10 text-sky-700"><Download className="size-4.5"/></span><p className="mt-3 text-sm font-semibold">平台格式导出</p><p className="mt-1 text-xs leading-5 text-muted-foreground">使用已保存的草稿生成可下载文件。</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">准备导出<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5"/></span></button>
    </section>

    <section className="overflow-hidden rounded-2xl border bg-card"><div className="flex items-center justify-between border-b px-5 py-4 sm:px-6"><div><h2 className="font-bold">内容工作区</h2><p className="mt-1 text-xs text-muted-foreground">聚焦发布所需内容，再展开全部版本记录。</p></div><button onClick={() => setFactsOpen(value => !value)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground hover:bg-muted">{factsOpen ? "收起" : "展开"}{factsOpen ? <ChevronUp className="size-4"/> : <ChevronDown className="size-4"/>}</button></div>
      {factsOpen && <div className="divide-y">{content.map(item => <div key={item.label} className="grid gap-3 px-5 py-4 sm:grid-cols-[160px_minmax(0,1fr)_auto] sm:items-start sm:px-6"><div><p className="text-sm font-semibold">{item.label}</p><p className="mt-1 text-[11px] text-muted-foreground">{item.record ? "最近保存的生成稿" : "此类型尚无已保存内容"}</p></div><p className={`text-sm leading-6 ${item.record ? "text-foreground" : "text-muted-foreground"}`}>{valuePreview(item.record?.content, 320)}</p><button onClick={() => onGenerate(item.types[0])} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold hover:border-primary hover:text-primary"><Sparkles className="size-3.5"/>{item.record ? "再生成" : "生成"}</button></div>)}</div>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/20 px-5 py-3.5 sm:px-6"><p className="text-xs text-muted-foreground">{records.length} 条保存记录 · 生成稿需要人工校对后再发布</p><Link href={`/results?projectId=${project.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary">打开全部版本与质量检查<ArrowRight className="size-3.5"/></Link></div>
    </section>

    <details className="group overflow-hidden rounded-2xl border bg-card"><summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 [&::-webkit-details-marker]:hidden sm:px-6"><div><h2 className="font-bold">源产品资料</h2><p className="mt-1 text-xs text-muted-foreground">AI 生成和运营检查所依赖的商品事实与市场方向。</p></div><ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180"/></summary><div className="grid gap-x-6 gap-y-4 border-t p-5 sm:grid-cols-2 sm:px-6"><Fact label="品牌" value={project.brandName}/><Fact label="规格 / 材质" value={[project.specifications, project.material].filter(Boolean).join(" · ")}/><Fact label="产品特点" value={project.features}/><Fact label="核心卖点" value={project.sellingPoints}/><Fact label="目标用户" value={project.targetAudience}/><Fact label="使用场景" value={project.useScenario}/><Fact label="目标关键词" value={project.keywords}/><Fact label="价格范围" value={project.priceRange}/><div className="sm:col-span-2"><Fact label="需要避免的说法" value={project.bannedWords}/></div><Link href={`/dashboard/${project.id}/edit`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary">编辑源资料<ArrowRight className="size-3.5"/></Link></div></details>
  </div>
}

function Fact({ label, value }: { label: string; value?: string | null }) {
  return <div><p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p><p className={`mt-1 text-sm leading-5 ${value?.trim() ? "" : "text-muted-foreground"}`}>{valuePreview(value, 220)}</p></div>
}
