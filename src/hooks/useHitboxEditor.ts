import { useState, useCallback, useRef } from 'react';
import { Hitbox } from './useSpriteEngine';

interface HitboxEditorProps {
  currentFrame: number;
  activeHitboxType: 'attack' | 'hurt' | 'push';
  mouseToNatural: (e: React.MouseEvent | MouseEvent) => { x: number; y: number };
  naturalToPixel: (coord: { x: number; y: number }) => { frameX: number; frameY: number; isInside: boolean };
  addHitbox: (frame: number, hitbox: Hitbox) => void;
  removeHitbox: (frame: number, index: number) => void;
  hitboxes: Hitbox[];
}

export const useHitboxEditor = ({
  currentFrame,
  activeHitboxType,
  mouseToNatural,
  naturalToPixel,
  addHitbox,
  removeHitbox,
  hitboxes
}: HitboxEditorProps) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [previewBox, setPreviewBox] = useState<Hitbox | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left-click to draw
    const pos = mouseToNatural(e);
    const pix = naturalToPixel(pos);

    if (pix.isInside) {
      setIsDrawing(true);
      startPosRef.current = pos;
    }
  }, [mouseToNatural, naturalToPixel]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDrawing || !startPosRef.current) return;
    const pos = mouseToNatural(e);

    const x = Math.min(startPosRef.current.x, pos.x);
    const y = Math.min(startPosRef.current.y, pos.y);
    const w = Math.abs(pos.x - startPosRef.current.x);
    const h = Math.abs(pos.y - startPosRef.current.y);

    setPreviewBox({ type: activeHitboxType, x, y, w, h });
  }, [isDrawing, activeHitboxType, mouseToNatural]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (!isDrawing || !startPosRef.current) return;
    setIsDrawing(false);
    
    if (previewBox && previewBox.w > 2 && previewBox.h > 2) {
      addHitbox(currentFrame, previewBox);
    }
    setPreviewBox(null);
    startPosRef.current = null;
  }, [isDrawing, previewBox, currentFrame, addHitbox]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const pos = mouseToNatural(e);
    
    // Hit detection for deletion
    const idx = hitboxes.findIndex(b => 
      pos.x >= b.x && pos.x <= b.x + b.w && 
      pos.y >= b.y && pos.y <= b.y + b.h
    );

    if (idx >= 0) {
      removeHitbox(currentFrame, idx);
    }
  }, [mouseToNatural, hitboxes, removeHitbox, currentFrame]);

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleContextMenu,
    previewBox
  };
};
