import { GlobalState, Skill } from "../types";

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class VideoGeneratorSkill extends Skill {
  public name = "VideoGeneratorSkill";

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    if (state.videoClips) return {};
    if (!state.videoPrompts || !state.story || !state.cloudinarySceneUrls) {
      throw new Error("Missing prerequisites for video generation");
    }

    const apiKey = process.env.ATLASCLOUD_API_KEY;
    if (!apiKey) {
      console.warn("Using mock video generator...");
      return {
        videoClips: state.videoPrompts.scenes.map(s => ({
          chunk_number: s.chunk_number,
          video_url: `https://mock.url/video_chunk_${s.chunk_number}.mp4`
        }))
      };
    }

    const videoClips = [];
    for (const chunk of state.story.chunks) {
      const idx = chunk.chunk_number;
      const promptData = state.videoPrompts.scenes.find(s => s.chunk_number === idx);
      const sceneUrl = state.cloudinarySceneUrls.find(s => s.index === idx)?.secure_url;
      const nextSceneUrl = state.cloudinarySceneUrls.find(s => s.index === idx + 1)?.secure_url;

      if (!promptData || !sceneUrl) continue;

      const payload = {
        model: "kwaivgi/kling-v3.0-pro/image-to-video",
        cfg_scale: 0.5,
        duration: chunk.duration_seconds,
        image: sceneUrl,
        ...(nextSceneUrl && { end_image: nextSceneUrl }),
        prompt: promptData.video_prompt,
        negative_prompt: "talking, speaking, mouth movement, lip sync, dialogue, voice, speech",
        sound: true
      };

      // 1. Submit job
      const submitRes = await fetch("https://api.atlascloud.ai/api/v1/model/generateVideo", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      if (!submitRes.ok) throw new Error(`Video job submission failed for chunk ${idx}`);
      const submitData = await submitRes.json() as any;
      const jobId = submitData.data.id;

      // 2. Poll
      let videoUrl = "";
      while (true) {
        await sleep(10000); // 10 seconds
        const pollRes = await fetch(`https://api.atlascloud.ai/api/v1/model/prediction/${jobId}`, {
          headers: { "Authorization": `Bearer ${apiKey}` }
        });
        const pollData = await pollRes.json() as any;
        
        if (pollData.data.status === "completed") {
          videoUrl = pollData.data.outputs[0];
          break;
        } else if (pollData.data.status === "failed") {
          throw new Error(`Video generation failed for chunk ${idx}`);
        }
      }

      videoClips.push({ chunk_number: idx, video_url: videoUrl });
    }

    return { videoClips };
  }
}
