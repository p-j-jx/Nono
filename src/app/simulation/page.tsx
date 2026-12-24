import Link from "next/link"
import { ArrowUpRight, Headphones } from "lucide-react"
import { Navbar } from "@/components/home/navbar"
import { ProductOperationsHub } from "@/components/dashboard/product-operations-hub"
import { FAQ } from "@/components/home/faq"
import { Footer } from "@/components/home/footer"
import { auth } from "@/lib/auth"

export default async function Home(){
  let signedIn=false
  if(process.env.AUTH_SECRET){
    try{signedIn=Boolean((await auth())?.user)}catch{/* Guest simulation remains available. */}
  }
  return <>
    <Navbar signedIn={signedIn}/>
    <main>
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-20 sm:px-8 sm:pt-28">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-2 font-mono text-xs font-bold tracking-[.16em] text-primary"><span className="h-0.5 w-6 bg-primary"/>NONO / SELLER STUDIO</div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">商品运营台</h1>
            <p className="mt-2 text-sm text-muted-foreground">这次降价要多卖多少件？现有库存能撑多久？</p>
          </div>
          <Link className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-foreground px-5 py-3 text-sm font-semibold text-background" href={signedIn?"/dashboard":"/login"}>{signedIn?"进入我的项目":"登录管理商品"}<ArrowUpRight size={16}/></Link>
        </div>
        <div className="mb-5 flex items-center gap-3 rounded-2xl border bg-card p-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#dfe5ff] text-[#3049cd]"><Headphones size={27}/></span>
          <div><b>无线降噪耳机</b><span className="ml-3 rounded-md bg-muted px-2 py-1 text-xs">示例商品</span><p className="mt-1 text-xs text-muted-foreground">Amazon US · 可修改测算参数 · 仅保存在此浏览器</p></div>
        </div>
        <ProductOperationsHub name="无线降噪耳机"/>
        <div id="platforms" className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[["单品利润与广告","/lab"],["上架文案自检","/lab?tool=listing"],["长期补货计划","/lab?tool=stock"],["AI 内容工作台","/dashboard"]].map(([text,path])=><Link href={path} key={path} className="flex items-center justify-between rounded-xl border bg-card p-4 text-sm font-semibold hover:text-primary">{text}<ArrowUpRight size={15}/></Link>)}
        </div>
      </div>
      <FAQ/>
    </main>
    <Footer/>
  </>
}
