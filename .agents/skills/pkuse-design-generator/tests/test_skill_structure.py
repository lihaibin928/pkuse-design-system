# .agents/skills/pkuse-design-generator/tests/test_skill_structure.py
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).parents[1]
# 场景规则：case/ 下一个场景一个文件。没有 INDEX.md——入口与优先级写在 DESIGN.md 里（用户 2026-12-04 定的结构）
CASE_FILES = ("app-frame.md", "form-page.md", "list-page.md", "static-page.md")


class SkillStructureTest(unittest.TestCase):
    def test_skill_metadata_and_references(self) -> None:
        skill = (ROOT / "SKILL.md").read_text(encoding="utf-8")
        self.assertRegex(skill, r"(?m)^name: pkuse-design-generator$")
        self.assertIn("qiankun", skill.lower())
        self.assertIn("后台", skill)
        self.assertTrue((ROOT / "references/DESIGN.md").is_file())
        for name in CASE_FILES:
            self.assertTrue((ROOT / "references/case" / name).is_file(), name)
        self.assertFalse((ROOT / "references/case/INDEX.md").exists())
        self.assertFalse((ROOT / "references/rule").exists())
        self.assertTrue((ROOT / "references/antd/llms-full-cn.txt").is_file())
        self.assertTrue((ROOT / "references/antd/llms-semantic-cn.md").is_file())
        self.assertTrue((ROOT / "references/antd/components/INDEX.md").is_file())
        self.assertTrue((ROOT / "references/antd/components/button.md").is_file())
        self.assertTrue((ROOT / "references/antd/components/table.md").is_file())
        self.assertGreaterEqual(len(list((ROOT / "references/antd/components").glob("*.md"))), 60)
        self.assertIn("components/INDEX.md", skill)
        self.assertIn("不要整份阅读", skill)
        # SKILL.md 只定义边界和操作方法：场景规则的细节在 references/case/ 与 DESIGN.md，这里只留指引
        self.assertIn("references/case/", skill)
        self.assertNotIn("235px", skill)  # 页面规则的具体数值只出现在规则文件里，SKILL.md 不重复
        # 场景索引在 SKILL.md（用户 2026-12-04 定的结构）：每个场景文件都要列出，并写明读法与优先级
        for name in CASE_FILES:
            self.assertIn(f"`{name}`", skill, name)
        self.assertIn("只读要做的场景对应的文件", skill)
        self.assertRegex(skill, r"场景规则覆盖.*通用规则覆盖 antd 基线")

    def test_design_spec_merges_overlay_and_baseline(self) -> None:
        design = (ROOT / "references/DESIGN.md").read_text(encoding="utf-8")
        # 英文原文快照 ant-design-v6.md 已移除：来源与基线内容都只在 DESIGN.md 里，文档不得再引用该文件
        self.assertIn("https://ant.design/design.md", design)
        self.assertIn("Natural", design)
        self.assertNotIn("ant-design-v6.md", design)
        self.assertFalse((ROOT / "references/ant-design-v6.md").exists())
        self.assertIn("#1677FF", design)
        self.assertIn("概述", design)
        # 组件索引的指向在 SKILL.md（见上一个测试）；DESIGN.md 不再放导航，也不得用旧的 references/components/ 路径
        self.assertNotIn("references/components/", design)
        # DESIGN.md 只放设计内容：Token + Pkuse 通用规则 + antd 基线。标题按整行匹配
        headings = [l for l in design.splitlines() if l.startswith("#")]
        self.assertEqual(
            headings[:6],
            [
                "# Pkuse Design 设计规范",
                "## Pkuse 生成规则",
                "### 色彩",
                "### 必守规则",
                "### 组件使用约定（Pkuse 叠加）",
                "## Ant Design v6 基线规范",
            ],
        )
        self.assertNotIn("页面模版与布局规范（Pkuse 叠加）", design)
        # 场景索引、读法和参考资料的导航都只在 SKILL.md（用户 2026-12-04：DESIGN.md 可以纯粹点）
        self.assertNotIn("### 场景（case/）", design)
        for phrase in ("不要整份阅读", "design-preview/index.html", "读法："):
            self.assertNotIn(phrase, design)
        # 各场景文件：只有一个一级标题，没有四级以上标题
        for name in CASE_FILES:
            lines = (ROOT / "references/case" / name).read_text(encoding="utf-8").splitlines()
            hs = [l for l in lines if l.startswith("#")]
            self.assertEqual(sum(1 for l in hs if l.startswith("# ")), 1, name)
            self.assertFalse(any(l.startswith("####") for l in hs), name)
        # 用户 2026-12-04 确认：新增 / 编辑是独立页面
        self.assertIn("新增 / 编辑是独立页面", (ROOT / "references/case/list-page.md").read_text(encoding="utf-8"))

    def test_component_files_drop_abstract_dom_and_keep_when_to_use(self) -> None:
        button = (ROOT / "references/antd/components/button.md").read_text(encoding="utf-8")
        self.assertIn("何时使用", button)
        self.assertIn("一个操作区域只能有一个主按钮", button)
        self.assertIn("语义槽", button)
        self.assertNotIn("Abstract DOM", button)
        for path in (ROOT / "references/antd/components").glob("*.md"):
            text = path.read_text(encoding="utf-8")
            self.assertNotIn("Abstract DOM Structure", text, path.name)
            # 组件文件只保留 antd 官方内容：Pkuse 的用法约定统一放在 DESIGN.md 的「组件使用约定」
            self.assertNotIn("## PKUSE", text, path.name)
            self.assertNotIn("references/case/", text, path.name)
        # 组件索引把读者指向 Pkuse 规则的位置（DESIGN.md），而不是场景文件或已删除的 rule/global.md
        components_index = (ROOT / "references/antd/components/INDEX.md").read_text(encoding="utf-8")
        self.assertIn("references/DESIGN.md", components_index)
        self.assertIn("组件使用约定", components_index)
        self.assertNotIn("rule/global.md", components_index)


if __name__ == "__main__":
    unittest.main()
