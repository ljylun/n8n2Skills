# n8n2Skills Skill 说明

本文件是项目内的中文落地说明，配套可被 Claude 识别的技能文件：
- `.trae/skills/n8n-children-story-video-pipeline/SKILL.md`

## 项目目标
- 将 n8n 工作流「Create children’s AI story videos from drawings and auto-publish to YouTube with Blotato」重构为：
- `12` 个独立技能类
- `1` 个可断点续跑的编排器
- `TypeScript + Bun` 实现

## 当前代码中的 12 个技能类
1. `DrawingAnalyzerSkill`
2. `CharacterPromptSkill`
3. `ImageGeneratorSkill`
4. `StorageSkill`
5. `StoryGeneratorSkill`
6. `ImageDownloaderSkill`
7. `VideoPromptSkill`
8. `VideoGeneratorSkill`
9. `AudioGeneratorSkill`
10. `VideoAssemblySkill`
11. `MetadataGeneratorSkill`
12. `PublisherSkill`

## 推荐执行序列（允许复用技能类）
1. 分析绘画内容
2. 生成角色提示词
3. 生成角色图
4. 上传角色图
5. 生成故事分镜
6. 下载用到的角色图
7. 生成场景图
8. 上传场景图
9. 生成视频提示词
10. 生成视频分段
11. 生成旁白音频
12. 上传音频
13. 合成视频
14. 生成发布文案
15. 发布到平台

## 结构调整原则
- 以“技能类数量 = 12”为稳定边界，不要求“执行步骤 = 12”。
- 允许 `ImageGeneratorSkill`、`StorageSkill` 在不同阶段复用。
- 所有步骤只通过 `GlobalState` 交换数据，避免隐式依赖。
- 每步执行后写入状态，以支持中断恢复。

## 参考规范（Anthropic Skill）
- 使用 `SKILL.md` + YAML frontmatter（`name`、`description` 必填）。
- `description` 需明确“做什么 + 什么时候调用”。
- 目录名建议 kebab-case，避免空格/下划线/大写。

## 本次重构重点
- 新增标准技能文档：`.trae/skills/n8n-children-story-video-pipeline/SKILL.md`
- 调整编排装配结构，消除入口文件中的歧义注释。
- 修正编排步骤一致性（补齐音频上传步骤后再合成视频）。
