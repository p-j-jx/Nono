import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { checkMonthlyQuota } from "@/lib/quota"
import { resolveUserAIClient, generateChatText } from "@/lib/ai-client"

/**
 * 2026 Reference standard VAT / GST / Sales Tax rates and freight benchmarks (CNY/kg).
 * Used to ground AI calculations so outputs remain consistent and realistic.
 */
const MARKET_BENCHMARKS: Record<
  string,
  {
    vatRate: number
    taxName: string
    airPerKg: number
    seaPerKg: number
    railPerKg: number
    policyNote: string
  }
> = {
  德国: { vatRate: 19.0, taxName: "VAT", airPerKg: 48, seaPerKg: 14, railPerKg: 22, policyNote: "欧盟 VAT 19%，IOSS/EPR 包装法强制合规" },
  法国: { vatRate: 20.0, taxName: "VAT", airPerKg: 49, seaPerKg: 15, railPerKg: 23, policyNote: "欧盟 VAT 20%，法国 Triman 环保标与 EPR 严格" },
  意大利: { vatRate: 22.0, taxName: "VAT", airPerKg: 50, seaPerKg: 15, railPerKg: 24, policyNote: "欧盟 VAT 22%" },
  西班牙: { vatRate: 21.0, taxName: "VAT", airPerKg: 50, seaPerKg: 15, railPerKg: 24, policyNote: "欧盟 VAT 21%" },
  荷兰: { vatRate: 21.0, taxName: "VAT", airPerKg: 47, seaPerKg: 13, railPerKg: 21, policyNote: "欧盟主要清关枢纽，支持 VAT 递延" },
  比利时: { vatRate: 21.0, taxName: "VAT", airPerKg: 48, seaPerKg: 14, railPerKg: 22, policyNote: "欧盟 VAT 21%" },
  波兰: { vatRate: 23.0, taxName: "VAT", airPerKg: 49, seaPerKg: 15, railPerKg: 20, policyNote: "中欧班列枢纽，铁路性价比突出" },
  英国: { vatRate: 20.0, taxName: "UK VAT", airPerKg: 46, seaPerKg: 14, railPerKg: 24, policyNote: "英国标准 VAT 20%，需关注 UKCA/CE 认证" },
  美国: { vatRate: 0.0, taxName: "Sales Tax (州税由平台代扣)", airPerKg: 45, seaPerKg: 12, railPerKg: 0, policyNote: "无联邦 VAT，但需重点核算 301 条款附加关税及清关查验风险" },
  加拿大: { vatRate: 5.0, taxName: "GST (5%起)", airPerKg: 47, seaPerKg: 14, railPerKg: 0, policyNote: "联邦 GST 5%（各省 HST 最高 15%）" },
  日本: { vatRate: 10.0, taxName: "消费税 JCT", airPerKg: 26, seaPerKg: 8, railPerKg: 0, policyNote: "日本消费税 10%，需注意 JCT 发票合规与 PSE/技适认证" },
  澳大利亚: { vatRate: 10.0, taxName: "GST", airPerKg: 35, seaPerKg: 11, railPerKg: 0, policyNote: "澳大利亚 GST 10%" },
}

const CALC_SYSTEM_PROMPT = `你是一个专业的跨境电商税务与关务核算顾问。请基于用户提供的商品信息与给出的基准税率/运价参考，估算该产品的进口关税、反倾销税与落地成本。

## 计算规则（必须严格按公式计算，保证数值自洽）
- 运费/件 = 单件重量(kg) × 对应运输方式每公斤参考运费（人民币）
- 保险费/件 = (货值 + 运费) × 0.005
- CIF价格/件 = 货值 + 运费 + 保险费
- 关税/件 = CIF价格/件 × (基础关税率 + 反倾销税率) / 100
- 增值税/件 = (CIF价格/件 + 关税/件) × 增值税率 / 100
- 总税/件 = 关税/件 + 增值税/件
- 落地成本/件 = CIF价格/件 + 总税/件
- 整批总税 = 总税/件 × 数量
- 整批总落地成本 = 落地成本/件 × 数量

## 输出格式（严格合法 JSON，不要输出 Markdown 代码块或任何解释）
{
  "product": "产品名称",
  "hs_code": "6-10位HS编码（若未提供请推断最匹配编码并注明 estimated）",
  "destination_country": "目的国",
  "base_duty_rate": 基础关税率百分比数字,
  "anti_dumping_rate": 反倾销或附加关税率百分比数字（无则为 0）,
  "vat_rate": 增值税或消费税率百分比数字,
  "unit_value_cny": 单价人民币数字,
  "weight_kg": 单件重量公斤数字,
  "shipping_mode": "air/sea/rail",
  "quantity": 数量整数,
  "shipping_cost_per_unit": 单件运费人民币数字,
  "insurance_per_unit": 单件保险费人民币数字,
  "cif_value_per_unit": 单件CIF价值人民币数字,
  "duty_per_unit": 单件关税人民币数字,
  "vat_per_unit": 单件增值税人民币数字,
  "total_tax_per_unit": 单件总税人民币数字,
  "total_landed_cost_per_unit": 单件落地成本人民币数字,
  "total_tax_batch": 整批总税人民币数字,
  "total_landed_cost_batch": 整批总落地成本人民币数字,
  "is_estimated": true
}`

