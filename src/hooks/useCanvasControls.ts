import { useState, useCallback, useEffect } from 'react';

interface ControlsProps {
  zoom: number;
  panX: number;
  panY: number;
  sheetLoaded: boolean;
  onZoomChange: (zoom: number) => void;
  onPanChange: (x: number, y: number) => void;
}

export const useCanvasControls = ({ 
  zoom, panX, panY, sheetLoaded, onZoomChange, onPanChange 
}: ControlsProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  const handleWheel = useCallback((e: WheelEvent) => {
    if (!sheetLoaded) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 10 : -10;
    const newZoom = Math.max(10, Math.min(400, zoom + delta));
    onZoomChange(newZoom);
  }, [zoom, sheetLoaded, onZoomChange]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!sheetLoaded) return;
    // Don't drag if picking a tool or interacting with UI
    if ((e.target as HTMLElement).closest('button')) return;

    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setPanStart({ x: panX, y: panY });
  }, [sheetLoaded, panX, panY]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    onPanChange(panStart.x + dx, panStart.y + dy);
  }, [isDragging, dragStart, panStart, onPanChange]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  return {
    handleWheel,
    handleMouseDown,
  };
};
