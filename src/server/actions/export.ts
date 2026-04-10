import sharp from 'sharp';
import GifEncoder from 'gif-encoder-2';
import JSZip from 'jszip';
import { PNG } from 'pngjs';

interface ExportParams {
  image: string; // Base64 spritesheet
  format: 'gif' | 'zip' | 'apng' | 'png' | 'aseprite';
  columns: number;
  rows: number;
  totalFrames: number;
  fps: number;
  scale: number;
  name: string;
}

export const exportSpriteAction = async (params: ExportParams) => {
  const { image, format, columns, rows, totalFrames, fps, scale, name } = params;
  
  // 1. Prepare Image Buffer
  const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
  const sheetBuffer = Buffer.from(base64Data, 'base64');
  
  // 2. Get Metadata
  const metadata = await sharp(sheetBuffer).metadata();
  if (!metadata.width || !metadata.height) throw new Error("Invalid image");
  
  const fw = Math.floor(metadata.width / columns);
  const fh = Math.floor(metadata.height / rows);
  const outW = fw * scale;
  const outH = fh * scale;

  // 3. Extract Frames
  const frames: Buffer[] = [];
  for (let i = 0; i < totalFrames; i++) {
    const col = i % columns;
    const row = Math.floor(i / columns);
    
    const frame = await sharp(sheetBuffer)
      .extract({ 
        left: col * fw, 
        top: row * fh, 
        width: fw, 
        height: fh 
      })
      .resize(outW, outH, { kernel: 'nearest' }) // Pixel art scale
      .png()
      .toBuffer();
    
    frames.push(frame);
  }

  // 4. Encode based on format
  if (format === 'zip') {
    const zip = new JSZip();
    frames.forEach((buf, i) => {
      zip.file(`${name}_${i + 1}.png`, buf);
    });
    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
    return { 
      success: true, 
      contentType: 'application/zip',
      buffer: zipBuffer.toString('base64'),
      filename: `${name}.zip`
    };
  }

  if (format === 'gif') {
    const encoder = new GifEncoder(outW, outH);
    encoder.setDelay(1000 / fps);
    encoder.start();
    
    for (const frame of frames) {
      // Need raw RGBA for gif-encoder-2
      const raw = await sharp(frame).ensureAlpha().raw().toBuffer();
      encoder.addFrame(raw);
    }
    
    encoder.finish();
    return {
      success: true,
      contentType: 'image/gif',
      buffer: encoder.out.getData().toString('base64'),
      filename: `${name}.gif`
    };
  }

  if (format === 'png' || format === 'aseprite') {
    // For PNG, we just return a high-res scale of the WHOLE sheet
    const scaledSheet = await sharp(sheetBuffer)
      .resize(metadata.width * scale, metadata.height * scale, { kernel: 'nearest' })
      .png()
      .toBuffer();
      
    return {
      success: true,
      contentType: 'image/png',
      buffer: scaledSheet.toString('base64'),
      filename: `${name}_sheet.png`
    };
  }

  throw new Error("Format not supported yet");
};
