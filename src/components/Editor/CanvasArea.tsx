'use client';

import React, { useEffect, useRef } from 'react';
import { useCanvasControls } from '../../hooks/useCanvasControls';
import { usePixelEditor } from '../../hooks/usePixelEditor';
import { useRigEditor } from '../../hooks/useRigEditor';
import { useHitboxEditor } from '../../hooks/useHitboxEditor';
import { useTilemapEditor } from '../../hooks/useTilemapEditor';
import RigOverlay from './RigOverlay';
import HitboxOverlay from './HitboxOverlay';
import StateMachineGraph from './StateMachineGraph';
import TilemapCanvas from './TilemapCanvas';
import { Bone, IKChain, Hitbox, SMNode, SMTransition, TilemapLayer } from '../../hooks/useSpriteEngine';

interface CanvasAreaProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  sheetImageRef: React.RefObject<HTMLImageElement | null>;
  zoom: number;
  panX: number;
  panY: number;
  sheetLoaded: boolean;
  onZoomChange: (zoom: number) => void;
  onPanChange: (x: number, y: number) => void;
  
  // Controls
  activeTool: string;
  mouseToNatural: (e: React.MouseEvent | MouseEvent) => { x: number, y: number };
  naturalToPixel: (coord: { x: number, y: number }) => { frameX: number, frameY: number, isInside: boolean };
  
  // Modules
  bones: Record<string, Bone>;
  ikChains: IKChain[];
  selectedBoneId: string | null;
  hoveredBoneId: string | null;
  getBoneWorldTransform: (id: string) => { x: number, y: number, angle: number };
  updateBone: (id: string, updates: Partial<Bone>) => void;
  updatePose: (frame: number, id: string, updates: any) => void;
  hitboxes: Hitbox[];
  hitboxVisible: boolean;
  activeHitboxType: 'attack' | 'hurt' | 'push';
  addHitbox: (frame: number, hitbox: Hitbox) => void;
  removeHitbox: (frame: number, index: number) => void;
  currentFrame: number;
  sheetNaturalW: number;
  sheetNaturalH: number;
  columns: number;
  rows: number;
  
  // ASM
  smNodes: SMNode[];
  smTransitions: SMTransition[];
  updateSmNode: (id: string, updates: Partial<SMNode>) => void;
  addSmTransition: (transition: SMTransition) => void;

  // Tilemap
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
  setTile: (layerIdx: number, row: number, col: number, tileIdx: number) => void;
  setTilemapZoom: (z: number) => void;
  setTilemapPan: (x: number, y: number) => void;
}

