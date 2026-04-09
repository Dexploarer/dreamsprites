# Implementation Spec V2 - Missing Features

## CRITICAL: All code goes inside the existing IIFE in app.js. State properties go in the `state` object. Follow existing patterns exactly.

## Feature 1: Circle/Ellipse Drawing Tool
- Add button to pixel-tool-grid: `<button class="pixel-tool-btn" data-pixel-tool="circle" title="Circle/Ellipse (C)">` with SVG circle icon
- Add state.pixelTool = 'circle' handling
- Implement Midpoint Ellipse Algorithm for pixel-perfect ellipse
- On mousedown: store start point. On mousemove: preview ellipse from start to current. On mouseup: commit.
- Hold Shift for perfect circle (equal radii)
- Keyboard shortcut: C key

## Feature 2: Redo Stack
- Add `state.pixelRedoStack = []` 
- On undo: push current state to redoStack before restoring
- On any new draw action: clear redoStack
- Ctrl+Shift+Z or Ctrl+Y triggers redo
- Add redo button next to undo button in pixel editor toolbar
- Max redo depth: 30 (same as undo)

## Feature 3: Color Replace Tool
- Add button: data-pixel-tool="replace" with icon (two overlapping swatches)
- When active: show a secondary color picker for "replace with" color
- Click on canvas: flood-replace all pixels of clicked color with replacement color in current frame
- Option: "All Frames" checkbox to replace across all frames
- Keyboard shortcut: Shift+R

## Feature 4: Outline Generator
- Add to pixel editor toolbar section (not a drawing tool, a transform/effect)
- Button: "Add Outline" in the transforms section near flip/rotate
- Dialog/popup: choose outline color (default black), outline width (1px default), inner/outer option
- Algorithm: scan every pixel, if transparent and adjacent to non-transparent, color it
- Apply to current frame or all frames option

## Feature 5: Lighten/Darken (Shading) Tool
- Add button: data-pixel-tool="shade" with sun/moon icon
- Left-click: darken pixel (shift toward darker in extracted palette, or reduce lightness by step)
- Right-click: lighten pixel
- Uses HSL: darken = reduce L by 10%, lighten = increase L by 10%
- Works with brush size
- Keyboard shortcut: S

## Feature 6: Gradient Tool
- Add button: data-pixel-tool="gradient" with gradient icon
- Click-drag to define gradient direction and length
- Uses two colors: foreground (state.pixelColor) and a secondary "gradient end" color
- Dithered gradient (pixel art appropriate) using ordered dithering
- Apply to current frame within selection or full frame
- Keyboard shortcut: G (swap fill to Shift+F)

## Feature 7: Sprite/Canvas Resize
- Add "Resize" button in the settings/export panel area, or as a toolbar action
- Dialog popup with:
  - New Width / New Height inputs
  - "Constrain Proportions" checkbox
  - Scale Method: "Nearest Neighbor" (default for pixel art) or "Bilinear"
  - "Resize Canvas Only" checkbox (adds/removes border space without scaling)
  - Anchor position grid (9 points: top-left to bottom-right) for canvas resize
- On apply: create new canvas at new size, draw existing content scaled/positioned
- Update ALL frames, state.sheetNaturalW/H, rebuild timeline

## Feature 8: APNG Export
- Use JavaScript APNG encoder (we can write a simple one or use a library)
- Add APNG to export format radio buttons alongside GIF/ZIP/PNG/Frame/JSON
- Encode each frame with full alpha support
- Respect frame duration and playback settings

## Feature 9: Color Palette Presets
- Add a "Presets" dropdown/button in the palette management section
- Built-in palettes (hardcoded arrays):
  - PICO-8 (16 colors)
  - GameBoy (4 colors)
  - NES (54 colors) 
  - Sweetie 16 (16 colors)
  - Endesga 32 (32 colors)
  - Resurrect 64 (64 colors)
  - AAP-64 (64 colors)
  - 1-Bit (2 colors: black + white)
- On select: populate extractedPalette grid, update state

## Feature 10: Reference Image Overlay
- Add toggle button in canvas toolbar area: "Ref Overlay" 
- When enabled: file picker to load reference image
- Render behind sprite content at configurable opacity (slider: 10-90%)
- Does NOT get exported - purely visual aid
- Toggle on/off easily
- Draggable position on canvas

## Feature 11: Sprite Origin/Pivot Point
- Add to export settings or a new section
- Visual indicator on canvas: small crosshair showing origin point
- Draggable to reposition
- Default: center of frame
- Saved in JSON atlas export as "pivot": {"x": 0.5, "y": 1.0} (normalized)
- Common presets: Center, Bottom-Center (for characters), Top-Left

## Feature 12: Crop/Trim to Content  
- Add "Trim" button near the flip/rotate transforms
- Scan all frames to find bounding box of non-transparent pixels
- Resize sprite sheet to tightest fit
- Update frame dimensions, columns, rows
- Option: add padding (0, 1, 2, 4 px)

## Implementation Notes:
- All new tools get toolbar buttons in the pixel-tool-grid
- All new keyboard shortcuts added to initKeyboard()
- Circle tool uses existing shape tool pattern (mousedown start, mousemove preview, mouseup commit)
- Redo integrates with existing pixelUndo/savePixelState functions
- Palette presets are pure data - no external dependencies
- APNG uses manual binary encoding (PNG chunks) - no external library needed
- All popup dialogs follow existing pattern (absolute positioned, dark theme, .popup-overlay class)

## CSS Notes:
- New tool buttons use existing .pixel-tool-btn class
- New popup dialogs use existing modal patterns
- Outline generator popup similar to tagCreatorPopup
- Resize dialog is a centered modal