const REPORT_SYSTEM_PROMPT = `你是一位资深的跨境电商供应链与关务战略顾问。你将收到一份税务与落地成本核算结果（JSON格式），请输出一份简洁、可落地的运营建议报告。

## 报告要求
1. **税负与成本构成**：一句话讲清关税、增值税/消费税及是否涉及额外关税（如美国 301 关税、欧盟反倾销税）对毛利的影响。
2. **头程物流优化**：对比空运、海运与中欧铁路（如适用）的成本与时效平衡建议。
3. **合规与认证提醒**：针对目的国给出关键合规点（如欧盟 EPR/CE、英国 UKCA、美国 FDA/FCC、日本 PSE/JCT 等）。
4. **可执行行动清单**：给出 3-4 条下一步核验与降本行动（含建议与货代/报关行确认最终 HS 税率）。

## 输出格式
使用清晰 Markdown 分级标题，语言专业干练，不重复输出原始 JSON。`

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  const quota = await checkMonthlyQuota(session.user.id)
  if (!quota.allowed) {
    return NextResponse.json(
      {
        error: `本月免费额度已用完（${quota.used}/${quota.limit}次），请下月再试或兑换邀请码`,
        kind: "QUOTA_EXCEEDED",
      },
      { status: 403 }
    )
  }

  try {
    const body = await req.json()
    const {
      productName,
      hsCode,
      destinationCountry,
      shippingMode,
      unitPrice,
      weight,
      quantity,
    } = body

    if (!productName || !destinationCountry || !unitPrice || !weight || !quantity) {
      return NextResponse.json({ error: "请填写完整信息" }, { status: 400 })
    }

    const resolved = await resolveUserAIClient(session.user.id)
    if (!resolved) {
      return NextResponse.json(
        { error: "未配置 AI API 密钥，请在「个人设置」中配置" },
        { status: 400 }
      )
    }

    const benchmark = MARKET_BENCHMARKS[destinationCountry] || {
      vatRate: 15,
      taxName: "VAT/GST",
      airPerKg: 45,
      seaPerKg: 14,
      railPerKg: 22,
      policyNote: "请向清关行核验最新目的国税则",
    }

    const freightPerKg =
      shippingMode === "sea"
        ? benchmark.seaPerKg
        : shippingMode === "rail" && benchmark.railPerKg > 0
          ? benchmark.railPerKg
          : benchmark.airPerKg

    const calcInput = `产品：${productName}
HS编码：${hsCode || "未提供（请合理推断）"}
目的国：${destinationCountry}
参考标准税种与税率：${benchmark.taxName} ${benchmark.vatRate}%
运输方式：${shippingMode}（参考头程单价约 ¥${freightPerKg}/kg）
目的国合规提示：${benchmark.policyNote}
货值单价：¥${unitPrice} CNY
单件重量：${weight} kg
出口数量：${quantity} 件`

    // Step 1: Grounded tax & landed cost calculation
    const { content: rawCalc } = await generateChatText({
      resolved,
      system: CALC_SYSTEM_PROMPT,
      user: calcInput,
      intensity: "balanced",
      temperature: 0.2,
    })

    let calcData: Record<string, unknown>
    try {
      const cleaned = rawCalc.replace(/^```json\s*|\s*```$/g, "").trim()
      calcData = JSON.parse(cleaned)
    } catch {
      const jsonMatch = rawCalc.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        calcData = JSON.parse(jsonMatch[0])
      } else {
        return NextResponse.json(
          { error: "解析税务数据失败", raw: rawCalc },
          { status: 500 }
        )
      }
    }

    // Step 2: Actionable supply-chain & compliance strategy report
    const { content: report } = await generateChatText({
      resolved,
      system: REPORT_SYSTEM_PROMPT,
      user: JSON.stringify(
        { ...calcData, marketPolicyNote: benchmark.policyNote },
        null,
        2
      ),
      intensity: "balanced",
      temperature: 0.65,
    })

    return NextResponse.json({
      calculation: calcData,
      report,
      disclaimer:
        "以上税率与运费基于基准税则与行业均价估算，仅供选品定价测算参考，实际清关请以目的国海关及货代最新报价为准。",
    })
  } catch (err) {
    console.error("[Tax]", err)
    return NextResponse.json({ error: "税务计算失败" }, { status: 500 })
  }
}