const CanvasArea: React.FC<CanvasAreaProps> = (props) => {
  const { 
    canvasRef, containerRef, sheetImageRef, zoom, panX, panY, sheetLoaded, onZoomChange, onPanChange,
    activeTool, mouseToNatural, naturalToPixel, 
    bones, ikChains, selectedBoneId, hoveredBoneId, currentFrame, 
    sheetNaturalW, sheetNaturalH, columns, rows, 
    getBoneWorldTransform, updateBone, updatePose,
    hitboxes, hitboxVisible, activeHitboxType, addHitbox, removeHitbox,
    smNodes, smTransitions, updateSmNode, addSmTransition,
    tilemap, setTile, setTilemapZoom, setTilemapPan
  } = props;

  const { handleWheel, handleMouseDown: handlePanStart } = useCanvasControls({
    zoom, panX, panY, sheetLoaded, onZoomChange, onPanChange
  });

  const { handleMouseDown: handleDrawStart, handleMouseMove: handleDrawing, handleMouseUp: handleDrawEnd } = usePixelEditor({
    canvasRef, mouseToNatural, naturalToPixel, activeTool, pixelColor: '#ffffff', brushSize: 1, saveState: () => {}
  });

  const { handleMouseDown: handleRigStart, handleMouseMove: handleRigging, handleMouseUp: handleRigEnd } = useRigEditor({
    bones, ikChains, selectedBoneId, currentFrame, mouseToNatural, getBoneWorldTransform, updateBone, updatePose
  });

  const { handleMouseDown: handleHbStart, handleMouseMove: handleHbDrag, handleMouseUp: handleHbEnd, handleContextMenu: handleHbDelete, previewBox } = useHitboxEditor({
    currentFrame, activeHitboxType, mouseToNatural, naturalToPixel, addHitbox, removeHitbox, hitboxes
  });

  const { handleMouseDown: handleTmStart, handleMouseMove: handleTmPaint, handleMouseUp: handleTmEnd } = useTilemapEditor({
    rows: tilemap.rows, cols: tilemap.cols, cellSize: tilemap.cellSize, activeLayerIndex: tilemap.activeLayerIndex, selectedTileIndex: tilemap.selectedTileIndex, zoom: tilemap.zoom, panX: tilemap.panX, panY: tilemap.panY, setTile, setZoom: setTilemapZoom, setPan: setTilemapPan
  });

  useEffect(() => {
    const el = containerRef.current;
    if (el) {
      el.addEventListener('wheel', handleWheel as any, { passive: false });
      return () => el.removeEventListener('wheel', handleWheel as any);
    }
  }, [handleWheel]);

  useEffect(() => {
    if (activeTool === 'pixelEdit') {
      window.addEventListener('mousemove', handleDrawing);
      window.addEventListener('mouseup', handleDrawEnd);
    } else if (activeTool === 'rig') {
      window.addEventListener('mousemove', handleRigging as any);
      window.addEventListener('mouseup', handleRigEnd);
    } else if (activeTool === 'hitbox') {
      window.addEventListener('mousemove', handleHbDrag as any);
      window.addEventListener('mouseup', handleHbEnd as any);
    }
    return () => {
      window.removeEventListener('mousemove', handleDrawing);
      window.removeEventListener('mouseup', handleDrawEnd);
      window.removeEventListener('mousemove', handleRigging as any);
      window.removeEventListener('mouseup', handleRigEnd);
      window.removeEventListener('mousemove', handleHbDrag as any);
      window.removeEventListener('mouseup', handleHbEnd as any);
    };
  }, [activeTool, handleDrawing, handleDrawEnd, handleRigging, handleRigEnd, handleHbDrag, handleHbEnd]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (activeTool === 'pixelEdit') handleDrawStart(e);
    else if (activeTool === 'rig') handleRigStart(e);
    else if (activeTool === 'hitbox') handleHbStart(e);
    else if (activeTool === 'asm' || activeTool === 'tilemap') return; 
    else handlePanStart(e);
  };

  const scale = zoom / 50;

  // -- ASM View --
  if (activeTool === 'asm') {
    return (
      <main className="canvas-area overflow-hidden" ref={containerRef}>
        <StateMachineGraph nodes={smNodes} transitions={smTransitions} activeView={activeTool} updateSmNode={updateSmNode} addSmTransition={addSmTransition} />
      </main>
    );
  }

  // -- Tilemap View --
  if (activeTool === 'tilemap') {
    return (
      <main className="canvas-area overflow-hidden" ref={containerRef}>
        <TilemapCanvas 
          layers={tilemap.layers} rows={tilemap.rows} cols={tilemap.cols} cellSize={tilemap.cellSize} 
          sheetImage={sheetImageRef.current} sheetNaturalW={sheetNaturalW} sheetNaturalH={sheetNaturalH} sheetColumns={columns} sheetRows={rows} 
          zoom={tilemap.zoom} panX={tilemap.panX} panY={tilemap.panY} showGrid={tilemap.showGrid} 
          onMouseDown={handleTmStart} onMouseMove={handleTmPaint} onMouseUp={handleTmEnd}
        />
      </main>
    );
  }

  return (
    <main className="canvas-area" ref={containerRef} onMouseDown={handleMouseDown} onContextMenu={activeTool === 'hitbox' ? handleHbDelete : undefined}>
      {sheetLoaded && (
        <div className="sprite-sheet-container" style={{ transform: `translate(${panX}px, ${panY}px) scale(${scale})`, transformOrigin: '0 0' }}>
          <canvas id="sheetCanvas" ref={canvasRef} />
          <RigOverlay sheetLoaded={sheetLoaded} showBones={true} currentView={activeTool} zoom={zoom} panX={0} panY={0} columns={columns} rows={rows} currentFrame={currentFrame} sheetNaturalW={sheetNaturalW} sheetNaturalH={sheetNaturalH} bones={bones} selectedBoneId={selectedBoneId} hoveredBoneId={hoveredBoneId} getBoneWorldTransform={getBoneWorldTransform} onMouseDown={() => {}} onMouseMove={() => {}} />
          <HitboxOverlay sheetLoaded={sheetLoaded} hitboxVisible={hitboxVisible} currentView={activeTool} zoom={zoom} panX={0} panY={0} columns={columns} rows={rows} currentFrame={currentFrame} sheetNaturalW={sheetNaturalW} sheetNaturalH={sheetNaturalH} hitboxes={hitboxes} previewBox={previewBox} />
        </div>
      )}
    </main>
  );
};

export default CanvasArea;
