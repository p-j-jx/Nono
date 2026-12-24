"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Download,
  FileText,
  FileSpreadsheet,
  Loader2,
  FolderPlus,
  LayoutTemplate,
  ExternalLink,
  Search,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { EmptyState } from "@/components/ui/empty-state"
import { toast } from "sonner"
import { platformLabels, languageLabels, downloadTextFile } from "@/types"
import { escapeCsvCell } from "@/lib/csv-utils"

type Project = {
  id: string
  productName: string
  platform: string
  language: string
  recordCount: number
  updatedAt: string
}

type ExportStats = {
  projectCount: number
  recordCount: number
  copyCount: number
}

export function ExportsClient({
  projects,
  stats,
}: {
  projects: Project[]
  stats: ExportStats
}) {
  const [exporting, setExporting] = useState<string | null>(null)
  const [query, setQuery] = useState("")

  const filteredProjects = query.trim()
    ? projects.filter((p) =>
        p.productName.toLowerCase().includes(query.trim().toLowerCase())
      )
    : projects

  async function handleExport(type: "all-copy-txt" | "all-copy-md" | "projects-csv") {
    setExporting(type)
    const today = new Date().toISOString().slice(0, 10)

    try {
      if (type === "all-copy-txt" || type === "all-copy-md") {
        const res = await fetch("/api/generate/export?type=copy")
        if (!res.ok) throw new Error()
        const data = await res.json()
        if (!data.records || data.records.length === 0) {
          toast.warning("暂无文案记录可导出")
          return
        }
        if (type === "all-copy-md") {
          const md =
            `# AI 跨境通 · 全部文案导出 (${today})\n\n共 ${data.count} 条记录\n\n` +
            data.records
              .map(
                (r: { projectName: string; contentType: string; content: string }) =>
                  `## ${r.projectName} · ${r.contentType}\n\n${r.content}\n`
              )
              .join("\n---\n\n")
          downloadTextFile(md, `全部文案_${today}.md`)
        } else {
          const text = data.records
            .map(
              (r: { projectName: string; contentType: string; content: string }) =>
                `【${r.projectName} · ${r.contentType}】\n${r.content}\n---`
            )
            .join("\n\n")
          downloadTextFile(text, `全部文案_${today}.txt`)
        }
        toast.success(`已导出 ${data.count} 条文案`)
      } else if (type === "projects-csv") {
        if (projects.length === 0) {
          toast.warning("暂无项目可导出")
          return
        }
        const header = "商品名称,目标平台,输出语言,内容条数,最后更新"
        const rows = projects.map((p) =>
          [
            escapeCsvCell(p.productName),
            escapeCsvCell(platformLabels[p.platform] || p.platform),
            escapeCsvCell(languageLabels[p.language] || p.language),
            escapeCsvCell(p.recordCount),
            escapeCsvCell(new Date(p.updatedAt).toLocaleString("zh-CN")),
          ].join(",")
        )
        const csv = [header, ...rows].join("\n")
        downloadTextFile("\uFEFF" + csv, `全部项目台账_${today}.csv`)
        toast.success(`已导出 ${projects.length} 个项目台账 CSV`)
      }
    } catch {
      toast.error("导出失败，请稍后重试")
    } finally {
      setExporting(null)
    }
  }

  async function handleExportProject(project: Project, format: "txt" | "md") {
    const key = `project-${project.id}-${format}`
    setExporting(key)
    const today = new Date().toISOString().slice(0, 10)

    try {
      const res = await fetch(`/api/generate/export?type=copy&projectId=${project.id}`)
      if (!res.ok) throw new Error()
      const data = await res.json()
      if (!data.records || data.records.length === 0) {
        toast.warning("该项目暂无文案记录可导出")
        return
      }
      const platform = platformLabels[project.platform] || project.platform
      if (format === "md") {
        const md =
          `# ${project.productName}\n\n- 目标平台：${platform}\n- 导出日期：${today}\n\n---\n\n` +
          data.records
            .map(
              (r: { contentType: string; content: string }) =>
                `## ${r.contentType}\n\n${r.content}\n`
            )
            .join("\n")
        downloadTextFile(md, `${project.productName}_Listing_${today}.md`)
      } else {
        const text =
          `【${project.productName}】\n平台：${platform}\n${"=".repeat(32)}\n\n` +
          data.records
            .map(
              (r: { contentType: string; content: string }) =>
                `【${r.contentType}】\n${r.content}\n---`
            )
            .join("\n\n")
        downloadTextFile(text, `${project.productName}_文案_${today}.txt`)
      }
      toast.success(`已导出 ${data.count} 条文案`)
    } catch {
      toast.error("导出失败")
    } finally {
      setExporting(null)
    }
  }

  return (
    <div className="space-y-8">
      {/* Global Batch Export Actions — Zero fake/disabled cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="p-5 flex flex-col justify-between gap-4 h-full">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FileText className="size-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">全量文案导出</h2>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  汇总导出账号下全部 {stats.copyCount} 条文案记录，支持纯文本或结构化 Markdown 文档
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/50">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleExport("all-copy-txt")}
                disabled={exporting !== null || stats.copyCount === 0}
                className="gap-1.5 h-8 text-xs"
              >
                {exporting === "all-copy-txt" ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Download className="size-3.5" />
                )}
                导出 .txt
              </Button>
              <Button
                size="sm"
                onClick={() => handleExport("all-copy-md")}
                disabled={exporting !== null || stats.copyCount === 0}
                className="gap-1.5 h-8 text-xs"
              >
                {exporting === "all-copy-md" ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Download className="size-3.5" />
                )}
                导出 .md 文档
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex flex-col justify-between gap-4 h-full">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <FileSpreadsheet className="size-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">全量项目台账表格</h2>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  导出全部 {stats.projectCount} 个 SKU 项目的平台、语言、资产数与更新时间（Excel 兼容 UTF-8 CSV）
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/50">
              <Button
                size="sm"
                onClick={() => handleExport("projects-csv")}
                disabled={exporting !== null || stats.projectCount === 0}
                className="gap-1.5 h-8 text-xs"
              >
                {exporting === "projects-csv" ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Download className="size-3.5" />
                )}
                导出项目台账 .csv
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Per-project export list */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
          <div>
            <h2 className="text-sm font-semibold">按项目单独导出</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              需要 Amazon TSV / Shopify CSV / TikTok CSV 平台上传格式？点击项目右侧链接进入详情页一键导出
            </p>
          </div>
          {projects.length > 5 && (
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="筛选项目名称..."
                className="pl-8 h-8 text-xs"
              />
            </div>
          )}
        </div>

        {projects.length === 0 ? (
          <EmptyState
            icon={Download}
            title="还没有可导出的项目"
            description="先创建项目并生成文案内容，然后回到这里一键打包导出"
            actions={[
              { label: "创建项目", href: "/dashboard/new", icon: FolderPlus },
              {
                label: "用模板快速开始",
                href: "/dashboard/templates",
                icon: LayoutTemplate,
                variant: "outline",
              },
            ]}
            size="sm"
          />
        ) : filteredProjects.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-10 text-center text-xs text-muted-foreground">
              没有找到匹配「{query}」的项目
            </CardContent>
          </Card>
        ) : (
          <div className="rounded-xl border border-border/80 bg-card divide-y divide-border/50 overflow-hidden">
            {filteredProjects.map((p) => (
              <div
                key={p.id}
                className="py-3 px-4 flex items-center justify-between gap-3 hover:bg-muted/30 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/dashboard/${p.id}`}
                      className="text-sm font-medium hover:text-primary transition-colors truncate"
                    >
                      {p.productName}
                    </Link>
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {platformLabels[p.platform] || p.platform}
                    </span>
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      {p.recordCount} 条内容
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => handleExportProject(p, "md")}
                    disabled={exporting !== null || p.recordCount === 0}
                    className="gap-1 h-7 text-[11px]"
                  >
                    {exporting === `project-${p.id}-md` ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <Download className="size-3" />
                    )}
                    .md
                  </Button>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => handleExportProject(p, "txt")}
                    disabled={exporting !== null || p.recordCount === 0}
                    className="gap-1 h-7 text-[11px]"
                  >
                    {exporting === `project-${p.id}-txt` ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <Download className="size-3" />
                    )}
                    .txt
                  </Button>
                  <Link
                    href={`/dashboard/${p.id}`}
                    title="打开项目详情（支持 Amazon TSV / Shopify CSV / TikTok CSV 导出）"
                    className="inline-flex items-center justify-center rounded-md size-7 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  >
                    <ExternalLink className="size-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
