import type { Metadata } from "next"
import LogisticsCalculatorPage from "@/app/dashboard/logistics/page"

export const metadata: Metadata = {
  title: "免费 Amazon FBA 尺寸分段 & 国际头程抛重/CBM 装箱计算器 | AI 跨境通",
  description:
    "支持公英制一键换算，自动判定 Amazon 美国站 FBA 尺寸分段与预估配送费，测算国际快递(÷5000)/空运(÷6000)抛重、海运 CBM 方数及 50 lb 超重预警。",
}

export default function PublicLogisticsPage() {
  return <LogisticsCalculatorPage />
}
