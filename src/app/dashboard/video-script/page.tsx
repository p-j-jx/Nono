"use client"

import { useState } from "react"
import {
  Clapperboard,
  Loader2,
  Sparkles,
  Copy,
  Check,
  Music,
  Hash,
  Video,
  Lightbulb,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { languageLabels } from "@/types"

type Shot = {
  timecode: string
  stage: string
  visual: string
  onScreenText: string
  voiceover: string
  chineseTranslation: string
}

type VideoScriptResult = {
  coverTitle: string
  hookOptions: string[]
  bgmSuggestion: string
  hashtags: string[]
  shots: Shot[]
  filmingTips: string[]
}

const DURATIONS = [
  { value: "15s", label: "15 秒 · 极速种草" },
  { value: "30s", label: "30 秒 · 黄金带货" },
  { value: "60s", label: "60 秒 · 深度测评" },
]

const STYLES = [
  { value: "problem_solution", label: "痛点反转种草" },
  { value: "unboxing_asmr", label: "沉浸开箱 ASMR" },
  { value: "comparison", label: "对比测评碾压" },
  { value: "pov_story", label: "POV 场景剧情" },
  { value: "live_flash", label: "强转化促单口播" },
]

export default function VideoScriptStudioPage() {
  const [productName, setProductName] = useState("")
  const [sellingPoints, setSellingPoints] = useState("")
  const [targetAudience, setTargetAudience] = useState("")
  const [duration, setDuration] = useState("30s")
  const [style, setStyle] = useState("problem_solution")
  const [language, setLanguage] = useState("en")
  const [platform, setPlatform] = useState("TikTok Shop")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<VideoScriptResult | null>(null)
  const [copied, setCopied] = useState(false)

  async function handleGenerate() {
    if (!productName.trim()) {
      toast.error("请输入产品名称")
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/tools/video-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: productName.trim(),
          sellingPoints: sellingPoints.trim(),
          targetAudience: targetAudience.trim(),
          duration,
          style,
          language,
          platform,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "生成失败")
        return
      }
      setResult(data)
      toast.success("短视频分镜脚本已生成！")
    } catch {
      toast.error("网络异常，请重试")
    } finally {
      setLoading(false)
    }
  }

  function copyFullScript() {
    if (!result) return
    const lines = [
      `【封面标题】${result.coverTitle}`,
      `【BGM 建议】${result.bgmSuggestion}`,
      `【Hashtags】${(result.hashtags || []).join(" ")}`,
      "",
      "=== 分镜脚本 ===",
      ...(result.shots || []).map(
        (s) =>
          `[${s.timecode}] ${s.stage}\n画面：${s.visual}\n花字：${s.onScreenText}\n口播：${s.voiceover}\n译文：${s.chineseTranslation}\n`
      ),
    ]
    navigator.clipboard.writeText(lines.join("\n"))
    setCopied(true)
    toast.success("完整分镜表已复制到剪贴板")
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Clapperboard className="size-6 text-primary" />
            TikTok / Reels 短视频分镜脚本工作室
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            一键生成带时间轴、镜头景别、3 秒黄金钩子、母语口播、中文字幕与爆款 Hashtag 的实拍分镜表
          </p>
        </div>
        {result && (
          <Button variant="outline" size="sm" onClick={copyFullScript} className="gap-1.5">
            {copied ? <Check className="size-4 text-emerald-500" /> : <Copy className="size-4" />}
            复制完整脚本
          </Button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Brief Input */}
        <div className="lg:col-span-4 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">拍摄需求设定</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">产品名称 *</Label>
                <Input
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="例如：便携自热意式咖啡机"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">核心视觉卖点 / 演示动作</Label>
                <Textarea
                  rows={3}
                  value={sellingPoints}
                  onChange={(e) => setSellingPoints(e.target.value)}
                  placeholder="例如：20Bar高压出浓密油脂、4分钟冷水自加热、车载露营可用、兼容胶囊与咖啡粉"
                  className="text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">目标人群 (可选)</Label>
                <Input
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="例如：欧美露营爱好者、长途自驾上班族"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">发布平台</Label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-sm"
                  >
                    <option value="TikTok Shop">TikTok Shop</option>
                    <option value="Instagram Reels">Instagram Reels</option>
                    <option value="YouTube Shorts">YouTube Shorts</option>
                    <option value="Amazon Inspire">Amazon Inspire</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">视频语言</Label>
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
                <Label className="text-xs">时长节奏</Label>
                <div className="grid grid-cols-3 gap-1.5">
                  {DURATIONS.map((d) => (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => setDuration(d.value)}
                      className={`rounded-lg border py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        duration === d.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border/60 text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {d.value}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">爆款脚本结构</Label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-sm"
                >
                  {STYLES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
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
                {loading ? "导演正在编写分镜..." : "一键生成分镜脚本"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right: Shot-by-Shot Storyboard */}
        <div className="lg:col-span-8 space-y-4">
          {!result ? (
            <Card className="border-dashed">
              <CardContent className="py-20 text-center">
                <Video className="size-10 text-muted-foreground/25 mx-auto mb-3" />
                <p className="text-sm font-semibold mb-1">输入产品即可生成专业分镜脚本</p>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  包含 3 组备选黄金钩子、逐秒镜头指导、地道母语口播、中文字幕、BGM 方向与高流量 Hashtag
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Cover + Hooks + Meta */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">{result.coverTitle}</CardTitle>
                  <CardDescription className="text-xs">
                    建议封面大字标题 · 适合首帧展示提升点击率
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.hookOptions?.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-primary">
                        3 秒黄金钩子 A/B 备选（前 3 秒决定完播率）
                      </p>
                      <div className="grid gap-2">
                        {result.hookOptions.map((h, i) => (
                          <div
                            key={i}
                            className="rounded-lg bg-primary/5 border border-primary/20 px-3 py-2 text-xs font-medium"
                          >
                            Hook {i + 1}: {h}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg border border-border/60 p-3">
                      <p className="font-semibold flex items-center gap-1.5 mb-1">
                        <Music className="size-3.5 text-primary" /> BGM 情绪建议
                      </p>
                      <p className="text-muted-foreground">{result.bgmSuggestion}</p>
                    </div>
                    <div className="rounded-lg border border-border/60 p-3">
                      <p className="font-semibold flex items-center gap-1.5 mb-1.5">
                        <Hash className="size-3.5 text-primary" /> 推荐流量标签
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {(result.hashtags || []).map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-foreground/80"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Shot-by-Shot Table */}
              <div className="space-y-3">
                {(result.shots || []).map((shot, idx) => (
                  <Card key={idx} className="overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2 bg-muted/35 border-b border-border/50">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-primary/15 text-primary px-2 py-0.5 font-mono text-[11px] font-bold">
                          {shot.timecode}
                        </span>
                        <span className="text-xs font-semibold">{shot.stage}</span>
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        镜头 #{idx + 1}
                      </span>
                    </div>
                    <CardContent className="p-4 grid gap-3 sm:grid-cols-2 text-xs">
                      <div className="space-y-2">
                        <div>
                          <span className="text-[11px] font-semibold text-muted-foreground block mb-0.5">
                            🎬 画面与运镜指导
                          </span>
                          <p className="text-foreground/90 leading-relaxed">
                            {shot.visual}
                          </p>
                        </div>
                        {shot.onScreenText && (
                          <div className="rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/40 px-2.5 py-1.5">
                            <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 block">
                              画面花字
                            </span>
                            <span className="font-medium text-foreground">
                              {shot.onScreenText}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2 rounded-lg bg-muted/25 p-3 border border-border/40">
                        <div>
                          <span className="text-[11px] font-semibold text-primary block mb-0.5">
                            🎙️ 母语口播台词
                          </span>
                          <p className="text-foreground font-medium leading-relaxed">
                            {shot.voiceover}
                          </p>
                        </div>
                        <div className="border-t border-border/40 pt-2">
                          <span className="text-[10px] text-muted-foreground block mb-0.5">
                            中文对照
                          </span>
                          <p className="text-muted-foreground leading-relaxed">
                            {shot.chineseTranslation}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Filming tips */}
              {result.filmingTips?.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-1.5">
                      <Lightbulb className="size-4 text-amber-500" />
                      实拍与投流建议
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1.5 text-xs text-muted-foreground list-disc list-inside">
                      {result.filmingTips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
