import Link from "next/link"
import { Sparkles } from "lucide-react"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background text-foreground p-4">
      {/* Subtle porcelain editorial backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-pattern opacity-45 [mask-image:radial-gradient(ellipse_70%_65%_at_50%_40%,#000_25%,transparent_100%)]" />
        <div className="absolute -top-28 left-1/2 -translate-x-1/2 h-[380px] w-[620px] rounded-full bg-primary/[0.08] blur-[120px]" />
      </div>

      {/* Brand Logo */}
      <Link href="/" className="relative z-10 flex items-center gap-2.5 mb-7 group">
        <div className="flex size-9 items-center justify-center rounded-xl bg-foreground text-background shadow-sm transition-transform group-hover:scale-105">
          <Sparkles className="size-4" />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-lg font-bold tracking-tight text-foreground">
            AI 跨境通
          </span>
          <span className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
            PRO
          </span>
        </div>
      </Link>

      <div className="relative z-10 w-full flex justify-center">{children}</div>
    </div>
  )
}
