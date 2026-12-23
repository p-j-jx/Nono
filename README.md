<div align="center">

# AI 跨境通 · AI Cross-border E-commerce Assistant

**一站式 AI 内容引擎，让中国卖家高效出海**

为跨境电商卖家自动生成多平台商品文案与营销内容
覆盖 Amazon · Shopify · TikTok Shop，支持中英西等 8 种语言

[English](#english) · [在线体验 Live Demo](https://ai-cea.com) · [反馈问题](https://github.com/p-j-jx/Nono/issues)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind](https://img.shields.io/badge/Tailwind-4-38B2AC.svg)](https://tailwindcss.com/)
[![Deploy on Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel)](https://vercel.com/)

如果这个项目对你有帮助，欢迎点一个 ⭐ Star 支持！

</div>

---

## ✨ 核心功能（V3.0 全能跨境工具助手 + AI 副驾驶）

### 🤖 全局流式 AI 跨境副驾驶（Sidekick · `⌘J`）
在工作台任意页面随时唤起流式对话副驾驶，实时解答 Amazon PPC 降 ACOS、德国/欧盟 EPR 合规、TikTok 爆款钩子、海外差评回复等实战难题，内置一键快捷提问模板。

### 🎬 TikTok / Reels 短视频带货分镜脚本工作室
一键生成包含 **3 组备选 3 秒黄金钩子、逐秒时间轴分镜表、画面运镜指导、母语口播台词、中文对照翻译、BGM 与爆款 Hashtag** 的实拍脚本。

### 📦 FBA 尺寸分段 & 国际头程抛重/装箱计算器（零额度 · 实时）
支持公制 (`cm/kg`) / 英制 (`in/lb`) 一键换算，自动判定 Amazon US FBA 尺寸档位与预估尾程费，实时计算国际快递 (÷5000) / 空派 (÷6000) 抛重、海运 CBM 方数、50 lb 超重与 63.5cm 超长预警以及 20GP/40GP/40HQ 装柜数。

### 🎯 多平台文案生成 & 6 大 AI 引擎自由切换
支持 **DeepSeek / OpenAI / Google Gemini / 通义千问 / 硅基流动 / OpenRouter**，支持在线一键测试连接。针对 Amazon、Shopify、TikTok Shop、eBay、Etsy、Walmart、AliExpress 7 大平台优化，支持**一键多站点本地化出海**与**平台前台所见即所得预览（Amazon PDP / Google SERP / TikTok 移动端）**。

### 💰 跨境利润与定价计算器（零额度 · 实时核算）
内置 Amazon FBA / Shopify / TikTok / Walmart / eBay 费率预设与 6 大币种，实时测算单件净利、净利率、货款 ROI、保本售价、保本 ACOS、目标利润率反推建议定价与多梯队敏感度矩阵。

### 🔍 关键词 & 250-Byte Search Terms 工具箱
- **Amazon 250-Byte Search Terms 优化器**：UTF-8 精准字节计数、自动去重、剔除标题已有词与违禁词；
- **竞品词根词频分析器**：中英文混合分词统计 TOP 30 高频词根；
- **违禁词 & EPA/FDA 敏感词极速扫描**：提前拦截高危医疗/极限/促销词；
- **AI 智能拓词**：自动分组生成核心词、长尾词、场景词、PPC 否定词及 249-byte 后台词。

### 💬 多语言客服与差评回复助手
粘贴海外买家站内信或差评，一键生成母语级礼貌回复 + 中文对照翻译 + 平台合规避坑提醒，内置免费常用合规模板库。

### 🗓️ 全球跨境营销节点日历
实时追踪 Prime Day、黑五网一（BFCM）、返校季、圣诞节等全年大促倒计时、FBA 入仓备货窗口，一键带入节日场景创建促销项目。

### 🛡️ 规则化质量检查 → AI 一键合规修复闭环
检测违禁词、字数限制、关键词覆盖与品牌一致性后，支持 **AI 一键合规重写**并自动保存为新版本。

### ⚔️ 竞品分析 → 一键吸收优势反超
中英文混合分词分析关键词缺口与卖点差异，支持 **AI 一键融合竞品高价值词根重写标题/五点**。

### 🌍 12 国跨境税务与落地成本测算
覆盖德/法/意/西/荷/比/波/英/美/加/日/澳 12 大市场，结合基准税率与运价估算关税、VAT 及落地成本，并输出供应链策略报告。

### 📦 多平台格式导出
支持 Amazon Flat File TSV、Shopify CSV、TikTok Shop CSV、eBay CSV、Markdown 完整运营文档及通用 TXT 一键导出（带 BOM 兼容 Excel）。

---

## 📸 界面预览

### 着陆页
![Landing](docs/screenshots/landing.png)

### 工作台 · Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### 项目列表 · 一目了然管理多个 SKU
![Projects](docs/screenshots/projects.png)

### 模板中心 · 平台 + 行业双维度模板
![Templates](docs/screenshots/templates.png)

---

## 🛠️ 技术栈

| 类别 | 技术 |
|------|------|
| **框架** | Next.js 16 (App Router) · React 19 |
| **样式** | Tailwind CSS 4 · shadcn/ui · OKLCH 颜色 |
| **认证** | NextAuth v5 (JWT 策略) |
| **数据库** | Prisma 7 · Turso (libSQL) · SQLite (本地开发) |
| **AI** | DeepSeek · OpenAI (可切换) |
| **部署** | Vercel · Cloudflare CDN |

---

## 🚀 本地启动

### 前置要求

- Node.js 20+
- npm / pnpm / yarn

### 5 步上手

```bash
# 1. 克隆仓库
git clone https://github.com/p-j-jx/Nono.git
cd Nono

# 2. 安装依赖
npm install

# 3. 复制环境变量
cp .env.example .env
# 然后编辑 .env，至少填入 AUTH_SECRET 和 DEEPSEEK_API_KEY

# 4. 初始化数据库
npx prisma generate
npx prisma db push

# 5. 启动开发服务器
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看效果。

### 必备环境变量

| 变量 | 必填 | 说明 |
|------|------|------|
| `AUTH_SECRET` | ✅ | NextAuth 加密密钥（用 `openssl rand -base64 32` 生成）|
| `AUTH_URL` | ✅ | 本地填 `http://localhost:3000`，生产填实际域名 |
| `DATABASE_URL` | ✅ | 本地 `file:./prisma/dev.db`，生产用 Turso URL |
| `DEEPSEEK_API_KEY` | ⭕ | DeepSeek API Key（[申请](https://platform.deepseek.com)）|
| `OPENAI_API_KEY` | ⭕ | OpenAI API Key（用于图片生成）|
| `TURSO_AUTH_TOKEN` | ⭕ | 仅生产环境（Turso 数据库认证）|

⭕ 表示可选；不填则相关功能不可用，但应用能正常启动。

---

## 📦 部署

### Vercel 一键部署（推荐）

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/p-j-jx/Nono)

1. 点上方按钮 fork 仓库到你的 Vercel 账户
2. 在 Vercel Dashboard → Settings → Environment Variables 中配置必备变量
3. 数据库建议用 [Turso](https://turso.tech)（免费 9GB 流量）
4. 部署完成

### 其他部署方式

- **Docker**：项目根目录运行 `docker-compose up`（即将提供）
- **自托管 VPS**：参考 [部署文档](docs/DEPLOYMENT.md)（即将提供）

---

## 📂 项目结构

```
src/
├── app/                    # Next.js App Router 页面
│   ├── (auth)/             # 登录注册
│   ├── dashboard/          # 工作台主功能
│   │   ├── [id]/           # 项目详情
│   │   ├── competitor/     # 竞品分析
│   │   ├── quality/        # 质量检查
│   │   ├── tax/            # 税务计算
│   │   ├── templates/      # 模板中心
│   │   └── history/        # 历史记录
│   ├── api/                # API 路由
│   └── page.tsx            # 着陆页
├── components/             # React 组件
│   ├── home/               # 着陆页区块
│   ├── dashboard/          # 工作台组件
│   └── ui/                 # shadcn/ui 基础组件
├── lib/                    # 业务逻辑
│   ├── listing-checker.ts  # 质量检查规则引擎
│   ├── competitor-analysis.ts  # 竞品分析引擎
│   └── platform-export.ts  # 平台格式导出
└── proxy.ts                # 中间件（认证守卫）

prisma/
└── schema.prisma           # 数据库 schema
```

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支（`git checkout -b feat/your-feature`）
3. 提交改动（`git commit -m 'feat: add some feature'`）
4. 推送到分支（`git push origin feat/your-feature`）
5. 开 Pull Request

提交信息建议遵循 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/) 规范。

---

## 📄 协议

本项目采用 [MIT 协议](LICENSE) 开源。

---

<a id="english"></a>

## English

**AI Cross-border E-commerce Assistant** is an open-source AI content engine that helps Chinese sellers expand overseas efficiently. It generates platform-optimized product listings for Amazon, Shopify, and TikTok Shop in 8 languages.

### Key Features

- 🎯 **Multi-platform content generation** — Amazon A9, Shopify branding, TikTok hooks
- 🖼️ **AI product image generation** — Hero shots, lifestyle scenes
- 🛡️ **Rule-based quality checker** — Banned words, length limits, keyword coverage (no AI needed, fully explainable)
- ⚔️ **Competitor analysis** — Keyword gaps, title comparison, selling point diffs
- 💰 **Tax calculator** — EU VAT, US Sales Tax, UK UKCA with live AI-powered lookup
- 📦 **Platform export** — Amazon TSV, Shopify CSV, generic TXT

### Quick Start

```bash
git clone https://github.com/p-j-jx/Nono.git
cd Nono
npm install
cp .env.example .env  # Fill in AUTH_SECRET and DEEPSEEK_API_KEY at minimum
npx prisma generate && npx prisma db push
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### Tech Stack

Next.js 16 · React 19 · Tailwind CSS 4 · NextAuth v5 · Prisma 7 · Turso · DeepSeek / OpenAI

### License

[MIT](LICENSE)

---

<div align="center">

**如果觉得有用，请给个 ⭐ Star 支持开源！**
**Made with ❤️ for Chinese cross-border sellers**

</div>
