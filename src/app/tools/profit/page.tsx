import type { Metadata } from "next"
import ProfitCalculatorPage from "@/app/dashboard/profit/page"

export const metadata: Metadata = {
  title: "免费跨境电商利润与 FBA 定价计算器 (实时汇率 / 保本 ACOS / ROI) | AI 跨境通",
  description:
    "实时汇率核算 Amazon FBA、Shopify 独立站、TikTok Shop、Walmart、eBay 单件净利润、净利率、货款 ROI、保本 ACOS 与目标利润率反推建议售价。",
}

export default function PublicProfitPage() {
  return <ProfitCalculatorPage />
}
