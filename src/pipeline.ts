import { Skill } from "./types";
import { DrawingAnalyzerSkill } from "./skills/DrawingAnalyzerSkill";
import { CharacterPromptSkill } from "./skills/CharacterPromptSkill";
import { ImageGeneratorSkill } from "./skills/ImageGeneratorSkill";
import { StorageSkill } from "./skills/StorageSkill";
import { StoryGeneratorSkill } from "./skills/StoryGeneratorSkill";
import { ImageDownloaderSkill } from "./skills/ImageDownloaderSkill";
import { VideoPromptSkill } from "./skills/VideoPromptSkill";
import { VideoGeneratorSkill } from "./skills/VideoGeneratorSkill";
import { AudioGeneratorSkill } from "./skills/AudioGeneratorSkill";
import { VideoAssemblySkill } from "./skills/VideoAssemblySkill";
import { MetadataGeneratorSkill } from "./skills/MetadataGeneratorSkill";
import { PublisherSkill } from "./skills/PublisherSkill";

// 12 skill classes; execution can reuse generic classes in multiple steps.
export function buildPipelineSkills(): Skill[] {
  return [
    new DrawingAnalyzerSkill(),
    new CharacterPromptSkill(),
    new ImageGeneratorSkill("characters"),
    new StorageSkill("characters"),
    new StoryGeneratorSkill(),
    new ImageDownloaderSkill(),
    new ImageGeneratorSkill("scenes"),
    new StorageSkill("scenes"),
    new VideoPromptSkill(),
    new VideoGeneratorSkill(),
    new AudioGeneratorSkill(),
    new StorageSkill("audio"),
    new VideoAssemblySkill(),
    new MetadataGeneratorSkill(),
    new PublisherSkill(),
  ];
}
