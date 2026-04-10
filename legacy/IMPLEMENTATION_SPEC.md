# SpriteStudio - Major Feature Implementation Spec

## Overview
Add 4 major features to SpriteStudio that make it world-class for pixel art animation and scene building.

## Current Architecture
- `/home/user/workspace/spritestudio/index.html` - main HTML (~1140 lines)
- `/home/user/workspace/spritestudio/style.css` - styles (~2870 lines)  
- `/home/user/workspace/spritestudio/app.js` - main JS (~4670 lines)
- Sidebar has views: home, move, ai, pixelEdit, library, testEnv, help
- State object at top of app.js IIFE
- Init functions called at bottom of app.js
- External libs: gif.js@0.2.0, jszip@3.10.1
- Deploy: `deploy_website` with project_path `/home/user/workspace/spritestudio`

## Feature 1: Particle FX Engine (New sidebar icon: "effects")

### What it does
Real-time canvas-based particle system that generates pixel-art-style effects. Users can:
- Pick a preset effect (smoke, fire, sparkles, rain, snow, dust, bubbles, magic)
- Configure parameters (speed, density, color palette, direction, gravity, lifetime)
- Preview in real-time on a dedicated canvas
- **Export as sprite sheet frames** (renders N frames of the particle animation to a sprite sheet)
- Paint particles directly onto sprite frames

### Technical approach
- Pure canvas 2D with ImageData manipulation for performance
- Each particle: {x, y, vx, vy, life, maxLife, size, color, alpha}
- Particle emitter: {x, y, rate, spread, gravity, wind, colors[], sizeRange, lifeRange}
- Pixel-snap all positions (Math.floor) to maintain pixel art aesthetic
- Use requestAnimationFrame for preview, but render discrete frames for export
- Presets:
  - **Smoke**: gray palette, rises slowly, expands, fades. Gravity: -0.3, spread: 0.5
  - **Fire**: orange/yellow/red palette, rises fast, shrinks. Gravity: -0.8, spread: 0.4
  - **Sparkles**: white/yellow, random directions, twinkle (alpha oscillation)
  - **Rain**: blue-gray, falls fast, narrow spread, splashes at bottom
  - **Snow**: white, falls slowly, drifts side to side (sine wave)
  - **Dust**: brown/tan, puffs up then settles
  - **Bubbles**: blue/cyan, rises slowly, wobbles
  - **Magic**: purple/blue/cyan, orbits center point

### UI in sidebar panel
```
PARTICLE FX ENGINE
[preset dropdown: Smoke ▼]
━━━ Parameters ━━━
Emitter X: [slider 0-100%]
Emitter Y: [slider 0-100%]  
Rate:       [slider 1-50]
Speed:      [slider 0.1-5]
Gravity:    [slider -2 to 2]
Wind:       [slider -2 to 2]
Lifetime:   [slider 10-120 frames]
Size:       [slider 1-6 px]
Spread:     [slider 0-360°]
Colors:     [palette swatches]
━━━ Preview ━━━
[128x128 live canvas preview]
━━━ Actions ━━━
[Export as Sprite Sheet] → renders frames and loads as new sheet
[Apply to Current Frame] → stamps particles onto current frame
```

## Feature 2: Scene Composer (New sidebar icon: "layers/scene")

### What it does
A layer-based scene builder where users can compose pixel scenes. Think of the "house with chimney and smoke" scenario:
- Background layer (sky gradient, color fill)
- Object layers (house sprite, tree sprite, etc.)
- Effect layers (particle smoke from chimney)
- Each layer can be positioned, scaled, toggled visible
- Export composed scene as a sprite sheet (with animated effects baked in)

### Technical approach
- Scene state: array of layers, each layer = {type: 'sprite'|'effect'|'background', ...config}
- Dedicated scene canvas that composites all layers each frame
- Background types: solid color, gradient (vertical/horizontal), starfield, clouds
- Sprite layers: drag to position, optional animation (if multi-frame)
- Effect layers: use the particle engine from Feature 1, positioned in scene
- Scene timeline: configure total frames, render each frame compositing all layers
- Export: render all frames → create sprite sheet → load into main workspace

### UI
```
SCENE COMPOSER
━━━ Scene Size ━━━
Width: [128] Height: [128]
Frames: [16]
━━━ Layers ━━━
[+ Add Layer ▼]
  ├ Add Background
  ├ Add Sprite  
  └ Add Particle Effect
[layer list with drag-reorder, visibility toggle, delete]

Selected Layer:
  [type-specific controls]
  Position: X [___] Y [___]
  
━━━ Preview ━━━
[scene preview canvas with play/pause]

[Export Scene as Sheet]
```

## Feature 3: AI Scene Assistant (Enhances AI panel)

### What it does
An AI-powered assistant that helps users create scenes. When the user describes something like "a house with smoke coming out of the chimney", the AI:
1. Generates the base scene elements (house, chimney) as pixel art via the existing AI generation
2. Suggests adding a smoke particle effect positioned at the chimney
3. Auto-configures the scene composer with appropriate layers
4. Can generate individual elements that the user can arrange

### Technical approach
- Add a "Scene Mode" toggle to the AI generator panel
- When in scene mode, the prompt is parsed to identify elements
- Each element is generated separately at appropriate sizes
- Results are loaded into the Scene Composer as layers
- Particle effects are auto-suggested based on context keywords (smoke, fire, rain, sparkle, magic, etc.)

### UI addition to AI panel
```
[x] Scene Mode (AI will generate layered scene elements)
Describe your scene:
[textarea: "a cozy house with smoke rising from the chimney at night"]
[Generate Scene]

→ Generates: 
  - Night sky background (gradient)
  - House sprite
  - Chimney smoke particle effect (auto-configured)
```

## Feature 4: Procedural Animation Presets (New toolbar button or in effects panel)

### What it does
One-click procedural animations that can be applied to any sprite:
- **Idle/Breathe**: subtle scale/position bob
- **Float/Hover**: sine-wave vertical oscillation
- **Shake/Vibrate**: random offset jitter
- **Pulse/Glow**: alpha oscillation
- **Wave**: horizontal sine deformation
- **Flicker**: random alpha drops (like a candle)
- **Squash & Stretch**: anticipation/reaction cycle
- **Rotate**: continuous rotation

### Technical approach
- Each preset is a function that takes frame canvases and outputs new frame canvases
- Apply procedural transform per-frame based on frame index and parameters
- Works by reading pixel data, applying spatial transform, writing to new canvas
- Pixel-snapped transforms to maintain pixel art look
- Applied to the current sprite sheet (all frames or selected range)

### UI (in the effects panel or as a dropdown in the toolbar)
```
ANIMATION PRESETS
[preset grid with icons]
Intensity: [slider 0.1-2.0]
Speed: [slider 0.5-3.0]
[Preview] [Apply to Sheet]
```

## Implementation Order
1. Start with Particle FX Engine (standalone, no dependencies)
2. Add Scene Composer (uses particle engine)
3. Add AI Scene Assistant (uses scene composer + existing AI generation)
4. Add Procedural Animation Presets (standalone)

## CRITICAL NOTES
- All new sidebar icons need to be added after existing icons in index.html
- Each new panel needs CSS in style.css
- Each new feature needs an init function called in the main init()
- The particle system should be a self-contained module within the IIFE
- Use the existing state pattern (add new properties to state object)
- The AI generation uses `asi-generate-image` with `api_credentials=["llm-api:image"]` — the scene mode should reuse this
- Export flows should produce sprite sheets that load into the main workspace (reuse loadImageFromDataURL)
