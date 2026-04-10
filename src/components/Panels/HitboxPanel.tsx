import React from 'react';
import { Hitbox } from '../../hooks/useSpriteEngine';

interface HitboxPanelProps {
  currentFrame: number;
  hitboxes: Hitbox[];
  activeType: string;
  setActiveType: (type: 'attack' | 'hurt' | 'push') => void;
  copyToNext: () => void;
  clearFrame: (frame: number) => void;
  removeHitbox: (frame: number, index: number) => void;
}

const HitboxPanel: React.FC<HitboxPanelProps> = ({
  currentFrame, hitboxes, activeType, setActiveType,
  copyToNext, clearFrame, removeHitbox
}) => {
  const typeColors = {
    attack: '#ef4444',
    hurt: '#3b82f6',
    push: '#22c55e'
  };

  return (
    <div className="panel-content" id="hitboxPanel">
      <div className="panel-header">
        <div className="panel-header-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2"><path d="M12 2L9 9l-7 3 7 3 3 7 3-7 7-3-7-3-3-7z"/></svg>
        </div>
        <div>
          <div className="panel-title">Hitbox Editor</div>
          <div className="panel-subtitle">FRAME {currentFrame} COLLISION</div>
        </div>
      </div>

      <div className="option-group">
        <label className="option-group-label">Active Box Type</label>
        <div className="grid grid-cols-3 gap-2 mt-2">
          {(['attack', 'hurt', 'push'] as const).map(type => (
            <button
              key={type}
              className={`btn btn-outline text-[10px] py-2 uppercase tracking-tight ${activeType === type ? 'ring-2 ring-offset-2 ring-offset-black' : ''}`}
              style={{ borderColor: activeType === type ? typeColors[type] : '#3f3f46', color: activeType === type ? '#fff' : '#71717a' }}
              onClick={() => setActiveType(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="panel-actions mt-6 flex flex-col gap-2">
        <button className="btn btn-primary btn-full shadow-lg" onClick={copyToNext}>
          Copy to Next Frame
        </button>
        <button className="btn btn-outline btn-full text-xs text-zinc-500" onClick={() => clearFrame(currentFrame)}>
          Clear Current Frame
        </button>
      </div>

      <div className="mt-8">
        <label className="option-group-label mb-2 block">Active Boxes ({hitboxes.length})</label>
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
          {hitboxes.map((box, i) => (
            <div key={i} className="flex items-center justify-between p-2 rounded bg-zinc-900/50 border border-zinc-700/50 group">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ background: typeColors[box.type] }}></div>
                <div className="text-[10px] uppercase font-bold text-zinc-300">{box.type}</div>
                <div className="text-[9px] text-zinc-500 font-mono">[{box.x},{box.y},{box.w}x{box.h}]</div>
              </div>
              <button 
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 text-zinc-600"
                onClick={() => removeHitbox(currentFrame, i)}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
          ))}
          {hitboxes.length === 0 && (
            <div className="text-center py-8 text-zinc-600 italic text-sm border-2 border-dashed border-zinc-800 rounded-lg">
              Click & drag on canvas to add a hitbox
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HitboxPanel;
