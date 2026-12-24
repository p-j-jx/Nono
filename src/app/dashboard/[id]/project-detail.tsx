"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import {
  ArrowLeft,
  Loader2,
  FileText,
  ListOrdered,
  AlignLeft,
  BookOpen,
  ImageIcon,
  ImagePlus,
  Copy,
  Check,
  Trash2,
  Eye,
  Pencil,
  Download,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Star,
  Megaphone,
  Search,
  PanelTop,
  Share2,
  ImageDown,
  FileDown,
  ShieldCheck,
} from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/ui/empty-state"
import { safeFetch, showApiErrorToast, type ApiError } from "@/lib/api-error"
import { trackEvent } from "@/lib/posthog"
import type { Project, GenerationRecord } from "@/types"
import {
  platformLabels,
  languageLabels,
  contentTypeLabels,
  categoryLabel,
  downloadTextFile,
  generationTypeConfig,
  contentTypeGroups,
  platformContentTypes,
} from "@/types"
import ListingChecker from "@/components/dashboard/listing-checker"
import { ProjectReadinessCard } from "@/components/dashboard/project-readiness-card"
import { ProductOperationsHub } from "@/components/dashboard/product-operations-hub"
import {
  exportForPlatform,
  downloadExport,
  getAvailableFormats,
  type ExportFormat,
} from "@/lib/platform-export"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  FileText, ListOrdered, AlignLeft, BookOpen, ImageIcon, ImagePlus,
  Megaphone, Search, PanelTop, Share2, ImageDown,
}

const allGenerationTypes = generationTypeConfig.map((cfg) => ({
  key: cfg.key,
  label: cfg.label,
  desc: cfg.desc,
  icon: iconMap[cfg.iconName] || FileText,
  gradient: cfg.gradient,
  iconColor: cfg.iconColor,
  borderColor: cfg.borderColor,
}))

