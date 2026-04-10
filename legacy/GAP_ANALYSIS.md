# SpriteStudio Gap Analysis vs Aseprite/Pixelorama/Piskel

## What We HAVE (strong):
- Sprite sheet upload with configurable rows/columns/frame size
- AI sprite generation (fast + pro models)
- Pixel editor with: pencil, eraser, fill, eyedropper, line, rectangle, selection, dither
- Pixel perfect mode
- Brush sizes (1px, 2px, 3px)
- Symmetry (horizontal + vertical)
- Onion skinning
- Timeline with scrubber, frame navigation
- Playback modes (forward, reverse, ping-pong)
- Frame duration per-frame
- Animation tags
- Edit individual frames (clone, delete, reorder)
- Tiled preview mode
- Color palette extraction + management (load .gpl/.hex, save, sort, color ramp)
- Export: GIF, ZIP, PNG sheet, single frame, JSON Atlas
- Canvas zoom, pan, grid overlay
- Flip H/V, rotate transforms
- Live draggable always-on-top preview
- Resizable frame highlight overlay
- Test environment (fighter/side-scroller)
- Particle FX engine (8 presets)
- Scene composer (layers)
- AI scene assistant
- Procedural animation presets (8 presets)
- Library for saved assets
- Keyboard shortcuts (space, arrows, home/end, +/-, P, E, F, I, L, R, M, D, G, Z)
- Drag & drop file upload
- Dark professional UI

## CRITICAL GAPS (must fix):

### 1. Circle/Ellipse Tool
Aseprite has ellipse (Shift+U). We have line and rect but NO circle/ellipse.

### 2. Redo (Ctrl+Y / Ctrl+Shift+Z)
We have undo but NO redo stack at all. Every serious editor needs this.

### 3. Color Replace Tool
Aseprite Ctrl+R - replace one color with another across sprite. Essential for palette swaps.

### 4. Outline/Stroke Generator
Generate pixel outlines around sprites - critical for game readability. Most pixel editors have this.

### 5. Lighten/Darken (Shading) Tool
Aseprite's shading mode is beloved. Click to darken, right-click to lighten along palette ramp.

### 6. Gradient Tool
Pixelorama v1.1 added this. Fill area with color gradient using dithering.

### 7. Sprite Resize/Scale (Canvas and Sprite)
Resize the entire sprite or canvas. Scale with nearest-neighbor (pixel art) or bilinear. Resize canvas without scaling art.

### 8. APNG Export
Animated PNG is higher quality than GIF (supports full alpha). Standard export in Aseprite.

### 9. Clipboard (Copy/Paste frames between projects)
Copy and paste entire frames, not just selections within a frame.

### 10. Color Palette Presets
Built-in palettes like PICO-8, GameBoy, NES, Sweetie 16, Endesga 32 etc. Lospec-style palette browser.

### 11. Contour/Polygon Tool
Aseprite has contour (D) and polygon (Shift+D) tools. Draw freeform filled shapes and multi-point polygons.

### 12. Reference Image Overlay
Overlay a reference image at adjustable opacity on the canvas while drawing. Very useful workflow.

### 13. Sprite Origin/Pivot Point
Set sprite anchor point for game engines. Critical for game dev export.

### 14. Crop/Trim to Content
Auto-trim empty space around sprite content.
