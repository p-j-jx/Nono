import { ScrollAnimate } from "@/components/scroll-animate"
import { Plus } from "lucide-react"

const faqs = [
  {
    q: "这和直接用 ChatGPT / DeepSeek 对话框有什么本质区别？",
    a: "我们不是套壳对话框，而是专为跨境卖家打造的完整生产力工作台：内置大量 ChatGPT 做不到的本地硬核工具——包括 HTML5 Canvas 商品主图合规精修与 4 平台套裁、Amazon 搜索词 CSV 广告诊断与否定词导出、FBA 尺寸分段与抛重装箱、实时汇率英文商业报价单、250-Byte UTF-8 精准去重和 EPA/FDA 违禁词扫描。",
  },
  {
    q: "本地效率工具会消耗 AI 额度吗？",
    a: "完全不消耗！商品图精修工坊、Amazon 广告 CSV 诊断仪、利润与定价计算器、FBA 抛重装箱、英文报价单、250-Byte Search Terms 优化、词频统计和规则质检均在本地毫秒级运行，零额度不限次使用。",
  },
  {
    q: "支持哪些 AI 模型引擎？可以用自己的 API Key 吗？",
    a: "支持 DeepSeek、OpenAI、Google Gemini、通义千问（阿里云百炼）、硅基流动与 OpenRouter 共 6 大主流引擎自由切换，并内置一键「测试连接」和生成强度分级（快速 / 均衡 / 质量优先）。",
  },
  {
    q: "支持哪些跨境平台与语言？能否一键多站点铺货？",
    a: "覆盖 Amazon、Shopify、TikTok Shop、eBay、Etsy、Walmart、AliExpress 共 7 大平台与中/英/德/法/西/日/葡/阿 8 种语言。在项目详情页可直接点击「多站点本地化」，一键把美国站 Listing 克隆并地道改写为德语、日语或其他平台版本。",
  },
  {
    q: "支持批量处理多个 SKU 吗？",
    a: "支持！在「批量生成」页面可直接下载 CSV 模板，一次上传多个 SKU 自动批量创建项目并生成多平台 Listing 文案，还支持一键导出 Amazon Flat File TSV、Shopify CSV、TikTok CSV、eBay CSV 与 Markdown 运营文档。",
  },
  {
    q: "上传的广告报表 CSV 和商品原图会被泄露吗？",
    a: "不会。商品图精修工坊与 Amazon 广告 CSV 诊断仪全部在你的浏览器本地内存完成运算，原图与完整报表文件不会上传到第三方服务器；项目数据严格隔离在个人账号下。",
  },
]

export function FAQ() {
  return (
    <section id="faq" className="relative border-t border-border/30 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <ScrollAnimate>
          <div className="text-center mb-14">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              常见问题
            </h2>
            <p className="mt-4 text-muted-foreground text-base sm:text-lg">
              关于工具能力、数据安全与多模型接入的解答
            </p>
          </div>
        </ScrollAnimate>

        <ScrollAnimate>
          <div className="rounded-2xl border border-border/60 bg-card divide-y divide-border/50 overflow-hidden shadow-xs">
            {faqs.map((item, i) => (
              <details
                key={i}
                className="group [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex items-start justify-between gap-6 cursor-pointer list-none px-6 py-5 hover:bg-muted/30 transition-colors">
                  <span className="text-sm sm:text-[15px] font-semibold text-foreground leading-relaxed">
                    {item.q}
                  </span>
                  <span className="shrink-0 mt-0.5 flex size-6 items-center justify-center rounded-md border border-border/60 text-muted-foreground transition-transform duration-200 group-open:rotate-45">
                    <Plus className="size-3.5" />
                  </span>
                </summary>
                <div className="px-6 pb-5 -mt-1">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.a}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </ScrollAnimate>

        <ScrollAnimate delay={200}>
          <div className="mt-10 text-center text-xs text-muted-foreground">
            还有其他问题或定制需求？发邮件到{" "}
            <a
              href="mailto:hello@ai-cea.com"
              className="font-medium text-foreground hover:text-primary transition-colors"
            >
              hello@ai-cea.com
            </a>
          </div>
        </ScrollAnimate>
      </div>
    </section>
  )
}
