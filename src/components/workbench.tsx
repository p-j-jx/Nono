import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Download, Save } from "lucide-react";
import {
  numeric,
  economics,
  fields,
  validate,
  parseAds,
  type Field,
  type Item,
} from "@/lib/studio";
import { checkListing } from "@/lib/listing-checker";
export function download(name: string, text: string) {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const usd = (v: number | null) => (v === null ? "不可达" : "$" + v.toFixed(2));
const groups = [
  fields.slice(0, 11),
  fields.slice(11, 17),
  fields.slice(17, 23),
  fields.slice(23),
];
const sample = "搜索词,花费,销售额\nwireless,35,0\ntravel,18,100\nsports,24,35";
function Report({ limit }: { limit: number }) {
  const [raw, set] = useState("");
  let rows: ReturnType<typeof parseAds> = [],
    error = "";
  try {
    if (raw.trim()) rows = parseAds(raw);
  } catch (e) {
    error = (e as Error).message;
  }
  const lines = rows.map(({ word, cost, revenue }) => [
    word,
    usd(cost),
    usd(revenue),
    revenue ? ((100 * cost) / revenue).toFixed(1) + "%" : "—",
    !cost
      ? "无花费"
      : !revenue
        ? "无销售，复核归因期"
        : (100 * cost) / revenue > limit
          ? "高于保本线，复核出价"
          : "未超保本线",
  ]);
  const table = [["搜索词", "花费", "销售额", "ACOS", "建议"], ...lines];
  return (
    <section className="panel">
      <h2>
        搜索词报表 · USD<button onClick={() => set(sample)}>载入示例</button>
      </h2>
      <p>
        仅导入当前 SKU 的 UTF-8 CSV
        或粘贴表格。使用搜索词、花费、销售额三列，支持 Customer Search
        Term、Spend、7 Day Total Sales。相同搜索词会合并。
      </p>
      <input
        type="file"
        accept=".csv,.tsv,.txt"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          if (f.size > 2000000) return toast.error("请使用 2 MB 以内的报表");
          set(await f.text());
        }}
      />
      <textarea
        value={raw}
        onChange={(e) => set(e.target.value)}
        placeholder={sample}
      />
      {error && <p role="alert">{error}</p>}
      {!!lines.length && (
        <>
          <h2>
            广告前贡献率 {limit.toFixed(1)}% · 无销售花费{" "}
            {usd(rows.reduce((s, v) => s + (v.revenue ? 0 : v.cost), 0))}
          </h2>
          <div className="scroll">
            <table>
              <tbody>
                {table.map((r, i) => (
                  <tr key={i}>
                    {r.map((t, j) => (
                      <td key={j}>{t}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            className="secondary"
            onClick={() =>
              download(
                "ads.csv",
                "\uFEFF" +
                  table
                    .map((row) =>
                      row
                        .map(
                          (v) =>
                            '"' +
                            (/^[=+@-]/.test(v) ? "'" : "") +
                            v.replaceAll('"', '""') +
                            '"',
                        )
                        .join(","),
                    )
                    .join("\r\n"),
              )
            }
          >
            <Download />
            导出诊断
          </button>
        </>
      )}
    </section>
  );
}
export function Workbench({
  item,
  page,
  save,
  go,
}: {
  item: Item;
  page: number;
  save: (p: Item) => void;
  go: (n: number) => void;
}) {
  const [p, set] = useState(item),
    [qty, count] = useState(100);
  const edit = page >= 10;
  const [campaign, simulate] = useState(false);
  const f = economics(
      page === 6 && campaign
        ? { ...p, daily: +(p.daily * (1 + p.growth / 100)).toFixed(6) }
        : p,
    ),
    err = validate(p);
  const price = page === 3,
    log = page === 4,
    stock = page === 6,
    promo = page === 7,
    listing = page === 8;
  const group = (n: number) => (
    <div className="inputs">
      {groups[n].map((k: Field) => (
        <label key={k}>
          {numeric[k][0]}
          <input
            type="number"
            min={numeric[k][1]}
            step="any"
            value={Number.isFinite(p[k]) ? p[k] : ""}
            onChange={(e) => set({ ...p, [k]: e.target.valueAsNumber })}
          />
        </label>
      ))}
    </div>
  );
  const txt = (k: "name" | "sku" | "title" | "keywords", label: string) => (
    <label>
      {label}
      <input
        value={p[k]}
        onChange={(e) => set({ ...p, [k]: e.target.value })}
      />
    </label>
  );
  const metric = (label: string, value: string | number) => (
    <div className="metric">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
  const report = checkListing({
    content: p.title,
    platform: "amazon",
    contentType: "title",
    keywords: p.keywords,
  });
  const bytes = new TextEncoder().encode(p.keywords).length;
  const sold = f.sale * f.net - f.fixed;
  const quote = [
    "QUOTATION",
    p.title || p.name,
    "SKU: " + p.sku,
    "Quantity: " + qty,
    "Unit price: USD " + f.sale.toFixed(2),
    "Total: USD " + (qty * f.sale).toFixed(2),
    "Shipping, duties and payment terms subject to confirmation.",
  ].join("\n");
  const next = price ? 7 : log ? 3 : stock ? 4 : promo ? 6 : listing ? 9 : 3;
  const hints = [
    "售价以美元结算，汇率与平台费按实际账单填写。退货、广告与税费按销售额估算。",
    "按实重和体积重取高，未计进位及附加费。除数与单价以承运商报价为准。",
    "",
    "到货在当天销售结束后计入，0 天表示现货。按固定日销和整箱采购估算。",
    "假设连续促销 30 天，销量增长为手动假设。利润按全部需求均可履约估算。",
    "Amazon 英文标题初筛。字节按 UTF-8 统计，250 字节仅作参考，以站点和类目后台为准。",
    "使用商品售价和促销折扣，数量按件。下载前请确认报价条款。",
  ];
  if (page === 5) return <Report limit={f.acos} />;
  return (
    <div className="columns work">
      <section className="panel">
        <h2>{edit ? "基本信息" : item.name}</h2>
        <p>
          {edit
            ? "数值已预填，保存前请核对。更新会同步到所有本机工具。"
            : hints[page - 3]}
        </p>
        {edit && (
          <div className="inputs">
            {txt("name", "商品名称")}
            {txt("sku", "SKU")}
          </div>
        )}
        {(price || edit) && group(0)}
        {edit && <h2>库存与交期</h2>}
        {stock && (
          <label>
            需求方案
            <select
              value={campaign ? "sale" : "normal"}
              onChange={(e) => simulate(e.target.value === "sale")}
            >
              <option value="normal">日常销量</option>
              <option value="sale">促销 · 增长 {p.growth}%</option>
            </select>
          </label>
        )}
        {(stock || edit) && group(1)}
        {log && (
          <>
            {group(2)}
            <div className="inputs">{groupCarton()}</div>
          </>
        )}
        {promo && group(3)}
        {(listing || edit) && (
          <>
            {txt("title", "英文标题")}
            {txt("keywords", "搜索词（逗号分隔）")}
          </>
        )}
        {page === 9 && (
          <div className="inputs">
            <label>
              数量
              <input
                type="number"
                value={qty || ""}
                onChange={(e) => count(+e.target.value)}
              />
            </label>
            <label>
              本次报价折扣 %
              <input
                type="number"
                value={p.discount}
                onChange={(e) => set({ ...p, discount: +e.target.value })}
              />
            </label>
          </div>
        )}
        {err && <p role="alert">{err}</p>}
        {page !== 9 && (
          <div className="row">
            <button
              className="primary"
              disabled={!!err}
              onClick={() =>
                save({
                  ...p,
                  name: p.name.trim(),
                  sku: p.sku.trim(),
                  ...(log ? { shipping: +f.freight.toFixed(2) } : {}),
                })
              }
            >
              <Save />
              {log ? "保存并更新头程" : edit ? "保存商品" : "保存到商品"}
            </button>
            {p !== item && <button onClick={() => set(item)}>撤销编辑</button>}
          </div>
        )}
      </section>
      <section className="panel results">
        <h2>{listing ? "检查结果" : page === 9 ? "报价预览" : "实时测算"}</h2>
        {err ? (
          <p>补齐资料后查看结果</p>
        ) : (
          <>
            {(price || edit) && (
              <>
                {metric("单件贡献利润", usd(f.profit))}
                {metric("贡献率", f.margin.toFixed(2) + "%")}
                {metric("保本售价", usd(f.breakEven))}
                {metric("保本 ACOS", f.acos.toFixed(2) + "%")}
                {metric("目标售价", usd(f.target))}
                {f.target !== null && (
                  <button
                    className="secondary"
                    onClick={() => set({ ...p, price: f.target! })}
                  >
                    应用目标价
                  </button>
                )}
                <p>
                  单件固定成本 {usd(f.fixed)}，按售价扣除{" "}
                  {((1 - f.net) * 100).toFixed(2)}%
                  的比例费用。未包含其他未填支出。
                </p>
              </>
            )}
            {log && (
              <>
                {metric("体积重", f.volume.toFixed(2) + " kg")}
                {metric("计费重", f.billable.toFixed(2) + " kg")}
                {metric("每件头程", "¥" + f.freight.toFixed(2))}
                {metric("当前档案", "¥" + p.shipping)}
              </>
            )}
            {stock && (
              <>
                {metric("交期内缺口", f.gap + " 件")}
                {metric("30 天建议补货", f.units + " 件")}
                {metric("采购箱数", f.units / p.carton)}
                {metric("货款预算", "¥" + (f.units * p.buy).toFixed(2))}
                <p>
                  缺口需提前到货。30
                  天补货量按期末净需求计算，早期缺货可能需要加急或调整在途批次。
                </p>
                <button
                  className="secondary"
                  onClick={() =>
                    download(
                      "采购计划.txt",
                      [
                        p.name,
                        p.sku,
                        campaign ? "促销增长 " + p.growth + "%" : "日常销量",
                        "30 天补货 " + f.units + " 件",
                        "提前协调 " + f.gap + " 件",
                        "预计货款 CNY " + (p.buy * f.units).toFixed(2),
                      ].join("\n"),
                    )
                  }
                >
                  下载采购计划
                </button>
              </>
            )}
            {promo && (
              <>
                {metric("活动售价", usd(f.sale))}
                {metric("30 天预计贡献", usd(sold * f.demand * 30))}
                {metric(
                  "对比日常",
                  usd((sold * f.demand - f.profit * p.daily) * 30),
                )}
                {metric("预计日销", +f.demand.toFixed(2))}
                {metric(
                  "30 天缺口",
                  Math.max(
                    0,
                    Math.ceil(
                      f.demand * 30 - p.stock - (p.eta < 30 ? p.transit : 0),
                    ),
                  ) + " 件",
                )}
                <p>
                  保存后，在库存补货中选择「促销」即可按此增幅计算采购箱数。
                </p>
              </>
            )}
            {listing && (
              <>
                {metric("搜索词字节", bytes)}
                <p>{bytes >= 250 ? "请核对字节上限" : "低于 250 字节参考线"}</p>
                {report.checks.map((c) => (
                  <p key={c.id}>
                    {c.severity === "pass" ? "✓" : "⚠"} {c.message}
                  </p>
                ))}
                <button
                  className="secondary"
                  onClick={() =>
                    set({
                      ...p,
                      keywords: [
                        ...new Set(
                          p.keywords
                            .toLowerCase()
                            .split(/[,，\s]+/)
                            .filter(Boolean),
                        ),
                      ].join(", "),
                    })
                  }
                >
                  按单词去重
                </button>
              </>
            )}
            {page === 9 &&
              (Number.isSafeInteger(qty) && qty > 0 ? (
                <>
                  <pre>{quote}</pre>
                  <button
                    className="primary"
                    onClick={() => download("quotation.txt", quote)}
                  >
                    <Download />
                    下载英文报价
                  </button>
                </>
              ) : (
                <p>数量需为正整数</p>
              ))}
            {!edit && (
              <button
                className="next"
                disabled={page !== 9 && item !== p}
                onClick={() => go(next)}
              >
                {page !== 9 && item !== p
                  ? "请先保存或撤销"
                  : "继续 · " +
                    {
                      3: "利润定价",
                      4: "物流装箱",
                      6: "库存补货",
                      7: "促销推演",
                      9: "英文报价",
                    }[next]}
                <ArrowRight />
              </button>
            )}
          </>
        )}
      </section>
    </div>
  );
  function groupCarton() {
    return (
      <label>
        每箱件数
        <input
          type="number"
          value={p.carton || ""}
          onChange={(e) => set({ ...p, carton: +e.target.value })}
        />
      </label>
    );
  }
}
