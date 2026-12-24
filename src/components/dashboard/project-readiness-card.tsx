"use client"

import Link from "next/link"
import { ArrowRight, Check, CircleDashed, CircleHelp, Sparkles } from "lucide-react"
import { getProjectReadiness } from "@/lib/project-readiness"
import type { GenerationRecord, Project } from "@/types"

export function ProjectReadinessCard({ project, records, busy, onGenerate }: {
  busy: boolean
  project: Project
  records: GenerationRecord[]
  onGenerate: (contentType: string) => void
}) {
  const readiness = getProjectReadiness(project, records)
  const next = readiness.next
  return (
    <section className="mt-4 mb-7 overflow-hidden rounded-2xl border bg-card" aria-labelledby="project-readiness-title">
      <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(250px,.72fr)] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-xs font-semibold uppercase tracking-[.13em] text-primary">商品工作流</p><h2 id="project-readiness-title" className="mt-1 text-lg font-bold">资料与内容准备度</h2></div>
            <span className="font-mono text-2xl font-bold tabular-nums">{readiness.score}<span className="ml-0.5 text-sm text-muted-foreground">/100</span></span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="资料与内容准备度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={readiness.score}><div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${readiness.score}%` }}/></div>
          <p className="mt-2 flex items-center gap-1.5 text-xs leading-5 text-muted-foreground"><CircleHelp className="size-3.5 shrink-0"/>只统计已填写的产品资料和已保存的生成内容，不代表平台审核、合规或销量预测。</p>
          <div className="mt-5 grid gap-x-4 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
            {readiness.steps.map(step => <div key={step.key} className="flex items-start gap-2.5"><span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full ${step.complete ? "bg-emerald-600 text-white" : "border border-border text-muted-foreground"}`}>{step.complete ? <Check className="size-3"/> : <CircleDashed className="size-3"/>}</span><div><p className={`text-xs font-semibold ${step.complete ? "text-foreground" : "text-muted-foreground"}`}>{step.label}</p><p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{step.detail}</p></div></div>)}
          </div>
        </div>
        <aside className="rounded-xl border bg-muted/35 p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">建议下一步</p>
          {next ? <><h3 className="mt-2 text-base font-bold">{next.label}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{next.detail}。完成后，工作台会根据项目已保存的资料继续更新进度。</p>
            {next.kind === "generate" && next.contentType ? <button disabled={busy} onClick={() => onGenerate(next.contentType!)} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"><Sparkles className="size-4"/>生成{next.label}<ArrowRight className="size-4"/></button> : <Link href={`/dashboard/${project.id}/edit`} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">补充商品资料<ArrowRight className="size-4"/></Link>}
          </> : <><h3 className="mt-2 text-base font-bold">基础内容已备齐</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">最后用目标平台设置复核标题、描述、关键词和自定义风险词。检查结果仍需要人工判断。</p><Link href={readiness.reviewHref} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border bg-background px-3.5 text-sm font-semibold transition hover:border-primary hover:text-primary">打开发布前检查<ArrowRight className="size-4"/></Link></>}
        </aside>
      </div>
    </section>
  )
}
