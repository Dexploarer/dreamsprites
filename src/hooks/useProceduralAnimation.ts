import { useCallback } from 'react';

export const useProceduralAnimation = () => {
  const applyTransform = useCallback((
    srcCanvas: HTMLCanvasElement,
    dx: number,
    dy: number,
    sx: number,
    sy: number,
    rotation: number
  ) => {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const ctx = out.getContext('2d');
    if (!ctx) return out;

    ctx.save();
    ctx.translate(w / 2 + dx, h / 2 + dy);
    ctx.rotate(rotation);
    ctx.scale(sx, sy);
    ctx.drawImage(srcCanvas, -w / 2, -h / 2);
    ctx.restore();

    return out;
  }, []);

  const generateLoop = useCallback((
    srcCanvas: HTMLCanvasElement,
    preset: string,
    totalFrames: number,
    intensity: number,
    speed: number
  ) => {
    const frames: HTMLCanvasElement[] = [];

    for (let i = 0; i < totalFrames; i++) {
      const t = (i / totalFrames) * Math.PI * 2 * speed;
      let frame: HTMLCanvasElement;

      switch (preset) {
        case 'idle':
          frame = applyTransform(srcCanvas, 0, Math.sin(t) * intensity * 2, 1, 1, 0);
          break;
        case 'float':
          frame = applyTransform(srcCanvas, 0, Math.sin(t) * intensity * 4, 1, 1, 0);
          break;
        case 'shake':
          frame = applyTransform(srcCanvas, Math.sin(t * 7.3) * intensity * 2, Math.cos(t * 5.1) * intensity * 1, 1, 1, 0);
          break;
        case 'pulse':
          const s = 1 + Math.sin(t) * intensity * 0.08;
          frame = applyTransform(srcCanvas, 0, 0, s, s, 0);
          break;
        case 'squash':
          const phase = Math.sin(t);
          frame = applyTransform(srcCanvas, 0, 0, 1 + phase * intensity * 0.1, 1 - phase * intensity * 0.1, 0);
          break;
        default:
          frame = srcCanvas;
      }
      frames.push(frame);
    }

    return frames;
  }, [applyTransform]);

  return { generateLoop };
};
