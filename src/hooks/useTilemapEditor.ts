import { useState, useCallback, useRef } from 'react';

interface TilemapEditorProps {
  rows: number;
  cols: number;
  cellSize: number;
  activeLayerIndex: number;
  selectedTileIndex: number;
  zoom: number;
  panX: number;
  panY: number;
  setTile: (layerIdx: number, row: number, col: number, tileIdx: number) => void;
  setZoom: (z: number) => void;
  setPan: (x: number, y: number) => void;
}

export const useTilemapEditor = ({
  rows, cols, cellSize, activeLayerIndex, selectedTileIndex, zoom, panX, panY, setTile, setZoom, setPan
}: TilemapEditorProps) => {
  const [isPainting, setIsPainting] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const modeRef = useRef<'paint' | 'erase' | 'pan'>('paint');

  const getCellFromEvent = (e: React.MouseEvent) => {
    const container = e.currentTarget as HTMLDivElement;
    const rect = container.getBoundingClientRect();
    
    // Position relative to the scaled/panned container
    const x = (e.clientX - rect.left) / zoom;
    const y = (e.clientY - rect.top) / zoom;
    
    const col = Math.floor(x / cellSize);
    const row = Math.floor(y / cellSize);
    
    if (col < 0 || col >= cols || row < 0 || row >= rows) return null;
    return { row, col };
  };

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      modeRef.current = 'pan';
      dragStartRef.current = { x: e.clientX, y: e.clientY };
    } else {
      setIsPainting(true);
      modeRef.current = e.button === 2 ? 'erase' : 'paint';
      const cell = getCellFromEvent(e);
      if (cell) {
        setTile(activeLayerIndex, cell.row, cell.col, modeRef.current === 'erase' ? -1 : selectedTileIndex);
      }
    }
  }, [activeLayerIndex, selectedTileIndex, setTile, zoom]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (modeRef.current === 'pan' && dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setPan(panX + dx, panY + dy);
      dragStartRef.current = { x: e.clientX, y: e.clientY };
    } else if (isPainting) {
      const cell = getCellFromEvent(e);
      if (cell) {
        setTile(activeLayerIndex, cell.row, cell.col, modeRef.current === 'erase' ? -1 : selectedTileIndex);
      }
    }
  }, [isPainting, activeLayerIndex, selectedTileIndex, setTile, panX, panY, setPan, zoom]);

  const handleMouseUp = useCallback(() => {
    setIsPainting(false);
    dragStartRef.current = null;
    modeRef.current = 'paint';
  }, []);

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp
  };
};
