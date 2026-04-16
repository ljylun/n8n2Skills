---
name: "n8n-children-story-video-pipeline"
description: "Builds and refactors a modular 12-skill TypeScript pipeline from n8n workflows. Invoke when converting long n8n JSON flows into resumable orchestrated skills."
---

# n8n Children Story Video Pipeline Skill

## Purpose
This skill converts a large n8n workflow into a modular, resumable `TypeScript + Bun` skill pipeline with:
- `12` independent skill classes
- `1` orchestrator for step execution and checkpoint recovery
- clear state transitions and restart behavior

## When To Invoke
Invoke this skill when the user asks to:
- reverse-engineer n8n workflow JSON into code modules
- split one large automation flow into multiple reusable skills
- add checkpoint/resume support to long AI media workflows
- standardize prompts, payloads, and cross-service handoffs
- generate or refactor `SKILL.md`-style project guidance

## Inputs Expected
- n8n workflow export JSON (single or split by parts)
- project requirements/spec docs
- existing codebase (if refactoring in place)
- expected skill boundaries and runtime constraints

## Output Contract
Produce all of the following:
- a validated 12-skill pipeline design
- orchestrator step list mapped to concrete skill classes
- updated code structure with deterministic step order
- `SKILL.md` documentation for future reuse
- migration notes for credentials and external APIs

## Recommended Process
1. Read all specs and workflow JSON first.
2. Derive canonical domain state (`GlobalState`) and step dependencies.
3. Map workflow blocks into independent skill classes.
4. Build explicit orchestrator step order with no hidden side effects.
5. Add checkpoint persistence after each step.
6. Document invocation rules, assumptions, and API prerequisites.
7. Validate structure with type checks/diagnostics.

## Pipeline Blueprint (12 Skill Classes)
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

## Typical Execution Steps (Can Reuse Classes)
1. Analyze drawing
2. Generate character prompts
3. Generate character images
4. Upload character images
5. Generate story chunks
6. Download used character images
7. Generate scene images
8. Upload scene images
9. Generate video prompts
10. Generate video clips
11. Generate narration audio
12. Upload narration audio
13. Assemble final video
14. Generate publish metadata
15. Publish result

## Validation Checklist
- `GlobalState` fields cover every inter-step dependency.
- No step reads data that previous steps do not guarantee.
- Storage mode and media type mapping are explicit (`characters/scenes/audio`).
- Orchestrator step count matches actual assembled step list.
- Every external API call has mock fallback or error handling path.

## Example Use
User request:
"Read this n8n workflow export, split it into 12 independent skills, and add resume support."

Expected behavior:
- parse workflow blocks into domain skills
- reassemble execution order in orchestrator
- write/update `SKILL.md` and implementation files
- verify diagnostics before completion
