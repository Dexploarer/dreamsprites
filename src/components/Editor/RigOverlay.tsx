import React, { useRef, useEffect, useCallback } from 'react';
import { Bone } from '../../hooks/useSpriteEngine';

interface RigOverlayProps {
  sheetLoaded: boolean;
  showBones: boolean;
  currentView: string;
  zoom: number;
  panX: number;
  panY: number;
  columns: number;
  rows: number;
  currentFrame: number;
  sheetNaturalW: number;
  sheetNaturalH: number;
  bones: Record<string, Bone>;
  selectedBoneId: string | null;
  hoveredBoneId: string | null;
  getBoneWorldTransform: (id: string) => { x: number; y: number; angle: number };
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseMove: (e: React.MouseEvent) => void;
}

const RigOverlay: React.FC<RigOverlayProps> = ({
  sheetLoaded, showBones, currentView, zoom, panX, panY,
  columns, rows, currentFrame, sheetNaturalW, sheetNaturalH,
  bones, selectedBoneId, hoveredBoneId, getBoneWorldTransform,
  onMouseDown, onMouseMove
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    if (!canvasRef.current || !showBones || currentView !== 'rig') return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Use parent container for overlay sizing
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

    // Frame origin in screen-space (relative to the pan/zoom container)
    // We actually need the absolute screen position of the sprite sheet container
    const frameSX = panX + (col * fw * scale);
    const frameSY = panY + (row * fh * scale);

    const boneThickness = Math.max(2, 2 / scale);

    Object.keys(bones).forEach(boneId => {
      const bone = bones[boneId];
      const w = getBoneWorldTransform(boneId);
      const tipX = w.x + Math.cos(w.angle) * bone.length;
      const tipY = w.y + Math.sin(w.angle) * bone.length;

      // Screen coordinates
      const sx1 = frameSX + w.x * scale;
      const sy1 = frameSY + w.y * scale;
      const sx2 = frameSX + tipX * scale;
      const sy2 = frameSY + tipY * scale;

      const isSelected = selectedBoneId === boneId;
      const isHovered = hoveredBoneId === boneId;
      const color = isSelected ? '#ffffff' : (isHovered ? '#e2e8f0' : bone.color);

      // Bone Line
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.strokeStyle = color;
      ctx.lineWidth = isSelected || isHovered ? boneThickness + 2 : boneThickness;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Root Diamond
      const jSize = Math.max(4, 4 / scale);
      ctx.save();
      ctx.translate(sx1, sy1);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = color;
      ctx.fillRect(-jSize/2, -jSize/2, jSize, jSize);
      ctx.restore();

      // Tip Circle
      const tSize = Math.max(3, 3 / scale);
      ctx.beginPath();
      ctx.arc(sx2, sy2, tSize, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });
  }, [
    showBones, currentView, sheetLoaded, zoom, panX, panY, columns, rows, 
    currentFrame, sheetNaturalW, sheetNaturalH, bones, selectedBoneId, 
    hoveredBoneId, getBoneWorldTransform
  ]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <canvas 
      ref={canvasRef}
      id="rigOverlay"
      className="rig-overlay"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      style={{ 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        pointerEvents: currentView === 'rig' ? 'auto' : 'none',
        zIndex: 5
      }}
    />
  );
};

export default RigOverlay;
