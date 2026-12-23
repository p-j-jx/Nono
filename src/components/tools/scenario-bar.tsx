"use client"

import { useState, useEffect, useRef } from "react"
import { Bookmark, Save, Trash2, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"

type SavedScenario<T> = {
  id: string
  name: string
  savedAt: string
  data: T
}

/**
 * Reusable auto-draft + multi-scenario persistence bar for seller calculators.
 * Automatically persists the current draft in localStorage (survives page refresh)
 * and lets sellers save/switch/delete named SKU scenarios.
 */
export function ScenarioBar<T>({
  storageKey,
  currentData,
  onLoadData,
  placeholder = "输入方案名（如：耳机美亚 $49.99）",
  skipAutoRestore = false,
}: {
  storageKey: string
  currentData: T
  onLoadData: (data: T) => void
  placeholder?: string
  skipAutoRestore?: boolean
}) {
  const draftKey = `aicea:draft:${storageKey}`
  const listKey = `aicea:scenarios:${storageKey}`

  const [scenarios, setScenarios] = useState<SavedScenario<T>[]>([])
  const [name, setName] = useState("")
  const [hydrated, setHydrated] = useState(false)
  const onLoadRef = useRef(onLoadData)
  onLoadRef.current = onLoadData

  // Initial hydrate: load saved scenarios + restore last draft once
  useEffect(() => {
    try {
      const rawList = localStorage.getItem(listKey)
      if (rawList) {
        setScenarios(JSON.parse(rawList) as SavedScenario<T>[])
      }
      if (!skipAutoRestore) {
        const rawDraft = localStorage.getItem(draftKey)
        if (rawDraft) {
          onLoadRef.current(JSON.parse(rawDraft) as T)
        }
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setHydrated(true)
    }
  }, [draftKey, listKey, skipAutoRestore])

  // Auto-save draft whenever currentData changes (after initial hydration)
  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(draftKey, JSON.stringify(currentData))
    } catch {
      // Ignore quota errors
    }
  }, [currentData, draftKey, hydrated])

  function handleSaveScenario() {
    const trimmed = name.trim()
    if (!trimmed) {
      toast.error("请先输入方案名称")
      return
    }
    const nextItem: SavedScenario<T> = {
      id: String(Date.now()),
      name: trimmed,
      savedAt: new Date().toLocaleDateString("zh-CN"),
      data: currentData,
    }
    const updated = [nextItem, ...scenarios].slice(0, 12)
    setScenarios(updated)
    setName("")
    try {
      localStorage.setItem(listKey, JSON.stringify(updated))
    } catch {
      // ignore
    }
    toast.success(`已保存方案「${trimmed}」`)
  }

  function handleDelete(id: string) {
    const updated = scenarios.filter((s) => s.id !== id)
    setScenarios(updated)
    try {
      localStorage.setItem(listKey, JSON.stringify(updated))
    } catch {
      // ignore
    }
    toast.success("已删除方案")
  }

  return (
    <div className="mb-5 rounded-xl border border-border/60 bg-card/80 px-4 py-3 space-y-2.5 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
          <span>草稿已自动本地保存，刷新不丢失</span>
        </div>
        <div className="flex items-center gap-2 flex-1 sm:flex-initial sm:min-w-[300px]">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveScenario()
            }}
            placeholder={placeholder}
            className="h-8 text-xs"
          />
          <Button
            size="xs"
            variant="outline"
            onClick={handleSaveScenario}
            className="h-8 px-2.5 gap-1 shrink-0"
          >
            <Save className="size-3" />
            存为方案
          </Button>
        </div>
      </div>

      {scenarios.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-border/40">
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground mr-1">
            <Bookmark className="size-3 text-primary" /> 已存方案：
          </span>
          {scenarios.map((s) => (
            <div
              key={s.id}
              className="inline-flex items-center rounded-lg border border-border/60 bg-muted/30 hover:border-primary/40 transition-colors overflow-hidden"
            >
              <button
                type="button"
                onClick={() => {
                  onLoadData(s.data)
                  toast.success(`已载入方案「${s.name}」`)
                }}
                className="px-2.5 py-1 text-xs font-medium text-foreground hover:text-primary cursor-pointer"
                title={`保存于 ${s.savedAt}`}
              >
                {s.name}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(s.id)}
                className="px-1.5 py-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                aria-label="删除方案"
              >
                <Trash2 className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
