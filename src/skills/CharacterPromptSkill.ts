import { GlobalState, Skill, CharacterPrompt } from "../types";

export class CharacterPromptSkill extends Skill {
  public name = "CharacterPromptSkill";

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    if (!state.drawingAnalysis) {
      throw new Error("Missing drawingAnalysis in state");
    }

    if (state.characterPrompts) {
      console.log("Character prompts already exist, skipping...");
      return {};
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.warn("No ANTHROPIC_API_KEY provided. Using mock character prompts.");
      const mockPrompts = state.drawingAnalysis.characters.map((c, i) => ({
        character_index: i + 1,
        character_name: c.name,
        prompt: `Using the attached image as reference, create an animated cartoon version of ${c.name} - ${c.description}. Front-facing, full body, clean white background. Soft watercolor, rounded shapes, warm lighting, children's storybook animation, Pixar meets Eric Carle.`
      }));
      return { characterPrompts: mockPrompts };
    }

    const characters = state.drawingAnalysis.characters;
    let charList = characters.map((c, i) => `Character ${i + 1}: ${c.name} — ${c.description}`).join('\n\n');
    let jsonFormat = '{\n  "prompts": [\n    {\n      "character_index": 1,\n      "character_name": "...",\n      "prompt": "..."\n    }\n  ]\n}';

    const promptText = `I have ${characters.length} characters. Generate an image prompt for each.\n\n${charList}\n\nReturn EXACTLY ${characters.length} items in this JSON format:\n${jsonFormat}`;

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 1024,
        system: "You are an expert prompt engineer for AI image generation. You will receive characters from a child's drawing. Write a detailed image generation prompt for EACH character that will be sent to an image-to-image AI model along with the original drawing as reference. All characters must share the SAME art style so they belong in the same storybook. Rules: 1) Every prompt MUST start with 'Using the attached image as reference, create an animated cartoon version of...'. 2) Reference EXACT colors, features, clothing, proportions. 3) Every prompt includes 'front-facing, full body, clean white background'. 4) Style for ALL: 'soft watercolor, rounded shapes, warm lighting, children's storybook animation, Pixar meets Eric Carle'. 5) No text in image. 6) ONE character per prompt — isolate only that character from the drawing. 7) Respond ONLY valid JSON — no explanation, no markdown, no backticks.",
        messages: [{ role: "user", content: promptText }]
      })
    });

    if (!res.ok) {
      throw new Error(`CharacterPrompt generation failed: ${res.statusText}`);
    }

    const json = await res.json() as any;
    const textOutput = json.content[0].text;
    const cleanText = textOutput.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const result = JSON.parse(cleanText);

    return { characterPrompts: result.prompts };
  }
}
