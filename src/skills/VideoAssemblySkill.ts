import { GlobalState, Skill } from "../types";

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class VideoAssemblySkill extends Skill {
  public name = "VideoAssemblySkill";

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    if (state.assembledVideoUrl) return {};
    if (!state.story || !state.videoClips || !state.cloudinaryAudioUrls) {
      throw new Error("Missing inputs for Shotstack video assembly");
    }

    const apiKey = process.env.SHOTSTACK_API_KEY;
    if (!apiKey) {
      console.warn("Using mock video assembly...");
      return { assembledVideoUrl: "https://mock.url/final_assembled_video.mp4" };
    }

    let currentTime = 0;
    const videoClips = [];
    const audioClips = [];
    
    // According to n8n logic, it builds a timeline of sequential chunks
    for (const chunk of state.story.chunks) {
      const idx = chunk.chunk_number;
      const video = state.videoClips.find(v => v.chunk_number === idx)?.video_url;
      const audio = state.cloudinaryAudioUrls.find(a => a.index === idx)?.secure_url;

      if (!video || !audio) continue;

      videoClips.push({
        asset: { type: "video", src: video },
        start: currentTime,
        length: "auto"
      });

      audioClips.push({
        asset: { type: "audio", src: audio, volume: 1 },
        start: currentTime,
        length: "auto"
      });

      currentTime += chunk.duration_seconds;
    }

    const payload = {
      timeline: { tracks: [{ clips: videoClips }, { clips: audioClips }] },
      output: { format: "mp4", resolution: "hd" }
    };

    // 1. Submit Render
    const submitRes = await fetch("https://api.shotstack.io/edit/v1/render", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    if (!submitRes.ok) throw new Error("Shotstack render submission failed");
    
    const submitData = await submitRes.json() as any;
    const renderId = submitData.response.id;

    // 2. Poll Result
    let finalUrl = "";
    while (true) {
      await sleep(10000);
      const pollRes = await fetch(`https://api.shotstack.io/edit/v1/render/${renderId}`, {
        headers: { "x-api-key": apiKey }
      });
      const pollData = await pollRes.json() as any;
      const status = pollData.response.status;

      if (status === "done") {
        finalUrl = pollData.response.url;
        break;
      } else if (status === "failed") {
        throw new Error("Shotstack render failed");
      }
    }

    return { assembledVideoUrl: finalUrl };
  }
}
