import { useState, useRef, useCallback, useEffect } from 'react';

export interface Bone {
  id: string;
  name: string;
  parentId: string | null;
  localX: number;
  localY: number;
  localAngle: number;
  length: number;
  color: string;
}

export interface IKChain {
  id: string;
  name: string;
  boneIds: string[];
  target: { x: number; y: number };
  enabled: boolean;
  bendDir: number;
  color?: string;
}

export interface Hitbox {
  type: 'attack' | 'hurt' | 'push';
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SMNode {
  id: string;
  name: string;
  tag: string;
  x: number;
  y: number;
  loop: boolean;
  color: string;
}

export interface SMTransition {
  from_id: string;
  to_id: string;
  condition: string;
}

export interface TilemapLayer {
  id: string;
  name: string;
  visible: boolean;
  grid: number[][]; // [row][col] = tileIndex (-1 for empty)
  color: string;
}

export interface SpriteState {
  currentView: string;
  currentFrame: number;
  totalFrames: number;
  fps: number;
  columns: number;
  rows: number;
  frameWidth: number;
  frameHeight: number;
  activeFrames: number;
  isPlaying: boolean;
  zoom: number;
  panX: number;
  panY: number;
  sheetLoaded: boolean;
  sheetNaturalW: number;
  sheetNaturalH: number;
  playbackMode: 'forward' | 'reverse' | 'pingpong';
  
  rig: {
    bones: Record<string, Bone>;
    ikChains: IKChain[];
    poses: Record<number, Record<string, { localAngle: number; localX?: number; localY?: number }>>;
    selectedBoneId: string | null;
    hoveredBoneId: string | null;
    mode: 'edit' | 'fk' | 'ik';
    showBones: boolean;
  };

  hitboxes: Record<number, Hitbox[]>;
  hitboxVisible: boolean;
  activeHitboxType: 'attack' | 'hurt' | 'push';

  // Animation State Machine
  smNodes: SMNode[];
  smTransitions: SMTransition[];

