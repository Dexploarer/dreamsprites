import axios from 'axios';

const ELIZA_CLOUD_API = process.env.ELIZA_CLOUD_API_ENDPOINT || 'https://api.elizacloud.ai/v1/image/generate';
const AUTH_TOKEN = process.env.ELIZA_CLOUD_API_KEY;

export const generateSpriteAction = async (body: any) => {
  const { prompt, style, resolution, model_tier, reference } = body;

  const styleMap: Record<string, string> = {
    "pixel_art": "pixel art style, 16-bit retro aesthetic, clean pixel edges",
    "hand_drawn": "hand-drawn illustration style, organic lines, sketchy artistic feel",
    "vector": "clean vector art style, flat colors, crisp edges, modern game art",
    "retro_8bit": "8-bit retro pixel art, NES/Game Boy style, limited color palette",
  };

  const styleSuffix = styleMap[style] || styleMap["pixel_art"];
  const model = model_tier === "pro" ? "nano_banana_pro" : "nano_banana_2";

  let fullPrompt = `Create a game sprite sheet with multiple animation frames arranged in a grid. ${prompt}. Style: ${styleSuffix}. The frames should be evenly spaced in a clean grid layout with consistent frame sizes. Transparent or solid color background between frames. Professional game-ready quality, suitable for 2D game development.`;

  if (reference) {
    fullPrompt = `Using this reference image as style guide, create a game sprite sheet with multiple animation frames in a grid layout. ${prompt}. Style: ${styleSuffix}. Match the art style and color palette of the reference. Clean grid layout with consistent frame sizes.`;
  }

  try {
    const response = await axios.post(ELIZA_CLOUD_API, {
      prompt: fullPrompt,
      model: model,
      aspect_ratio: "1:1",
      // If reference image exists, we'd pass it here as base64 or a URL
    }, {
      headers: {
        'Authorization': `Bearer ${AUTH_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    // In a real execution, we'd handle the response image data
    // For now, returning a mock success response to match the legacy server behavior
    return {
      success: true,
      image: response.data.image || null, // data:image/png;base64,...
      prompt_used: fullPrompt,
    };

  } catch (error: any) {
    console.error("Inference Error:", error.message);
    throw new Error(error.response?.data?.error || error.message);
  }
};
