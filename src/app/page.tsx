'use client';

import React, { useState, useRef, useEffect } from 'react';
import Header from '../components/Header/Header';
import Sidebar from '../components/Sidebar/Sidebar';
import AIPanel from '../components/Panels/AIPanel';
import EffectsPanel from '../components/Panels/EffectsPanel';
import RigPanel from '../components/Panels/RigPanel';
import HitboxPanel from '../components/Panels/HitboxPanel';
import StateMachinePanel from '../components/Panels/StateMachinePanel';
import ExportPanel from '../components/Panels/ExportPanel';
import TilemapPanel from '../components/Panels/TilemapPanel';
import CanvasArea from '../components/Editor/CanvasArea';
import Timeline from '../components/Editor/Timeline';
import LivePreview from '../components/Editor/LivePreview';
import { useSpriteEngine, SpriteState } from '../hooks/useSpriteEngine';
import { useParticleEngine } from '../hooks/useParticleEngine';

export default function Home() {
  const { 
    state, setState, canvasRef, containerRef, sheetImageRef, onFileLoaded, setZoom, setPan, setCurrentFrame, togglePlay, mouseToNatural, naturalToPixel, getBoneWorldTransform, getBoneWorldTip, updateBone, updatePose, addBone,
    addHitbox, removeHitbox, copyHitboxesToNext, clearHitboxes,
    addSmNode, addSmTransition, updateSmNode,
    setTile, toggleLayerVisibility, resizeGrid
  } = useSpriteEngine();
  
  const { emitter, setEmitter, updateParticles, renderParticles } = useParticleEngine();

  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const [activeTool, setActiveTool] = useState(state.currentView);

  useEffect(() => { setState((prev: SpriteState) => ({ ...prev, currentView: activeTool })); }, [activeTool, setState]);

  useEffect(() => {
    if (activeTool === 'effects') {
      let frameId: number;
      const loop = () => {
        if (fxCanvasRef.current) {
          const ctx = fxCanvasRef.current.getContext('2d');
          if (ctx) { updateParticles(fxCanvasRef.current.width, fxCanvasRef.current.height); renderParticles(ctx, fxCanvasRef.current.width, fxCanvasRef.current.height); }
        }
        frameId = requestAnimationFrame(loop);
      };
      loop();
      return () => cancelAnimationFrame(frameId);
    }
  }, [activeTool, updateParticles, renderParticles]);

  // Track sheet data for export
  const [sheetDataBase64, setSheetDataBase64] = useState<string | null>(null);
  useEffect(() => {
    if (activeTool === 'export' && canvasRef.current) {
      setSheetDataBase64(canvasRef.current.toDataURL());
    }
  }, [activeTool, canvasRef]);

  return (
    <div className="min-h-screen bg-[#09090b] text-[#e2e8f0] font-[Inter,sans-serif]">
      <Header />
      <div className="app-layout">
        <Sidebar activeTool={activeTool} onToolChange={setActiveTool} />
        <aside className="left-panel overflow-y-auto custom-scrollbar">
          {activeTool === 'ai' && <AIPanel onImageGenerated={onFileLoaded} />}
          {activeTool === 'effects' && <EffectsPanel emitter={emitter} setEmitter={setEmitter} />}
          {activeTool === 'rig' && <RigPanel bones={state.rig.bones} selectedBoneId={state.rig.selectedBoneId} addBone={addBone} updateBone={updateBone} />}
          {activeTool === 'hitbox' && (
            <HitboxPanel 
              currentFrame={state.currentFrame} 
              hitboxes={state.hitboxes[state.currentFrame] || []} 
              activeType={state.activeHitboxType} 
              setActiveType={(type) => setState((prev: SpriteState) => ({ ...prev, activeHitboxType: type }))} 
              copyToNext={copyHitboxesToNext} 
              clearFrame={clearHitboxes} 
              removeHitbox={removeHitbox} 
            />
          )}
          {activeTool === 'asm' && (
            <StateMachinePanel nodes={state.smNodes} transitions={state.smTransitions} addSmNode={addSmNode} addSmTransition={addSmTransition} updateSmNode={updateSmNode} />
          )}
          {activeTool === 'tilemap' && (
            <TilemapPanel 
              layers={state.tilemap.layers} rows={state.tilemap.rows} cols={state.tilemap.cols} cellSize={state.tilemap.cellSize} 
              activeLayerIndex={state.tilemap.activeLayerIndex} selectedTileIndex={state.tilemap.selectedTileIndex} 
              sheetNaturalW={state.sheetNaturalW} sheetNaturalH={state.sheetNaturalH} sheetColumns={state.columns} sheetRows={state.rows} 
              totalFrames={state.totalFrames} sheetImage={sheetImageRef.current} 
              onSelectTile={(idx) => setState((prev: SpriteState) => ({ ...prev, tilemap: { ...prev.tilemap, selectedTileIndex: idx } }))} 
              onSelectLayer={(idx) => setState((prev: SpriteState) => ({ ...prev, tilemap: { ...prev.tilemap, activeLayerIndex: idx } }))} 
              onToggleLayer={toggleLayerVisibility} 
              onResize={resizeGrid} 
            />
          )}
          {activeTool === 'export' && (
            <ExportPanel sheetImage={sheetDataBase64 || ''} columns={state.columns} rows={state.rows} totalFrames={state.totalFrames} fps={state.fps} name="sprite_animation" />
          )}
        </aside>

        <CanvasArea 
          canvasRef={canvasRef} containerRef={containerRef} sheetImageRef={sheetImageRef} zoom={state.zoom} panX={state.panX} panY={state.panY} sheetLoaded={state.sheetLoaded} onZoomChange={setZoom} onPanChange={setPan} activeTool={activeTool} mouseToNatural={mouseToNatural} naturalToPixel={naturalToPixel} bones={state.rig.bones} ikChains={state.rig.ikChains} selectedBoneId={state.rig.selectedBoneId} hoveredBoneId={state.rig.hoveredBoneId} currentFrame={state.currentFrame} sheetNaturalW={state.sheetNaturalW} sheetNaturalH={state.sheetNaturalH} columns={state.columns} rows={state.rows} getBoneWorldTransform={getBoneWorldTransform} updateBone={updateBone} updatePose={updatePose}
          hitboxes={state.hitboxes[state.currentFrame] || []} hitboxVisible={state.hitboxVisible} activeHitboxType={state.activeHitboxType} addHitbox={addHitbox} removeHitbox={removeHitbox}
          smNodes={state.smNodes} smTransitions={state.smTransitions} updateSmNode={updateSmNode} addSmTransition={addSmTransition}
          tilemap={state.tilemap} setTile={setTile} 
          setTilemapZoom={(z) => setState((prev: SpriteState) => ({ ...prev, tilemap: { ...prev.tilemap, zoom: z } }))}
          setTilemapPan={(x, y) => setState((prev: SpriteState) => ({ ...prev, tilemap: { ...prev.tilemap, panX: x, panY: y } }))}
        />

        <aside className="right-panel">
          <div className="right-tabs"><button className="right-tab active">Preview</button></div>
          <div className="right-tab-content active px-4 py-8">
            <LivePreview sheetImage={sheetImageRef.current} currentFrame={state.currentFrame} columns={state.columns} rows={state.rows} sheetNaturalW={state.sheetNaturalW} sheetNaturalH={state.sheetNaturalH} />
            {(activeTool === 'asm' || activeTool === 'export' || activeTool === 'tilemap') && (
              <div className="mt-8 p-4 bg-zinc-900/50 rounded-lg border border-zinc-800 text-[10px] text-zinc-500 font-mono italic">
                {activeTool === 'asm' && 'ASM Logic active.'}
                {activeTool === 'export' && 'Exporting animation sequence...'}
                {activeTool === 'tilemap' && 'Focus: Layer ' + state.tilemap.layers[state.tilemap.activeLayerIndex].name}
              </div>
            )}
          </div>
        </aside>
      </div>
      <Timeline currentFrame={state.currentFrame} totalFrames={state.totalFrames} onFrameChange={setCurrentFrame} isPlaying={state.isPlaying} onTogglePlay={togglePlay} />
    </div>
  );
}
