import type { Metadata } from "next"
import KeywordsToolboxPage from "@/app/dashboard/keywords/page"

export const metadata: Metadata = {
  title: "免费 Amazon 250-Byte Search Terms 优化器、词频分析与 EPA 违禁词扫描 | AI 跨境通",
  description:
    "UTF-8 精准 250 字节后台关键词去重工具、中英文竞品词根词频 TOP 30 统计与 Amazon/EPA 杀菌/FDA 医疗违禁词极速扫描。",
}

export default function PublicKeywordsPage() {
  return <KeywordsToolboxPage />
}