export function ProjectDetail({ project }: { project: Project }) {
  const router = useRouter()

  // Filter generation types by platform
  const allowedTypes = platformContentTypes[project.platform]
  const generationTypes = allowedTypes
    ? allGenerationTypes.filter((t) => allowedTypes.includes(t.key))
    : allGenerationTypes

  const [generating, setGenerating] = useState<string | null>(null)
  const [records, setRecords] = useState(project.records)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState("")
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false)
  const [batchProgress, setBatchProgress] = useState<{
    running: boolean
    completed: number
    total: number
    errors: string[]
  } | null>(null)
  const [expandedTypes, setExpandedTypes] = useState<Set<string>>(new Set())
  const [compareMode, setCompareMode] = useState<{
    contentType: string
    versionA: string | null
    versionB: string | null
  } | null>(null)

  // Track recently viewed
  useEffect(() => {
    try {
      const recent = JSON.parse(
        localStorage.getItem("recentProjects") || "[]"
      ) as Array<{ id: string; name: string; viewedAt: number }>
      const updated = [
        { id: project.id, name: project.productName, viewedAt: Date.now() },
        ...recent.filter((p) => p.id !== project.id),
      ].slice(0, 5)
      localStorage.setItem("recentProjects", JSON.stringify(updated))
    } catch {
      // ignore
    }
  }, [project.id, project.productName])

  async function handleGenerate(contentType: string) {
    setGenerating(contentType)

    const [data, err] = await safeFetch<{ record: GenerationRecord }>("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: project.id,
        contentType,
      }),
    })

    setGenerating(null)

    if (err) {
      showApiErrorToast(err, {
        title: `${contentTypeLabels[contentType] || contentType} 生成失败`,
        onRetry: () => handleGenerate(contentType),
      })
      return
    }

    if (data?.record) {
      setRecords((prev) => [data.record, ...prev])
      toast.success(`${contentTypeLabels[contentType] || contentType} 生成成功！`)
      trackEvent("content_generated", {
        content_type: contentType,
        platform: project.platform,
        project_id: project.id,
      })
    }
  }

  async function handleDelete(recordId: string) {
    try {
      const res = await fetch(`/api/records/${recordId}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error()
      setRecords((prev) => prev.filter((r) => r.id !== recordId))
      setDeletingId(null)
      toast.success("已删除")
    } catch {
      toast.error("删除失败")
    }
  }

  async function handleDeleteProject() {
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error()
      toast.success("项目已删除")
      router.push("/dashboard")
    } catch {
      toast.error("删除失败")
    }
  }

  function handleCopy(content: string | null, recordId: string) {
    if (!content) return
    navigator.clipboard.writeText(content)
    setCopiedId(recordId)
    setTimeout(() => setCopiedId(null), 2000)
    toast.success("已复制到剪贴板")
  }

  function startEdit(record: typeof records[0]) {
    setEditingId(record.id)
    setEditContent(record.content || "")
  }

  function cancelEdit() {
    setEditingId(null)
    setEditContent("")
  }

  async function saveEdit(recordId: string) {
    try {
      const res = await fetch(`/api/records/${recordId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editContent }),
      })
      if (!res.ok) throw new Error()
      setRecords((prev) =>
        prev.map((r) => (r.id === recordId ? { ...r, content: editContent } : r))
      )
      setEditingId(null)
      toast.success("已保存")
    } catch {
      toast.error("保存失败")
    }
  }

  async function handleDownloadRecord(record: typeof records[0]) {
    if (!record.content) return
    const label = contentTypeLabels[record.contentType] || record.contentType
    const text = `【${label}】\n${record.content}`
    downloadTextFile(text, `${project.productName}-${label}.txt`)
  }

  async function handleBatchGenerate() {
    const types = generationTypes.map((t) => t.key)
    setBatchProgress({ running: true, completed: 0, total: types.length, errors: [] })

    // Collect results in a local accumulator; not React state, so no immutability lint hit.
    const results: { type: string; ok: boolean; err?: ApiError }[] = []
    let stopped = false

    for (const type of types) {
      const [data, err] = await safeFetch<{ record: GenerationRecord }>("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: project.id, contentType: type }),
      })

      if (err) {
        results.push({ type, ok: false, err })
        if (err.kind === "rate_limit" || err.kind === "quota" || err.kind === "auth") {
          stopped = true
        }
      } else if (data?.record) {
        const newRecord = data.record
        setRecords((prev) => [newRecord, ...prev])
        results.push({ type, ok: true })
      }

      const failedSoFar = results.filter((r) => !r.ok).map((r) => r.type)
      setBatchProgress({
        running: true,
        completed: results.length,
        total: types.length,
        errors: failedSoFar,
      })

      if (stopped) break
    }

    setBatchProgress(null)

    const failed = results.filter((r) => !r.ok)
    const failedTypes = failed.map((r) => r.type)
    const firstError = failed[0]?.err

    if (failedTypes.length === 0) {
      toast.success(`全部 ${types.length} 项内容生成完成！`)
    } else if (failedTypes.length === results.length && firstError) {
      // 全部失败 — 用第一个错误的信息提示，提供重试
      showApiErrorToast(firstError, {
        title: "批量生成失败",
        onRetry: handleBatchGenerate,
      })
    } else {
      const failedLabels = failedTypes.map((t) => contentTypeLabels[t] || t).join("、")
      toast.warning(
        `已完成 ${types.length - failedTypes.length}/${types.length}，失败：${failedLabels}`,
        {
          duration: 5000,
          action: {
            label: "重试失败项",
            onClick: async () => {
              for (const type of failedTypes) {
                await handleGenerate(type)
              }
            },
          },
        }
      )
    }
  }

  async function handleToggleFavorite(recordId: string, current: boolean) {
    try {
      const res = await fetch(`/api/records/${recordId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorited: !current }),
      })
      if (!res.ok) throw new Error()
      setRecords((prev) =>
        prev.map((r) => (r.id === recordId ? { ...r, favorited: !current } : r))
      )
    } catch {
      toast.error("操作失败")
    }
  }

  // Group records by contentType
  const groupedRecords: Record<string, typeof records> = {}
  for (const record of records) {
    const key = record.contentType
    if (!groupedRecords[key]) groupedRecords[key] = []
    groupedRecords[key].push(record)
  }

  function toggleExpand(type: string) {
    setExpandedTypes((prev) => {
      const next = new Set(prev)
      if (next.has(type)) next.delete(type)
      else next.add(type)
      return next
    })
  }

  function handleHubExport() {
    const formats = getAvailableFormats(project.platform)
    const selected = formats[0]
    if (!selected) {
      toast.error("当前平台暂无可用导出格式")
      return
    }
    const result = exportForPlatform(selected.format, project.productName, records, {
      brandName: project.brandName || undefined,
      keywords: project.keywords || undefined,
      platform: platformLabels[project.platform] || project.platform,
    })
    downloadExport(result)
    toast.success(`已导出 ${selected.label}`)
  }

  return <ProductOperationsHub project={project} records={records} onGenerate={handleGenerate} onExport={handleHubExport} />

}
