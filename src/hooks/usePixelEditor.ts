import { useState, useCallback, useRef } from 'react';

interface PixelEditorProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  mouseToNatural: (e: React.MouseEvent | MouseEvent) => { x: number, y: number };
  naturalToPixel: (coord: { x: number, y: number }) => { frameX: number, frameY: number, isInside: boolean };
  activeTool: string;
  pixelColor: string;
  brushSize: number;
  saveState: () => void;
}

export const usePixelEditor = ({
  canvasRef,
  mouseToNatural,
  naturalToPixel,
  activeTool,
  pixelColor,
  brushSize,
  saveState
}: PixelEditorProps) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const lastPixelRef = useRef<{ x: number, y: number } | null>(null);

  const drawPixel = useCallback((x: number, y: number, color: string, size: number) => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = color;
    if (size === 1) {
      ctx.fillRect(x, y, 1, 1);
    } else {
      ctx.fillRect(x - Math.floor(size / 2), y - Math.floor(size / 2), size, size);
    }
  }, [canvasRef]);

  const drawPixelLine = useCallback((x0: number, y0: number, x1: number, y1: number, color: string, size: number) => {
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = (x0 < x1) ? 1 : -1;
    const sy = (y0 < y1) ? 1 : -1;
    let err = dx - dy;
    let currX = x0, currY = y0;

    while (true) {
      drawPixel(currX, currY, color, size);
      if (currX === x1 && currY === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; currX += sx; }
      if (e2 < dx) { err += dx; currY += sy; }
    }
  }, [drawPixel]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (activeTool !== 'pixelEdit') return;
    
    // Save history state before starting a new stroke
    saveState();

    setIsDrawing(true);
    const nat = mouseToNatural(e);
    const pix = naturalToPixel(nat);

    if (pix.isInside) {
      drawPixel(pix.frameX, pix.frameY, pixelColor, brushSize);
      lastPixelRef.current = { x: pix.frameX, y: pix.frameY };
    }
  }, [activeTool, mouseToNatural, naturalToPixel, drawPixel, pixelColor, brushSize, saveState]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDrawing || activeTool !== 'pixelEdit') return;

    const nat = mouseToNatural(e);
    const pix = naturalToPixel(nat);

    if (pix.isInside && lastPixelRef.current) {
      drawPixelLine(lastPixelRef.current.x, lastPixelRef.current.y, pix.frameX, pix.frameY, pixelColor, brushSize);
      lastPixelRef.current = { x: pix.frameX, y: pix.frameY };
    }
  }, [isDrawing, activeTool, mouseToNatural, naturalToPixel, drawPixelLine, pixelColor, brushSize]);

  const handleMouseUp = useCallback(() => {
    if (isDrawing) {
      setIsDrawing(false);
      lastPixelRef.current = null;
    }
  }, [isDrawing]);

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  };
};
