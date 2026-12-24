"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import {
  Crop,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Layers,
  ImageIcon,
  RotateCcw,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

type PlatformPreset = {
  id: string
  label: string
  width: number
  height: number
  ratio: string
}

const PRESETS: PlatformPreset[] = [
  { id: "amazon", label: "Amazon 主图", width: 2000, height: 2000, ratio: "1:1" },
  { id: "shopify", label: "Shopify 竖图", width: 1200, height: 1500, ratio: "4:5" },
  { id: "tiktok", label: "TikTok 封面", width: 1080, height: 1920, ratio: "9:16" },
  { id: "meta", label: "Meta / FB 广告", width: 1200, height: 628, ratio: "1.91:1" },
  { id: "ebay", label: "eBay / Walmart", width: 1600, height: 1600, ratio: "1:1" },
]

const BG_SWATCHES = [
  { label: "Amazon 纯白", value: "#FFFFFF" },
  { label: "柔灰棚拍", value: "#F4F6F8" },
  { label: "暖米独立站", value: "#FAF6F0" },
  { label: "深黑科技", value: "#0B101B" },
  { label: "透明 PNG", value: "transparent" },
]

export default function ImageStudioPage() {
  const fileRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null)
  const [sourceMeta, setSourceMeta] = useState<{
    name: string
    width: number
    height: number
    sizeKb: number
  } | null>(null)

  const [presetId, setPresetId] = useState("amazon")
  const [fillPct, setFillPct] = useState(85)
  const [bgColor, setBgColor] = useState("#FFFFFF")
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(100)
  const [whitenBg, setWhitenBg] = useState(false)
  const [whitenThreshold, setWhitenThreshold] = useState(232)
  const [badgeText, setBadgeText] = useState("")
  const [specBarText, setSpecBarText] = useState("")
  const [brandWatermark, setBrandWatermark] = useState("")
  const [outputFormat, setOutputFormat] = useState<"image/jpeg" | "image/webp" | "image/png">("image/jpeg")
  const [quality, setQuality] = useState(90)
  const [outputSizeKb, setOutputSizeKb] = useState<number | null>(null)

  const preset = PRESETS.find((p) => p.id === presetId) || PRESETS[0]

  function handleFile(file?: File) {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      toast.error("请上传 PNG、JPG 或 WebP 图片文件")
      return
    }
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      setSourceImg(img)
      setSourceMeta({
        name: file.name.replace(/\.[^.]+$/, ""),
        width: img.naturalWidth,
        height: img.naturalHeight,
        sizeKb: Math.round(file.size / 1024),
      })
      toast.success(`已载入图片（${img.naturalWidth} × ${img.naturalHeight} px）`)
    }
    img.src = url
  }

  function loadDemoProduct() {
    const c = document.createElement("canvas")
    c.width = 1200
    c.height = 1200
    const ctx = c.getContext("2d")
    if (!ctx) return
    // Slightly off-white studio box background so user can even test white-purification!
    ctx.fillStyle = "#F0F2F5"
    ctx.fillRect(0, 0, 1200, 1200)

    // Soft studio floor shadow
    const shadow = ctx.createRadialGradient(600, 960, 40, 600, 960, 320)
    shadow.addColorStop(0, "rgba(15, 23, 42, 0.28)")
    shadow.addColorStop(1, "rgba(15, 23, 42, 0)")
    ctx.fillStyle = shadow
    ctx.beginPath()
    ctx.ellipse(600, 960, 320, 65, 0, 0, Math.PI * 2)
    ctx.fill()

    // Sleek matte obsidian insulated smart tumbler / espresso cylinder mockup
    const bodyGrad = ctx.createLinearGradient(390, 260, 810, 920)
    bodyGrad.addColorStop(0, "#334155")
    bodyGrad.addColorStop(0.35, "#0F172A")
    bodyGrad.addColorStop(0.7, "#1E293B")
    bodyGrad.addColorStop(1, "#090D16")
    ctx.fillStyle = bodyGrad
    ctx.beginPath()
    ctx.roundRect(410, 290, 380, 630, 56)
    ctx.fill()

    // Metallic emerald accent collar ring
    const ringGrad = ctx.createLinearGradient(410, 290, 790, 290)
    ringGrad.addColorStop(0, "#059669")
    ringGrad.addColorStop(0.5, "#34D399")
    ringGrad.addColorStop(1, "#047857")
    ctx.fillStyle = ringGrad
    ctx.fillRect(410, 370, 380, 26)

    // Top lid cap
    ctx.fillStyle = "#1E293B"
    ctx.beginPath()
    ctx.roundRect(435, 215, 330, 95, 28)
    ctx.fill()

    // Subtle metallic highlight stripe
    ctx.fillStyle = "rgba(255,255,255,0.12)"
    ctx.beginPath()
    ctx.roundRect(455, 420, 44, 450, 22)
    ctx.fill()

    // Product label text
    ctx.fillStyle = "#F8FAFC"
    ctx.font = "700 44px system-ui, -apple-system, sans-serif"
    ctx.textAlign = "center"
    ctx.fillText("BREWGO PRO", 600, 595)
    ctx.fillStyle = "#34D399"
    ctx.font = "600 22px ui-monospace, monospace"
    ctx.fillText("20-BAR · SELF-HEATING", 600, 642)

    const dataUrl = c.toDataURL("image/png")
    const img = new Image()
    img.onload = () => {
      setSourceImg(img)
      setSourceMeta({
        name: "demo-brewgo-espresso-pro",
        width: 1200,
        height: 1200,
        sizeKb: 168,
      })
      toast.success("已加载示例棚拍商品图（故意带浅灰底，可测试「一键浅灰底提纯」）")
    }
    img.src = dataUrl
  }

  const renderToCanvas = useCallback(
    (targetCanvas: HTMLCanvasElement, targetPreset: PlatformPreset, img: HTMLImageElement) => {
      const { width: W, height: H } = targetPreset
      targetCanvas.width = W
      targetCanvas.height = H
      const ctx = targetCanvas.getContext("2d")
      if (!ctx) return

      ctx.clearRect(0, 0, W, H)

      // 1. Background
      if (bgColor !== "transparent") {
        ctx.fillStyle = bgColor
        ctx.fillRect(0, 0, W, H)
      }

      // 2. Centered product fit inside fillPct box
      const boxW = (W * fillPct) / 100
      const boxH = (H * fillPct) / 100
      const scale = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight)
      const drawW = img.naturalWidth * scale
      const drawH = img.naturalHeight * scale
      const dx = (W - drawW) / 2
      const dy = (H - drawH) / 2

      ctx.save()
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`
      ctx.drawImage(img, dx, dy, drawW, drawH)
      ctx.restore()

      // 2.5 Optional Pixel-Level Near-White / Light-Grey Background Purification
      if (whitenBg) {
        const rx = Math.max(0, Math.floor(dx))
        const ry = Math.max(0, Math.floor(dy))
        const rw = Math.min(W - rx, Math.ceil(drawW))
        const rh = Math.min(H - ry, Math.ceil(drawH))
        if (rw > 0 && rh > 0) {
          const imgData = ctx.getImageData(rx, ry, rw, rh)
          const d = imgData.data
          const transparentOut = bgColor === "transparent"
          for (let i = 0; i < d.length; i += 4) {
            const r = d[i]
            const g = d[i + 1]
            const b = d[i + 2]
            const maxC = Math.max(r, g, b)
            const minC = Math.min(r, g, b)
            // Neutral bright grey/off-white pixels → purify to pure #FFFFFF or alpha 0
            if (minC >= whitenThreshold && maxC - minC <= 22) {
              if (transparentOut) {
                d[i + 3] = 0
              } else {
                d[i] = 255
                d[i + 1] = 255
                d[i + 2] = 255
              }
            }
          }
          ctx.putImageData(imgData, rx, ry)
        }
      }

      // 3. Optional Promotional Badge (top-left)
      if (badgeText.trim()) {
        const fontSize = Math.round(Math.min(W, H) * 0.036)
        ctx.save()
        ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`
        const text = badgeText.trim()
        const metrics = ctx.measureText(text)
        const padX = fontSize * 0.8
        const padY = fontSize * 0.45
        const bx = Math.round(W * 0.045)
        const by = Math.round(H * 0.045)
        const bw = metrics.width + padX * 2
        const bh = fontSize + padY * 2
        const radius = Math.round(bh * 0.25)

        ctx.fillStyle = "#10B981"
        ctx.beginPath()
        ctx.roundRect(bx, by, bw, bh, radius)
        ctx.fill()

        ctx.fillStyle = "#FFFFFF"
        ctx.textBaseline = "middle"
        ctx.fillText(text, bx + padX, by + bh / 2)
        ctx.restore()
      }

      // 4. Optional Bottom Spec / Selling Point Strip
      if (specBarText.trim()) {
        const barH = Math.round(H * 0.085)
        const fontSize = Math.round(Math.min(W, H) * 0.028)
        ctx.save()
        ctx.fillStyle = bgColor === "#0B101B" ? "rgba(255,255,255,0.12)" : "rgba(11,16,27,0.88)"
        ctx.fillRect(0, H - barH, W, barH)

        ctx.fillStyle = "#FFFFFF"
        ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(specBarText.trim(), W / 2, H - barH / 2)
        ctx.restore()
      }

      // 5. Optional Brand Watermark (top-right)
      if (brandWatermark.trim()) {
        const fontSize = Math.round(Math.min(W, H) * 0.026)
        ctx.save()
        ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`
        ctx.fillStyle = bgColor === "#0B101B" ? "rgba(255,255,255,0.45)" : "rgba(15,23,42,0.35)"
        ctx.textAlign = "right"
        ctx.textBaseline = "top"
        ctx.fillText(
          brandWatermark.trim(),
          W - Math.round(W * 0.045),
          Math.round(H * 0.045)
        )
        ctx.restore()
      }
    },
    [bgColor, fillPct, brightness, contrast, whitenBg, whitenThreshold, badgeText, specBarText, brandWatermark]
  )

  useEffect(() => {
    if (!sourceImg || !canvasRef.current) return
    renderToCanvas(canvasRef.current, preset, sourceImg)
    canvasRef.current.toBlob(
      (blob) => {
        if (blob) setOutputSizeKb(Math.round(blob.size / 1024))
      },
      outputFormat,
      quality / 100
    )
  }, [sourceImg, preset, renderToCanvas, outputFormat, quality])

  function downloadSingle(targetPreset: PlatformPreset) {
    if (!sourceImg) return
    const offscreen = document.createElement("canvas")
    renderToCanvas(offscreen, targetPreset, sourceImg)
    const ext =
      outputFormat === "image/png"
        ? "png"
        : outputFormat === "image/webp"
          ? "webp"
          : "jpg"
    offscreen.toBlob(
      (blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `${sourceMeta?.name || "product"}-${targetPreset.id}-${targetPreset.width}x${targetPreset.height}.${ext}`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      },
      outputFormat,
      quality / 100
    )
  }

  function downloadAllPlatforms() {
    if (!sourceImg) return
    PRESETS.slice(0, 4).forEach((p, idx) => {
      setTimeout(() => downloadSingle(p), idx * 250)
    })
    toast.success("正在批量导出 Amazon / Shopify / TikTok / Meta 4 套平台标准图！")
  }

  const amazonResolutionOk =
    sourceMeta ? Math.max(sourceMeta.width, sourceMeta.height) >= 1000 : false

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Crop className="size-6 text-primary" />
            电商商品图合规精修与多平台套裁工坊
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            纯浏览器 HTML5 Canvas 本地引擎 · 零额度不限次 · 一键制作 Amazon 2000px 纯白合规主图、多平台尺寸套裁、卖点角标与 WebP 压缩
          </p>
        </div>
        {sourceImg && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFillPct(85)
                setBgColor("#FFFFFF")
                setBrightness(100)
                setContrast(100)
                setWhitenBg(false)
                setWhitenThreshold(232)
                setBadgeText("")
                setSpecBarText("")
                setBrandWatermark("")
              }}
              className="gap-1.5"
            >
              <RotateCcw className="size-3.5" />
              重置参数
            </Button>
            <Button size="sm" onClick={downloadAllPlatforms} className="gap-1.5">
              <Layers className="size-3.5" />
              一键套裁导出 4 平台图
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Controls */}
        <div className="lg:col-span-5 space-y-4">
          {/* Upload dropzone */}
          <Card>
            <CardContent className="p-4">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  handleFile(e.dataTransfer.files?.[0])
                }}
                className="w-full rounded-xl border-2 border-dashed border-border/80 hover:border-primary/50 bg-muted/20 hover:bg-primary/[0.03] p-6 text-center transition-colors cursor-pointer"
              >
                <Upload className="size-7 text-primary mx-auto mb-2" />
                <p className="text-sm font-semibold">
                  {sourceMeta ? `已载入：${sourceMeta.name}` : "点击或拖拽上传真实商品图"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {sourceMeta
                    ? `原图 ${sourceMeta.width}×${sourceMeta.height} px · ${sourceMeta.sizeKb} KB（点击更换）`
                    : "支持 PNG / JPG / WebP，完全在本地处理不上传服务器"}
                </p>
              </button>

              {sourceMeta && (
                <div
                  className={`mt-3 rounded-lg border px-3 py-2 text-xs flex items-center gap-2 ${
                    amazonResolutionOk
                      ? "border-emerald-200 bg-emerald-50/70 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
                      : "border-amber-200 bg-amber-50/70 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300"
                  }`}
                >
                  {amazonResolutionOk ? (
                    <CheckCircle2 className="size-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="size-4 shrink-0" />
                  )}
                  <span>
                    {amazonResolutionOk
                      ? "原图分辨率 ≥ 1000px，满足 Amazon 详情页放大镜触发要求"
                      : "原图最长边不足 1000px，导出时会自动放大至目标尺寸，建议优先用高清原图"}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Platform Size Presets */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">1. 平台尺寸预设与构图</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPresetId(p.id)}
                    className={`rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                      presetId === p.id
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border/60 hover:bg-muted/40"
                    }`}
                  >
                    <p className="text-xs font-semibold">{p.label}</p>
                    <p className="text-[10px] font-mono text-muted-foreground">
                      {p.width}×{p.height} ({p.ratio})
                    </p>
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <Label className="text-xs">商品画面占比（Amazon 建议 85%）</Label>
                  <span className="font-mono font-semibold text-primary">{fillPct}%</span>
                </div>
                <input
                  type="range"
                  min={55}
                  max={100}
                  value={fillPct}
                  onChange={(e) => setFillPct(parseInt(e.target.value, 10))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">底色填充</Label>
                <div className="flex flex-wrap gap-1.5">
                  {BG_SWATCHES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => {
                        setBgColor(s.value)
                        if (s.value === "transparent") setOutputFormat("image/png")
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                        bgColor === s.value
                          ? "border-primary bg-primary/10 font-semibold text-primary"
                          : "border-border/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span
                        className="size-3 rounded-full border border-border"
                        style={{
                          background:
                            s.value === "transparent"
                              ? "repeating-conic-gradient(#cbd5e1 0% 25%, #fff 0% 50%) 50% / 8px 8px"
                              : s.value,
                        }}
                      />
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">亮度</span>
                    <span className="font-mono">{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={125}
                    value={brightness}
                    onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
                    className="w-full accent-primary cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">对比度</span>
                    <span className="font-mono">{contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={130}
                    value={contrast}
                    onChange={(e) => setContrast(parseInt(e.target.value, 10))}
                    className="w-full accent-primary cursor-pointer"
                  />
                </div>
              </div>

              {/* Pixel-level White Background Purification */}
              <div className="rounded-lg border border-border/60 bg-muted/20 p-3 space-y-2">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-xs font-medium">
                    浅灰棚拍底一键提纯（转为 #FFFFFF 纯白/透明）
                  </span>
                  <input
                    type="checkbox"
                    checked={whitenBg}
                    onChange={(e) => setWhitenBg(e.target.checked)}
                    className="accent-primary size-4"
                  />
                </label>
                {whitenBg && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-muted-foreground">
                      <span>提纯灵敏度（越低去除越强）</span>
                      <span className="font-mono text-primary">{whitenThreshold}</span>
                    </div>
                    <input
                      type="range"
                      min={205}
                      max={250}
                      value={whitenThreshold}
                      onChange={(e) => setWhitenThreshold(parseInt(e.target.value, 10))}
                      className="w-full accent-primary cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Optional Marketing Overlays & Compression */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">2. 卖点角标（副图/广告用）与压缩格式</CardTitle>
              <CardDescription className="text-xs">
                Amazon 主图请留空保持纯净白底；副图/独立站/TikTok 可加卖点条提升点击率
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <Label className="text-xs">左上促销角标</Label>
                  <Input
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                    placeholder="如：2026 NEW / 20% OFF"
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">右上品牌水印</Label>
                  <Input
                    value={brandWatermark}
                    onChange={(e) => setBrandWatermark(e.target.value)}
                    placeholder="如：SOUNDNOVA"
                    className="text-xs"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">底部核心参数信息条</Label>
                <Input
                  value={specBarText}
                  onChange={(e) => setSpecBarText(e.target.value)}
                  placeholder="如：Bluetooth 5.4 · 60H Battery · IPX7 Waterproof"
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <Label className="text-xs">输出格式</Label>
                  <select
                    value={outputFormat}
                    onChange={(e) =>
                      setOutputFormat(
                        e.target.value as "image/jpeg" | "image/webp" | "image/png"
                      )
                    }
                    className="w-full h-9 rounded-lg border border-border bg-background px-2.5 text-xs"
                  >
                    <option value="image/jpeg">JPG (Amazon 推荐)</option>
                    <option value="image/webp">WebP (Shopify 提速 60%)</option>
                    <option value="image/png">PNG (无损/支持透明)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <Label className="text-xs">压缩画质</Label>
                    <span className="font-mono">{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    value={quality}
                    onChange={(e) => setQuality(parseInt(e.target.value, 10))}
                    className="w-full accent-primary cursor-pointer mt-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Live Canvas Preview */}
        <div className="lg:col-span-7">
          <Card className="h-full flex flex-col">
            <CardHeader className="pb-3 border-b border-border/50">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Sparkles className="size-4 text-primary" />
                    实时成图画布（{preset.label} · {preset.width} × {preset.height}）
                  </CardTitle>
                  {outputSizeKb !== null && (
                    <CardDescription className="text-xs font-mono mt-0.5">
                      预计输出体积：{outputSizeKb} KB
                      {sourceMeta && sourceMeta.sizeKb > 0
                        ? `（原图 ${sourceMeta.sizeKb} KB）`
                        : ""}
                    </CardDescription>
                  )}
                </div>
                <Button
                  size="sm"
                  disabled={!sourceImg}
                  onClick={() => downloadSingle(preset)}
                  className="gap-1.5"
                >
                  <Download className="size-4" />
                  下载当前成品图
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center p-6 bg-muted/20 min-h-[420px] gap-4">
              {sourceImg ? (
                <>
                  <div className="relative max-w-full flex items-center justify-center">
                    <canvas
                      ref={canvasRef}
                      className="max-h-[500px] max-w-full rounded-xl border border-border shadow-md object-contain"
                      style={{
                        background:
                          "repeating-conic-gradient(#e2e8f0 0% 25%, #fff 0% 50%) 50% / 14px 14px",
                      }}
                    />
                  </div>
                  <div className="w-full pt-3 border-t border-border/50 flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] text-muted-foreground">
                      单平台快速导出：
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESETS.slice(0, 4).map((p) => (
                        <Button
                          key={p.id}
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => {
                            downloadSingle(p)
                            toast.success(`已导出 ${p.label} (${p.width}×${p.height})`)
                          }}
                          className="h-7 gap-1 text-[11px]"
                        >
                          <Download className="size-3" />
                          {p.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center space-y-3 py-12">
                  <ImageIcon className="size-12 text-muted-foreground/25 mx-auto" />
                  <p className="text-sm font-semibold">上传任意一张商品图即可开始精修</p>
                  <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
                    自动居中 85% 黄金比例、纯白合规底色、一键套裁 Amazon / Shopify / TikTok / Meta 四平台尺寸并支持 WebP 极速压缩
                  </p>
                  <div className="flex items-center justify-center gap-2.5 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fileRef.current?.click()}
                      className="gap-1.5"
                    >
                      <Upload className="size-3.5" /> 选择本地图片
                    </Button>
                    <Button
                      size="sm"
                      onClick={loadDemoProduct}
                      className="gap-1.5"
                    >
                      <Sparkles className="size-3.5" /> 加载示例商品图试试
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
