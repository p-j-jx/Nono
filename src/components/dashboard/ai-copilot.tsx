"use client"

import { useState, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import {
  Bot,
  X,
  Send,
  Sparkles,
  Copy,
  Check,
  Trash2,
  Square,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

type Message = {
  id: string
  role: "user" | "assistant"
  content: string
}

const STARTER_PROMPTS = [
  {
    label: "降 ACOS 诊断",
    prompt: "我的 Amazon PPC 广告 ACOS 高达 42%，点击率低但转化还行，请给我一套 7 天内降到 25% 以下的具体优化步骤。",
  },
  {
    label: "TikTok 3秒钩子",
    prompt: "帮我为一款「便携式自热意式咖啡机」写 3 个英文 TikTok 3 秒爆款开场钩子（附画面建议和中文翻译）。",
  },
  {
    label: "德国站合规清单",
    prompt: "我要把带锂电池的蓝牙小家电发往 Amazon 德国站，需要准备哪些强制合规认证（EPR/WEEE/CE等）？",
  },
  {
    label: "差评挽回邮件",
    prompt: "一位美国买家因为快递晚到 3 天留了 2 星差评，帮我写一封严格符合 Amazon 政策、不违规索改评的高情商英文致歉信。",
  },
]

export function AICopilot() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [streaming, setStreaming] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const pendingPromptRef = useRef<string | null>(null)

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault()
        setOpen((v) => !v)
      }
      if (e.key === "Escape" && open) {
        setOpen(false)
      }
    }
    function handleOpenEvent(e: Event) {
      setOpen(true)
      const detail = (e as CustomEvent<{ prompt?: string; autoSend?: boolean }>).detail
      if (detail?.prompt) {
        if (detail.autoSend) {
          pendingPromptRef.current = detail.prompt
        } else {
          setInput(detail.prompt)
        }
      }
    }
    window.addEventListener("keydown", handleKey)
    window.addEventListener("open-ai-copilot", handleOpenEvent)
    return () => {
      window.removeEventListener("keydown", handleKey)
      window.removeEventListener("open-ai-copilot", handleOpenEvent)
    }
  }, [open])

  useEffect(() => {
    if (open && pendingPromptRef.current && !streaming) {
      const p = pendingPromptRef.current
      pendingPromptRef.current = null
      sendMessage(p)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (open) {
      setTimeout(() => textareaRef.current?.focus(), 60)
    }
  }, [open])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, streaming])

  function stopStreaming() {
    abortRef.current?.abort()
    abortRef.current = null
    setStreaming(false)
  }

  async function sendMessage(overrideText?: string) {
    const text = (overrideText ?? input).trim()
    if (!text || streaming) return

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    }
    const assistantId = `a-${Date.now() + 1}`
    const nextHistory = [...messages, userMsg]

    setMessages([
      ...nextHistory,
      { id: assistantId, role: "assistant", content: "" },
    ])
    setInput("")
    setStreaming(true)

    const controller = new AbortController()
    abortRef.current = controller

    try {
      const res = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          currentPath: pathname,
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      })

      if (!res.ok) {
        let errMsg = "AI 副驾驶请求失败"
        try {
          const data = await res.json()
          errMsg = data.error || errMsg
        } catch {
          // ignore
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: `⚠️ ${errMsg}` } : m
          )
        )
        toast.error(errMsg)
        return
      }

      const reader = res.body?.getReader()
      if (!reader) throw new Error("无法读取流式响应")
      const decoder = new TextDecoder()
      let acc = ""

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        acc += decoder.decode(value, { stream: true })
        const snapshot = acc
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: snapshot } : m
          )
        )
      }
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        toast.error("连接中断，请重试")
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId && !m.content
              ? { ...m, content: "⚠️ 请求中断，请稍后重试。" }
              : m
          )
        )
      }
    } finally {
      abortRef.current = null
      setStreaming(false)
    }
  }

  function copyMessage(id: string, content: string) {
    navigator.clipboard.writeText(content)
    setCopiedId(id)
    toast.success("已复制到剪贴板")
    setTimeout(() => setCopiedId(null), 1600)
  }

  return (
    <>
      {/* Floating trigger button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="打开 AI 跨境副驾驶 (Ctrl+J)"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all duration-200 cursor-pointer print:hidden"
        >
          <Bot className="size-4" />
          <span>AI 副驾驶</span>
          <kbd className="hidden sm:inline-flex rounded bg-primary-foreground/15 px-1.5 py-0.5 font-mono text-[10px]">
            ⌘J
          </kbd>
        </button>
      )}

      {/* Slide-over drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col border-l border-border bg-background shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/60 px-4 py-3.5 bg-muted/25">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Bot className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold flex items-center gap-1.5">
                    AI 跨境副驾驶
                    <span className="rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 text-[10px] font-semibold">
                      流式实时
                    </span>
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Amazon / Shopify / TikTok 全链路运营顾问
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => {
                      stopStreaming()
                      setMessages([])
                    }}
                    title="清空对话"
                  >
                    <Trash2 className="size-3.5 text-muted-foreground" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setOpen(false)}
                  aria-label="关闭"
                >
                  <X className="size-4" />
                </Button>
              </div>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="py-6 space-y-5">
                  <div className="text-center space-y-2">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Sparkles className="size-6" />
                    </div>
                    <h3 className="text-sm font-semibold">随时向我提问任何跨境运营难题</h3>
                    <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
                      广告降 ACOS、选品定价、合规认证、达人建联信、外语差评回复……直接开问，实时流式作答。
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      快捷提问模板：
                    </p>
                    <div className="grid gap-2">
                      {STARTER_PROMPTS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => sendMessage(item.prompt)}
                          className="rounded-xl border border-border/60 bg-card p-3 text-left hover:border-primary/40 hover:bg-primary/[0.03] transition-colors cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-primary mb-0.5">
                            {item.label}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {item.prompt}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-3.5 py-2.5 text-xs text-primary-foreground leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="group max-w-[92%] space-y-1.5">
                        <div className="rounded-2xl rounded-tl-sm border border-border/60 bg-card px-3.5 py-3 text-xs leading-relaxed text-foreground whitespace-pre-wrap">
                          {msg.content || (
                            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                              <Loader2 className="size-3 animate-spin" />
                              思考中…
                            </span>
                          )}
                        </div>
                        {msg.content && !streaming && (
                          <button
                            type="button"
                            onClick={() => copyMessage(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground px-1 cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <Check className="size-3 text-emerald-500" />
                            ) : (
                              <Copy className="size-3" />
                            )}
                            {copiedId === msg.id ? "已复制" : "复制"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input composer */}
            <div className="border-t border-border/60 p-3 bg-muted/15">
              <div className="flex items-end gap-2 rounded-xl border border-border/70 bg-background p-2 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/15">
                <textarea
                  ref={textareaRef}
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      sendMessage()
                    }
                  }}
                  placeholder="输入跨境运营问题… (Enter 发送，Shift+Enter 换行)"
                  className="flex-1 resize-none bg-transparent text-xs outline-none placeholder:text-muted-foreground leading-relaxed px-1"
                />
                {streaming ? (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="destructive"
                    onClick={stopStreaming}
                    title="停止生成"
                  >
                    <Square className="size-3.5" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="icon-sm"
                    disabled={!input.trim()}
                    onClick={() => sendMessage()}
                    title="发送"
                  >
                    <Send className="size-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
