import { GlobalState, Skill, CharacterImage } from "../types";

export class ImageGeneratorSkill extends Skill {
  public name: string;
  private mode: "characters" | "scenes";

  constructor(mode: "characters" | "scenes") {
    super();
    this.mode = mode;
    this.name = `ImageGeneratorSkill_${mode}`;
  }

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    const apiKey = process.env.GOOGLE_PALM_API_KEY;

    if (this.mode === "characters") {
      if (state.characterImages) return {};
      if (!state.characterPrompts || !state.drawingImageBase64) throw new Error("Missing character prompts or drawing image");

      const images: CharacterImage[] = [];
      for (const prompt of state.characterPrompts) {
        if (!apiKey) {
          images.push({ character_index: prompt.character_index, imageBase64: "mock_base64_char", mimetype: "image/png" });
          continue;
        }

        const payload = {
          contents: [{
            parts: [
              { text: prompt.prompt },
              { inline_data: { mime_type: state.drawingMimeType || "image/png", data: state.drawingImageBase64 } }
            ]
          }],
          generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: "16:9", imageSize: "1K" } }
        };

        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent?key=${apiKey}`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`ImageGen failed for character ${prompt.character_index}`);

        const json = await res.json() as any;
        const b64 = json.candidates[0].content.parts[0].inlineData.data;
        images.push({ character_index: prompt.character_index, imageBase64: b64, mimetype: "image/png" });
      }
      return { characterImages: images };

    } else {
      if (state.sceneImages) return {};
      if (!state.story || !state.downloadedCharacterImages) throw new Error("Missing story chunks or reference images");

      const sceneImages = [];
      for (const chunk of state.story.chunks) {
        if (!apiKey) {
          sceneImages.push({ chunk_number: chunk.chunk_number, imageBase64: "mock_base64_scene", mimetype: "image/png" });
          continue;
        }

        const parts: any[] = [{ text: chunk.image_prompt }];
        // Add references
        for (const charIdx of chunk.characters_used) {
          const charImg = state.downloadedCharacterImages.find(c => c.character_index === charIdx);
          if (charImg) {
            parts.push({ inline_data: { mime_type: charImg.mimetype, data: charImg.imageBase64 } });
          }
        }

        const payload = {
          contents: [{ parts }],
          generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: "16:9", imageSize: "1K" } }
        };

        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent?key=${apiKey}`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`Scene ImageGen failed for chunk ${chunk.chunk_number}`);

        const json = await res.json() as any;
        const b64 = json.candidates[0].content.parts[0].inlineData.data;
        sceneImages.push({ chunk_number: chunk.chunk_number, imageBase64: b64, mimetype: "image/png" });
      }
      return { sceneImages };
    }
  }
}
