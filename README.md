# Pkuse Design

![Ant Design](https://img.shields.io/badge/-Ant_Design_v6-1677FF?logo=antdesign&logoColor=white)
![React](https://img.shields.io/badge/-React-61DAFB?logo=react&logoColor=black)

---

**北大软件的企业级 UI 设计系统，以 Ant Design v6 为基线。**

这套设计系统配了一个 skill：一份写给 AI 的工作说明。把它交给 AI，你只要提需求——一句话、一个参考页面或一张截图——AI 就按这套规范帮你把后台页面做出来。

规范本身不写在 README 里，打开预览站看。

---

## 最新动态

### 2026-12-06 — 应用框架调整

顶栏右侧的操作区按产品截图重做，侧边菜单可以收起，内容区的留白缩小了。页面模版归到了一个文件夹里。AI 生成的原型改成了能直接点的网页，不再分三档交互。

### 2026-12-05 — 页面模版补齐

预览站新增应用框架、首页、报表、统计四个页面模版，模版页之间可以互相切换。

### 2026-12-04 — 规则分层

规则分成三层：每类页面一份的页面规则、所有页面都要守的通用规则、Ant Design 官方规范。

---

## 快速开始

两步上手：先看规范，再让 AI 照着做页面。

### 第一步：打开设计规范

在文件夹里双击 `docs/design-preview/index.html`，浏览器会自动打开预览站。

左侧导航有七组：

| 导航分组 | 内容 |
| --- | --- |
| 设计原则 | 概述和四条价值观 |
| 设计令牌 | 色彩、字体、间距、层级与深度、形状、图标 |
| 布局 | 后台页面整体框架的示意 |
| 组件 | 38 个组件示例页，按类别分组 |
| 页面模版 | 六类页面的定稿样式，点击后在新标签页打开；模版页顶部有切换条，可以互相跳转 |
| 对与错 | 做与不做的清单 |
| 定制 | 换主题、换配色的入口 |

### 第二步：让 AI 按规范做页面

先让你用的 AI 工具装上这个 skill，装法见文末「维护指南」。装好之后直接说需求就行，三种说法可以混着用：

```text
# 直接说需求
做一个线索登记列表页：按单号、姓名、类型、状态、登记时间查询，带新建和批量删除

# 给一个参考页面
参考 https://example.com/orders 这个页面，用我们的规范做一个功能相同的列表页

# 给一张系统截图，配一句话
按这张截图做一个编辑表单页
```

**完成！** 规范在预览站里看，页面交给 AI 做。

---

## 目录结构说明

```
pkuse-design-system/
|-- .agents/skills/pkuse-design-generator/   # skill：教 AI 按规范做页面
|   |-- SKILL.md                            # 怎么用，以及所有页面都要守的规则
|   |-- references/scenes/                  # 每类页面的规则
|   |-- references/prototype/               # 原型模板、页面模版、组件包和样式
|   |-- references/DESIGN.md                # Ant Design 官方规范（中文）
|   |-- references/antd/                    # Ant Design 的官方资料
|   |-- scripts/、tests/                    # 自动检查用的工具
|
|-- docs/design-preview/                    # 预览站：设计规范、页面模版
|   |-- index.html                          # 入口，双击它就能打开
|   |-- scenes/                             # 六类页面模版
|   |-- …                                   # 设计原则、设计令牌、布局、组件等页面
```

---

## 关键概念

### 规则分三层，范围小的优先

规则按适用范围分三层。两层说法不一致时，范围小的那层说了算：

```
优先级高
   ^
   |  第 1 层  页面规则     每类页面一份，只管这一类，比如列表页怎么排
   |
   |  第 2 层  通用规则     所有页面都要守的部门约定
   |
   |  第 3 层  官方规范     Ant Design 自带的规范
   v
优先级低
```

三个例子：

| 情况 | 各层怎么说 | 结果 |
| --- | --- | --- |
| 新增 / 编辑放在哪 | 官方规范没有规定；通用规则定为独立页面 | 所有页面都走独立页面 |
| 列表页的查询区 | 官方规范没有规定；列表页的页面规则定为超出一行就折叠 | 只有列表页这样 |
| 两层说法不一致 | 通用规则是间距取 4 的倍数；应用框架的页面规则把内容区留白定为 10px | 按 10px |

第 1 层的页面规则和页面模版一一对应：

| 页面模版 | 模版场景 |
| --- | --- |
| 应用框架 | 顶栏、侧边菜单、主显示区 |
| 首页 | 工作台放哪几块内容 |
| 新建 / 编辑表单 | 操作栏、表单排版、字段联动 |
| 复杂数据展示（列表） | 查询区和表格、查询区折叠、新增编辑走独立页面 |
| 报表 | 查询、汇总表格、合计行、导出 |
| 统计 | 筛选、指标卡、图表 |

规则的全文是写给 AI 看的，AI 做页面时会自己去读，你不用看。想知道某条规则定成了什么样，打开对应的页面模版看最直接。

---

## 交付形态

新页面默认先出一个能点的原型页。它是一个网页，用正式开发用的同一套组件搭出来，双击就能打开：表单能填、能校验，按钮点了有反应。

只有一件事需要你拿主意：原型里的数据要不要能走通流程。

| 选择 | 什么时候用 | 效果 |
| --- | --- | --- |
| 能走通（默认） | 一般情况 | 用页面自带的演示数据，从列表到新建、提交、回到列表，整条流程能走下来；刷新页面后数据还原 |
| 数据留得住 | 你要求刷新不丢，或要把填过的数据带给别人看 | 数据留在你的浏览器里，还可以导出 |
| 只看版式 | 你只想看这一页长什么样 | 按钮有反应，但不串流程 |

> WARNING: 原型里的数据是演示用的，只存在于原型。要多人同时用、要服务端把关、要接真实数据，必须做成正式代码。

---

## WARNING: 重要说明

### 预览站和规则是一对

每类页面的模版和它的规则互相对应。只改了一边，AI 做出来的页面就会和预览对不上。

### 还在迭代的部分

首页、报表、统计的规则是初版，会随预览页继续调整；统计页的图表用什么工具来做还没定。

### 无障碍

默认配色里有几种颜色搭配，文字对比度没有达到常用的无障碍标准（WCAG AA）。项目有严格的无障碍要求时，提出来再统一调整，不要各页自己改颜色。

---

**先打开预览站看规范，再把页面交给 AI 做。规则拿不准时，记住范围小的说了算。**

---

## 维护指南

以下写给维护这个仓库的人：改预览站、改规则、重建组件包、跑测试。只是想看设计规范或用 skill 做页面，读到这里就够了。

下文的 `SKILL.md`、`references/`、`scripts/`、`tests/` 都在 `.agents/skills/pkuse-design-generator/` 下。

### 启动本地预览服务

双击 `docs/design-preview/index.html` 就能看预览站。本地服务的好处是关掉了浏览器缓存，改完文件一刷新就能看到。做完任务后，先问用户要不要启动，再执行：

```bash
# 在仓库根目录执行
cd docs/design-preview
python3 serve.py
```

然后打开 <http://localhost:8788/>。

### 把 skill 装到 AI 工具里

skill 在 `.agents/skills/pkuse-design-generator/`。能识别这个目录的 AI 编码工具会自动加载；其他工具把整个目录复制到它对应的 skills 目录。

### 规则写在哪

| 你要加的内容 | 写到哪 |
| --- | --- |
| 所有页面都适用的规则 | `SKILL.md` 的「Pkuse 生成规则」 |
| 只属于某个场景的规则 | `references/scenes/` 里对应的文件 |
| antd 官方内容 | 不手写。更新快照后运行 `python scripts/split_antd_docs.py` |

规则里不写依据和日期，依据留在 git 提交记录里。

### 禁止改动项

- `references/antd/components/`：脚本生成，手改会被冲掉。
- `references/DESIGN.md`：在 Ant Design 官方 design.md 基础上自定义的规范，具体项目规则不放这里。

### 不要手改的文件

- `docs/design-preview/vendor/protable.js`：构建产物，要改就改 `vendor/src/entry.js` 再重新构建，见下文「重建组件包」。
- `references/prototype/vendor/`、`references/prototype/assets/`：从预览站那份同步的副本，不要单独改；源头改了复制过去，测试会检查一致。

### 改了预览站之后

1. 同步对应的规则文件和模版页：规则在 `references/scenes/<名字>.md`，模版页从预览站那份复制到 `references/prototype/<名字>.html`，只把资源路径换成 `assets/…`、`vendor/…`，测试会检查。
2. 改了 `theme.css`、`layout.js` 或组件包，把各页面里 `?v=` 的数字统一加一个数（预览页、模版页和 skill 的 `references/prototype/_template.html`）；改了 `theme.css` 或切图字体，同步到 skill 的 `references/prototype/assets/`（测试会检查一致）。
3. 跑测试。

要补充场景规则或页面模版，也按这个顺序：先改预览站，再同步规则，最后跑测试。

### 重建组件包

预览页和原型页用的 antd 组件由 `docs/design-preview/vendor/protable.js` 提供，它是构建产物，不要手改。要改它，改 `vendor/src/entry.js` 再构建：

```bash
# 在仓库根目录执行
cd docs/design-preview/vendor/src
npm install        # 首次
npm run build
```

构建产物在 `docs/design-preview/vendor/protable.js`；skill 里有一份副本（`references/prototype/vendor/protable.js`），构建后复制过去，测试会检查两份一致。

### 运行测试

```bash
# 在仓库根目录执行
cd .agents/skills/pkuse-design-generator
python3 -m unittest discover -s tests -p "test_*.py"
```

测试覆盖 skill 的目录结构和规则配对（比如每个页面模版都有对应的规则文件、`DESIGN.md` 以官方 design.md 为基础、原型页的起始模板在位），以及模版页、组件包和样式副本与预览站一致。
