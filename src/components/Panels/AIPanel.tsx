import React, { useState } from 'react';
import axios from 'axios';

interface AIPanelProps {
  onImageGenerated: (img: HTMLImageElement, prompt: string) => void;
}

const AIPanel: React.FC<AIPanelProps> = ({ onImageGenerated }) => {
  const [modelTier, setModelTier] = useState('pro');
  const [style, setStyle] = useState('pixel_art');
  const [resolution, setResolution] = useState('1k');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    try {
      const response = await axios.post('http://localhost:3001/api/generate', {
        prompt,
        style,
        resolution,
        model_tier: modelTier
      });

      if (response.data.success && response.data.image) {
        const img = new Image();
        img.onload = () => {
          onImageGenerated(img, prompt);
          setIsGenerating(false);
        };
        img.src = response.data.image;
      }
    } catch (error) {
      console.error("Generation failed:", error);
      setIsGenerating(false);
    }
  };

  return (
    <div className="panel-content" id="aiPanel">
      <div className="panel-header">
        <div className="panel-header-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2"><path d="M12 2L9 9l-7 3 7 3 3 7 3-7 7-3-7-3-3-7z"/></svg>
        </div>
        <div>
          <div className="panel-title">AI Generator</div>
          <div className="panel-subtitle">NANOBANANA PRO</div>
        </div>
      </div>

      <div className="ai-ready">
        <div className="ai-ready-title">Ready to Create</div>
        <div className="ai-ready-desc">Describe a character or object to generate a sprite sheet animation.</div>
      </div>

      <div className="ai-options">
        <div className="option-group">
          <label className="option-group-label">Art Style</label>
          <div className="style-selector">
            {['pixel_art', 'hand_drawn', 'vector', 'retro_8bit'].map((s) => (
              <button 
                key={s} 
                className={`style-btn ${style === s ? 'active' : ''}`}
                onClick={() => setStyle(s)}
              >
                {s.replace('_', ' ').toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="ai-input-area">
        <textarea 
          className="ai-textarea" 
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your sprite sheet... e.g., 'warrior character walk cycle, 4 frames, facing right'" 
          rows={3}
        ></textarea>
        {isGenerating ? (
          <div className="ai-status">
            <div className="ai-status-spinner"></div>
            <span>Generating sprite sheet...</span>
          </div>
        ) : (
          <div className="ai-input-actions">
            <button className="btn btn-sm btn-primary" onClick={handleGenerate}>
              Generate
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIPanel;
