import { GlobalState, Skill } from "../types";

export class DrawingAnalyzerSkill extends Skill {
  public name = "DrawingAnalyzerSkill";

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    if (!state.drawingImageBase64) {
      throw new Error("Missing drawingImageBase64 in state");
    }

    if (state.drawingAnalysis) {
      console.log("Drawing analysis already exists, skipping...");
      return {}; // Already done
    }

    // Example logic using Google Gemini API directly
    const apiKey = process.env.GOOGLE_PALM_API_KEY;
    if (!apiKey) {
      console.warn("No GOOGLE_PALM_API_KEY provided. Using mock analysis.");
      return {
        drawingAnalysis: {
          characters: [{ name: "Blobby", description: "Blue blob with big eyes" }],
          setting: "A colorful magical forest",
          mood: "happy and adventurous",
        }
      };
    }

    const payload = {
      contents: [
        {
          parts: [
            { text: "You are an expert at understanding children's artwork. Analyze this drawing and extract ALL characters/creatures/people you see.\n\nFor each character give:\n- A fun simple name a child would use\n- Detailed visual description (colors, size, features, clothing, expression)\n\nAlso extract:\n- Setting (where is this?)\n- Mood (happy, adventurous, silly, etc.)\n\nRespond ONLY in this exact JSON format, no markdown, no backticks:\n{\"characters\": [{\"name\": \"...\", \"description\": \"...\"}], \"setting\": \"...\", \"mood\": \"...\"}" },
            {
              inline_data: {
                mime_type: state.drawingMimeType || "image/png",
                data: state.drawingImageBase64
              }
            }
          ]
        }
      ]
    };

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-preview:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`Drawing analysis failed: ${res.statusText}`);
    }

    const json = await res.json() as any;
    const textOutput = json.candidates[0].content.parts[0].text;
    const cleanText = textOutput.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    return { drawingAnalysis: JSON.parse(cleanText) };
  }
}
