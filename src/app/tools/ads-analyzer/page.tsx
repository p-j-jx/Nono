import type { Metadata } from "next"
import AdsAnalyzerPage from "@/app/dashboard/ads-analyzer/page"

export const metadata: Metadata = {
  title: "免费 Amazon PPC 广告报表 (Search Term CSV) 智能诊断与否词工具 | AI 跨境通",
  description:
    "本地上传亚马逊后台搜索词报告 CSV，自动算清 ACOS/ROAS/CTR/CVR，一键筛出零转化流血烧钱词导出精确否定词表，并捞出低 ACOS 黄金扩量词。",
}

export default function PublicAdsAnalyzerPage() {
  return <AdsAnalyzerPage />
}
