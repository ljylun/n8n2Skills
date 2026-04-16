import { GlobalState, Skill } from "../types";

export class StoryGeneratorSkill extends Skill {
  public name = "StoryGeneratorSkill";

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    if (state.story) return {};
    if (!state.drawingAnalysis || !state.cloudinaryCharacterUrls) {
      throw new Error("Missing drawing analysis or character URLs");
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.warn("Using mock story generator...");
      return {
        story: {
          title: "The Blobby Adventure",
          chunks: [{ chunk_number: 1, script: "Once upon a time...", image_prompt: "Using the attached character images as reference, create a scene showing Blobby in a forest.", characters_used: [1], duration_seconds: 10 }]
        }
      };
    }

    // Map character index to URLs
    const charList = state.drawingAnalysis.characters.map((c, i) => {
      const idx = i + 1;
      const url = state.cloudinaryCharacterUrls!.find(u => u.index === idx)?.secure_url || "";
      return `${c.name} (image: ${url})`;
    }).join("\n");

    const promptText = `Write a children's story using these ${state.drawingAnalysis.characters.length} characters:\n\n${charList}\n\nRespond in this EXACT JSON format:\n{\n  "title": "...",\n  "chunks": [\n    {\n      "chunk_number": 1,\n      "script": "narration text here",\n      "image_prompt": "Using the attached character images as reference, create a scene showing...",\n      "characters_used": [1],\n      "duration_seconds": 10\n    }\n  ]\n}`;

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 2048,
        system: "You are a beloved children's storybook author and visual director. You write short, magical stories for ages 3-7. You will receive characters from a child's drawing. Write a story in chunks. Each chunk is about 10 seconds of narration (2-3 sentences). For each chunk you also write a detailed image generation prompt for the scene illustration. Rules: 1) Use the EXACT character names provided in the narration. 2) Each chunk specifies which characters appear by their index number. 3) Story has a beginning, a small adventure, a resolution, and a warm ending. 4) Language is simple, warm, magical — sensory details, sounds, colors, feelings. 5) Keep it to 4-6 chunks total. 6) Each image_prompt MUST start with 'Using the attached character images as reference, create a scene showing...' 7) Image style for ALL: 'soft watercolor, rounded shapes, warm lighting, children's storybook animation, Pixar meets Eric Carle'. 8) Include scene setting, character poses, expressions, actions, and mood in each image_prompt. 9) duration_seconds should match how long the narration takes to read aloud slowly. 10) Respond ONLY valid JSON — no explanation, no markdown, no backticks.",
        messages: [{ role: "user", content: promptText }]
      })
    });

    if (!res.ok) throw new Error("Story generation failed");

    const json = await res.json() as any;
    const cleanText = json.content[0].text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return { story: JSON.parse(cleanText) };
  }
}
