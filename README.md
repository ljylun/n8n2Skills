# n8n2Skills

将 n8n 工作流 **Create children’s AI story videos from drawings and auto-publish to YouTube with Blotato** 

source:https://n8n.io/workflows/14171-create-childrens-ai-story-videos-from-drawings-and-auto-publish-to-youtube-with-blotato/


当前有两份说明文档（根目录 skill.md + .trae/.../SKILL.md ），建议明确分工：前者面向项目成员，后者面向技能调用规范。


重构为：
- `12` 个独立 Skill 类
- `1` 个编排器（支持断点续跑）
- `TypeScript + Bun` 运行

## 项目结构

- `src/skills/`: 12 个技能类实现
- `src/orchestrator/`: 编排执行与状态持久化
- `src/pipeline.ts`: 技能链装配（可复用技能类）
- `src/index.ts`: 启动入口
- `spec/`: 原始需求与 n8n 工作流导出
- `jobs/<jobId>/state.json`: 每步断点状态

## 执行链路

当前默认执行顺序（15 个步骤，复用 12 个技能类）：

1. DrawingAnalyzerSkill
2. CharacterPromptSkill
3. ImageGeneratorSkill(`characters`)
4. StorageSkill(`characters`)
5. StoryGeneratorSkill
6. ImageDownloaderSkill
7. ImageGeneratorSkill(`scenes`)
8. StorageSkill(`scenes`)
9. VideoPromptSkill
10. VideoGeneratorSkill
11. AudioGeneratorSkill
12. StorageSkill(`audio`)
13. VideoAssemblySkill
14. MetadataGeneratorSkill
15. PublisherSkill

## 快速开始

1. 安装 [Bun](https://bun.sh/)
2. 安装依赖：

```bash
bun install
```

3. 复制环境变量模板并填写密钥：

```bash
cp .env.example .env
```

Windows PowerShell 可用：

```powershell
Copy-Item .env.example .env
```

4. 启动：

```bash
bun run src/index.ts
```

或开发模式：

```bash
bun run --watch src/index.ts
```

## 环境变量说明

`GOOGLE_PALM_API_KEY`
- 用于绘图分析与图片生成（Gemini）。

`ANTHROPIC_API_KEY`
- 用于角色提示词、故事、视频提示词、发布文案生成。

`ATLASCLOUD_API_KEY`
- 用于 AtlasCloud Kling 视频生成。

`ELEVENLABS_API_KEY`
- 用于 ElevenLabs 文本转语音。

`SHOTSTACK_API_KEY`
- 用于 Shotstack 最终视频合成。

`BLOTATO_API_KEY`
- 用于发布到 YouTube/TikTok（按当前代码逻辑）。

`CLOUDINARY_CLOUD_NAME`
- Cloudinary 云名称。

`CLOUDINARY_API_KEY`
- Cloudinary API Key（当前代码仅用于判断是否走 mock 分支）。

`CLOUDINARY_UPLOAD_PRESET`
- Cloudinary 上传预设（默认 `unsigned_preset`）。

## 断点续跑机制

- `StateManager` 会在每步成功后保存状态到 `jobs/<jobId>/state.json`。
- 同一 `jobId` 再次运行时会从 `currentStepIndex` 自动恢复。

## 无密钥运行（Mock 模式）

- 若未配置对应 API Key，多数技能会走 mock 逻辑，便于本地调试流程结构。
- 适合先验证编排与状态机，再接入真实服务。

## 相关文档

- 项目中文说明：`skill.md`
- Claude Skill 规范文件：`.trae/skills/n8n-children-story-video-pipeline/SKILL.md`
