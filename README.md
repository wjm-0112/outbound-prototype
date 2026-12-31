# 产品原型库（outbound-prototype）

研发评审用的在线可点原型库，托管于 GitHub Pages：

- 门户入口（功能列表）：<https://wjm-0112.github.io/outbound-prototype/>
- 每个功能一个独立入口，点进去先到该功能的导览页，再进具体页面与状态。

## 功能入口

| 编号 | 功能 | 版本 | 入口 | 说明文档 |
|---|---|---|---|---|
| 01 | 出库给商家 · 扫码暂存 | v14 | [`outbound-scan-hold/index.html`](outbound-scan-hold/index.html) | [`DELIVERY.md`](outbound-scan-hold/DELIVERY.md) · [`prototype-plan.md`](outbound-scan-hold/prototype-plan.md) |

## 目录结构

```
/                         仓库根（仓库名 outbound-prototype）
├─ index.html             门户：功能入口列表（每新增一个功能，加一张卡片）
├─ .nojekyll              跳过 GitHub Pages 的 Jekyll 构建
├─ .gitattributes         统一 LF 换行
└─ outbound-scan-hold/    功能 01 · 出库给商家 · 扫码暂存（v14）
   ├─ index.html          该功能的导览页（页面卡片 + 状态直达 + 文档入口）
   ├─ pages/              5 个页面（01-home / 02-merchant-select / 03-drafts / 05-history / 06-history-detail）
   ├─ pda.css · tokens.css
   ├─ DELIVERY.md         交付说明（打开方式 / 核心口径 / 接口建议 / 待对齐事项）
   ├─ prototype-plan.md   需求口径与流程、接口细则
   ├─ README.md           该功能原型的版本记录
   ├─ project.json        页面 / 模块索引
   └─ tools/              本地预览器（preview-server / viewer / runtime）
```

## 约定

- **一个功能一个目录**：目录名用英文小写短横线（如 `outbound-scan-hold`），不与其它功能混放；后续需求新开目录，不在旧目录上叠加功能。
- 每个功能目录内自带 `index.html` 导览页（相对链接，静态托管与本地双击都可用）；页面内已内联运行时，纯静态、无后端依赖。
- 根 `index.html` 每次新增功能时补一张 `<a class="fc">` 卡片（复制模板、改编号 / 名称 / 版本 / 描述 / 目录链接）。

## 新增一个功能原型的流程

1. 在本地原型工程里完成开发，产出静态页面；
2. 新建目录 `prototype-hub/<功能目录名>/`，放入该功能的页面、样式与文档（可参考 `outbound-scan-hold/` 的结构）；
3. 编辑根 `index.html`，追加一张功能卡片（链接指向 `<功能目录名>/index.html`）；
4. 提交并推送：

```bash
cd prototype-hub
git add -A && git commit -m "feat: 新增 <功能名> 原型"
git push
```

5. GitHub Pages 约 1 分钟后自动更新。

## 本地预览

```bash
# 任一功能目录内，起本地预览服务（带页面列表 / 状态面板 / 画布）
node tools/preview-server.js . --port 4317
# 浏览器打开 http://127.0.0.1:4317/
```

> 在线版（GitHub Pages）直接走各功能目录的 `index.html` 导览页；`tools/viewer.html` 的「画布视图」仅本机预览服务下可用。
