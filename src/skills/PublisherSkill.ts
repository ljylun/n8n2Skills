import { GlobalState, Skill } from "../types";

export class PublisherSkill extends Skill {
  public name = "PublisherSkill";

  async execute(state: GlobalState): Promise<Partial<GlobalState>> {
    if (state.publishedLinks) return {};
    if (!state.metadata || !state.assembledVideoUrl) {
      throw new Error("Missing metadata or assembled video url for publishing");
    }

    const accountIdArray = ["30379", "8047"]; // From original n8n JSON
    const apiKey = process.env.BLOTATO_API_KEY;

    if (!apiKey) {
      console.warn("Using mock Publisher...");
      return {
        publishedLinks: {
          youtube: "https://youtube.com/watch?v=mock",
          tiktok: "https://tiktok.com/@drfiras/video/mock"
        }
      };
    }

    // Publish to YouTube
    const ytPayload = {
      platform: "youtube",
      accountId: accountIdArray[0],
      postContentText: state.metadata.video_description,
      postContentMediaUrls: [state.assembledVideoUrl],
      postCreateYoutubeOptionTitle: state.metadata.video_title,
      postCreateYoutubeOptionMadeForKids: true,
      postCreateYoutubeOptionShouldNotifySubscribers: false
    };

    const resYt = await fetch("https://backend.blotato.com/v2/posts", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(ytPayload)
    });

    if (!resYt.ok) throw new Error("YouTube publish failed");
    
    // TikTok as well (optional, based on user config)
    const ttPayload = {
      platform: "tiktok",
      accountId: accountIdArray[1],
      postContentText: state.metadata.video_title,
      postContentMediaUrls: [state.assembledVideoUrl],
      postCreateTiktokOptionPrivacyLevel: "SELF_ONLY"
    };

    const resTt = await fetch("https://backend.blotato.com/v2/posts", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(ttPayload)
    });

    if (!resTt.ok) console.warn("TikTok publish failed, but continuing...");

    return {
      publishedLinks: {
        youtube: "https://youtube.com/watch?v=real_mock_based_on_api_response",
        tiktok: "https://tiktok.com/@user/video/real_mock_based_on_api_response"
      }
    };
  }
}
