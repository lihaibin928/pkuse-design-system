---
name: pkuse-design-generator
description: Generates complete enterprise React admin sub-applications using Umi Max, TypeScript, Ant Design and qiankun. Accepts three kinds of input - a URL link, requirement/design text, or a system screenshot. Use whenever the user asks to create a 后台管理系统、管理控制台、qiankun 子应用、CRUD 数据平台、审批中心、运营看板、系统配置或监控运维应用, even when they do not explicitly ask for a design-system generator.
---

# PKUSE Design Generator

生成完整可运行的企业后台子应用，而不是组件展览。

对用户的全部回复使用简体中文：询问补全信息、进度说明、校验结果和最终汇报均用中文。代码标识符、命令、路径、权限码和 Token 名称保持原样。

## 静态页面模式（本项目的默认交付形态）

用户提出**新的界面 / 页面**需求时，默认先产出静态页面，不直接改 React 代码（用户 2026-12-02 确认）。

- **选级**：交互分三级——L1 展示稿 / L2 提交校验 / L3 本地落库与跨页联动，默认 L1。用户只描述界面 → L1；提到提交时要校验、拦截 → L2；提到提交后能在列表里看到、改了要保存、流程要能走通 → L3。拿不准按低的出，并在汇报里说明可以升到哪一级。
- **落 React**：静态页经用户确认后，**用户明确要求时**再实现到 `xhxj-admin`（走下方工作流第 6–9 步）；静态页保留作设计稿，不删。
- **例外**：已有页面的小改动（文案、列、显隐、样式微调）不必出静态页，直接改 `xhxj-admin`。
- 页面放在哪里、自包含要求、三级交互各自要做什么、L3 的边界和自检方法，全部按 `references/case/static-page.md` 执行。

## 输入源

接受以下任意一种输入，可同时提供多种互补：

1. **URL 链接**：目标系统或参考设计的页面地址。用浏览器打开实际渲染内容，提取信息架构、菜单层级、核心列表、表单字段与操作入口；无法访问时明确说明，并降级为按其余输入推断。
2. **需求设计文字**：一段需求或设计描述。从中提取应用名、核心实体、角色、关键操作与状态要求；描述含糊、不足以定架构时，按工作流第 2 步追问。
3. **系统设计截图**：现有系统的界面截图。按截图还原页面结构、菜单层级、表格列、表单控件与操作入口；截图中的可见信息优先于其他输入的推断。

多种输入同时提供时交叉比对，以覆盖信息最全的一份为准；相互矛盾的地方向用户确认后再动手。

## 工作流

1. 识别输入源类型（URL 链接 / 需求设计文字 / 系统设计截图，见「输入源」），解析出场景、实体、角色与操作，判断应用场景（数据管理、审批流程、监控运维、仪表盘或系统配置）。
2. 只询问会改变架构且无法可靠推断的信息：应用名、核心实体、角色、关键操作或特殊字段。
3. 读 `references/DESIGN.md`（Design Token 与 Pkuse 通用规则），再按「参考资料」里 `case/` 的对应关系，只读要做的场景对应的文件。
4. 生成领域页面时按「参考资料」的顺序读组件文档：先读 `references/antd/components/INDEX.md`，再只打开实际用到的 `references/antd/components/<name>.md`。
5. 拆分文件缺少少见的属性或示例时，再按「参考资料」的搜法打开 `references/antd/` 快照里对应的章节，不要整份阅读快照。
6. 按 Feature 模块化生成页面：`src/features/<slice>/{types,services,hooks,components}`，`src/pages/` 只做薄组装；更新 `src/router/routes.ts`、`src/access.ts` 与 `mock/`。
7. 运行 `python scripts/validate.py <path> --run-commands`。
8. 修复全部报错并重新校验。
9. 用中文汇报输出路径、命令、本地角色、所选模式、校验结果和仍走 Mock 的真实 API 清单。

## 参考资料

`references/` 下有三样内容：

- `DESIGN.md`：设计规范，只放设计内容——Design Token（front-matter）、Pkuse 生成规则（所有场景通用的色彩、必守规则、组件使用约定）、Ant Design v6 基线规范。要看基线的视觉效果，打开 `docs/design-preview/index.html` 对照。
- `case/`：各场景的页面规则，一个场景一个文件，只管对应的那个场景；属于某个场景的规则写在这里，通用的写进 `DESIGN.md` 的「Pkuse 生成规则」。按要做的东西选读：
  - 应用框架（顶栏、侧边菜单、主显示区、切图资产）→ `app-frame.md`
  - 新建 / 编辑表单 → `form-page.md`（表单页模版）
  - 数据列表 → `list-page.md`（列表页模版）
  - 单文件静态页 → `static-page.md`（独立静态页）
  - 这些场景的定稿原型：表单页见 `docs/design-preview/scene-entry.html`，列表页见 `scene-display.html`，布局结构示意见 `app-layout.html`（预览站「布局」页）；样式细节以 `docs/design-preview/assets/theme.css` 为准。
- `antd/`：antd 官方资料，原文和从原文拆出的摘要放在一起。
  - `components/`：按组件拆好的摘要，一个组件一个文件，只保留 antd 官方内容——简介、何时使用、第一个示例和语义槽，**不含 API 属性表**。先读 `INDEX.md` 确定用哪些组件，再只打开实际用到的 `<name>.md`；Pkuse 对各组件的用法约定在 `DESIGN.md` 的「组件使用约定」。
  - `llms-full-cn.txt`、`llms-semantic-cn.md`：两份官方快照，是权威原文，只在拆分文件不够用时按章节搜索，不要整份阅读。`llms-full-cn.txt` 是组件文档全文（属性表、全部示例、主题变量、FAQ），搜 `## <name>-cn`；`llms-semantic-cn.md` 是组件的语义结构（部件、用法示例、DOM 结构），搜 `<name>-cn Semantic`——拆分文件里没有「语义槽」一节的组件，官方也未提供语义描述，不必去搜。

两份快照抓取自 `https://ant.design/llms-full-cn.txt` 与 `https://ant.design/llms-semantic-cn.md`（2026-08-24）。`components/` 由 `python scripts/split_antd_docs.py` 从快照生成，更新快照后重新运行它。组件文件不要手改（重新生成会被冲掉）；新的项目规则写进 `DESIGN.md` 的「Pkuse 生成规则」或 `case/` 里对应的场景文件，不要加到组件文件里。

## 设计决策

- 选择 Token、密度或主题时，阅读 `references/DESIGN.md` 的「Ant Design v6 基线规范」部分。
- 生成页面时遵循 `references/case/` 里对应场景的文件：场景规则覆盖 DESIGN.md 的通用规则，通用规则覆盖 antd 基线，适用范围小的为准。场景文件里与 antd 默认值不同的地方（如主显示区背景、侧边菜单选中态）是有意覆盖，不要改回默认。
- 应用框架、表单页、列表页的尺寸、配色和结构以场景文件为准，不要凭记忆写数值；其中列出的切图与字体资产从 `docs/design-preview/assets/` 复制。
- 新增 / 编辑是独立页面：从列表进入表单页，完成后返回列表，不用 Drawer 或 Modal 承载新增 / 编辑（用户 2026-12-04 确认，规则见 `references/case/list-page.md`）。
- 主色保持 Ant Design 默认蓝 `#1677FF`。不要把成功绿或自定义绿色壳层当作品牌色。
- 保留 `/design-system` 预览路由，便于对照基线 Token 和组件。
- 同一个决策面只保留一个主操作。
- 必须覆盖加载、空数据、错误、禁用和无权限状态。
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
