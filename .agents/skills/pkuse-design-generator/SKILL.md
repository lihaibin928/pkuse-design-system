---
name: pkuse-design-generator
description: Generates complete enterprise React admin sub-applications using Umi Max, TypeScript, Ant Design and qiankun. Accepts three kinds of input - a URL link, requirement/design text, or a system screenshot. Use whenever the user asks to create a 后台管理系统、管理控制台、qiankun 子应用、CRUD 数据平台、审批中心、运营看板、系统配置或监控运维应用, even when they do not explicitly ask for a design-system generator.
---

# PKUSE Design Generator

生成完整可运行的企业后台子应用，而不是组件展览。

对用户的全部回复使用简体中文：询问补全信息、进度说明、校验结果和最终汇报均用中文。代码标识符、命令、路径、权限码和 Token 名称保持原样。

## 原型页面模式（本项目的默认交付形态）

用户提出**新的界面 / 页面**需求时，默认直接产出一个用 React 搭出来、可以交互的原型页，不直接改业务工程的 React 代码（用户 2026-12-06 确认：原型就是 React 构成的、可以交互的 HTML 页面，取代 2026-12-02 的单文件静态页和 2026-12-03 的 L1–L3 三级交互）。

- **形态**：一个 HTML 页面加载共享的 React / antd 组件包，用真实组件搭页面，自带应用框架壳；不需要起 dev server，双击或任意静态服务都能打开。
- **交互**：全部是真实组件的行为（Form 校验、Table 筛选分页、弹窗、反馈），页面上出现的操作都要有响应。不再分 L1 / L2 / L3。
- **唯一的开关——接不接 mock 数据**，默认接：数据来自页面内置的 mock，主流程端到端走得通（列表 → 新建 / 编辑 → 提交 → 回到列表）。只有用户明确只要看某一页的版式时才不接，操作只做页面内反馈。拿不准按接 mock 出，并在汇报里说明。
- **放在哪**：统一放在**当前项目**的 `docs/prototype/`（用户 2026-12-06 定）。当前项目是用户让 AI 做页面的那个工程，也就是 AI 的工作目录；在设计规范仓库里做原型时，就是设计规范仓库自己。组件包、样式和起始模板用设计规范仓库里现成的。
- **落业务工程**：原型经用户确认后，**用户明确要求时**再实现到业务工程（走下方工作流第 6–9 步）；业务工程有了再定它的路径。原型页保留作设计稿，不删。
- **例外**：已有页面的小改动（文案、列、显隐、样式微调）不必出原型，直接改业务工程。
- 页面放在哪里、组件包从哪来、mock 数据的边界和自检方法，全部按 `references/case/prototype-page.md` 执行。

## 输入源

接受以下任意一种输入，可同时提供多种互补：

1. **URL 链接**：目标系统或参考设计的页面地址。用浏览器打开实际渲染内容，提取信息架构、菜单层级、核心列表、表单字段与操作入口；无法访问时明确说明，并降级为按其余输入推断。
2. **需求设计文字**：一段需求或设计描述。从中提取应用名、核心实体、角色、关键操作与状态要求；描述含糊、不足以定架构时，按工作流第 2 步追问。
3. **系统设计截图**：现有系统的界面截图。按截图还原页面结构、菜单层级、表格列、表单控件与操作入口；截图中的可见信息优先于其他输入的推断。

多种输入同时提供时交叉比对，以覆盖信息最全的一份为准；相互矛盾的地方向用户确认后再动手。

## 工作流

1. 识别输入源类型（URL 链接 / 需求设计文字 / 系统设计截图，见「输入源」），解析出场景、实体、角色与操作，判断应用场景（数据管理、审批流程、监控运维、仪表盘或系统配置）。
2. 只询问会改变架构且无法可靠推断的信息：应用名、核心实体、角色、关键操作或特殊字段。
3. 读 `references/DESIGN.md`（Ant Design 官方 design.md 的中文译文），连同本文件的「Pkuse 生成规则」作为设计依据；再按「参考资料」里 `case/` 的对应关系，只读要做的场景对应的文件。
4. 生成领域页面时按「参考资料」的顺序读组件文档：先读 `references/antd/components/INDEX.md`，再只打开实际用到的 `references/antd/components/<name>.md`。
5. 拆分文件缺少少见的属性或示例时，再按「参考资料」的搜法打开 `references/antd/` 快照里对应的章节，不要整份阅读快照。
6. 按 Feature 模块化生成页面：`src/features/<slice>/{types,services,hooks,components}`，`src/pages/` 只做薄组装；更新 `src/router/routes.ts`、`src/access.ts` 与 `mock/`。
7. 运行 `python scripts/validate.py <path> --run-commands`。
8. 修复全部报错并重新校验。
9. 用中文汇报输出路径、命令、本地角色、所选模式、校验结果和仍走 Mock 的真实 API 清单。

