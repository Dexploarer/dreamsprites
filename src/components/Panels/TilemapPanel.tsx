import React from 'react';
import { TilemapLayer } from '../../hooks/useSpriteEngine';

interface TilemapPanelProps {
  layers: TilemapLayer[];
  rows: number;
  cols: number;
  cellSize: number;
  activeLayerIndex: number;
  selectedTileIndex: number;
  sheetNaturalW: number;
  sheetNaturalH: number;
  sheetColumns: number;
  sheetRows: number;
  totalFrames: number;
  sheetImage: HTMLImageElement | null;
  onSelectTile: (idx: number) => void;
  onSelectLayer: (idx: number) => void;
  onToggleLayer: (idx: number) => void;
  onResize: (r: number, c: number, s: number) => void;
}

const TilemapPanel: React.FC<TilemapPanelProps> = ({
  layers, rows, cols, cellSize, activeLayerIndex, selectedTileIndex,
  sheetNaturalW, sheetNaturalH, sheetColumns, sheetRows, totalFrames, sheetImage,
  onSelectTile, onSelectLayer, onToggleLayer, onResize
}) => {
  return (
    <div className="panel-content" id="tilemapPanel">
      <div className="panel-header">
        <div className="panel-header-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2"><path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/></svg>
        </div>
        <div>
          <div className="panel-title">Tilemap Editor</div>
          <div className="panel-subtitle">LEVEL BUILDER</div>
        </div>
      </div>

      {/* Layer List */}
      <div className="mb-6">
        <label className="option-group-label mb-2 block uppercase text-[10px] text-zinc-500 font-bold">Layers</label>
        <div className="space-y-1">
          {layers.map((layer, i) => (
            <div 
              key={layer.id} 
              className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${i === activeLayerIndex ? 'bg-zinc-800/80 border border-zinc-700' : 'hover:bg-zinc-900'}`}
              onClick={() => onSelectLayer(i)}
            >
              <div className="w-2.5 h-2.5 rounded-sm" style={{ background: layer.color }}></div>
              <span className="text-xs text-zinc-300 flex-1">{layer.name}</span>
              <button 
                className={`p-1 ${layer.visible ? 'text-zinc-400' : 'text-zinc-700'}`}
                onClick={(e) => { e.stopPropagation(); onToggleLayer(i); }}
              >
                {layer.visible ? '👁' : '—'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Tile Palette */}
      <div className="mb-6">
        <label className="option-group-label mb-2 block uppercase text-[10px] text-zinc-500 font-bold">Tile Palette</label>
        <div className="grid grid-cols-5 gap-1 max-h-[200px] overflow-y-auto pr-1 custom-scrollbar">
          {sheetImage && Array.from({ length: totalFrames }).map((_, i) => {
            const fw = sheetNaturalW / sheetColumns;
            const fh = sheetNaturalH / sheetRows;
            const col = i % sheetColumns;
            const row = Math.floor(i / sheetColumns);
            
            return (
              <div 
                key={i}
                className={`aspect-square border-2 rounded-sm cursor-pointer overflow-hidden bg-black ${selectedTileIndex === i ? 'border-yellow-500' : 'border-zinc-800 hover:border-zinc-600'}`}
                onClick={() => onSelectTile(i)}
              >
                <div style={{
                  width: '100%', height: '100%',
                  backgroundImage: `url(${sheetImage.src})`,
                  backgroundSize: `${sheetColumns * 100}% ${sheetRows * 100}%`,
                  backgroundPosition: `${(col / (sheetColumns - 1)) * 100 || 0}% ${(row / (sheetRows - 1)) * 100 || 0}%`,
                  imageRendering: 'pixelated'
                }}></div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grid Settings */}
      <div className="option-group">
        <label className="option-group-label">Grid Size</label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="flex flex-col">
            <span className="text-[9px] text-zinc-600 ml-1">COLS</span>
            <input 
              type="number" className="p-2 bg-zinc-900 border border-zinc-800 rounded text-xs" 
              value={cols} onChange={(e) => onResize(rows, parseInt(e.target.value) || 1, cellSize)}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] text-zinc-600 ml-1">ROWS</span>
            <input 
              type="number" className="p-2 bg-zinc-900 border border-zinc-800 rounded text-xs" 
              value={rows} onChange={(e) => onResize(parseInt(e.target.value) || 1, cols, cellSize)}
            />
          </div>
        </div>
      </div>

      <div className="panel-actions mt-6">
        <button className="btn btn-outline btn-full text-xs text-zinc-500">
          Clear Active Layer
        </button>
      </div>
    </div>
  );
};

export default TilemapPanel;