  // Tilemap Editor
  tilemap: {
    layers: TilemapLayer[];
    rows: number;
    cols: number;
    cellSize: number;
    activeLayerIndex: number;
    selectedTileIndex: number;
    panX: number;
    panY: number;
    zoom: number;
    showGrid: boolean;
  };
}

export const useSpriteEngine = () => {
  const [state, setState] = useState<SpriteState>({
    currentView: 'ai',
    currentFrame: 1,
    totalFrames: 16,
    fps: 8,
    columns: 4,
    rows: 4,
    frameWidth: 0,
    frameHeight: 0,
    activeFrames: 16,
    isPlaying: false,
    zoom: 50,
    panX: 0,
    panY: 0,
    sheetLoaded: false,
    sheetNaturalW: 0,
    sheetNaturalH: 0,
    playbackMode: 'forward',
    rig: {
      bones: {},
      ikChains: [],
      poses: {},
      selectedBoneId: null,
      hoveredBoneId: null,
      mode: 'edit',
      showBones: true,
    },
    hitboxes: {},
    hitboxVisible: true,
    activeHitboxType: 'attack',
    smNodes: [],
    smTransitions: [],
    tilemap: {
      layers: [
        { id: '1', name: 'Background', visible: true, grid: [], color: '#1e40af' },
        { id: '2', name: 'Foreground', visible: true, grid: [], color: '#15803d' },
        { id: '3', name: 'Collision', visible: false, grid: [], color: '#b91c1c' },
      ],
      rows: 15,
      cols: 20,
      cellSize: 32,
      activeLayerIndex: 0,
      selectedTileIndex: 0,
      panX: 0,
      panY: 0,
      zoom: 1,
      showGrid: true,
    }
  });

  // Initialize grids on first load or resize
  useEffect(() => {
    setState(prev => {
      const needsInit = prev.tilemap.layers.some(l => l.grid.length === 0);
      if (!needsInit) return prev;
      
      const newLayers = prev.tilemap.layers.map(l => ({
        ...l,
        grid: Array.from({ length: prev.tilemap.rows }, () => new Array(prev.tilemap.cols).fill(-1))
      }));
      
      return { ...prev, tilemap: { ...prev.tilemap, layers: newLayers } };
    });
  }, []);

  const [history, setHistory] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sheetImageRef = useRef<HTMLImageElement | null>(null);
  const playIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pingPongDirRef = useRef<number>(1);

  // -- Tilemap Helpers --
  const setTile = useCallback((layerIdx: number, row: number, col: number, tileIdx: number) => {
    setState(prev => {
      const newLayers = [...prev.tilemap.layers];
      const newGrid = [...newLayers[layerIdx].grid.map(r => [...r])];
      newGrid[row][col] = tileIdx;
      newLayers[layerIdx] = { ...newLayers[layerIdx], grid: newGrid };
      return { ...prev, tilemap: { ...prev.tilemap, layers: newLayers } };
    });
  }, []);

  const toggleLayerVisibility = useCallback((idx: number) => {
    setState(prev => {
      const newLayers = [...prev.tilemap.layers];
      newLayers[idx] = { ...newLayers[idx], visible: !newLayers[idx].visible };
      return { ...prev, tilemap: { ...prev.tilemap, layers: newLayers } };
    });
  }, []);

  const resizeGrid = useCallback((rows: number, cols: number, cellSize: number) => {
    setState(prev => ({
      ...prev,
      tilemap: {
        ...prev.tilemap,
        rows, cols, cellSize,
        layers: prev.tilemap.layers.map(l => ({
          ...l,
          grid: Array.from({ length: rows }, () => new Array(cols).fill(-1))
        }))
      }
    }));
  }, []);

  // -- Hitbox Helpers --
  const addHitbox = useCallback((frame: number, hitbox: Hitbox) => {
    setState(prev => {
      const current = prev.hitboxes[frame] || [];
      return { ...prev, hitboxes: { ...prev.hitboxes, [frame]: [...current, hitbox] } };
    });
  }, []);

  const removeHitbox = useCallback((frame: number, index: number) => {
    setState(prev => {
      const current = prev.hitboxes[frame] || [];
      const next = [...current];
      next.splice(index, 1);
      return { ...prev, hitboxes: { ...prev.hitboxes, [frame]: next } };
    });
  }, []);

  const copyHitboxesToNext = useCallback(() => {
    setState(prev => {
      const cur = prev.currentFrame;
      const next = cur + 1;
      if (next > prev.totalFrames) return prev;
      const boxes = prev.hitboxes[cur] || [];
      return { ...prev, hitboxes: { ...prev.hitboxes, [next]: JSON.parse(JSON.stringify(boxes)) } };
    });
  }, []);

  const clearHitboxes = useCallback((frame: number) => {
    setState(prev => ({ ...prev, hitboxes: { ...prev.hitboxes, [frame]: [] } }));
  }, []);

  // -- Rig Helpers --
  const updateBone = useCallback((id: string, updates: Partial<Bone>) => {
    setState(prev => ({
      ...prev,
      rig: { ...prev.rig, selectedBoneId: id, bones: { ...prev.rig.bones, [id]: { ...prev.rig.bones[id], ...updates } } }
    }));
  }, []);

  const updatePose = useCallback((frame: number, boneId: string, updates: any) => {
    setState(prev => {
      const currentPoses = prev.rig.poses[frame] || {};
      return {
        ...prev,
        rig: { ...prev.rig, poses: { ...prev.rig.poses, [frame]: { ...currentPoses, [boneId]: { ...currentPoses[boneId], ...updates } } } }
      };
    });
  }, []);

  const addBone = useCallback((bone: Bone) => {
    setState(prev => ({ ...prev, rig: { ...prev.rig, bones: { ...prev.rig.bones, [bone.id]: bone } } }));
  }, []);

  // -- ASM Helpers --
  const addSmNode = useCallback((node: SMNode) => {
    setState(prev => ({ ...prev, smNodes: [...prev.smNodes, node] }));
  }, []);

  const addSmTransition = useCallback((transition: SMTransition) => {
    setState(prev => ({ ...prev, smTransitions: [...prev.smTransitions, transition] }));
  }, []);

  const updateSmNode = useCallback((id: string, updates: Partial<SMNode>) => {
    setState(prev => ({
      ...prev,
      smNodes: prev.smNodes.map(n => n.id === id ? { ...n, ...updates } : n)
    }));
  }, []);

  const getBoneWorldTransform = useCallback((boneId: string): { x: number, y: number, angle: number } => {
    const bone = state.rig.bones[boneId];
    if (!bone) return { x: 0, y: 0, angle: 0 };
    let localAngle = bone.localAngle;
    let localX = bone.localX;
    let localY = bone.localY;
    const pose = state.rig.poses[state.currentFrame]?.[boneId];
    if (pose) {
      localAngle = pose.localAngle;
      if (pose.localX !== undefined) localX = pose.localX;
      if (pose.localY !== undefined) localY = pose.localY;
    }
    if (!bone.parentId) return { x: localX, y: localY, angle: localAngle };
    const parent = state.rig.bones[bone.parentId];
    if (!parent) return { x: localX, y: localY, angle: localAngle };
    const pw = getBoneWorldTransform(bone.parentId);
    const ptx = pw.x + Math.cos(pw.angle) * parent.length;
    const pty = pw.y + Math.sin(pw.angle) * parent.length;
    const cosP = Math.cos(pw.angle);
    const sinP = Math.sin(pw.angle);
    const ox = localX * cosP - localY * sinP;
    const oy = localX * sinP + localY * cosP;
    return { x: ptx + ox, y: pty + oy, angle: pw.angle + localAngle };
  }, [state.rig, state.currentFrame]);

  const getBoneWorldTip = useCallback((boneId: string) => {
    const bone = state.rig.bones[boneId];
    if (!bone) return { x: 0, y: 0 };
    const w = getBoneWorldTransform(boneId);
    return { x: w.x + Math.cos(w.angle) * bone.length, y: w.y + Math.sin(w.angle) * bone.length };
  }, [state.rig.bones, getBoneWorldTransform]);

  const saveState = useCallback(() => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL();
    setHistory(prev => [...prev, dataUrl].slice(-50));
    setRedoStack([]);
  }, []);

