<div align="center">

# AI 跨境通 · AI-CEA

**开源跨境电商卖家全能工作台 — 纯本地硬核效率工具 + 多模型 AI 运营引擎**

*Open-Source Cross-Border E-Commerce Seller Workbench: Local Zero-Quota Utilities + Multi-LLM Listing Studio*

[![CI](https://github.com/p-j-jx/Nono/actions/workflows/ci.yml/badge.svg)](https://github.com/p-j-jx/Nono/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-20232A?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[🌐 在线体验 Live Demo](https://ai-cea.com) · [🧰 免登录免费工具箱](https://ai-cea.com/tools) · [🇬🇧 English README](#english) · [💬 Discussions](https://github.com/p-j-jx/Nono/discussions) · [🐛 反馈问题](https://github.com/p-j-jx/Nono/issues)

</div>

---

## 💡 为什么做这个项目？

很多跨境卖家每天要同时开 **7~8 个付费插件和 Excel 表格**：做白底主图用 PS / Canva、算 FBA 抛重和利润用表格、筛 Amazon 广告否定词用几十美金/月的 SaaS、去重 250-Byte Search Terms 用网页小工具、写多语种 Listing 和差评回复又切去 ChatGPT……

**AI 跨境通 (AI-CEA)** 把这些最高频的跨境运营动作收进了一个**完全开源、可私有化部署**的工作台：
- **非套壳 · 硬核本地工具**：6 款高频工具全部免登录、浏览器本地运行、零 API 消耗、不限次数、草稿自动防丢失。
- **多模型自由切换**：内置 6 大主流 AI 模型引擎（DeepSeek / OpenAI / Gemini / 通义千问 / 硅基流动 / OpenRouter），用户自带 Key 且采用 **AES-256-GCM 静态加密存储**。
- **真正跑通业务闭环**：工具之间数据互通（FBA 抛重费 → 一键带入利润计算器；12 国关税落地成本 → 一键带入定价；PPC 广告报表 → 一键发给流式 AI 副驾驶诊断）。

---

## 🧰 6 款免登录免费工具（点击即用，零额度）

无需注册、数据完全保留在本地浏览器，点开链接直接干活：

| 工具 | 在线直达 | 解决的真实痛点 |
|---|---|---|
| **🖼️ 商品图合规精修工坊** | [打开工坊 →](https://ai-cea.com/tools/image-studio) | HTML5 Canvas 本地引擎：2000×2000 纯白底主图、**像素级浅灰棚拍底提纯 `#FFFFFF`**、85% 占比居中、卖点角标、WebP 压缩、4 平台（Amazon/Shopify/TikTok/Meta）一键套裁 |
| **📊 Amazon PPC 广告报表诊断仪** | [打开诊断仪 →](https://ai-cea.com/tools/ads-analyzer) | 上传 Seller Central 搜索词 CSV（中英文表头均支持），秒算 ACOS/ROAS/CTR/CVR，自动抓出**烧钱零转化流血词**与**高转化黄金词**，一键导出精确否定词表 CSV |
| **💰 跨境利润与定价计算器** | [打开计算器 →](https://ai-cea.com/tools/profit) | 覆盖 Amazon FBA / Shopify / TikTok / Walmart / eBay 费率与 6 币种**实时牌价汇率**，核算净利、ROI、保本 ACOS、目标利润率反推建议售价与价格梯队矩阵 |
| **📦 FBA 尺寸分段 & 抛重装箱** | [打开计算器 →](https://ai-cea.com/tools/logistics) | 公/英制一键切换，自动判定 Amazon US FBA 尺寸档位与预估尾程费，算清快递(÷5000)/空派(÷6000)抛重、海运 CBM、50 lb 超重与 63.5cm 超长预警、装柜数 |
| **📄 实时汇率英文商业报价单 (PI)** | [打开报价单 →](https://ai-cea.com/tools/quote) | 自动拉取实时汇率，填人民币采购成本与目标毛利率，一键生成 FOB / CIF / DDP 英文 Proforma Invoice（支持干净打印 PDF / 导出 CSV） |
| **🔑 250-Byte Search Terms & 违禁词扫描** | [打开工具箱 →](https://ai-cea.com/tools/keywords) | Amazon 后台词 **UTF-8 精准字节去重**（自动剔除标题已有词与停用词）、竞品词根词频 TOP 30 分析、**EPA 杀菌 / FDA 医疗高危违禁词**毫秒级扫描 |

> 所有计算器工具均内置 **多方案本地保存 & 自动草稿恢复（`ScenarioBar`）**，刷新不丢数据。

---

## ✨ 完整工作台 AI 能力（注册免费使用 / 自带 API Key）

- **🤖 全局流式 AI 跨境副驾驶（Sidekick · `⌘J`）**：任意页面随时唤起，支持从 PPC 广告诊断结果一键发送完整数据让 AI 出下周调优方案。
- **✍️ 7 大平台 Listing 创作 + 前台所见即所得预览**：覆盖 Amazon / Shopify / TikTok Shop / eBay / Etsy / Walmart / AliExpress，8 种语言（中/英/德/法/西/日/葡/阿）一键多站点本地化出海，内置 Amazon PDP / Google SERP / TikTok 移动端预览。
- **🎬 TikTok / Reels 短视频分镜工作室**：生成 3 组 3 秒黄金钩子、逐秒镜头景别、母语口播、中文对照译文、BGM 与爆款 Hashtag。
- **⚔️ 竞品链接真实抓取 & AI 优势反超**：粘贴 Shopify / 独立站商品 URL 自动提取标题、价格与卖点，做中英文词根缺口对比并一键 AI 融合重写。
- **🛡️ 规则质检 → AI 一键合规修复闭环**：可解释规则引擎先查违禁词/长度/关键词覆盖，不合规项直接调用 AI 重写并存为新版本。
- **💬 多语言客服与差评回复助手**：粘贴买家站内信或 1 星差评，输出母语级回复 + 中文译文 + 平台合规避坑提醒。
- **🌍 12 国跨境税务与落地成本测算**：覆盖美/英/德/法/意/西/荷/比/波/加/日/澳，估算关税、VAT/GST 与整批落地成本，结果一键带入利润计算器。
- **📅 全球跨境营销节点日历 & CSV 批量建项目**：实时倒计时 Prime Day / 黑五网一 / 返校季等大促与 FBA 备货窗口；支持 RFC 4180 规范 CSV 批量导入 SKU 并生成文案。
- **📦 平台格式一键导出**：Amazon Flat File TSV、Shopify CSV、TikTok Shop CSV、eBay CSV、Markdown 文档与全量项目台账 CSV。

---

## 🏗️ 系统架构

```mermaid
flowchart LR
  User["Browser / Seller"] --> PublicTools["Public Free Tools (/tools/*)<br/>Canvas · CSV · Profit · FBA · PI · 250-Byte"]
  User --> Dashboard["Authenticated Workbench (/dashboard/*)<br/>Projects · Copilot SSE · Scraper · Localize"]
  Dashboard --> Auth["NextAuth v5 (JWT)"]
  Dashboard --> Crypto["AES-256-GCM Key Vault"]
  Dashboard --> AI["Unified 6-Provider AI Client<br/>DeepSeek / OpenAI / Gemini / Qwen / SiliconFlow / OpenRouter"]
  Dashboard --> DB["Prisma 7 + Turso (libSQL)"]
  PublicTools --> FX["Live FX Proxy (/api/tools/fx)"]
```

---

## 🛠️ 技术栈

| 类别 | 技术选型 |
|---|---|
| **前端框架** | Next.js 16 (App Router) · React 19 · TypeScript 5 |
| **UI 与视觉** | Tailwind CSS 4 · shadcn/ui (`@base-ui/react`) · OKLCH 语义色彩系统 |
| **本地引擎** | HTML5 Canvas 2D API · 零依赖 RFC 4180 CSV 解析器 · UTF-8 Byte 引擎 |
| **认证与安全** | NextAuth v5 (JWT) · bcryptjs · AES-256-GCM 静态加密用户 API Key |
| **数据库** | Prisma 7 · Turso (libSQL) / SQLite（本地开发零配置） |
| **AI 模型接入** | OpenAI SDK 兼容多引擎（DeepSeek / OpenAI / Gemini / Qwen / SiliconFlow / OpenRouter） |
| **质量保障** | Node 原生单元测试 (`node --test`) · GitHub Actions CI (`tsc` + `test` + `build`) |

---

## 🚀 5 分钟本地启动 / 私有化部署

### 本地开发

```bash
# 1. 克隆仓库
git clone https://github.com/p-j-jx/Nono.git
cd Nono

# 2. 安装依赖
npm install

# 3. 初始化环境变量（至少填写 AUTH_SECRET）
cp .env.example .env

# 4. 同步本地 SQLite 数据库
npx prisma generate
npx prisma db push

# 5. 运行核心引擎测试 & 启动开发服务器
npm test
npm run dev
```

访问 `http://localhost:3000`（免登录工具箱位于 `http://localhost:3000/tools`）。

### 环境变量说明

| 变量名 | 必填 | 说明 |
|---|---|---|
| `AUTH_SECRET` | ✅ | NextAuth 签名与 API Key 加密主密钥（`openssl rand -base64 32`） |
| `AUTH_URL` | ✅ | 本地 `http://localhost:3000`，生产填实际域名（如 `https://ai-cea.com`） |
| `DATABASE_URL` | ✅ | 本地 `file:./prisma/dev.db`，生产填 Turso `libsql://...` |
| `TURSO_AUTH_TOKEN` | 生产必填 | Turso 数据库访问令牌 |
| `DEEPSEEK_API_KEY` | 可选 | 系统默认 AI Key（不填也完全可启动，用户可在「模型与设置」中配置自己的 Key） |
| `OPENAI_API_KEY` | 可选 | 用于可选的 AI 图像生成接口 |

### 一键部署到 Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/p-j-jx/Nono)

1. 点击上方按钮导入仓库至你的 Vercel 账号；
2. 免费申请一个 [Turso](https://turso.tech) 数据库并填入 `DATABASE_URL` 与 `TURSO_AUTH_TOKEN`；
3. 在 Vercel 环境变量中设置 `AUTH_SECRET` 和 `AUTH_URL`，点击 Deploy 即可上线。

---

## 📸 界面预览

> 建议直接打开线上版本体验完整交互：**[https://ai-cea.com](https://ai-cea.com)** · **[免登录工具箱](https://ai-cea.com/tools)**

| 着陆页 | 工作台总览 |
|---|---|
| ![Landing](docs/screenshots/landing.png) | ![Dashboard](docs/screenshots/dashboard.png) |

---

## 🤝 参与贡献

非常欢迎跨境卖家、独立开发者和开源社区贡献代码、平台规则预设、新市场税率基准或 Bug 反馈！请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

---

<a id="english"></a>

## 🇬🇧 English Overview

**AI-CEA (AI Cross-Border E-Commerce Assistant)** is an open-source, self-hostable all-in-one seller workbench built with **Next.js 16, React 19, Tailwind CSS 4, Prisma 7, and Turso**.

Instead of being yet another thin ChatGPT wrapper, AI-CEA pairs **6 zero-quota, browser-local seller utilities** (usable immediately without signing up) with a **multi-LLM e-commerce studio** supporting 6 AI providers.

### Free No-Login Seller Utilities ([Try Live →](https://ai-cea.com/tools))

1. **E-Commerce Image Compliance & Resizer Studio** (`/tools/image-studio`) — Pure HTML5 Canvas engine for 2000×2000 Amazon pure-white hero images, pixel-level off-white background purification (`#FFFFFF` / transparent), 85% product framing, promotional badges, WebP compression, and 1-click resizing for Amazon / Shopify / TikTok / Meta.
2. **Amazon PPC Search Term CSV Analyzer** (`/tools/ads-analyzer`) — Upload Seller Central Search Term CSVs (English or Chinese headers) to instantly compute ACOS/ROAS/CTR/CVR, surface zero-order bleeders & high-converting winners, and export ready-to-upload Negative Exact & Exact Match CSVs.
3. **Cross-Border Profit & Pricing Calculator** (`/tools/profit`) — Live FX rates, 5 marketplace fee presets, net margin, ROI, break-even ACOS, reverse target-margin pricing, and multi-scenario local persistence.
4. **Amazon US FBA Size Tier & Dimensional Weight Calculator** (`/tools/logistics`) — Metric/Imperial toggle, automatic FBA size tier & fulfillment fee estimate, courier/air dimensional weight, sea CBM, 50 lb / 63.5 cm carton compliance warnings, and 1-click handoff to the Profit Calculator.
5. **Live-FX Commercial Proforma Invoice Generator** (`/tools/quote`) — Real-time FX rates with CNY cost + margin auto-conversion to printable PDF / CSV FOB/CIF/DDP quotes.
6. **250-Byte Amazon Search Terms & EPA/FDA Compliance Scanner** (`/tools/keywords`) — Exact UTF-8 byte deduplication (auto-excluding existing title tokens), bilingual root-frequency analysis, and EPA/FDA banned-term scanning.

### Multi-LLM AI Workbench (`/dashboard`)

- **6 Swappable AI Providers** (DeepSeek, OpenAI, Google Gemini, Qwen, SiliconFlow, OpenRouter) with **AES-256-GCM encryption at rest** for user API keys.
- **Global Streaming AI Copilot (`⌘J`)**, **7-Platform Listing Studio + Live Storefront Preview**, **1-Click Multi-Site Localization (8 languages)**, **TikTok/Reels Video Storyboard Studio**, **Competitor URL Scraper & Gap Rewriter**, **12-Country Landed Tax Estimator**, **Multilingual Customer Support Assistant**, and **RFC 4180 Batch CSV Import**.

### Quick Start

```bash
git clone https://github.com/p-j-jx/Nono.git
cd Nono
npm install
cp .env.example .env
npx prisma generate && npx prisma db push
npm test
npm run dev
```

### License

Released under the [MIT License](LICENSE). If this project saves you time or SaaS fees, please consider giving it a ⭐ Star!
