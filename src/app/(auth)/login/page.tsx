"use client"

import { useState, type FormEvent } from "react"
import { signIn } from "next-auth/react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Eye, EyeOff } from "lucide-react"

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return
    const values = new FormData(event.currentTarget)
    setLoading(true)
    setError("")
    try {
      const result = await signIn("credentials", {
        email: String(values.get("email")).trim(),
        password: values.get("password"),
        redirect: false,
        redirectTo: "/dashboard",
      })
      if (!result?.ok || result.error) {
        setError(result?.error === "CredentialsSignin"
          ? "邮箱或密码不匹配。请确认当前站点已注册该账号。"
          : "登录暂时失败，请刷新页面后重试。")
        return
      }
      // Stay on the origin that received the authentication cookie.
      const path = new URLSearchParams(window.location.search).get("callbackUrl") || ""
      window.location.assign(/^\/dashboard(?:\/|$)/.test(path) ? path : "/dashboard")
    } catch {
      setError("无法连接登录服务，请稍后重试。")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-sm animate-scale-in">
      <div className="rounded-2xl border border-border/40 bg-card/95 backdrop-blur-sm p-8 shadow-xl shadow-black/5">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-violet-600 text-primary-foreground shadow-lg shadow-primary/20">
            <svg className="size-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold">欢迎回来</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            登录你的账户继续使用
          </p>
        </div>

        <form
          action="/api/auth/callback/credentials"
          method="POST"
          onSubmit={login}
          className="space-y-5"
        >
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <div className="space-y-2">
            <Label htmlFor="email">邮箱</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="your@email.com"
              required
              autoComplete="email"
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="请输入密码"
                required
                autoComplete="current-password"
                className="h-11 pr-10"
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

          <Button type="submit" className="w-full h-11" disabled={loading}>
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? "登录中..." : "登录"}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          还没有账户？{" "}
          <Link
            href="/register"
            className="font-medium text-primary hover:text-primary/80 transition-colors"
          >
            立即注册
          </Link>
        </p>
      </div>
    </div>
  )
}
