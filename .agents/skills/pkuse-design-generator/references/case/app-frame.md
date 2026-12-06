<!-- 从原 DESIGN.md「页面模版与布局规范」移入（2026-12-04）。适用范围：应用的顶栏、侧边菜单、主显示区与框架壳；页面内容的规则见 form-page.md / list-page.md。对应页面模版：docs/design-preview/scene-frame.html（预览站「页面模版 › 应用框架」）。 -->

# 应用框架（顶栏 + 侧边菜单 + 主显示区）

**切图与字体资产（从 `docs/design-preview/assets/` 复制，不要重新导出）**

| 文件 | 用途 | 说明 |
| --- | --- | --- |
| `header-bg.svg` | 顶栏底图 | Figma「Group 228」，1928×72 含出血边距 |
| `logo-icon.svg` | 顶栏徽标 | Figma「image 87」，内容区 41×37 |
| `layout-sider.svg` | 侧栏背景图 | 251×914，含出血边距 |
| `fonts/inter-latin-400.woff2`、`fonts/inter-latin-500.woff2` | 侧栏菜单字体 | Inter latin 子集，中文回退 PingFang SC |

**框架结构与从属关系**（与预览站「布局」页的结构示意、页面模版「应用框架」一一对应）

后台应用的整体框架分三个区域：顶栏承载品牌、一级导航与用户信息；侧边菜单承载当前业务模块的功能入口；主显示区承载页面——列表、表单及其查询区、面包屑等内容，不渲染页面级大标题。顶栏与侧边菜单固定，仅主显示区滚动。

| 区域 | 承载内容 | 关键参数 |
| --- | --- | --- |
| 顶栏 | 徽标、品牌字、一级导航；右端 AI 助手、帮助、通知、用户（头像 + 用户名） | 高 60px；底色 `#EBF4FE` + `header-bg.svg` |
| 侧边菜单 | 当前业务模块的菜单项（图标 + 文字，通栏平铺） | 宽 235px；底色 `#F2F7FD` + `layout-sider.svg`；菜单项高 43px、项间距 6px |
| 主显示区 | 页面内容，放在白底 8px 圆角的卡片里 | 四周内边距 14px；背景 `#F7FBFF` |

- 从属关系：应用 → 顶栏一级导航（nav）→ 侧边菜单项（subnav）→ 页面（主显示区）。侧边菜单只放当前业务模块的菜单，不显示分组标签；详情页从列表页进入，不单独占菜单项。
- 当前项标识：侧边菜单当前项为通栏实色 `#0C76F0`、圆角 5px 的蓝条，白字白图标；顶栏当前项为主色文字加 2px 主色短下划线（距底 9px、左右缩进 14px）。

框架壳的最小结构（静态页直接挂在 `<body>` 上，React 实现挂在应用根布局容器上，结构相同；整页不滚动，滚动只发生在主显示区）：

```html
<body class="app-frame">                    <!-- height: 100vh；纵向 flex；overflow: hidden -->
  <header class="app-header">…</header>    <!-- 高 60px；flex-shrink: 0 -->
  <div class="app-body">                    <!-- flex: 1；grid: 235px minmax(0, 1fr)；min-height: 0；overflow: hidden -->
    <aside class="app-sider">…</aside>      <!-- 宽 235px；菜单过长时自身滚动 -->
    <main class="app-content">              <!-- overflow-y: auto；内边距 14px；背景 #F7FBFF -->
      <section class="app-card">…</section> <!-- 页面内容：白卡片，8px 圆角 -->
    </main>
  </div>
</body>
```

各区域的落地细节如下。

顶栏（高 60px，固定在顶部）：

