# .agents/skills/pkuse-design-generator/tests/test_skill_structure.py
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).parents[1]
# 场景规则：references/scenes/ 下一个场景一个规则 md；同名模版 html 在 references/prototype/。没有 INDEX.md——场景索引、读法与优先级写在 SKILL.md 里
SCENE_NAMES = ("scene-frame", "scene-home", "scene-entry", "scene-display", "scene-report", "scene-stats")
SCENE_RULES = tuple(f"{scene}.md" for scene in SCENE_NAMES)
# DESIGN.md 的规范内容与 Ant Design 官方 design.md 保持一致：front-matter 的 Token 值与官方相同，之后是官方的九个
# 二级标题；只有 name、description 和正文里四句自我表述按 Pkuse Design 写。
# Pkuse 自己的规则不在里面：「DESIGN.md 内容和 Ant Design 官方保持一致，不一致的提取到 SKILL.md」
BASELINE_HEADINGS = [
    "## 概述",
    "## 色彩",
    "## 字体",
    "## 布局",
    "## 层级与深度",
    "## 形状",
    "## 组件",
    "## 对与错",
    "## 定制",
]
PKUSE_HEADINGS = ["## Pkuse 生成规则", "### 色彩", "### 必守规则", "### 组件使用约定"]
# 规则在 references/scenes/，模版页在 references/prototype/，同名对应；预览站另有一份给人看，内容只差资源路径
PREVIEW = ROOT.parents[2] / "docs" / "design-preview"
# 原型页统一放在当前项目的 docs/prototype/；设计规范仓库只提供规则、组件包和样式，不往里写原型（起始模板随 skill 打包）
PROTOTYPE = ROOT / "references" / "prototype"
SCENES = PREVIEW / "scenes"


