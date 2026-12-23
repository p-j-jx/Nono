"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Eye, EyeOff, Loader2, Check, Ticket, Zap, CheckCircle2, XCircle, Lock } from "lucide-react"
import { toast } from "sonner"
import { trackEvent } from "@/lib/posthog"
import { AI_PROVIDER_LIST, getProviderConfig } from "@/lib/ai-providers"

interface SettingsFormProps {
  initialApiKey: string
  initialProvider: string
  initialImageApiKey: string
  initialName: string
  email: string
  bonusQuota: number
  monthlyQuota: number
}

export function SettingsForm({
  initialApiKey,
  initialProvider,
  initialImageApiKey,
  initialName,
  email,
  bonusQuota: initialBonusQuota,
  monthlyQuota,
}: SettingsFormProps) {
  const [apiKey, setApiKey] = useState(initialApiKey)
  const [provider, setProvider] = useState(initialProvider || "deepseek")
  const [imageApiKey, setImageApiKey] = useState(initialImageApiKey)
  const [name, setName] = useState(initialName)
  const [showKey, setShowKey] = useState(false)
  const [showImageKey, setShowImageKey] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [savingImageKey, setSavingImageKey] = useState(false)
  const [savedImageKey, setSavedImageKey] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{
    ok: boolean
    message: string
  } | null>(null)
  const [savingAccount, setSavingAccount] = useState(false)
  const [savedAccount, setSavedAccount] = useState(false)
  const [inviteCode, setInviteCode] = useState("")
  const [redeeming, setRedeeming] = useState(false)
  const [bonusQuota, setBonusQuota] = useState(initialBonusQuota)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmNewPassword, setConfirmNewPassword] = useState("")
  const [savingPassword, setSavingPassword] = useState(false)

  const currentProvider = getProviderConfig(provider)

  async function handleSave() {
    setSaving(true)
    setSaved(false)

    try {
      const res = await fetch("/api/user/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, apiKeyProvider: provider }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "保存失败")
      }

      setSaved(true)
      toast.success(`已保存 ${currentProvider.label} 配置`)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "保存失败")
    } finally {
      setSaving(false)
    }
  }

  async function handleTestConnection() {
    if (!apiKey.trim()) {
      toast.error("请先输入 API 密钥")
      return
    }
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch("/api/user/settings/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, apiKeyProvider: provider }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        const msg = data.error || "连接失败"
        setTestResult({ ok: false, message: msg })
        toast.error(msg)
      } else {
        const msg = `连接成功 · 模型 ${data.model} · 延迟 ${data.latencyMs}ms`
        setTestResult({ ok: true, message: msg })
        toast.success(msg)
      }
    } catch {
      const msg = "网络请求失败，请检查网络环境"
      setTestResult({ ok: false, message: msg })
      toast.error(msg)
    } finally {
      setTesting(false)
    }
  }

  async function handleClear() {
    setApiKey("")
    setTestResult(null)
    setSaving(true)

    try {
      const res = await fetch("/api/user/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: "", apiKeyProvider: provider }),
      })

      if (!res.ok) throw new Error()

      toast.success("API 密钥已清除")
    } catch {
      toast.error("清除失败")
    } finally {
      setSaving(false)
    }
  }

  async function handleSaveImageKey() {
    setSavingImageKey(true)
    setSavedImageKey(false)

    try {
      const res = await fetch("/api/user/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageApiKey }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "保存失败")
      }

      setSavedImageKey(true)
      toast.success("图片 API 密钥已保存")
      setTimeout(() => setSavedImageKey(false), 2000)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "保存失败")
    } finally {
      setSavingImageKey(false)
    }
  }

  async function handleSaveAccount() {
    setSavingAccount(true)
    setSavedAccount(false)

    try {
      const res = await fetch("/api/user/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "保存失败")
      }

      setSavedAccount(true)
      toast.success("账户信息已保存")
      setTimeout(() => setSavedAccount(false), 2000)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "保存失败")
    } finally {
      setSavingAccount(false)
    }
  }

  async function handleChangePassword() {
    if (!currentPassword || !newPassword) {
      toast.error("请填写当前密码与新密码")
      return
    }
    if (newPassword.length < 8) {
      toast.error("新密码至少需要 8 个字符")
      return
    }
    if (newPassword !== confirmNewPassword) {
      toast.error("两次输入的新密码不一致")
      return
    }
    setSavingPassword(true)
    try {
      const res = await fetch("/api/user/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "修改失败")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmNewPassword("")
      toast.success("密码已安全更新")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "修改失败")
    } finally {
      setSavingPassword(false)
    }
  }

  async function handleRedeem() {
    if (!inviteCode.trim()) return
    setRedeeming(true)
    try {
      const res = await fetch("/api/user/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: inviteCode.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "兑换失败")
      setBonusQuota(data.bonusQuota)
      setInviteCode("")
      toast.success(data.message)
      trackEvent("invite_code_redeemed", { bonus: data.added })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "兑换失败")
    } finally {
      setRedeeming(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">账户信息</CardTitle>
          <CardDescription>管理你的账户基本信息</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">昵称</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入昵称"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">邮箱</Label>
            <Input
              id="email"
              value={email}
              disabled
              className="bg-muted text-muted-foreground cursor-not-allowed"
            />
            <p className="text-xs text-muted-foreground">邮箱地址不可修改</p>
          </div>
          <div className="pt-2">
            <Button onClick={handleSaveAccount} disabled={savingAccount} className="gap-2">
              {savingAccount ? (
                <Loader2 className="size-4 animate-spin" />
              ) : savedAccount ? (
                <Check className="size-4" />
              ) : null}
              {savingAccount ? "保存中..." : savedAccount ? "已保存" : "保存"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">AI 模型引擎与 API 密钥</CardTitle>
          <CardDescription>
            支持多模型服务商切换，所有文案生成、合规一键修复、多站点本地化与客服助手均使用此配置。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="provider">API 提供商</Label>
            <Select
              value={provider}
              onValueChange={(value) => {
                if (value) {
                  setProvider(value)
                  setTestResult(null)
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AI_PROVIDER_LIST.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {currentProvider.description} · 默认均衡模型{" "}
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">
                {currentProvider.models.balanced}
              </code>
              ，从{" "}
              <a
                href={currentProvider.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {currentProvider.docsLabel}
              </a>{" "}
              获取密钥
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="apiKey">API 密钥</Label>
            <div className="relative">
              <Input
                id="apiKey"
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value)
                  setTestResult(null)
                }}
                placeholder={currentProvider.keyPlaceholder}
                className="pr-10 font-mono text-sm"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 size-8"
                onClick={() => setShowKey(!showKey)}
                aria-label={showKey ? "隐藏" : "显示"}
              >
                {showKey ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </Button>
            </div>
          </div>

          {testResult && (
            <div
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                testResult.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
                  : "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="size-4 shrink-0" />
              ) : (
                <XCircle className="size-4 shrink-0" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <Button onClick={handleSave} disabled={saving} className="gap-2">
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : saved ? (
                <Check className="size-4" />
              ) : null}
              {saving ? "保存中..." : saved ? "已保存" : "保存配置"}
            </Button>
            <Button
              variant="outline"
              onClick={handleTestConnection}
              disabled={testing || !apiKey.trim()}
              className="gap-1.5"
            >
              {testing ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Zap className="size-4" />
              )}
              {testing ? "测试中..." : "测试连接"}
            </Button>
            {apiKey && (
              <Button
                variant="ghost"
                onClick={handleClear}
                disabled={saving}
                className="text-muted-foreground hover:text-destructive"
              >
                清除密钥
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">图片生成 API 密钥</CardTitle>
          <CardDescription>
            配置图片生成服务的 API 密钥（兼容 OpenAI Images API），用于生成商品主图、场景图、Banner 等。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="imageApiKey">API 密钥</Label>
            <div className="relative">
              <Input
                id="imageApiKey"
                type={showImageKey ? "text" : "password"}
                value={imageApiKey}
                onChange={(e) => setImageApiKey(e.target.value)}
                placeholder="sk-..."
                className="pr-10 font-mono text-sm"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 size-8"
                onClick={() => setShowImageKey(!showImageKey)}
                aria-label={showImageKey ? "隐藏" : "显示"}
              >
                {showImageKey ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              支持兼容 OpenAI Images API 的服务商。不配置时将使用服务器环境变量中的密钥。
            </p>
          </div>
          <div className="flex items-center gap-2.5 pt-1">
            <Button
              onClick={handleSaveImageKey}
              disabled={savingImageKey}
              variant="outline"
              className="gap-2"
            >
              {savingImageKey ? (
                <Loader2 className="size-4 animate-spin" />
              ) : savedImageKey ? (
                <Check className="size-4" />
              ) : null}
              {savingImageKey ? "保存中..." : savedImageKey ? "已保存" : "保存图片密钥"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Ticket className="size-5 text-primary" />
            邀请码兑换
          </CardTitle>
          <CardDescription>
            输入邀请码获取额外月度生成额度。
            当前额度：{monthlyQuota} + {bonusQuota} 次/月
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              placeholder="请输入邀请码"
              className="font-mono tracking-wider uppercase"
              maxLength={12}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleRedeem()
              }}
            />
            <Button
              onClick={handleRedeem}
              disabled={redeeming || !inviteCode.trim()}
              className="shrink-0 gap-2"
            >
              {redeeming ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Ticket className="size-4" />
              )}
              兑换
            </Button>
          </div>
          {bonusQuota > 0 && (
            <p className="mt-3 text-sm text-green-600 dark:text-green-400">
              已通过邀请码获得 {bonusQuota} 次额外额度
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lock className="size-4 text-primary" />
            账户安全 · 修改密码
          </CardTitle>
          <CardDescription>定期更新密码以保护你的跨境项目与 API 密钥安全</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">当前密码</Label>
            <Input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="输入当前登录密码"
              autoComplete="current-password"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="newPassword">新密码（至少 8 位）</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="至少 8 个字符"
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmNewPassword">确认新密码</Label>
              <Input
                id="confirmNewPassword"
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="再次输入新密码"
                autoComplete="new-password"
              />
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleChangePassword}
            disabled={savingPassword}
            className="gap-2"
          >
            {savingPassword && <Loader2 className="size-4 animate-spin" />}
            {savingPassword ? "更新中..." : "更新密码"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">关于 API 密钥安全</CardTitle>
          <CardDescription>AES-256-GCM 加密存储与优先级说明</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground list-disc list-inside">
            <li>所有用户配置的 API 密钥均通过服务端 <strong>AES-256-GCM</strong> 加密落库，不明文存放</li>
            <li>支持 DeepSeek、OpenAI、Google Gemini、通义千问、硅基流动与 OpenRouter</li>
            <li>可在项目管理中选择生成强度（快速/均衡/质量优先），自动匹配对应档位模型</li>
            <li>修改账户昵称与保存图片密钥彼此独立，互不覆盖</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
