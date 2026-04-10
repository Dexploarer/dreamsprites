import React, { useState } from 'react';

interface ProcAnimPanelProps {
  onApply: (preset: string, intensity: number, speed: number) => void;
}

const ProcAnimPanel: React.FC<ProcAnimPanelProps> = ({ onApply }) => {
  const [preset, setPreset] = useState('idle');
  const [intensity, setIntensity] = useState(1.0);
  const [speed, setSpeed] = useState(1.0);

  return (
    <div className="panel-content" id="procAnimPanel">
      <div className="panel-header">
        <div className="panel-header-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><path d="M12 2L9 9l-7 3 7 3 3 7 3-7 7-3-7-3-3-7z"/></svg>
        </div>
        <div>
          <div className="panel-title">Procedural Anim</div>
          <div className="panel-subtitle">AUTO-ANIMATOR</div>
        </div>
      </div>

      <div className="option-group">
        <label className="option-group-label">Animation Preset</label>
        <select 
          className="btn btn-outline btn-full text-left" 
          value={preset}
          onChange={(e) => setPreset(e.target.value)}
        >
          <option value="idle">Idle Loop</option>
          <option value="float">Floating</option>
          <option value="shake">Shaking</option>
          <option value="pulse">Pulse / Scale</option>
          <option value="squash">Squash & Stretch</option>
        </select>
      </div>

      <div className="slider-group">
        <div className="slider-label">
          <span>Intensity</span>
          <span className="slider-val">{intensity.toFixed(1)}</span>
        </div>
        <input 
          type="range" 
          className="slider" 
          min="1" max="50" 
          value={intensity * 10}
          onChange={(e) => setIntensity(parseInt(e.target.value) / 10)}
        />
      </div>

      <div className="slider-group">
        <div className="slider-label">
          <span>Animation Speed</span>
          <span className="slider-val">{speed.toFixed(1)}</span>
        </div>
        <input 
          type="range" 
          className="slider" 
          min="1" max="50" 
          value={speed * 10}
          onChange={(e) => setSpeed(parseInt(e.target.value) / 10)}
        />
      </div>

      <div className="panel-actions mt-4">
        <button 
          className="btn btn-primary btn-full"
          onClick={() => onApply(preset, intensity, speed)}
        >
          Generate Animation
        </button>
      </div>
    </div>
  );
};

export default ProcAnimPanel;
