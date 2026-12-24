# 参与贡献 · Contributing to AI-CEA (Nono)

感谢你关注 **AI 跨境通 (AI-CEA)**！无论是修复 Bug、补充各平台合规规则、新增跨境实用工具、改进多语言翻译，还是完善文档，我们都非常欢迎。

## 本地开发环境

要求 Node.js 20+：

```bash
git clone https://github.com/p-j-jx/Nono.git
cd Nono
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npm run dev
```

## 提交 PR 前请自检

1. **类型检查**：`npx tsc --noEmit` 无报错
2. **核心引擎测试**：`npm test` 全部通过（如新增/修改 `src/lib/` 中的计算或解析逻辑，请同步补充 `tests/core-engines.test.mjs` 测试用例）
3. **生产构建**：`npm run build` 成功
4. **客户端/服务端边界**：`"use client"` 组件严禁直接 import `@/db/prisma`、`@/lib/auth`、`@/lib/ai-client`、`@/lib/crypto` 或 `bcryptjs`
5. **Commit 规范**：推荐使用 [Conventional Commits](https://www.conventionalcommits.org/)（如 `feat:`、`fix:`、`refactor:`、`docs:`）

## 欢迎贡献的方向

- 更多站点的 FBA 尺寸与尾程费率预设（EU / UK / JP / CA）
- 更多平台（Walmart / Temu / Mercado Libre / Shopee）导出模板与合规校验规则
- 广告报表解析器支持 TikTok Ads / Meta Ads CSV
- 界面多语言国际化（English UI）

提交 Issue 或 PR 时无需担心不完美，我们先讨论起来就好！
