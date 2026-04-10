import React from 'react';

interface EffectsPanelProps {
  emitter: any;
  setEmitter: (e: any) => void;
}

const EffectsPanel: React.FC<EffectsPanelProps> = ({ emitter, setEmitter }) => {
  const handleChange = (key: string, value: any) => {
    setEmitter({ ...emitter, [key]: value });
  };

  return (
    <div className="panel-content" id="effectsPanel">
      <div className="panel-header">
        <div className="panel-header-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2"><path d="M12 2L9 9l-7 3 7 3 3 7 3-7 7-3-7-3-3-7z"/></svg>
        </div>
        <div>
          <div className="panel-title">Particle FX</div>
          <div className="panel-subtitle">VFX EMITTER</div>
        </div>
      </div>

      <div className="option-group">
        <label className="option-group-label">Emitter Preset</label>
        <select 
          className="btn btn-outline btn-full text-left" 
          value={emitter.preset}
          onChange={(e) => handleChange('preset', e.target.value)}
        >
          <option value="smoke">Smoke</option>
          <option value="fire">Fire</option>
          <option value="sparkls">Sparkles</option>
          <option value="magic">Magic</option>
        </select>
      </div>

      <div className="slider-group">
        <div className="slider-label">
          <span>Emission Rate</span>
          <span className="slider-val">{emitter.rate}</span>
        </div>
        <input 
          type="range" 
          className="slider" 
          min="1" max="100" 
          value={emitter.rate}
          onChange={(e) => handleChange('rate', parseInt(e.target.value))}
        />
      </div>

      <div className="slider-group">
        <div className="slider-label">
          <span>Particle Speed</span>
          <span className="slider-val">{emitter.speed.toFixed(1)}</span>
        </div>
        <input 
          type="range" 
          className="slider" 
          min="1" max="50" 
          value={emitter.speed * 10}
          onChange={(e) => handleChange('speed', parseInt(e.target.value) / 10)}
        />
      </div>

      <div className="slider-group">
        <div className="slider-label">
          <span>Spread Angle</span>
          <span className="slider-val">{emitter.spread}°</span>
        </div>
        <input 
          type="range" 
          className="slider" 
          min="0" max="360" 
          value={emitter.spread}
          onChange={(e) => handleChange('spread', parseInt(e.target.value))}
        />
      </div>

      <div className="panel-actions mt-4">
        <button className="btn btn-primary btn-full">
          Apply FX to Frame
        </button>
      </div>
    </div>
  );
};

export default EffectsPanel;
