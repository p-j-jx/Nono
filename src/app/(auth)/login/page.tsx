"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Eye, EyeOff, AlertCircle, LogIn } from "lucide-react"

function LoginForm() {
  const searchParams = useSearchParams()
  const errorParam = searchParams.get("error")
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard"

  const [showPassword, setShowPassword] = useState(false)
  const [csrfToken, setCsrfToken] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch("/api/auth/csrf")
      .then((r) => r.json())
      .then((d) => setCsrfToken(d.csrfToken))
      .catch(() => {})
  }, [])

  const errorMessage =
    errorParam === "CredentialsSignin"
      ? "邮箱或密码不正确，请核对后重试"
      : errorParam
        ? "登录失败，请检查账号信息或稍后重试"
        : null

  return (
    <div className="w-full max-w-sm animate-scale-in">
      <div className="rounded-2xl border border-border bg-card text-card-foreground p-7 sm:p-8 shadow-lg shadow-slate-900/5">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3.5 flex size-11 items-center justify-center rounded-xl bg-primary/12 text-primary">
            <LogIn className="size-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">欢迎回到工作台</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            登录你的 AI 跨境通账户，继续高效出海
          </p>
        </div>

        {errorMessage && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form
          action="/api/auth/callback/credentials"
          method="POST"
          onSubmit={() => setLoading(true)}
          className="space-y-4"
        >
          <input name="csrfToken" type="hidden" value={csrfToken} />
          <input name="callbackUrl" type="hidden" value={callbackUrl} />

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs">邮箱</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="your@email.com"
              required
              autoComplete="email"
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs">密码</Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="请输入密码"
                required
                autoComplete="current-password"
                className="h-10 pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 size-8"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "隐藏密码" : "显示密码"}
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </Button>
            </div>
          </div>

          <Button type="submit" className="w-full h-10 font-semibold mt-1" disabled={loading}>
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? "登录中..." : "登录进入工作台"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          还没有账户？{" "}
          <Link
            href="/register"
            className="font-semibold text-primary hover:underline"
          >
            免费立即注册
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-xs text-slate-400">加载登录框…</div>}>
      <LoginForm />
    </Suspense>
  )
}
