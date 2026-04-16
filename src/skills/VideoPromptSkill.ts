import { GlobalState, Skill } from "../types";

export class VideoPromptSkill extends Skill {
  public name = "VideoPromptSkill";

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    if (state.videoPrompts) return {};
    if (!state.story) throw new Error("Missing story chunks");

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.warn("Using mock video prompts generator...");
      return {
        videoPrompts: {
          scenes: state.story.chunks.map(chunk => ({
            chunk_number: chunk.chunk_number,
            video_prompt: "Use the provided image as the first frame. Gentle camera pan.",
            narration: "A short text"
          }))
        }
      };
    }

    const chunkList = state.story.chunks.map(c => 
      `Scene ${c.chunk_number}:\nScript: ${c.script}\nImage description: ${c.image_prompt}\nDuration: ${c.duration_seconds}s\n`
    ).join("\n");

    const promptText = `I have ${state.story.chunks.length} scenes. Write a video animation prompt and shortened narration for each.\n\n${chunkList}\n\nRespond in this EXACT JSON format:\n{\n  "scenes": [\n    {\n      "chunk_number": 1,\n      "video_prompt": "Use the provided image as the first frame. ...",\n      "narration": "shortened narration here"\n    }\n  ]\n}`;

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 2048,
        system: "You are an expert video prompt engineer and children's storybook narrator. You receive scene descriptions and their narration scripts. For each scene you do TWO things: 1) Write a video animation prompt for AI image-to-video generation (Kling style). 2) Rewrite the narration to be SHORTER — must take no more than 8 seconds to read aloud at a slow storytelling pace (roughly 15-18 words max). The video starts from the provided scene image. Rules for video_prompt: 1) Describe what MOVES and HOW — character gestures, facial expressions, wind, particles, camera pans/zooms. 2) Keep camera movements cinematic but gentle — slow zoom, slight pan, subtle dolly. 3) Match the mood of the narration. 4) Duration is 10 seconds per clip. 5) Start each prompt with 'Use the provided image as the first frame.' 6) No text in video. Rules for narration: 1) Keep the same story meaning but use fewer words. 2) Maximum 18 words per chunk. 3) Warm, magical tone for ages 3-7. 4) Must sound natural when read aloud. Respond ONLY valid JSON — no explanation, no markdown, no backticks.",
        messages: [{ role: "user", content: promptText }]
      })
    });

    if (!res.ok) throw new Error("Video Prompt generation failed");

    const json = await res.json() as any;
    const cleanText = json.content[0].text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return { videoPrompts: JSON.parse(cleanText) };
  }
}
