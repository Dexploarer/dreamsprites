import React, { useState } from 'react';

interface ExportPanelProps {
  sheetImage: string;
  columns: number;
  rows: number;
  totalFrames: number;
  fps: number;
  name?: string;
}

const ExportPanel: React.FC<ExportPanelProps> = ({ 
  sheetImage, columns, rows, totalFrames, fps, name = 'sprite' 
}) => {
  const [format, setFormat] = useState('gif');
  const [scale, setScale] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const [exportUrl, setExportUrl] = useState<string | null>(null);

  const handleExport = async () => {
    setIsExporting(true);
    setExportUrl(null);
    try {
      const res = await fetch('http://localhost:3001/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: sheetImage,
          format,
          columns,
          rows,
          totalFrames,
          fps,
          scale,
          name
        })
      });
      const data = await res.json();
      if (data.success) {
        // Convert base64 back to blob for download
        const byteCharacters = atob(data.buffer);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: data.contentType });
        const url = URL.createObjectURL(blob);
        setExportUrl(url);

        // Auto-download
        const a = document.createElement('a');
        a.href = url;
        a.download = data.filename;
        a.click();
      }
    } catch (err) {
      console.error("Export failed", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="panel-content" id="exportPanel">
      <div className="panel-header">
        <div className="panel-header-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
        </div>
        <div>
          <div className="panel-title">Asset Export</div>
          <div className="panel-subtitle">MULTI-FORMAT OUTPUT</div>
        </div>
      </div>

      <div className="option-group">
        <label className="option-group-label">Output Format</label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {['gif', 'zip', 'png', 'apng'].map(f => (
            <button
              key={f}
              className={`btn btn-outline text-xs uppercase tracking-tight py-2 ${format === f ? 'bg-zinc-800 border-zinc-500 text-white' : 'text-zinc-500'}`}
              onClick={() => setFormat(f)}
            >
              {f === 'png' ? 'sheet' : f}
            </button>
          ))}
        </div>
      </div>

      <div className="option-group mt-6">
        <label className="option-group-label">Scale Multiplier</label>
        <div className="flex gap-2 mt-2">
          {[1, 2, 4, 8].map(s => (
            <button
              key={s}
              className={`flex-1 py-1 rounded border text-[10px] ${scale === s ? 'bg-zinc-800 border-zinc-500' : 'border-zinc-800 text-zinc-600'}`}
              onClick={() => setScale(s)}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 space-y-4">
        <button 
          className={`btn btn-primary btn-full shadow-lg h-12 flex items-center justify-center gap-2 ${isExporting ? 'opacity-50' : ''}`}
          disabled={isExporting}
          onClick={handleExport}
        >
          {isExporting ? (
            <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
              <span>Export {format.toUpperCase()}</span>
            </>
          )}
        </button>

        {exportUrl && (
          <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-center text-[11px] animate-in fade-in slide-in-from-bottom-2">
            Success! File ready for download.
          </div>
        )}
      </div>

      <div className="mt-8 p-4 rounded-lg bg-zinc-900/50 border border-zinc-800 text-[10px] text-zinc-500 leading-relaxed italic">
        * GIF and APNG exports maintain original FPS and transparency. ZIP includes individual frame PNGs for engine import.
      </div>
    </div>
  );
};

export default ExportPanel;
