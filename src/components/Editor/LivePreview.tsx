import React, { useEffect, useRef } from 'react';

interface LivePreviewProps {
  sheetImage: HTMLImageElement | null;
  currentFrame: number;
  columns: number;
  rows: number;
  sheetNaturalW: number;
  sheetNaturalH: number;
}

const LivePreview: React.FC<LivePreviewProps> = ({
  sheetImage,
  currentFrame,
  columns,
  rows,
  sheetNaturalW,
  sheetNaturalH,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!sheetImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fw = sheetNaturalW / columns;
    const fh = sheetNaturalH / rows;

    canvas.width = fw;
    canvas.height = fh;

    const col = (currentFrame - 1) % columns;
    const row = Math.floor((currentFrame - 1) / columns);

    ctx.clearRect(0, 0, fw, fh);
    ctx.drawImage(sheetImage, col * fw, row * fh, fw, fh, 0, 0, fw, fh);
  }, [sheetImage, currentFrame, columns, rows, sheetNaturalW, sheetNaturalH]);

  return (
    <div className="preview-container">
      <div id="livePreview" className="live-preview">
        <canvas ref={canvasRef} id="previewCanvasEl"></canvas>
      </div>
    </div>
  );
};

export default LivePreview;
