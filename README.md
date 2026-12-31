# 祈瑞溯源原型库（outbound-prototype）

研发评审用的在线可点原型库，托管于 GitHub Pages：

- 门户入口（端口列表）：<https://wjm-0112.github.io/outbound-prototype/>
- 层级：**门户（端口）→ 端口需求原型入口页 → 需求原型（具体原型页面）**
  - 门户只有 2 个端口：`PDA端`、`管理中台端`（管理中台端暂无原型，显示「待补充」）；
  - 进入端口先到该端口的「需求原型入口页」，点入口卡片打开具体原型；
  - 原型电脑端：左侧页面列表（含每页状态数）、中间手机外框、右侧当前页状态列表（点击切换）；手机端只保留手机屏幕内容并按屏幕等比铺满。

## 端口与入口

| 端口 | 状态 | 端口入口页 | 需求原型 |
|---|---|---|---|
| PDA端 | 已上线 1 个需求原型 | [`outbound-scan-hold/index.html`](outbound-scan-hold/index.html) | 01 出库给商家 · 扫码暂存（v14） |
| 管理中台端 | 已上线 1 个需求原型 | [`temp-outbound/index.html`](temp-outbound/index.html) | 01 暂存出库单 |

## 目录结构

```
/                         仓库根（仓库名 outbound-prototype）
├─ index.html             门户：端口卡片（PDA端 / 管理中台端）
├─ .nojekyll              跳过 GitHub Pages 的 Jekyll 构建
├─ .gitattributes         统一 LF 换行
├─ outbound-scan-hold/    PDA端入口页 + 需求原型 01 · 出库给商家 · 扫码暂存（v14）
│  ├─ index.html          该入口页承载：承载 PDA端 的「需求原型入口」列表（当前 1 个入口）+ 文档入口
│  ├─ pages/              5 个页面（01-home / 02-merchant-select / 03-drafts / 05-history / 06-history-detail）
│  ├─ pda.css · tokens.css
│  ├─ DELIVERY.md         交付说明（打开方式 / 核心口径 / 接口建议 / 待对齐事项）
│  ├─ prototype-plan.md   需求口径与流程、接口细则
│  ├─ README.md           该需求原型的版本记录
│  ├─ project.json        页面 / 模块索引（含 port 字段）
│  └─ tools/              本地预览器（preview-server / viewer / runtime）
└─ temp-outbound/         管理中台端入口页 + 需求原型 01 · 暂存出库单
   ├─ index.html          管理中台端「需求原型入口」页（当前 1 个入口），链接到列表页
   ├─ pages/              2 个页面：temp-outbound-list（暂存出库单列表）/ temp-outbound-detail（暂存出库单详情）
   ├─ shared/             admin.css（若依风格样式，含桌面屏幕适配）/ data.js（脱敏虚拟数据）/ hub.css · hub.js（原型库导航条）
   └─ README.md           该需求原型的访问与交互说明
```

## 约定

- **端口先在门户占位**：门户 `index.html` 的卡片列表固定为「PDA端 / 管理中台端」两张；某端口上线需求原型时，把该卡片的 `待补充` 换成链接（指向该端口的入口页）。
- **一个需求原型一个独立目录**：目录名用英文小写短横线（如 `outbound-scan-hold`），不与其它需求混放；后续新需求新开目录，不在旧目录上叠加需求。
- 端口入口页列出该端口下全部需求原型入口（一个原型一张 `.entry` 卡片，复制卡片改编号 / 名称 / 版本 / 描述 / 链接即可）；入口页不放具体状态标签。
- 每个需求原型目录内自带 `index.html`（当前同时承担 PDA端入口页与原型 01 的导览页）；页面内联站点数据（`__PROTO_SITE__`）与运行时，纯静态、无后端依赖。
- 原型页面独立打开时：桌面端自动呈现「顶栏 + 左侧页面列表 + 中间手机外框 + 右侧状态列表」，手机端（≤640）自动切换为满屏手机内容。

## 新增一个需求原型的流程

1. 在本地原型工程里完成开发，产出静态页面（按 `dealer-outbound-prototype` 的 `build-dist.js` 方式，页面内联 `__PROTO_SITE__` 与 runtime）；
2. 新建目录 `prototype-hub/<需求目录名>/`，放入该需求的页面、样式与文档；
3. 在对应端口入口页（PDA端为 `outbound-scan-hold/index.html`）追加一张需求原型入口卡片，链接指向该目录的 `index.html` 或入口页；门户端口卡片若首发则把「待补充」改为链接；
4. 提交并推送：

```bash
cd prototype-hub
git add -A && git commit -m "feat: 新增 <需求名> 原型"
git push
```

5. GitHub Pages 约 1 分钟后自动更新。

## 本地预览

```bash
# 需求目录内，起本地预览服务（带页面列表 / 状态面板 / 画布）
node tools/preview-server.js . --port 4317
# 浏览器打开 http://127.0.0.1:4317/
```

> 在线版（GitHub Pages）直接走端口入口页与各需求原型页；`tools/viewer.html` 的「画布视图」仅本机预览服务下可用。
