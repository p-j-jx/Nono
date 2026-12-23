import type { Metadata } from "next"
import ImageStudioPage from "@/app/dashboard/image-studio/page"

export const metadata: Metadata = {
  title: "免费电商商品主图合规精修与多平台套裁工坊 (2000px 纯白底 / WebP) | AI 跨境通",
  description:
    "在线免费处理 Amazon 2000×2000 纯白合规主图、浅灰棚拍底一键提纯 #FFFFFF、85% 画面占比居中、卖点角标合成与 Amazon/Shopify/TikTok/Meta 四平台尺寸一键套裁。",
}

export default function PublicImageStudioPage() {
  return <ImageStudioPage />
}
