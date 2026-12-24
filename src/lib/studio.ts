export const numeric = {
  price: ["售价 USD", 0.01],
  buy: ["采购价 CNY", 0],
  fx: ["汇率 · 1 USD 换 CNY", 0.01],
  shipping: ["头程 CNY / 件", 0],
  delivery: ["尾程 USD", 0],
  pack: ["包装及仓储 USD", 0],
  fee: ["平台佣金 %", 0],
  ads: ["广告占销售额 %", 0],
  returns: ["退货损耗 %", 0],
  tax: ["税费及支付 %", 0],
  target: ["目标贡献率 %", 0],
  stock: ["可售库存", 0],
  daily: ["预计日销", 0],
  lead: ["交期（天）", 0],
  carton: ["每箱件数", 1],
  transit: ["在途件数", 0],
  eta: ["在途到货（天）", 0],
  length: ["箱长 cm", 0.01],
  width: ["箱宽 cm", 0.01],
  height: ["箱高 cm", 0.01],
  kg: ["整箱实重 kg", 0.01],
  divisor: ["体积除数 cm³/kg", 1],
  rate: ["运价 CNY/kg", 0],
  discount: ["降价 %", 0],
  growth: ["预计销量增长 %", 0],
} as const;
export type Field = keyof typeof numeric;
export const fields = Object.keys(numeric) as Field[];
export type Item = Record<Field, number> & {
  name: string;
  sku: string;
  title: string;
  keywords: string;
};
export const base: Item = {
  sku: "",
  name: "",
  title: "",
  keywords: "",
  price: 29.99,
  buy: 38,
  fx: 7.25,
  shipping: 16,
  delivery: 4.75,
  pack: 0.5,
  fee: 15,
  ads: 12,
  returns: 5,
  tax: 0,
  target: 25,
  stock: 80,
  daily: 10,
  lead: 14,
  carton: 24,
  transit: 0,
  eta: 0,
  length: 50,
  width: 40,
  height: 32,
  kg: 10,
  divisor: 6000,
  rate: 36,
  discount: 10,
  growth: 20,
};
export const demos: Item[] = [
  {
    ...base,
    name: "无线降噪耳机",
    sku: "AIR-01",
    title:
      "Air Wireless Noise Cancelling Headphones with Foldable Headband and Carry Case for Travel",
    keywords: "wireless,headphones",
  },
  {
    ...base,
    name: "随行保温杯",
    sku: "CUP-02",
    price: 21.5,
    buy: 42,
    daily: 5,
    stock: 235,
    title:
      "Stainless Steel Travel Mug with Handle and Spill Resistant Lid for Hot and Cold Drinks",
    keywords: "travel,mug",
  },
  {
    ...base,
    name: "户外露营灯",
    sku: "LUX-03",
    price: 36.99,
    daily: 6,
    stock: 290,
  },
];
export function validate(p: Item) {
  if (
    !p ||
    typeof p !== "object" ||
    [p.name, p.sku, p.title, p.keywords].some((v) => typeof v !== "string") ||
    !p.sku.trim() ||
    !p.name.trim()
  )
    return "请填写商品名称和 SKU";
  for (const k of fields) {
    const v = p[k];
    const max =
      (
        {
          discount: 90,
          growth: 500,
          lead: 365,
          eta: 365,
          daily: 100000,
          carton: 100000,
          stock: 10000000,
          transit: 10000000,
          target: 100,
        } as Partial<Record<Field, number>>
      )[k] ?? 999999;
    if (
      !Number.isFinite(v) ||
      v < numeric[k][1] ||
      v > max ||
      ([
        "stock",
        "lead",
        "carton",
        "transit",
        "eta",
        "discount",
        "growth",
      ].includes(k) &&
        !Number.isInteger(v))
    )
      return "请检查" + numeric[k][0] + "，范围 " + numeric[k][1] + "–" + max;
  }
  if (p.fee + p.ads + p.tax + p.returns >= 100)
    return "各项销售费率之和需要低于 100%";
  return "";
}
export function economics(p: Item) {
  const volume = (p.width * p.length * p.height) / p.divisor;
  const billable = Math.max(volume, p.kg);
  const freight = (billable * p.rate) / p.carton;
  const fixed = (p.buy + p.shipping) / p.fx + p.delivery + p.pack;
  const net = (100 - p.fee - p.returns - p.tax - p.ads) / 100;
  const profit = p.price * net - fixed;
  const margin = (100 * profit) / p.price;
  const floor = (ratio: number) =>
    net > ratio
      ? Math.max(0.01, Math.ceil((fixed / (net - ratio)) * 100 - 1e-8) / 100)
      : null;
  const units =
    Math.ceil(
      Math.max(0, 30 * p.daily - p.stock - (p.eta < 30 ? p.transit : 0)) /
        p.carton,
    ) * p.carton;
  const gap = Math.ceil(
    Math.max(
      0,
      p.daily * Math.min(p.eta, p.lead) - p.stock,
      p.daily * p.lead - p.stock - p.transit,
    ),
  );
  const sale = Math.max(
    0.01,
    Math.round(p.price * (100 - p.discount) + 1e-8) / 100,
  );
  const demand = p.daily * (1 + p.growth / 100);
  return {
    volume,
    billable,
    freight,
    fixed,
    net,
    profit,
    margin,
    breakEven: floor(0),
    target: floor(p.target / 100),
    units,
    gap,
    sale,
    demand,
    acos: margin + p.ads,
  };
}

// CSV and tab-separated search term reports. Preserve quoted delimiters and newlines.
export function parseAds(input: string) {
  const sep = input.split(/\r?\n/)[0].includes("\t") ? "\t" : ",";
  const rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    quoted = false;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (c === '"') {
      if (quoted && input[i + 1] === '"') {
        cell += c;
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (c === sep || c === "\n")) {
      row.push(cell.trim());
      cell = "";
      if (c === "\n") {
        rows.push(row);
        row = [];
      }
    } else cell += c;
  }
  if (quoted) throw Error("引号未闭合");
  row.push(cell.trim());
  rows.push(row);
  const head = rows.shift()!.map((x) => x.toLowerCase());
  const term = head.findIndex((x) =>
    /^(customer search term|search term|keyword|客户搜索词|搜索词|关键词)$/.test(
      x,
    ),
  );
  const spend = head.findIndex((x) =>
    /^(spend|花费|广告花费)(\s*\(usd\))?$/.test(x),
  );
  const sales = head.findIndex((x) =>
    /^((7|14) day total sales|sales|销售额|7天总销售额|14天总销售额)(\s*\(usd\))?$/.test(
      x,
    ),
  );
  if (Math.min(term, spend, sales) < 0)
    throw Error("需包含搜索词、花费、销售额三列（USD）");
  const totals = new Map<
    string,
    { word: string; cost: number; revenue: number }
  >();
  rows.forEach((r, i) => {
    if (!r.some(Boolean)) return;
    const money = (x: string) => {
      if (!/^\$?\s*(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(x))
        throw Error("第 " + (i + 2) + " 行金额无效");
      return Number(x.replace(/[$,]/g, ""));
    };
    if (!r[term] || r.length !== head.length)
      throw Error("请检查第 " + (i + 2) + " 行列数或搜索词");
    const word = r[term].toLowerCase(),
      line = totals.get(word) ?? { word, cost: 0, revenue: 0 };
    line.cost += money(r[spend]);
    line.revenue += money(r[sales]);
    totals.set(word, line);
  });
  if (!totals.size) throw Error("请添加数据行");
  return [...totals.values()].sort((a, b) => b.cost - a.cost);
}
