import type { Metadata } from "next"
import QuoteGeneratorPage from "@/app/dashboard/quote/page"

export const metadata: Metadata = {
  title: "免费实时汇率英文商业报价单 (Proforma Invoice) 生成器 | AI 跨境通",
  description:
    "自动接入实时外汇牌价，输入人民币出厂成本与目标毛利，一键生成支持 FOB/CIF/DDP 贸易术语的可打印 PDF 与 CSV 英文商业报价单。",
}

export default function PublicQuotePage() {
  return <QuoteGeneratorPage />
}
