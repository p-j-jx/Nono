type ReadinessProject = {
  id: string
  platform: string
  features: string | null
  sellingPoints: string | null
  specifications: string | null
  targetCountry: string | null
  targetAudience: string | null
  useScenario: string | null
  keywords: string | null
}

type ReadinessRecord = { contentType: string; content: string | null; imageUrl: string | null }

export type ReadinessStep = {
  key: string
  label: string
  detail: string
  weight: number
  complete: boolean
  kind: "edit" | "generate" | "review"
  contentType?: string
}

function hasText(value: string | null | undefined) {
  return Boolean(value?.trim())
}

export function getProjectReadiness(project: ReadinessProject, records: ReadinessRecord[]) {
  const exists = (types: string[]) => records.some(record => types.includes(record.contentType) && (hasText(record.content) || hasText(record.imageUrl)))
  const bodyTypes = project.platform === "tiktok"
    ? ["adCopy", "shortDesc"]
    : project.platform === "amazon" || project.platform === "walmart"
      ? ["bulletPoints", "longDesc"]
      : ["longDesc", "shortDesc"]
  const bodyType = bodyTypes[0]
  const steps: ReadinessStep[] = [
    { key: "facts", label: "产品事实", detail: "至少补充产品特点、规格或核心卖点", weight: 25, complete: [project.features, project.sellingPoints, project.specifications].some(hasText), kind: "edit" },
    { key: "market", label: "目标市场", detail: "说明目标人群、使用场景或目标国家", weight: 15, complete: [project.targetCountry, project.targetAudience, project.useScenario].some(hasText), kind: "edit" },
    { key: "keywords", label: "搜索词方向", detail: "添加准备覆盖的搜索词，方便生成后检查", weight: 10, complete: hasText(project.keywords), kind: "edit" },
    { key: "title", label: "平台标题", detail: "保存一版标题草稿", weight: 15, complete: exists(["title"]), kind: "generate", contentType: "title" },
    { key: "body", label: "商品描述", detail: `保存 ${project.platform === "tiktok" ? "短描述或广告文案" : "商品描述或平台要点"}`, weight: 20, complete: exists(bodyTypes), kind: "generate", contentType: bodyType },
    { key: "image", label: "主视觉素材", detail: "准备商品主图草稿或图片", weight: 15, complete: exists(["mainImage"]), kind: "generate", contentType: "mainImage" },
  ]
  const score = steps.reduce((total, step) => total + (step.complete ? step.weight : 0), 0)
  const next = steps.find(step => !step.complete)
  const reviewHref = `/dashboard/tools?tool=listing&project=${encodeURIComponent(project.id)}`
  return { score, completeCount: steps.filter(step => step.complete).length, totalCount: steps.length, steps, next, reviewHref }
}