## 参考资料

`references/` 下有三样内容：

- `DESIGN.md`：设计规范，规范内容与 Ant Design 官方 `design.md` 保持一致——Design Token（front-matter），加概述、色彩、字体、布局、层级与深度、形状、组件、对与错、定制九节；系统名称和正文里四句自我表述按 Pkuse Design 写，其余与官方相同。不放 Pkuse 规则；要看基线的视觉效果，打开 `docs/design-preview/index.html` 对照。
- `case/`：各场景的页面规则，一个场景一个文件，只管对应的那个场景；属于某个场景的规则写在这里，通用的写进本文件的「Pkuse 生成规则」。按要做的东西选读：
  - 应用框架（顶栏、侧边菜单、主显示区、切图资产）→ `app-frame.md`
  - 首页（工作台）→ `home-page.md`（初版，随预览页迭代）
  - 新建 / 编辑表单 → `form-page.md`（表单页模版）
  - 数据列表 → `list-page.md`（列表页模版）
  - 报表（汇总表格 + 合计 + 导出）→ `report-page.md`（初版，随预览页迭代）
  - 统计（指标卡 + 图表的看板）→ `stats-page.md`（初版，随预览页迭代，图表库待定）
  - 原型页（React 构成的可交互 HTML 页）→ `prototype-page.md`
  - 一个页面模版对应上面一个规则文件：应用框架 → `docs/design-preview/scenes/scene-frame.html`（可交互：切换一级导航，点「首页」看通栏状态，点侧边菜单右下角的圆钮看收起状态），首页 → `scene-home.html`，表单页 → `scene-entry.html`，列表页 → `scene-display.html`，报表 → `scene-report.html`，统计 → `scene-stats.html`，都在预览站「页面模版」下（模版页统一放在 `docs/design-preview/scenes/`，左侧导航的六个直达链接在新标签页打开，不设目录页），每个模版页顶部的切换条可以到达其他模版。布局结构示意见 `app-layout.html`；样式细节以 `docs/design-preview/assets/theme.css` 为准。原型页是交付形态的说明，不对应模版页。
- `antd/`：antd 官方资料，原文和从原文拆出的摘要放在一起。
  - `components/`：按组件拆好的摘要，一个组件一个文件，只保留 antd 官方内容——简介、何时使用、第一个示例和语义槽，**不含 API 属性表**。先读 `INDEX.md` 确定用哪些组件，再只打开实际用到的 `<name>.md`；Pkuse 对各组件的用法约定在本文件的「组件使用约定」。
  - `llms-full-cn.txt`、`llms-semantic-cn.md`：两份官方快照，是权威原文，只在拆分文件不够用时按章节搜索，不要整份阅读。`llms-full-cn.txt` 是组件文档全文（属性表、全部示例、主题变量、FAQ），搜 `## <name>-cn`；`llms-semantic-cn.md` 是组件的语义结构（部件、用法示例、DOM 结构），搜 `<name>-cn Semantic`——拆分文件里没有「语义槽」一节的组件，官方也未提供语义描述，不必去搜。

两份快照抓取自 `https://ant.design/llms-full-cn.txt` 与 `https://ant.design/llms-semantic-cn.md`（2026-08-24）。`components/` 由 `python scripts/split_antd_docs.py` 从快照生成，更新快照后重新运行它。组件文件不要手改（重新生成会被冲掉）；新的项目规则写进本文件的「Pkuse 生成规则」或 `case/` 里对应的场景文件，不要加到组件文件里，也不要改 `DESIGN.md`。

## Pkuse 生成规则