- 背景：底色 `#EBF4FE` + `header-bg.svg`（`no-repeat 50% 0 / 100.4167% 112.5%`，切图出血裁掉后内容区正好铺满）+ 下缘阴影 `0 4px 4px rgba(0,0,0,.03)`。
- 左起：徽标 41×37（`logo-icon.svg`，`-3.97px 0 / 121.03% 123.72%` 映射）、品牌字「方正小标宋 FZXiaoBiaoSong-B05」24px/400 `#333`（回退 STZhongsong / SimSun）、一级导航；右端：AI 助手、帮助、通知、用户（头像 + 用户名 + 下拉箭头）。
- 右端操作区自左至右四项：AI 助手、帮助、通知、用户。图标 18px、颜色 `rgba(0,0,0,.65)`；前三项各是一个 40×40 的悬停区（图标居中，圆角 6px），项间距 4px，悬停时底色 `rgba(245,245,245,.5)`、图标加深到 `rgba(0,0,0,.88)`。帮助用 `QuestionCircleOutlined`；通知用 `BellOutlined`，右上角带未读小圆点（antd `Badge` 的 `dot`：主色 4px 圆点加 2px 白边，用 Badge 组件 Token `dotSize: 4`、`badgeShadowSize: 2`）。AI 助手是四角星加右下角小实心星，下拉箭头是 45° 细线 chevron（16px 盒内宽 7.5 高 3.6、线宽 1），antd 没有这两个形状的图标（`OpenAIOutlined` 是花结标，`DownOutlined` 夹角更深），图形见预览站 `vendor/src/entry.js` 的 `SparkleIcon` / `CaretDownIcon`。用户项 = antd `Avatar`（32px 圆形，显示姓氏：主色 16px/500，底色 `rgba(22,119,255,.02)`，视觉上只见文字）+ 用户名（16px `rgba(0,0,0,.88)`）+ 下拉箭头，三者间距 10px，用户项左右内边距 12px。
- 一级导航：纯文字项（14px `#333`），不带图标；选中项主色文字 + 底部 2px 主色短下划线（`::after`，距底 9px、左右缩进 14px、圆角 2px），不得出现第二条（白色）底线。
- 导航容器必须撑满顶栏高度，下划线的 `bottom: 9px` 才会贴住顶栏下缘：外层导航与滚动容器都要 `align-self: stretch`，不要在容器上用 `align-items: center`；导航项 `align-self: stretch` + 内部 `align-items: center`。漏掉这一层时导航项只有文字盒的高度（约 22px），下划线落在文字中间，看起来像删除线。箭头按钮（22×22）单独 `align-self: center`。
- 导航超出可视宽度时溢出隐藏，两侧放 `‹` `›` 箭头按钮（22×22，`#4E5969`，hover 主色）：点击平滑滚动 240px，滚到头的一侧箭头隐藏；鼠标滚轮悬停在导航上时纵向滚动转为横向。
- 顶栏内容均为固定元素，不随主显示区滚动。

侧边菜单（宽 235px，固定）：

- 首页挂在一级导航下：顶栏「首页」直达首页内容，此时不渲染侧边菜单，主显示区通栏；侧边菜单只放当前业务模块的菜单，不把首页放进侧边菜单。首页内容按领域决定（数据管理放看板，审批放待办），首页的页面规则见 `home-page.md`。
- 侧边菜单按业务模块命名，与生成的领域功能树一致（如「正向衔接」「反向衔接」），不按单个页面命名；同一模块下的详情页从列表页进入，不单独占菜单项。
- 背景：底色 `#F2F7FD` + `layout-sider.svg`（`no-repeat left -12px bottom -14px / 112% 108%`）+ 右缘阴影 `0 4px 7.8px rgba(0,46,98,.21)`。
- 菜单项通栏（左右不留白，圆角 5px）：高 43px、项间距 6px（节距 49px）；图标 20×20 距左 31px；文字距左 59px（与图标间距 8px）。
- 文字 Inter 16px/500 `#4E5969`（`@font-face` 自托管上方 woff2）；hover 浅主色底 `rgba(12,118,240,.08)`。
- 选中态：通栏实色 `#0C76F0`、圆角 5px（Figma 标注值），白字白图标（不是浅蓝底 + 主色文字）。
- 不显示分组标签；不同页面使用不同语义图标（如表单页 `FormOutlined`、列表页 `TableOutlined`）。
- 暂无收起态，不要自行添加收起功能。

主显示区：

- 背景 `#F7FBFF`，四周内边距 14px（原 16px，用户 2026-12-04 按设计稿缩短 2px）；顶栏与侧边菜单固定，仅主显示区滚动。
- 页面内容放在白卡片里（圆角 8px，规格见 `form-page.md` / `list-page.md`），不要把内容裸放在页面底色上。
- 主显示区不渲染页面级大标题：当前位置由侧边菜单选中态表达，页内需要标题时由内容自行决定（如卡片标题、表单页的吸顶操作栏）。
