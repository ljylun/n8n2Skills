import { GlobalState, Skill } from "../types";

export class MetadataGeneratorSkill extends Skill {
  public name = "MetadataGeneratorSkill";

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    if (state.metadata) return {};
    if (!state.story) throw new Error("Missing story data for metadata generation");

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.warn("Using mock metadata generation...");
      return {
        metadata: {
          video_title: "The Blobby Adventure!",
          video_description: "Watch Blobby in a colorful magical forest. #story #blobby"
        }
      };
    }

    const title = state.story.title;
    const scripts = state.story.chunks.map(s => `Scene ${s.chunk_number}: ${s.script}`).join('\n');

    const promptText = `Story title: ${title}\n\nScene scripts:\n${scripts}\n\nGenerate a video title and description.`;
    
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 1024,
        system: "You are a creative content writer. You receive a story title and scene scripts from an AI-generated video. Based on the content, tone, and characters, write a fitting video title and description. Rules: 1) Title should capture the essence of the story and be engaging. Max 60 characters. 2) Description should be 2-3 sentences that make people want to watch. Match the tone of the story. 3) Include 3-5 relevant hashtags at the end. 4) Respond ONLY valid JSON — no explanation, no markdown, no backticks. Format: {\"video_title\": \"...\", \"video_description\": \"...\"}",
        messages: [{ role: "user", content: promptText }]
      })
    });

    if (!res.ok) throw new Error("Metadata generation failed");

    const json = await res.json() as any;
    const cleanText = json.content[0].text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return { metadata: JSON.parse(cleanText) };
  }
}
