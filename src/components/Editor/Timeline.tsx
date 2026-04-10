import React from 'react';

interface TimelineProps {
  currentFrame: number;
  totalFrames: number;
  onFrameChange: (frame: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

const Timeline: React.FC<TimelineProps> = ({ 
  currentFrame, totalFrames, onFrameChange, isPlaying, onTogglePlay 
}) => {
  const frames = Array.from({ length: totalFrames }, (_, i) => i + 1);

  return (
    <footer className="timeline" id="timeline">
      <div className="timeline-controls">
        <button 
          className={`icon-btn ${isPlaying ? 'active' : ''}`} 
          id="playBtn" 
          title="Play/Pause (Space)"
          onClick={onTogglePlay}
        >
          {isPlaying ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          )}
        </button>
      </div>

      <div className="timeline-track" id="timelineTrack">
        {frames.map((frame) => (
          <div 
            key={frame}
            className={`timeline-frame ${currentFrame === frame ? 'active' : ''}`}
            onClick={() => onFrameChange(frame)}
          >
            <div className="frame-thumb-area">
              <div className="frame-num">{frame}</div>
              {/* Thumbnail canvas will be added here via engine integration */}
              <div className="frame-thumb-placeholder"></div>
            </div>
          </div>
        ))}
      </div>
    </footer>
  );
};

export default Timeline;