  const undo = useCallback(() => {
    if (history.length <= 1) return;
    const current = history[history.length - 1];
    const prev = history[history.length - 2];
    setRedoStack(r => [...r, current]);
    setHistory(h => h.slice(0, -1));
    const img = new Image();
    img.onload = () => {
      const ctx = canvasRef.current?.getContext('2d');
      ctx?.clearRect(0, 0, state.sheetNaturalW, state.sheetNaturalH);
      ctx?.drawImage(img, 0, 0);
    };
    img.src = prev;
  }, [history, state.sheetNaturalW, state.sheetNaturalH]);

  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack(r => r.slice(0, -1));
    setHistory(h => [...h, next]);
    const img = new Image();
    img.onload = () => {
      const ctx = canvasRef.current?.getContext('2d');
      ctx?.clearRect(0, 0, state.sheetNaturalW, state.sheetNaturalH);
      ctx?.drawImage(img, 0, 0);
    };
    img.src = next;
  }, [redoStack, state.sheetNaturalW, state.sheetNaturalH]);

  const mouseToNatural = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    const s = state.zoom / 50;
    return { x: (e.clientX - rect.left) / s, y: (e.clientY - rect.top) / s };
  }, [state.zoom]);

  const naturalToPixel = useCallback((coord: { x: number, y: number }) => {
    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;
    const col = (state.currentFrame - 1) % state.columns;
    const row = Math.floor((state.currentFrame - 1) / state.columns);
    const relX = coord.x - (col * fw);
    const relY = coord.y - (row * fh);
    return { frameX: Math.floor(relX), frameY: Math.floor(relY), isInside: relX >= 0 && relX < fw && relY >= 0 && relY < fh };
  }, [state.sheetNaturalW, state.columns, state.rows, state.currentFrame]);

  const renderSheet = useCallback(() => {
    if (!sheetImageRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = state.sheetNaturalW;
    canvas.height = state.sheetNaturalH;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(sheetImageRef.current, 0, 0);
    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;
    const col = (state.currentFrame - 1) % state.columns;
    const row = Math.floor((state.currentFrame - 1) / state.columns);
    ctx.save();
    ctx.strokeStyle = 'rgba(124, 58, 237, 0.8)';
    ctx.lineWidth = Math.max(2, Math.round(fw * 0.02));
    ctx.strokeRect(col * fw + 1, row * fh + 1, fw - 2, fh - 2);
    ctx.restore();
  }, [state.sheetNaturalW, state.sheetNaturalH, state.columns, state.rows, state.currentFrame]);

  useEffect(() => { if (state.sheetLoaded) renderSheet(); }, [state.sheetLoaded, renderSheet]);

  const advanceFrame = useCallback(() => {
    setState(prev => {
      let nextFrame = prev.currentFrame;
      if (prev.playbackMode === 'forward') { nextFrame++; if (nextFrame > prev.totalFrames) nextFrame = 1; }
      else if (prev.playbackMode === 'reverse') { nextFrame--; if (nextFrame < 1) nextFrame = prev.totalFrames; }
      else if (prev.playbackMode === 'pingpong') {
        const pingPongDir = pingPongDirRef.current;
        nextFrame += pingPongDir;
        if (nextFrame > prev.totalFrames) { pingPongDirRef.current = -1; nextFrame = prev.totalFrames - 1; }
        else if (nextFrame < 1) { pingPongDirRef.current = 1; nextFrame = 2; }
      }
      return { ...prev, currentFrame: nextFrame };
    });
  }, []);

  useEffect(() => {
    if (state.isPlaying) { const delay = 1000 / state.fps; playIntervalRef.current = setInterval(advanceFrame, delay); }
    else { if (playIntervalRef.current) clearInterval(playIntervalRef.current); }
    return () => { if (playIntervalRef.current) clearInterval(playIntervalRef.current); };
  }, [state.isPlaying, state.fps, advanceFrame]);

  const onFileLoaded = useCallback((img: HTMLImageElement, name: string) => {
    sheetImageRef.current = img;
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;
    setState(prev => ({ ...prev, sheetLoaded: true, sheetNaturalW: sw, sheetNaturalH: sh, frameWidth: Math.round(sw / prev.columns), frameHeight: Math.round(sh / prev.rows) }));
    setTimeout(() => saveState(), 100);
  }, [saveState]);

  return {
    state, setState, canvasRef, containerRef, sheetImageRef, onFileLoaded, mouseToNatural, naturalToPixel, getBoneWorldTransform, getBoneWorldTip, updateBone, updatePose, addBone, saveState, undo, redo, canUndo: history.length > 1, canRedo: redoStack.length > 0, togglePlay: () => setState(prev => ({ ...prev, isPlaying: !prev.isPlaying })), setZoom: (zoom: number) => setState(prev => ({ ...prev, zoom })), setPan: (x: number, y: number) => setState(prev => ({ ...prev, panX: x, panY: y })), setCurrentFrame: (frame: number) => setState(prev => ({ ...prev, currentFrame: frame })),
    addHitbox, removeHitbox, copyHitboxesToNext, clearHitboxes,
    addSmNode, addSmTransition, updateSmNode,
    setTile, toggleLayerVisibility, resizeGrid
  };
};
