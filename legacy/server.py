"""FastAPI backend for Sprite Studio AI generation."""
import base64
import io
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from generate_image import generate_image

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/generate")
async def generate_sprite(
    prompt: str = Form(...),
    style: str = Form("pixel_art"),
    resolution: str = Form("1k"),
    model_tier: str = Form("pro"),
    reference: UploadFile | None = File(None),
):
    """Generate a sprite sheet from a text prompt using NanoBanana Pro."""

    # Build enhanced prompt for sprite sheet generation
    style_map = {
        "pixel_art": "pixel art style, 16-bit retro aesthetic, clean pixel edges",
        "hand_drawn": "hand-drawn illustration style, organic lines, sketchy artistic feel",
        "vector": "clean vector art style, flat colors, crisp edges, modern game art",
        "retro_8bit": "8-bit retro pixel art, NES/Game Boy style, limited color palette",
    }

    resolution_map = {
        "1k": "1:1",
        "2k": "1:1",
        "4k": "1:1",
    }

    style_suffix = style_map.get(style, style_map["pixel_art"])
    aspect = resolution_map.get(resolution, "1:1")

    # Choose model based on tier
    model = "nano_banana_pro" if model_tier == "pro" else "nano_banana_2"

    # Build the full prompt
    full_prompt = (
        f"Create a game sprite sheet with multiple animation frames arranged in a grid. "
        f"{prompt}. "
        f"Style: {style_suffix}. "
        f"The frames should be evenly spaced in a clean grid layout with consistent frame sizes. "
        f"Transparent or solid color background between frames. "
        f"Professional game-ready quality, suitable for 2D game development."
    )

    try:
        # Handle reference image if provided
        image_bytes = None
        image_media_type = None
        if reference and reference.filename:
            image_bytes = await reference.read()
            image_media_type = reference.content_type or "image/png"
            full_prompt = (
                f"Using this reference image as style guide, create a game sprite sheet "
                f"with multiple animation frames in a grid layout. {prompt}. "
                f"Style: {style_suffix}. "
                f"Match the art style and color palette of the reference. "
                f"Clean grid layout with consistent frame sizes."
            )

        result = await generate_image(
            full_prompt,
            image_bytes=image_bytes,
            image_media_type=image_media_type,
            aspect_ratio=aspect,
            model=model,
        )

        b64 = base64.b64encode(result).decode()
        return JSONResponse({
            "success": True,
            "image": f"data:image/png;base64,{b64}",
            "prompt_used": full_prompt,
        })

    except Exception as e:
        return JSONResponse(
            {"success": False, "error": str(e)},
            status_code=500,
        )


# Serve static files (the frontend) from same server
app.mount("/", StaticFiles(directory=".", html=True), name="static")