Pkuse Design 是北大软件的企业级 React UI 设计系统：以 Ant Design v6 为视觉与交互基线，沿用其 Natural、Certain、Meaningful、Growing 四条价值观。基线全文见 `references/DESIGN.md`（官方 [design.md](https://ant.design/design.md) 的中文译文）。第一版直接采用 Ant Design 默认主题，不另造品牌色。

以下是部门叠加约定，不是 antd 官方内容，与基线不矛盾，所有页面都适用；只属于某个场景的规则在 `references/case/`。

### 色彩

- 品牌主色固定为 Ant Design 默认蓝 `#1677FF`（`colorPrimary`）。按钮、链接、焦点环、选中导航、激活 Tab 都用主色。
- `#52C41A` 是 `colorSuccess`，只表示成功/正常状态，不能当品牌色、顶栏、侧栏、页面底色或主按钮。
- 不要使用墨绿、森林绿、青绿色皮肤（例如 `#12372a`、`#176b4d`、`#f2f5f2` 这类自定义绿色壳层）。
- 分类用预设色，状态用语义色（success / warning / error / info），主操作才用主色。
- 使用 `ConfigProvider` 的 Token；不要硬编码颜色，也不要硬编码可用 Token 表达的间距。

### 必守规则

- 冲突时以 Natural、Certain、Meaningful、Growing 作为决策准则。
- 间距对齐 4px 网格，采用默认 14px 企业后台密度。
- 同一个决策面上只保留一个主按钮。
- 表格、表单、导航、浮层和反馈优先使用 Ant Design 组件，不要先造自定义等价物。
- 反馈与占位提示一律用 Ant Design 组件：应用根节点用 `App` 包裹（配合 `ConfigProvider`），提示经 `App.useApp()` 的 `message` / `modal` / `notification` 调用；禁止 `window.alert` / `window.confirm` / `window.prompt`。原型里“模块不在范围内”“表单未实现”这类占位提示也走 `message.info`，不用原生弹窗。
- 必须覆盖 hover、focus、loading、empty、error、disabled 和无权限状态。
- 自定义 CSS 使用应用命名空间，并配置应用级 `prefixCls` 与 CSS Variable key。
- antd v6 组件 API 以 `color` / `variant` 模型为准：虚线按钮用 `variant="dashed"`，旧 `dashed` 布尔属性已废弃不生效。

### 组件使用约定

Pkuse 对各组件的用法约定。与「必守规则」重复的条目不再重列，如不用绿色皮肤、必须覆盖各种状态；`references/antd/components/` 里的组件文件只保留官方内容，Pkuse 的约定只写在这里。

- **改外观**：优先用组件的语义槽 `classNames` / `styles`，不要写无前缀的 `.ant-*` 选择器。
- **Button**：危险操作用 `danger`，并配合 `Popconfirm` 或确认对话框；同一个决策面上只保留一个主按钮，其余降为 default / link / text。
- **Input / Select**：占位符用禁用文字色，焦点态走主色描边；下拉触发器在交互前应看起来像 Input，高度与按钮对齐。`Select` 选项量大时（几十项以上）必须开 `showSearch` 并用 `optionFilterProp` 指定过滤字段；上百项时按语义分组建 `options`（`{ label, options: [...] }`），保持默认虚拟滚动不要关闭。
- **Form**：筛选条与编辑表单都用 `Form`，提交走类型化 Service；校验失败定位到字段，保留已输入内容。
- **Table**：列表主界面用表格，不要用卡片宫格替代；表头和状态色走 Token，默认不做斑马纹；删除 / 批量操作必须确认，并校验权限。
- **Tabs / Menu**：Tabs 激活项用主色文字和下划线，不要加背景填充。antd `Menu` 组件（下拉菜单、行内导航等）的选中态只用组件语义（浅底 + 主色文字），不要自造导航皮肤；应用框架的顶栏与侧边菜单是定制样式，见 `references/case/app-frame.md`「应用框架」。
- **Alert / Result / Tag / Badge**：关键状态用 Alert / Result，不要只用 Tag；401 与 403、404、5xx 使用不同的 Result，不要收成同一条文案；Tag 只表示分类或非关键状态，不用作主操作或危险确认；状态点不能在无障碍关键流程里代替文字。
- **Empty / Spin**：空数据保留查询区，区分「无数据」和「无搜索结果」；加载用 Spin / Skeleton，不要换绿色骨架屏。

## 设计决策

- 选择 Token、密度或主题时，阅读 `references/DESIGN.md`（官方 design.md 的中文译文）。
- 生成页面时遵循 `references/case/` 里对应场景的文件：场景规则覆盖「Pkuse 生成规则」，Pkuse 生成规则覆盖 antd 基线，适用范围小的为准。场景文件里与 antd 默认值不同的地方（如主显示区背景、侧边菜单选中态）是有意覆盖，不要改回默认。
- 应用框架、表单页、列表页、报表页、统计页的尺寸、配色和结构以场景文件为准，不要凭记忆写数值；其中列出的切图与字体资产从 `docs/design-preview/assets/` 复制。
- 新增 / 编辑是独立页面：从列表进入表单页，完成后返回列表，不用 Drawer 或 Modal 承载新增 / 编辑（用户 2026-12-04 确认，规则见 `references/case/list-page.md`）。
- 保留 `/design-system` 预览路由，便于对照基线 Token 和组件。
- 页面只依赖 feature services / hooks，不得直接读取 `mock/`。
- qiankun 相关行为只放在 `.umirc.ts`（`qiankun.slave`）和 `src/app.ts`（layout、生命周期钩子）。业务 pages / features 不得导入 qiankun。

## 输出摘要

用简体中文返回：

- 生成路径
- `yarn install` 与 `yarn dev` 命令
- 独立运行和 qiankun 挂载说明
- 角色与权限
- 校验结果
- 仍使用 Mock 实现的 API
