"use client"

import { useState } from "react"
import {
  MessageSquareHeart,
  Loader2,
  Copy,
  Check,
  ShieldAlert,
  Sparkles,
  BookMarked,
  Languages,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { languageLabels, platformLabels } from "@/types"

type SupportResult = {
  subject: string
  reply: string
  chineseTranslation: string
  buyerIntentSummary: string
  policyWarnings: string[]
}

const SCENARIOS = [
  { value: "negative_review", label: "差评挽回 / 公开回复" },
  { value: "shipping_delay", label: "物流延迟安抚" },
  { value: "refund_return", label: "质量问题 / 退换货协商" },
  { value: "presale_inquiry", label: "售前规格 / 兼容咨询" },
  { value: "review_request", label: "合规温和索评" },
  { value: "b2b_inquiry", label: "海外批发 / B2B 询盘" },
]

const TONES = [
  { value: "empathetic", label: "诚恳致歉 · 高同理心" },
  { value: "professional", label: "专业得体 · 客观清晰" },
  { value: "warm", label: "热情友好 · 品牌温度" },
  { value: "firm", label: "礼貌坚定 · 防恶意索赔" },
]

const RESOLUTIONS = [
  { value: "replacement", label: "免费补发新品" },
  { value: "partial_refund", label: "提供部分退款/折扣" },
  { value: "full_refund", label: "全额退款并致歉" },
  { value: "guide", label: "提供排查/使用教程" },
  { value: "none", label: "仅耐心解释安抚" },
]

const QUICK_TEMPLATES = [
  {
    title: "物流延迟安抚 (English)",
    tag: "物流",
    body: `Dear Customer,\n\nThank you for reaching out and for your patience. We checked your shipment status and noticed a slight carrier delay in transit. We have already contacted the logistics partner to prioritize your parcel.\n\nIf the package does not show updated tracking within 3 business days, please let us know and we will immediately arrange a replacement or full refund for you.\n\nWarm regards,\nCustomer Support Team`,
  },
  {
    title: "合规索评模板 (Amazon 政策安全)",
    tag: "索评",
    body: `Hello,\n\nWe hope your recent order arrived safely and is working well for you! If you have any questions about setup or usage, simply reply to this message and our support team will be glad to help.\n\nIf you have a moment, sharing your honest experience on the product page helps fellow shoppers make informed decisions. Thank you for supporting our small brand!\n\nBest regards,\nCustomer Support Team`,
  },
  {
    title: "质量异常免费补发 (English)",
    tag: "售后",
    body: `Dear Customer,\n\nWe are truly sorry to hear that the item did not arrive in perfect condition. This is certainly not the standard we strive for.\n\nTo make this right as quickly as possible, we would be happy to send you a brand-new replacement at no cost—no need to return the defective unit. Could you kindly confirm your preferred shipping address?\n\nThank you for giving us the chance to resolve this for you.\n\nSincerely,\nCustomer Support Team`,
  },
]

export default function SupportAssistantPage() {
  const [buyerMessage, setBuyerMessage] = useState("")
  const [scenario, setScenario] = useState("negative_review")
  const [platform, setPlatform] = useState("amazon")
  const [language, setLanguage] = useState("en")
  const [tone, setTone] = useState("empathetic")
  const [resolution, setResolution] = useState("replacement")
  const [brandName, setBrandName] = useState("")
  const [extraContext, setExtraContext] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<SupportResult | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  function copy(text: string, id: string) {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    toast.success("已复制到剪贴板")
    setTimeout(() => setCopiedId(null), 1800)
  }

  async function handleGenerate() {
    if (!buyerMessage.trim()) {
      toast.error("请先粘贴买家消息或差评原文")
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/tools/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerMessage: buyerMessage.trim(),
          scenario,
          platform,
          language,
          tone,
          resolution,
          brandName: brandName.trim(),
          extraContext: extraContext.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "生成失败")
        return
      }
      setResult(data)
      toast.success("地道外语客服回复已生成")
    } catch {
      toast.error("网络异常，请重试")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <MessageSquareHeart className="size-6 text-primary" />
          多语言客服与差评回复助手
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          粘贴海外买家站内信或差评，一键生成母语级地道回复 + 中文对照翻译 + 平台合规避坑提醒
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Input */}
        <div className="lg:col-span-5 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">买家消息 / 评价原文</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                rows={6}
                value={buyerMessage}
                onChange={(e) => setBuyerMessage(e.target.value)}
                placeholder="粘贴买家的英文/德文/日文等邮件、站内信或 1 星差评原文，也可以直接用中文描述买家遇到的问题..."
                className="text-sm"
              />

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">平台</Label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-sm"
                  >
                    {Object.entries(platformLabels).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">回复语言</Label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-sm"
                  >
                    {Object.entries(languageLabels).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">沟通场景</Label>
                <select
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-sm"
                >
                  {SCENARIOS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">回复语气</Label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-sm"
                  >
                    {TONES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">处理方案</Label>
                  <select
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value)}
                    className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-sm"
                  >
                    {RESOLUTIONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">店铺/品牌名 (可选)</Label>
                  <Input
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="用于署名"
                    className="text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">补充事实 (可选)</Label>
                  <Input
                    value={extraContext}
                    onChange={(e) => setExtraContext(e.target.value)}
                    placeholder="例如：支持 2 年质保"
                    className="text-sm"
                  />
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full gap-2"
              >
                {loading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}
                {loading ? "正在起草母语级回复..." : "生成合规客服回复"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right: Output & Templates */}
        <div className="lg:col-span-7 space-y-4">
          {result ? (
            <>
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-sm">可直接发送的外语回复</CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        买家诉求洞察：{result.buyerIntentSummary}
                      </CardDescription>
                    </div>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => copy(result.reply, "main")}
                      className="gap-1 shrink-0"
                    >
                      {copiedId === "main" ? (
                        <Check className="size-3 text-emerald-500" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      复制正文
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {result.subject && (
                    <div className="rounded-lg bg-muted/40 px-3 py-2 text-xs">
                      <span className="text-muted-foreground">Subject: </span>
                      <span className="font-medium text-foreground">{result.subject}</span>
                    </div>
                  )}
                  <pre className="whitespace-pre-wrap rounded-lg border border-border/60 bg-background p-4 text-sm font-sans leading-relaxed">
                    {result.reply}
                  </pre>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-1.5">
                    <Languages className="size-4 text-primary" />
                    中文对照翻译
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="whitespace-pre-wrap text-xs font-sans text-muted-foreground leading-relaxed">
                    {result.chineseTranslation}
                  </pre>
                </CardContent>
              </Card>

              {result.policyWarnings?.length > 0 && (
                <Card className="border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                      <ShieldAlert className="size-4" />
                      平台合规与运营建议
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1.5 text-xs text-muted-foreground list-disc list-inside">
                      {result.policyWarnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <MessageSquareHeart className="size-10 text-muted-foreground/25 mx-auto mb-3" />
                <p className="text-sm font-semibold mb-1">等待输入买家消息</p>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  自动规避 Amazon 索评/改评红线，输出母语级回复与完整中文对照，大幅提升买家满意度与账号安全
                </p>
              </CardContent>
            </Card>
          )}

          {/* Built-in zero-cost quick templates */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <BookMarked className="size-4 text-primary" />
                常用海外客服合规模板库（免费一键复制）
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {QUICK_TEMPLATES.map((tpl, idx) => (
                <div
                  key={tpl.title}
                  className="rounded-lg border border-border/60 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                        {tpl.tag}
                      </span>
                      <span className="text-xs font-semibold">{tpl.title}</span>
                    </div>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => copy(tpl.body, `tpl-${idx}`)}
                      className="gap-1"
                    >
                      {copiedId === `tpl-${idx}` ? (
                        <Check className="size-3 text-emerald-500" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      复制
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-3 whitespace-pre-wrap">
                    {tpl.body}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
