import React, { useRef, useEffect, useCallback } from 'react';
import { TilemapLayer } from '../../hooks/useSpriteEngine';

interface TilemapCanvasProps {
  layers: TilemapLayer[];
  rows: number;
  cols: number;
  cellSize: number;
  sheetImage: HTMLImageElement | null;
  sheetNaturalW: number;
  sheetNaturalH: number;
  sheetColumns: number;
  sheetRows: number;
  zoom: number;
  panX: number;
  panY: number;
  showGrid: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onMouseUp: (e: React.MouseEvent) => void;
}

const TilemapCanvas: React.FC<TilemapCanvasProps> = ({
  layers, rows, cols, cellSize, sheetImage, sheetNaturalW, sheetNaturalH, sheetColumns, sheetRows,
  zoom, panX, panY, showGrid, onMouseDown, onMouseMove, onMouseUp
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    if (!canvasRef.current || !sheetImage) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Full area
    canvas.width = cols * cellSize;
    canvas.height = rows * cellSize;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Pixelated rendering
    ctx.imageSmoothingEnabled = false;

    const fw = sheetNaturalW / sheetColumns;
    const fh = sheetNaturalH / sheetRows;

    // Render layers
    layers.forEach(layer => {
      if (!layer.visible) return;
      
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const tileIdx = layer.grid[r]?.[c];
          if (tileIdx !== undefined && tileIdx !== -1) {
            const sx = (tileIdx % sheetColumns) * fw;
            const sy = Math.floor(tileIdx / sheetColumns) * fh;
            ctx.drawImage(sheetImage, sx, sy, fw, fh, c * cellSize, r * cellSize, cellSize, cellSize);
          }
        }
      }

      // Special rendering for Collision layer - semi-transparent overlay
      if (layer.name === 'Collision') {
        ctx.fillStyle = 'rgba(185, 28, 28, 0.4)';
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (layer.grid[r]?.[c] !== -1) {
              ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
            }
          }
        }
      }
    });

    // Draw Grid
    if (showGrid) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= cols; i++) {
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, rows * cellSize);
      }
      for (let j = 0; j <= rows; j++) {
        ctx.moveTo(0, j * cellSize);
        ctx.lineTo(cols * cellSize, j * cellSize);
      }
      ctx.stroke();
    }
  }, [layers, rows, cols, cellSize, sheetImage, sheetNaturalW, sheetNaturalH, sheetColumns, sheetRows, showGrid]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div className="tilemap-wrapper" style={{ 
      width: '100%', height: '100%', background: '#09090b', overflow: 'hidden', cursor: 'cell',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div 
        className="tilemap-container shadow-2xl" 
        style={{ 
          transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
          transformOrigin: 'center center',
          width: cols * cellSize,
          height: rows * cellSize,
          flexShrink: 0
        }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onContextMenu={(e) => e.preventDefault()}
      >
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
};

export default TilemapCanvas;