class SkillStructureTest(unittest.TestCase):
    def test_skill_metadata_and_references(self) -> None:
        skill = (ROOT / "SKILL.md").read_text(encoding="utf-8")
        self.assertRegex(skill, r"(?m)^name: pkuse-design-generator$")
        self.assertIn("qiankun", skill.lower())
        self.assertIn("后台", skill)
        self.assertTrue((ROOT / "references/DESIGN.md").is_file())
        for name in SCENE_RULES:
            self.assertTrue((ROOT / "references/scenes" / name).is_file(), name)
        # references/scenes/ 只放场景规则：文件集合恰好等于场景清单，没有 prototype-page.md 这类非场景文件
        self.assertEqual(sorted(p.name for p in (ROOT / "references/scenes").glob("*.md")), sorted(SCENE_RULES))
        self.assertFalse(list((ROOT / "references/scenes").glob("*.html")))
        self.assertFalse((ROOT / "references/scenes/INDEX.md").exists())
        self.assertFalse((ROOT / "references/rule").exists())
        self.assertTrue((ROOT / "references/antd/llms-full-cn.txt").is_file())
        self.assertTrue((ROOT / "references/antd/llms-semantic-cn.md").is_file())
        self.assertTrue((ROOT / "references/antd/components/INDEX.md").is_file())
        self.assertTrue((ROOT / "references/antd/components/button.md").is_file())
        self.assertTrue((ROOT / "references/antd/components/table.md").is_file())
        self.assertGreaterEqual(len(list((ROOT / "references/antd/components").glob("*.md"))), 60)
        self.assertIn("components/INDEX.md", skill)
        self.assertIn("不要整份阅读", skill)
        # SKILL.md 定义边界和操作方法：场景规则的细节在 references/scenes/，这里只留指引和通用的 Pkuse 生成规则
        self.assertIn("references/scenes/", skill)
        self.assertNotIn("235px", skill)  # 页面规则的具体数值只出现在场景文件里，SKILL.md 不重复
        # 场景索引在 SKILL.md：每个场景文件都要列出，并写明读法与优先级
        for name in SCENE_RULES:
            self.assertIn(f"`{name}`", skill, name)
        self.assertIn("只读要做的场景对应的文件", skill)
        self.assertRegex(skill, r"场景规则覆盖.*Pkuse 生成规则覆盖 antd 基线")
        # 原型页统一放在当前项目的 docs/prototype/，旧位置不再出现
        self.assertIn("docs/prototype/", skill)
        self.assertNotIn("design-preview/prototypes", skill)
        # 原型页的组件包和样式随 skill 打包
        self.assertTrue((ROOT / "references/prototype/vendor/protable.js").is_file())
        self.assertTrue((ROOT / "references/prototype/assets/theme.css").is_file())

    def test_skill_holds_pkuse_rules(self) -> None:
        skill = (ROOT / "SKILL.md").read_text(encoding="utf-8")
        for heading in PKUSE_HEADINGS:
            self.assertEqual(skill.count(f"\n{heading}\n"), 1, heading)  # 每个标题恰好一次
        # 从 DESIGN.md 提取出来的 Pkuse 规则都留在这里（每组抽一条关键表述）
        for phrase in (
            "Pkuse Design 是北大软件的企业级 React UI 设计系统",
            "品牌主色固定为 Ant Design 默认蓝 `#1677FF`",
            "不能当品牌色、顶栏、侧栏、页面底色或主按钮",
            "`App.useApp()`",
            '虚线按钮用 `variant="dashed"`',
            "语义槽 `classNames` / `styles`",
            "`optionFilterProp`",
            "校验失败定位到字段，保留已输入内容",
            "列表主界面用表格",
            "`references/scenes/scene-frame.md`「应用框架」",
            "空数据保留查询区",
        ):
            self.assertIn(phrase, skill)

    def test_design_spec_mirrors_official_ant_design(self) -> None:
        design = (ROOT / "references/DESIGN.md").read_text(encoding="utf-8")
        header, front_matter, body = design.split("---\n", 2)
        self.assertIn("Source / Translation of: https://ant.design/design.md", header)
        # 身份表述按 Pkuse Design：name / description 不写 Ant Design 或蚂蚁集团
        self.assertIn("\nname: Pkuse Design\n", front_matter)
        self.assertIn("北大软件的企业级", front_matter)
        self.assertNotIn("蚂蚁集团", design)
        self.assertNotIn("\nname: Ant Design\n", design)
        self.assertIn("#1677FF", design)
        # 标题恰好是官方的九个二级标题，按整行匹配：没有外层包装，也没有一级标题
        headings = [l for l in design.splitlines() if l.startswith("#")]
        self.assertEqual(headings, BASELINE_HEADINGS)
        for phrase in ("Natural", "概述", "层级与深度", "定制"):
            self.assertIn(phrase, body)
        # 正文里按 Pkuse Design 表述的只有四句：概述开头两段、色彩的无障碍说明、层级与深度的第一句；
        # 其余正文与官方逐段对应，讲到上游库的地方仍写 Ant Design
        identity_lines = [l for l in body.splitlines() if "Pkuse" in l]
        for prefix in (
            "本文描述 **Pkuse Design** 的默认浅色主题。系统基于 Ant Design v6",
            "Pkuse Design 是北大软件基于 Ant Design 建立的企业级设计系统",
            "无障碍说明：本文记录的是 Pkuse Design 的默认视觉 Token。",
            "Pkuse Design 是 **flat-first（扁平优先）**。",
        ):
            self.assertEqual(sum(1 for l in identity_lines if l.startswith(prefix)), 1, prefix)
        self.assertEqual(len(identity_lines), 4)
        self.assertNotIn("北大软件", body.split("## 色彩", 1)[1])
        # 正文里没有读法或导航——这些都在 SKILL.md
        for phrase in ("不要整份阅读", "design-preview/index.html", "references/components/"):
            self.assertNotIn(phrase, body)
        self.assertNotIn("ant-design-v6.md", design)  # 英文原文快照已移除
        self.assertFalse((ROOT / "references/ant-design-v6.md").exists())
        # 各场景文件：只有一个一级标题，没有四级以上标题
        for name in SCENE_RULES:
            lines = (ROOT / "references/scenes" / name).read_text(encoding="utf-8").splitlines()
            hs = [l for l in lines if l.startswith("#")]
            self.assertEqual(sum(1 for l in hs if l.startswith("# ")), 1, name)
            self.assertFalse(any(l.startswith("####") for l in hs), name)
        # 通用规则在 SKILL.md：场景文件不再把读者指向 DESIGN.md 的 Pkuse 规则
        for name in SCENE_RULES:
            self.assertNotIn("../DESIGN.md", (ROOT / "references/scenes" / name).read_text(encoding="utf-8"), name)
        # 新增 / 编辑是独立页面
        self.assertIn("新增 / 编辑是独立页面", (ROOT / "references/scenes/scene-display.md").read_text(encoding="utf-8"))

    def test_each_template_page_pairs_with_one_case_file(self) -> None:
        # 规则在 references/scenes/，模版页在 references/prototype/，同名对应；规则头部指向模版页
        for scene in SCENE_NAMES:
            rule = (ROOT / "references/scenes" / f"{scene}.md").read_text(encoding="utf-8")
            self.assertIn(f"references/prototype/{scene}.html", rule, scene)
            self.assertTrue((ROOT / "references/prototype" / f"{scene}.html").is_file(), scene)

    @unittest.skipUnless((PREVIEW / "assets/layout.js").is_file(), "预览站不在本仓库时跳过")
    def test_preview_template_pages_match_skill(self) -> None:
        # 预览站的「页面模版」导航列着六页（给人看的那份）；skill 里的副本只差资源路径和缓存版本号
        nav_text = (PREVIEW / "assets/layout.js").read_text(encoding="utf-8")
        block = re.search(r"\['scenes', '页面模版', \[(.*?)\]\]", nav_text, re.S)
        self.assertIsNotNone(block)
        listed = [f"{page_id}.html" for page_id in re.findall(r"\['(?:scenes/)?([a-z0-9-]+)',", block.group(1))]
        self.assertCountEqual(listed, [f"{scene}.html" for scene in SCENE_NAMES])
        self.assertFalse((SCENES / "index.html").exists())

        def normalize(text: str) -> str:
            text = re.sub(r"\?v=\d+", "", text)
            return re.sub(r"(?:\.\./)+(?=assets/|vendor/)", "", text)

        for scene in SCENE_NAMES:
            preview_html = (SCENES / f"{scene}.html").read_text(encoding="utf-8")
            skill_html = (ROOT / "references/prototype" / f"{scene}.html").read_text(encoding="utf-8")
            self.assertEqual(normalize(skill_html), normalize(preview_html), scene)

    def test_component_files_drop_abstract_dom_and_keep_when_to_use(self) -> None:
        button = (ROOT / "references/antd/components/button.md").read_text(encoding="utf-8")
        self.assertIn("何时使用", button)
        self.assertIn("一个操作区域只能有一个主按钮", button)
        self.assertIn("语义槽", button)
        self.assertNotIn("Abstract DOM", button)
        for path in (ROOT / "references/antd/components").glob("*.md"):
            text = path.read_text(encoding="utf-8")
            self.assertNotIn("Abstract DOM Structure", text, path.name)
            # 组件文件只保留 antd 官方内容：Pkuse 的用法约定统一放在 SKILL.md 的「组件使用约定」
            self.assertNotIn("## PKUSE", text, path.name)
            self.assertNotIn("references/scenes/", text, path.name)
        # 组件索引把读者指向 Pkuse 规则的位置（SKILL.md），而不是场景文件、DESIGN.md 或已删除的 rule/global.md
        components_index = (ROOT / "references/antd/components/INDEX.md").read_text(encoding="utf-8")
        self.assertIn("SKILL.md", components_index)
        self.assertIn("组件使用约定", components_index)
        self.assertNotIn("rule/global.md", components_index)
        self.assertNotIn("references/DESIGN.md", components_index)

    @unittest.skipUnless((PREVIEW / "vendor/protable.js").is_file(), "预览站不在本仓库时跳过")
    def test_prototype_template_and_kit(self) -> None:
        # 起始模板、组件包和样式随 skill 打包；预览站那份是源，skill 里的副本必须一致
        template = PROTOTYPE / "_template.html"
        self.assertTrue(template.is_file())
        # 模板里的相对路径按原型页所在项目写，复制后不用改
        text = template.read_text(encoding="utf-8")
        for ref in ("../vendor/protable.js", "../assets/theme.css"):
            self.assertIn(ref, text)
        # 组件包和样式副本与预览站逐字节一致（忽略本地工具状态）
        self.assertEqual((PROTOTYPE / "vendor/protable.js").read_bytes(), (PREVIEW / "vendor/protable.js").read_bytes())
        for path in sorted((PREVIEW / "assets").rglob("*")):
            rel = path.relative_to(PREVIEW / "assets")
            if not path.is_file() or any(part.startswith(".") for part in rel.parts):
                continue
            copy = PROTOTYPE / "assets" / rel
            self.assertTrue(copy.is_file(), rel)
            self.assertEqual(copy.read_bytes(), path.read_bytes(), rel)
        entry = (PREVIEW / "vendor/src/entry.js").read_text(encoding="utf-8")
        self.assertIn("window.pk = {", entry)
        self.assertFalse((PREVIEW / "prototypes").exists())  # 预览站里的旧位置已撤
        # SKILL.md 指向 skill 里的起始模板和组件包
        self.assertIn("references/prototype/", (ROOT / "SKILL.md").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
