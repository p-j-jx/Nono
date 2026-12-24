import { ScrollAnimate } from "@/components/scroll-animate"
import { Plus } from "lucide-react"

const faqs = [
  {
    q: "哪些工具不用登录就能使用？",
    a: "促销试算、单品利润测算、补货计划和上架文案检查都可以直接用。计算在浏览器内完成，离开页面前请复制结果或导出补货计划。登录后可以管理商品和生成记录，AI 文案与图片需要相应的模型服务配置。",
  },
  {
    q: "生成的文案是真的能直接用吗？还是只能当参考？",
    a: "建议把结果当作可编辑草稿。系统提供平台与内容模板、长度及自定义用词检查等辅助能力，但检查不等同平台审核，也不能保证符合所有最新规则。请根据商品事实和目标站点要求复核。",
  },
  {
    q: "AI 写出来的会不会「千篇一律」，多个产品看着都像？",
    a: "生成内容会结合你填写的产品资料与所选模板，但表达质量仍取决于输入信息和模型输出。你可以编辑并保存合适的版本，再由团队决定是否用于测试。",
  },
  {
    q: "支持哪些平台？只能用三个吗？",
    a: "当前工作流提供 Amazon、Shopify 与 TikTok Shop 相关预设，具体可用字段和导出格式以工作台为准。预设用于辅助整理内容，不代表平台官方认证。",
  },
  {
    q: "我的产品资料、店铺信息会泄漏吗？数据安全怎么保证？",
    a: "项目与生成记录会按当前账户和部署环境的存储配置保存。AI 请求可能由配置的模型服务处理，请勿提交敏感或不必要的个人信息，并查阅所用服务与部署方的隐私条款。",
  },
  {
    q: "需要懂英文 / SEO / 平台规则才能用吗？",
    a: "不需要掌握复杂的提示词。工具会提供模板与检查项作为起点，但商品事实、合规性和最终发布仍需要运营人员确认。",
  },
  {
    q: "和直接用 ChatGPT 写文案有什么区别？",
    a: "ChatGPT 是通用工具，每次都要重新告诉它「我要 Amazon 标题，不超过 200 字符，要包含关键词…」。这里提供项目资料、模板、历史记录、辅助检查与部分平台格式导出，便于把内容整理成工作流。模型输出仍需编辑，平台规则也会变化。",
  },
  {
    q: "生成有次数限制吗？",
    a: "账号有按月生成额度。额度与使用记录可在工作台查看，实际限制以账户页面显示为准。",
  },
  {
    q: "能批量处理吗？我有几百个 SKU 要上架。",
    a: "可以。工作台提供 CSV 模板下载与导入预览，可用于批量创建项目。具体批量生成能力以当前页面选项为准，每个商品可作为独立项目继续编辑。",
  },
]

export function FAQ() {
  return (
    <section id="faq" className="relative border-t border-border/30 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <ScrollAnimate>
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              常见问题
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              没找到答案？欢迎邮件联系我们
            </p>
          </div>
        </ScrollAnimate>

        <ScrollAnimate>
          <div className="rounded-2xl border border-border/50 bg-card divide-y divide-border/50 overflow-hidden">
            {faqs.map((item, i) => (
              <details
                key={i}
                className="group [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex items-start justify-between gap-6 cursor-pointer list-none px-6 py-5 hover:bg-muted/30 transition-colors">
                  <span className="text-sm sm:text-[15px] font-medium text-foreground leading-relaxed">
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
            还有其他问题？发邮件到{" "}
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
