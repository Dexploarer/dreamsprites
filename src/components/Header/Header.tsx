import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <div className="logo-area">
          <svg className="logo-icon" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-label="Sprite Studio logo">
            <rect width="28" height="28" rx="6" fill="#7c3aed"/>
            <text x="14" y="20" textAnchor="middle" fill="white" fontSize="16" fontWeight="800" fontFamily="Inter, sans-serif">S</text>
          </svg>
          <div className="logo-text">
            <span className="logo-title"><strong>Sprite</strong> Studio</span>
            <span className="logo-version">V2.0.0 PRO</span>
          </div>
        </div>
        <nav className="top-nav">
          <a href="#" className="nav-link" data-view="blog">Blog</a>
          {/* Replaced Discord link with ElizaOS Login */}
          <button className="nav-link eliza-login-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
            Connect ElizaOS Cloud
          </button>
        </nav>
      </div>
      <div className="top-bar-right">
        <button className="btn btn-ghost" id="noSourceBtn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
          No Source
        </button>
        <button className="btn btn-outline" id="openSheetBtn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
          Open Sheet
        </button>
      </div>
    </header>
  );
};

export default Header;
