import Link from "next/link"
import { ArrowUpRight, ArrowRight, Boxes, ScanText, Calculator, PackagePlus } from "lucide-react"
import { PriceBoard } from "@/components/lab/price-board"

const tools = [
  { title: "利润与广告", text: "拆解成本，反推保本 ROAS", icon: Calculator, path: "/lab", color: "bg-[#dce4ff]" },
  { title: "补货计划", text: "排查断货风险，按箱备货", icon: Boxes, path: "/lab?tool=stock", color: "bg-[#e0f7a5]" },
  { title: "上架自检", text: "核对标题、关键词和用词", icon: ScanText, path: "/lab?tool=listing", color: "bg-[#ffddbd]" },
  { title: "批量建品", text: "登录后导入 CSV 管理商品", icon: PackagePlus, path: "/dashboard/batch", color: "bg-[#e9dcff]" },
]

export function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="relative isolate overflow-hidden border-b">
      <div aria-hidden className="absolute inset-0 -z-10 opacity-40 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:linear-gradient(100deg,transparent_12%,black)]" />
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-28 sm:px-8 sm:pt-32">
        <div className="grid items-center gap-10 lg:grid-cols-[.95fr_1.05fr] xl:gap-20">
          <div className="animate-fade-up">
            <div className="flex items-center gap-3 font-mono text-xs font-bold tracking-[.17em] text-[#354edd] dark:text-[#99abff]">
              <span className="h-0.5 w-8 bg-current"/> NONO / SELLER STUDIO
            </div>
            <h1 className="my-6 text-[clamp(2.9rem,6.1vw,5.7rem)] font-black leading-[1.13] tracking-[-.055em]">
              跨境生意，<br/>
              <span className="relative inline-block text-[#354edd] dark:text-[#99abff]">心里有数。
                <svg aria-hidden className="absolute -bottom-[.11em] left-0 w-[85%]" viewBox="0 0 320 22" fill="none">
                  <path d="M6 16Q116 -2 313 10" stroke="#bedf40" strokeWidth="10" strokeLinecap="round" className="ink-stroke"/>
                </svg>
              </span>
            </h1>
            <p className="mt-9 max-w-[27rem] text-base leading-8 text-muted-foreground sm:text-lg">
              上架前算清利润，活动前预判缺货。再用 AI 把商品资料写成适合不同市场的文案。
            </p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
              <Link href="/lab" className="inline-flex h-12 items-center gap-3 rounded-xl bg-[#364ee0] px-5 text-white shadow-lg shadow-indigo-600/15 hover:bg-[#273dbb]">免登录用工具 <ArrowUpRight className="size-4"/></Link>
              <Link href={signedIn ? "/dashboard" : "/register"} className="inline-flex h-12 items-center gap-2 rounded-xl border bg-card px-5 hover:border-foreground">{signedIn ? "进入工作台" : "创建 AI 项目"}<ArrowRight className="size-4"/></Link>
            </div>
          </div>
          <div className="min-w-0 animate-fade-up"><PriceBoard /></div>
        </div>
        <div id="features" className="mt-14 grid scroll-mt-24 grid-cols-2 gap-3 lg:grid-cols-4">
          {tools.map(({ title, text, icon: Icon, path, color }) => (
            <Link key={path} href={path} className="group relative rounded-2xl border bg-card p-4 transition-all hover:-translate-y-1 hover:border-foreground/40 hover:shadow-md sm:p-5">
              <ArrowUpRight className="absolute right-4 top-5 size-4 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"/>
              <span className={`grid size-10 place-items-center rounded-xl text-slate-900 ${color}`}><Icon className="size-5"/></span>
              <h2 className="mt-4 text-base font-bold">{title}</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">{text}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
