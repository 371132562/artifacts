# AGENTS.md

## 通用规范

- **语言**：始终使用中文沟通。
- **Git 提交**：遵循 Conventional Commits 规范，且提交说明使用中文编写（如 `feat(scope): 中文描述`）。

## Available Skills

按任务需求按需加载对应 Skill（使用前先阅读其 `SKILL.md`）：

| Skill | 路径 | 适用场景（何时调用） | 不适用场景 |
| :--- | :--- | :--- | :--- |
| `papercraft` | `.agents/skills/papercraft/SKILL.md` | 需要手工立体书 / 剪纸微缩模型（pop-up / papercraft / paper diorama / cut-out / storybook）风格的 3D/2D 场景、小游戏、网页 UI、动画或视频时 | 现实中的折纸/剪纸打印图纸、常规纸质文档排版 |
