export interface Character {
  character_index: number;
  character_name: string;
  character_desc: string;
}

export interface DrawingAnalysis {
  characters: { name: string; description: string }[];
  setting: string;
  mood: string;
}

export interface CharacterPrompt {
  character_index: number;
  character_name: string;
  prompt: string;
}

export interface CharacterImage {
  character_index: number;
  imageBase64: string;
  mimetype: string;
}

export interface CloudinaryUrl {
  index: number; // can be character_index or chunk_number based on context
  secure_url: string;
}

export interface StoryChunk {
  chunk_number: number;
  script: string;
  image_prompt: string;
  characters_used: number[];
  duration_seconds: number;
}

export interface Story {
  title: string;
  chunks: StoryChunk[];
}

export interface VideoPromptChunk {
  chunk_number: number;
  video_prompt: string;
  narration: string;
}

export interface VideoPromptOutput {
  scenes: VideoPromptChunk[];
}

export interface GlobalState {
  jobId: string;
  status: 'running' | 'completed' | 'failed';
  currentStepIndex: number;
  error?: string;
  
  // Step 0: Input
  drawingImageBase64?: string;
  drawingMimeType?: string;
  
  // Step 1: Drawing Analysis
  drawingAnalysis?: DrawingAnalysis;
  
  // Step 2: Character Prompts
  characterPrompts?: CharacterPrompt[];
  
  // Step 3: Character Images
  characterImages?: CharacterImage[];
  
  // Step 4: Storage (Characters)
  cloudinaryCharacterUrls?: CloudinaryUrl[];
  
  // Step 5: Story Generation
  story?: Story;
  
  // Step 6: Image Downloader
  downloadedCharacterImages?: CharacterImage[];
  
  // Step 7: Scene Images
  sceneImages?: { chunk_number: number; imageBase64: string; mimetype: string }[];
  
  // Step 8: Storage (Scenes)
  cloudinarySceneUrls?: CloudinaryUrl[];
  
  // Step 9: Video Prompts
  videoPrompts?: VideoPromptOutput;
  
  // Step 10: Video Generator
  videoClips?: { chunk_number: number; video_url: string }[];
  
  // Step 11: Audio Generator
  audioClips?: { chunk_number: number; audio_base64: string }[];
  
  // Step 12: Storage (Audio) -- note from n8n logic ElevenLabs outputs stream/file which is uploaded
  cloudinaryAudioUrls?: CloudinaryUrl[];
  
  // Step 13: Video Assembly
  assembledVideoUrl?: string;
  
  // Step 14: Metadata Generation
  metadata?: { video_title: string; video_description: string };
  
  // Step 15: Publishing
  publishedLinks?: { youtube?: string; tiktok?: string };
}

export abstract class Skill {
  public abstract name: string;
  public abstract execute(state: GlobalState): Promise<Partial<GlobalState>>;
}
