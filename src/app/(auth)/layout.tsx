import Link from "next/link"
import { Sparkles } from "lucide-react"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#070B14] text-white p-4">
      {/* Midnight Obsidian editorial backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse 75% 70% at 50% 45%, #000 30%, transparent 100%)",
          }}
        />
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[620px] rounded-full bg-emerald-500/20 blur-[130px]" />
        <div className="absolute -bottom-32 right-1/4 h-[340px] w-[420px] rounded-full bg-indigo-500/15 blur-[130px]" />
      </div>

      {/* Brand Logo */}
      <Link href="/" className="relative z-10 flex items-center gap-2.5 mb-7 group">
        <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-[#07110E] shadow-lg shadow-emerald-500/25 transition-transform group-hover:scale-105">
          <Sparkles className="size-4" />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xl font-extrabold tracking-tight text-white">
            AI<span className="text-emerald-400">跨境通</span>
          </span>
          <span className="rounded bg-emerald-400/15 border border-emerald-400/25 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
            PRO
          </span>
        </div>
      </Link>

      <div className="relative z-10 w-full flex justify-center">{children}</div>
    </div>
  )
}
