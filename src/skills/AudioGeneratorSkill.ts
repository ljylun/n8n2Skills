import { GlobalState, Skill } from "../types";

export class AudioGeneratorSkill extends Skill {
  public name = "AudioGeneratorSkill";

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    if (state.audioClips) return {};
    if (!state.videoPrompts) throw new Error("Missing videoPrompts (narrations)");

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      console.warn("Using mock audio generator...");
      return {
        audioClips: state.videoPrompts.scenes.map(s => ({
          chunk_number: s.chunk_number,
          audio_base64: "mock_base64_audio"
        }))
      };
    }

    const audioClips = [];
    const voiceId = "onwK4e9ZLuTAKqWW03F9";
    for (const scene of state.videoPrompts.scenes) {
      const payload = {
        text: scene.narration,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.6,
          similarity_boost: 0.75,
          style: 0.7,
          use_speaker_boost: true
        }
      };

      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`Audio generation failed for chunk ${scene.chunk_number}`);
      
      const arrayBuffer = await res.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const b64 = buffer.toString('base64');

      audioClips.push({ chunk_number: scene.chunk_number, audio_base64: b64 });
    }

    return { audioClips };
  }
}
