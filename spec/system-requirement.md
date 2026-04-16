项目名称：Create children’s AI story videos Pipeline - 完整实施方案。
核心目标：将一个名为“Create children’s AI story videos from drawings and auto-publish to YouTube with Blotato”的n8n工作流进行重构。
技术架构：将原有的单一工作流反推（重构）为“12个独立Skills + 1个编排器”的模块化架构。
技术栈：使用Bun运行时和TypeScript语言实现。
关键特性：支持断点续跑，这意味着任务在执行过程中如果中断，可以从断点处继续，而无需从头开始，提高了流程的稳定性和效率。