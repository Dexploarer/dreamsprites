# Multi-Row Scene/Group Timeline System

## Concept
Transform the single-row timeline into a multi-row sequencer where:
- Each ROW is a "Scene" (a named group of frames)
- Users can create multiple scenes, each with its own row
- Scenes can be duplicated, reordered, renamed, and configured independently
- Each scene has its own loop setting, playback mode, and frame range
- During playback, scenes play sequentially (top to bottom) or a single scene can be soloed
- The master timeline shows all scenes stacked vertically

## UI Layout

### Scene Timeline Area (replaces single timeline row)
```
┌─────────────────────────────────────────────────────────────┐
│ [▶] [⏮][◀][▶][⏭] [Forward ▼]   FRAME: 1/48  TIME: 0.00s  │  ← Master controls
├─────────────────────────────────────────────────────────────┤
│ ▼ Scene 1: "Idle"  [🔁 Loop] [Solo] [Dup] [×]              │  ← Scene header
│ [1][2][3][4][5][6][7][8]                                    │  ← Frame row
├─────────────────────────────────────────────────────────────┤
│ ▼ Scene 2: "Walk Cycle" [🔁 Loop] [Solo] [Dup] [×]         │
│ [1][2][3][4][5][6][7][8][9][10][11][12]                     │
├─────────────────────────────────────────────────────────────┤
│ ▼ Scene 3: "Attack" [🔁 Loop] [Solo] [Dup] [×]             │
│ [1][2][3][4][5][6][7][8]                                    │
├─────────────────────────────────────────────────────────────┤
│ [+ Add Scene]                                                │
└─────────────────────────────────────────────────────────────┘
```

## State Model
```js
state.scenes = [
  {
    id: 'scene_1',
    name: 'Scene 1',
    fromFrame: 1,
    toFrame: 8,
    loop: true,
    playbackMode: 'forward', // forward, reverse, pingpong
    collapsed: false,
    solo: false,
    color: '#7c3aed'  // accent color for the row
  }
];
state.activeScene = 0;        // index of currently playing/selected scene
state.scenePlayMode = 'all';  // 'all' (sequential) or 'solo' (single scene)
```

## Default Behavior
- On first load with a sprite sheet: ONE scene is auto-created covering all frames
- "Add Scene" creates a new scene with a default frame range
- Scenes reference frame ranges from the master sprite sheet
- Each scene row shows only its frame range thumbnails

## Scene Operations
1. **Create Scene** - Pick name, frame range (from/to)
2. **Duplicate Scene** - Copy with same frame range, appended name
3. **Delete Scene** - Remove (must keep at least 1)
4. **Rename Scene** - Double-click name to edit
5. **Solo Scene** - Only play this scene
6. **Reorder Scenes** - Drag scene rows up/down
7. **Set Loop per scene** - Toggle loop on/off per scene
8. **Collapse/Expand** - Collapse row to save space
9. **Select Scene** - Click to make active (highlighted)

## Playback Logic
- **All mode**: Play scenes sequentially. Scene 1 → Scene 2 → Scene 3. If master loop is on, restart from Scene 1.
- **Solo mode**: Only play the solo'd scene. If multiple solo'd, play them sequentially.
- Each scene respects its own loop count (1x, 2x, 3x, infinite)
- Scene transitions are seamless (no gap)

## Visual Design
- Scene headers: dark row with name, badges, controls
- Active scene: purple left border highlight
- Frame thumbnails: same as current but scoped to scene range
- Scene color: subtle tint on the left edge
- Collapsed: just show header, hide frames
- Drag handle on left for reorder
- Current playing scene gets a glow/pulse indicator

## Implementation Notes
- Keep backward compatibility: if no scenes defined, behave like single row
- The "master" frame counter shows absolute position across all scenes
- Animation tags still work within individual scenes
- Export respects scene order (all scenes concatenated) or single scene export option
