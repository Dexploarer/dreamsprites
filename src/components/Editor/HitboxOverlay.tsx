import React, { useRef, useEffect, useCallback } from 'react';
import { Hitbox } from '../../hooks/useSpriteEngine';

interface HitboxOverlayProps {
  sheetLoaded: boolean;
  hitboxVisible: boolean;
  currentView: string;
  zoom: number;
  panX: number;
  panY: number;
  columns: number;
  rows: number;
  currentFrame: number;
  sheetNaturalW: number;
  sheetNaturalH: number;
  hitboxes: Hitbox[];
  previewBox: Hitbox | null;
}

const HitboxOverlay: React.FC<HitboxOverlayProps> = ({
  sheetLoaded, hitboxVisible, currentView, zoom, panX, panY,
  columns, rows, currentFrame, sheetNaturalW, sheetNaturalH,
  hitboxes, previewBox
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const colors = {
    attack: 'rgba(239, 68, 68, 0.4)',  // Red
    hurt: 'rgba(59, 130, 246, 0.4)',    // Blue
    push: 'rgba(34, 197, 94, 0.4)',     // Green
  };

  const borderColors = {
    attack: '#ef4444',
    hurt: '#3b82f6',
    push: '#22c55e',
  };

  const draw = useCallback(() => {
    if (!canvasRef.current || !hitboxVisible) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!sheetLoaded) return;

    const scale = zoom / 50;
    const fw = sheetNaturalW / columns;
    const fh = sheetNaturalH / rows;
    const col = (currentFrame - 1) % columns;
    const row = Math.floor((currentFrame - 1) / columns);

    const frameSX = panX + (col * fw * scale);
    const frameSY = panY + (row * fh * scale);

    const drawBox = (box: Hitbox, isPreview = false) => {
      const sx = frameSX + box.x * scale;
      const sy = frameSY + box.y * scale;
      const sw = box.w * scale;
      const sh = box.h * scale;

      ctx.fillStyle = isPreview ? 'rgba(255, 255, 255, 0.2)' : colors[box.type];
      ctx.strokeStyle = isPreview ? '#ffffff' : borderColors[box.type];
      ctx.lineWidth = isPreview ? 1 : 2;
      
      ctx.fillRect(sx, sy, sw, sh);
      ctx.strokeRect(sx, sy, sw, sh);

      if (!isPreview) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '10px monospace';
        ctx.fillText(box.type.toUpperCase(), sx + 4, sy + 12);
      }
    };

    hitboxes.forEach(box => drawBox(box));
    if (previewBox) drawBox(previewBox, true);

  }, [
    hitboxVisible, sheetLoaded, zoom, panX, panY, columns, rows, 
    currentFrame, sheetNaturalW, sheetNaturalH, hitboxes, previewBox
  ]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <canvas 
      ref={canvasRef}
      id="hitboxOverlay"
      className="hitbox-overlay"
      style={{ 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        pointerEvents: 'none',
        zIndex: 10
      }}
    />
  );
};

export default HitboxOverlay;
