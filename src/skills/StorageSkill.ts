import { GlobalState, Skill, CloudinaryUrl } from "../types";

export class StorageSkill extends Skill {
  public name: string;
  private mode: "characters" | "scenes" | "audio";

  constructor(mode: "characters" | "scenes" | "audio") {
    super();
    this.mode = mode;
    this.name = `StorageSkill_${mode}`;
  }

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    // Need cloudinary upload logic
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || "demo";
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET || "unsigned_preset";

    const uploadBase64 = async (b64: string, mime: string): Promise<string> => {
      if (!apiKey) return `https://res.cloudinary.com/demo/image/upload/mock_${Date.now()}.png`;
      const dataUri = `data:${mime};base64,${b64}`;
      const fd = new FormData();
      fd.append("file", dataUri);
      fd.append("upload_preset", uploadPreset);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
        method: "POST", body: fd
      });
      if (!res.ok) throw new Error("Cloudinary upload failed");
      const json = await res.json() as any;
      return json.secure_url;
    };

    if (this.mode === "characters") {
      if (state.cloudinaryCharacterUrls) return {};
      if (!state.characterImages) throw new Error("No character images to upload");
      
      const urls: CloudinaryUrl[] = [];
      for (const img of state.characterImages) {
        const url = await uploadBase64(img.imageBase64, img.mimetype);
        urls.push({ index: img.character_index, secure_url: url });
      }
      return { cloudinaryCharacterUrls: urls };
    } 
    else if (this.mode === "scenes") {
      if (state.cloudinarySceneUrls) return {};
      if (!state.sceneImages) throw new Error("No scene images to upload");

      const urls: CloudinaryUrl[] = [];
      for (const img of state.sceneImages) {
        const url = await uploadBase64(img.imageBase64, img.mimetype);
        urls.push({ index: img.chunk_number, secure_url: url });
      }
      return { cloudinarySceneUrls: urls };
    }
    else if (this.mode === "audio") {
      if (state.cloudinaryAudioUrls) return {};
      if (!state.audioClips) throw new Error("No audio clips to upload");

      const urls: CloudinaryUrl[] = [];
      for (const audio of state.audioClips) {
        const url = await uploadBase64(audio.audio_base64, "audio/mpeg");
        urls.push({ index: audio.chunk_number, secure_url: url });
      }
      return { cloudinaryAudioUrls: urls };
    }
    return {};
  }
}
