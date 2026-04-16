import { GlobalState, Skill, CharacterImage } from "../types";

export class ImageDownloaderSkill extends Skill {
  public name = "ImageDownloaderSkill";

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    if (state.downloadedCharacterImages) return {};
    if (!state.story || !state.cloudinaryCharacterUrls) {
      throw new Error("Missing story chunks or cloudinary character URLs");
    }

    // Determine which characters are actually used in the story chunks
    const usedIndices = new Set<number>();
    for (const chunk of state.story.chunks) {
      for (const charIdx of chunk.characters_used) {
        usedIndices.add(charIdx);
      }
    }

    const downloaded: CharacterImage[] = [];
    for (const idx of usedIndices) {
      const url = state.cloudinaryCharacterUrls.find(u => u.index === idx)?.secure_url;
      if (!url) continue;

      if (url.includes("mock_")) {
        downloaded.push({ character_index: idx, imageBase64: "mock_downloaded_base64", mimetype: "image/png" });
        continue;
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to download image for character ${idx}`);
      const arrayBuffer = await res.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const b64 = buffer.toString('base64');
      const mime = res.headers.get("content-type") || "image/png";

      downloaded.push({ character_index: idx, imageBase64: b64, mimetype: mime });
    }

    return { downloadedCharacterImages: downloaded };
  }
}
