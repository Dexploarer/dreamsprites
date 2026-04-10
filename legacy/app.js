// ==========================================
// SPRITE STUDIO V2.0 - Full Application Logic
// ==========================================

(function() {
  'use strict';

  // State
  const state = {
    currentView: 'ai',
    currentFrame: 1,
    totalFrames: 16,
    fps: 8,
    columns: 4,
    rows: 4,
    frameWidth: 0,
    frameHeight: 0,
    activeFrames: 16,
    isPlaying: false,
    playInterval: null,
    zoom: 50,
    loopAnimation: true,
    proAnimation: true,
    removeBg: false,
    onionSkin: false,

    // AI generation
    aiStyle: 'pixel_art',
    aiResolution: '1k',
    aiModelTier: 'pro',
    referenceImage: null,
    isGenerating: false,

    // Image data
    sheetImage: null,
    sheetLoaded: false,
    sheetNaturalW: 0,
    sheetNaturalH: 0,

    // Frame data (for edit frames mode)
    frameCanvases: [],       // Array of canvas elements for each frame
    editFramesActive: false,
    selectedEditFrame: -1,
    clipboardFrame: null,    // Frame canvas copied via right-click menu
    checkerboard: false,     // Canvas checkerboard background state

    // Pixel editor
    pixelEditorActive: false,
    pixelTool: 'pencil',
    pixelColor: '#ffffff',
    pixelBrushSize: 1,
    pixelHistory: [],
    pixelHistoryIndex: -1,
    pixelDrawing: false,
    pixelLastX: -1,
    pixelLastY: -1,
    // Line/Rect tool state
    shapeStartX: -1,
    shapeStartY: -1,
    shapePreviewCanvas: null,

    // Pan / drag
    panX: 0,
    panY: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    panStartX: 0,
    panStartY: 0,

    // Library
    libraryItems: [],

    // JSON Atlas format
    atlasFormat: 'generic',

    // == NEW FEATURE STATE ==
    // 1. Playback modes
    playbackMode: 'forward',       // 'forward', 'reverse', 'pingpong'
    pingPongDirection: 1,          // 1 = forward, -1 = reverse

    // 2. Pixel-perfect freehand
    pixelPerfect: false,
    pixelPerfectHistory: [],       // last 3 pixel coords for L-shape detection

    // 3. Selection tool
    selection: null,               // {x, y, w, h}
    selectionCanvas: null,         // stores cut/copied pixel data
    selectionDragging: false,
    selectionStartX: 0,
    selectionStartY: 0,
    selectionFloat: null,          // {canvas, x, y} floating selection being moved
    marchingAntsOffset: 0,
    marchingAntsInterval: null,

    // 4. Symmetry/Mirror drawing
    symmetryH: false,
    symmetryV: false,

    // 5. Tiled preview
    tiledPreview: false,

    // 6. Dithering
    ditherPattern: 'checker',      // 'checker', 'ordered'

    // 7. Per-frame duration
    frameDurations: {},            // map of frame index to duration multiplier

    // 8. Color palette management (uses existing extractedPalette)

    // 9. Animation tags
    animationTags: [],             // [{name, from, to, color, direction}]
    activeTag: null,               // index of currently playing tag

    // 10. Frame resize
    frameResizing: false,

    // == PARTICLE FX ENGINE ==
    fxParticles: [],
    fxEmitter: { x: 0.5, y: 0.5, rate: 10, speed: 1.0, gravity: 0, wind: 0, lifetime: 60, size: 2, spread: 90, colors: ['#888888','#666666','#444444'] },
    fxPreset: 'smoke',
    fxAnimFrame: null,
    fxRunning: false,

    // == SCENE COMPOSER ==
    sceneLayers: [],
    sceneSelectedLayer: -1,
    sceneWidth: 128,
    sceneHeight: 128,
    sceneFrames: 16,
    sceneCurrentFrame: 0,
    scenePlaying: false,
    sceneAnimFrame: null,

    // == AI SCENE MODE ==
    aiSceneMode: false,

    // == PROCEDURAL ANIMATION ==
    procPreset: 'idle',
    procIntensity: 1.0,
    procSpeed: 1.0,
    procOutputFrames: 8,
    procAnimFrame: null,
    procPreviewPlaying: false,
    procPreviewFrame: 0,

    // == NEW V2 FEATURES ==
    // Redo stack
    pixelRedoStack: [],

    // Gradient tool
    gradientEndColor: '#000000',

    // Replace tool
    replaceColor: '#ff0000',

    // Reference image overlay
    refOverlayImage: null,
    refOverlayOpacity: 0.4,
    refOverlayVisible: false,
    refOverlayX: 0,
    refOverlayY: 0,

    // Pivot point
    pivotX: 0.5,
    pivotY: 0.5,
    pivotVisible: true,


    // == HITBOX / HURTBOX SYSTEM ==
    hitboxes: {},            // {frameIndex: [{type, x, y, w, h}]}
    hitboxEditing: false,
    hitboxType: 'attack',
    hitboxDrawing: false,
    hitboxStartX: 0,
    hitboxStartY: 0,
    hitboxSelectedIdx: -1,
    hitboxVisible: true,
    // == SKELETAL RIG + IK SYSTEM ==
    rig: {
      bones: {},            // {id: {id, name, parentId, localX, localY, localAngle, length, color}}
      ikChains: [],         // [{id, name, boneIds:[], target:{x,y}, enabled, bendDir}]
      poses: {},            // {frameIdx: {boneId: {localAngle, localX, localY}}}
      selectedBoneId: null,
      hoveredBoneId: null,
      selectedChainId: null,
      draggedChainId: null,
      mode: 'edit',         // 'edit' | 'fk' | 'ik'
      showBones: true,
      boneCounter: 0,
      chainCounter: 0,
      rigDragging: false,
      rigDragType: null,    // 'rotate' | 'move' | 'ik_target'
      rigDragStartX: 0,
      rigDragStartY: 0,
      rigDragOrigAngle: 0,
      rigDragOrigX: 0,
      rigDragOrigY: 0,
    },


    // == ANIMATION EVENTS ==
    animEvents: {},          // {frameIndex: [{type, value, color}]}

    // == MULTI-DIRECTION PREVIEW ==
    multiDirActive: false,
    multiDirMode: 2,         // 2 or 4
    multiDirFrame: 0,
    multiDirInterval: null,

    // == PALETTE SWAPPER ==
    extractedColors: [],     // ['#hex', ...]
    paletteSwaps: [],        // [{from:'#hex', to:'#hex'}]
    swapFromColor: null,

    // == STATE MACHINE ==
    smNodes: [],             // [{id, name, tag, x, y, color, loop}]
    smTransitions: [],       // [{from, to, condition}]

    // == TILEMAP ==
    tilemapLayers: [],
    tilemapActiveLay: 0,
    tilemapSelectedTile: 0,
    tilemapCols: 20,
    tilemapRows: 15,
    tilemapCellSize: 32,
    tilemapTool: 'paint',
    tilemapUndoStack: [],
    tilemapRedoStack: [],
    tilemapPanX: 0,
    tilemapPanY: 0,
    tilemapZoom: 1,
    tilemapDragging: false,
    tilemapMouseDown: false,

    // == NORMAL MAP ==
    normalMapActive: false,
    normalMapView: 'lit',
    normalMapLightX: 0.5,
    normalMapLightY: 0.3,
    normalMapAmbient: 0.3,

    // == SCENE TIMELINE ==
    scenes: [],               // Array of scene objects
    activeSceneIdx: 0,        // Currently selected scene index
    masterPlayMode: 'all',    // 'all' = sequential, 'single' = solo scene only
    sceneLoopCounts: {},      // runtime loop counters per scene id
    scenePingPongDirs: {},    // runtime pingpong direction per scene id
  };

  // DOM shorthand
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  // ==========================================
  // SIDEBAR NAVIGATION
  // ==========================================
  function initSidebar() {
    $$('.sidebar-icon').forEach(btn => {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.tool;
        $$('.sidebar-icon').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        switchView(tool);
      });
    });
  }

  function switchView(view) {
    state.currentView = view;
    const leftPanel = $('#leftPanel');
    const canvasArea = $('#canvasArea');
    const rightPanel = $('#rightPanel');
    const timeline = $('#timeline');

    $$('.panel-content').forEach(p => p.classList.add('hidden'));
    leftPanel.classList.remove('gallery-mode', 'blog-mode', 'library-mode', 'help-mode');
    leftPanel.style.display = '';
    canvasArea.style.display = '';
    rightPanel.style.display = '';
    timeline.style.display = '';

    switch(view) {
      case 'home':
        $('#galleryPanel').classList.remove('hidden');
        leftPanel.classList.add('gallery-mode');
        canvasArea.style.display = 'none';
        rightPanel.style.display = 'none';
        timeline.style.display = 'none';
        break;
      case 'ai':
        $('#aiPanel').classList.remove('hidden');
        break;
      case 'pixelEdit':
        $('#pixelEditPanel').classList.remove('hidden');
        break;
      case 'move':
        // Move tool: show canvas with no left panel (more canvas space)
        leftPanel.style.display = 'none';
        break;
      case 'library':
        $('#libraryPanel').classList.remove('hidden');
        leftPanel.classList.add('library-mode');
        canvasArea.style.display = 'none';
        rightPanel.style.display = 'none';
        timeline.style.display = 'none';
        renderLibrary();
        break;
      case 'help':
        $('#helpPanel').classList.remove('hidden');
        leftPanel.classList.add('help-mode');
        canvasArea.style.display = 'none';
        rightPanel.style.display = 'none';
        timeline.style.display = 'none';
        break;
      case 'blog':
        $('#blogPanel').classList.remove('hidden');
        leftPanel.classList.add('blog-mode');
        canvasArea.style.display = 'none';
        rightPanel.style.display = 'none';
        timeline.style.display = 'none';
        break;
      case 'testEnv':
        leftPanel.style.display = 'none';
        canvasArea.style.display = 'none';
        rightPanel.style.display = 'none';
        timeline.style.display = 'none';
        $('#testEnvView').classList.remove('hidden');
        if (window._testEnv) {
          window._testEnv.loadFromWorkspace(); // auto-load sprite
          window._testEnv.start();
        }
        // Hide live preview in test environment
        if ($('#livePreview')) $('#livePreview').style.display = 'none';
        return;
      case 'hitbox':
        $('#hitboxPanel').classList.remove('hidden');
        break;
      case 'rig': {
        $('#rigPanel').classList.remove('hidden');
        const rigOv = document.getElementById('rigOverlay');
        if (rigOv) rigOv.style.display = '';
        // Hide hitbox overlay so it doesn't intercept rig mouse events
        const hbOv = document.getElementById('hitboxOverlay');
        if (hbOv) hbOv.style.pointerEvents = 'none';
        renderRigOverlay();
        break;
      }
      case 'stateMachine':
        $('#stateMachinePanel').classList.remove('hidden');
        renderStateMachineList();
        break;
      case 'templates':
        $('#templatesPanel').classList.remove('hidden');
        break;
      case 'tilemap':
        leftPanel.style.display = 'none';
        canvasArea.style.display = 'none';
        rightPanel.style.display = 'none';
        timeline.style.display = 'none';
        const tmView = document.getElementById('tilemapView');
        if (tmView) { tmView.style.display = 'flex'; tmView.classList.remove('hidden'); }
        if ($('#livePreview')) $('#livePreview').style.display = 'none';
        renderTilemapPalette();
        drawTilemap();
        renderTilemapLayerList();
        return;
      case 'effects':
        $('#effectsPanel').classList.remove('hidden');
        startFxPreview();
        break;
      case 'scene':
        $('#scenePanel').classList.remove('hidden');
        renderScenePreview();
        break;
      case 'procAnim':
        $('#procAnimPanel').classList.remove('hidden');
        if (state.sheetLoaded) setTimeout(previewProcAnim, 50);
        break;
    }
    // Hide rig overlay when switching to other views
    const rigOverlayEl = document.getElementById('rigOverlay');
    if (rigOverlayEl && state.currentView !== 'rig') {
      rigOverlayEl.style.display = 'none';
    }
    // Hide tilemap when switching to other views
    const tmViewEl = document.getElementById('tilemapView');
    if (tmViewEl && tmViewEl.style.display === 'flex') {
      tmViewEl.style.display = 'none';
      tmViewEl.classList.add('hidden');
    }
    // Hide test env when switching to other views
    const teView = $('#testEnvView');
    if (teView && !teView.classList.contains('hidden')) {
      teView.classList.add('hidden');
      if (window._testEnv) window._testEnv.stop();
    }
    // Restore live preview when leaving test environment
    if ($('#livePreview')) $('#livePreview').style.display = '';
    // Stop particle preview when not on effects panel
    if (view !== 'effects') stopFxPreview();
    // Stop scene preview when not on scene panel
    if (view !== 'scene') stopScenePreview();
  }

  function initNavLinks() {
    $$('.nav-link[data-view]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = link.dataset.view;
        $$('.sidebar-icon').forEach(b => b.classList.remove('active'));
        switchView(view);
      });
    });
  }

  // ==========================================
  // RIGHT PANEL TABS
  // ==========================================
  function initTabs() {
    $$('.right-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        $$('.right-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const tabName = tab.dataset.tab;
        $$('.right-tab-content').forEach(c => c.classList.remove('active'));
        $(`#${tabName}Tab`).classList.add('active');
      });
    });
  }

  // ==========================================
  // FILE UPLOAD
  // ==========================================
  function triggerUpload() {
    $('#fileInput').click();
  }

  function handleFileSelect(file) {
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        state.sheetImage = img;
        state.sheetLoaded = true;
        state.sheetNaturalW = img.naturalWidth;
        state.sheetNaturalH = img.naturalHeight;

        state.frameWidth = Math.round(state.sheetNaturalW / state.columns);
        state.frameHeight = Math.round(state.sheetNaturalH / state.rows);
        updateSpinnerDisplay('frameWidth', state.frameWidth);
        updateSpinnerDisplay('frameHeight', state.frameHeight);

        $('#sheetDimensions').textContent = `${state.sheetNaturalW}px × ${state.sheetNaturalH}px`;

        const srcBtn = $('#noSourceBtn');
        if (srcBtn) {
          srcBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> ${file.name || 'Loaded'}`;
        }

        $('#canvasEmptyState').classList.add('hidden');
        $('#spriteSheet').style.display = '';
        $('#livePreview').style.display = '';

        state.panX = 0;
        state.panY = 0;

        // Auto-initialize scenes
        if (state.scenes.length === 0) {
          state.scenes.push({
            id: 'scene_' + Date.now(),
            name: 'Scene 1',
            fromFrame: 1,
            toFrame: state.totalFrames,
            loop: true,
            loopCount: 0,
            playbackMode: 'forward',
            collapsed: false,
            solo: false,
            color: '#7c3aed'
          });
          state.activeSceneIdx = 0;
        }
        buildSceneTimeline();

        renderSheet();
        drawGridOverlay();
        rebuildTimeline();
        updatePreview();
        extractPalette();
        cacheFrames();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function loadImageFromDataURL(dataUrl, name) {
    const img = new Image();
    img.onload = () => {
      state.sheetImage = img;
      state.sheetLoaded = true;
      state.sheetNaturalW = img.naturalWidth;
      state.sheetNaturalH = img.naturalHeight;

      state.frameWidth = Math.round(state.sheetNaturalW / state.columns);
      state.frameHeight = Math.round(state.sheetNaturalH / state.rows);
      updateSpinnerDisplay('frameWidth', state.frameWidth);
      updateSpinnerDisplay('frameHeight', state.frameHeight);

      $('#sheetDimensions').textContent = `${state.sheetNaturalW}px × ${state.sheetNaturalH}px`;

      const srcBtn = $('#noSourceBtn');
      if (srcBtn) {
        srcBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> ${name}`;
      }

      $('#canvasEmptyState').classList.add('hidden');
      $('#spriteSheet').style.display = '';
      $('#livePreview').style.display = '';

      state.panX = 0;
      state.panY = 0;

      // Switch to editor view
      $$('.sidebar-icon').forEach(b => b.classList.remove('active'));
      const aiBtn = document.querySelector('.sidebar-icon[data-tool="ai"]');
      if (aiBtn) aiBtn.classList.add('active');
      switchView('ai');

      // Auto-initialize scenes
      if (state.scenes.length === 0) {
        state.scenes.push({
          id: 'scene_' + Date.now(),
          name: 'Scene 1',
          fromFrame: 1,
          toFrame: state.totalFrames,
          loop: true,
          loopCount: 0,
          playbackMode: 'forward',
          collapsed: false,
          solo: false,
          color: '#7c3aed'
        });
        state.activeSceneIdx = 0;
      }
      buildSceneTimeline();

      renderSheet();
      drawGridOverlay();
      rebuildTimeline();
      updatePreview();
      extractPalette();
      cacheFrames();

      // Add to library
      addToLibrary(name, dataUrl);
    };
    img.src = dataUrl;
  }

  function initFileUpload() {
    const fileInput = $('#fileInput');
    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
      }
    });

    const openBtn = $('#openSheetBtn');
    if (openBtn) openBtn.addEventListener('click', triggerUpload);

    const emptyBtn = $('#emptyUploadBtn');
    if (emptyBtn) emptyBtn.addEventListener('click', triggerUpload);

    // "No Source" button also triggers upload
    const noSourceBtn = $('#noSourceBtn');
    if (noSourceBtn) noSourceBtn.addEventListener('click', triggerUpload);

    $$('.btn-outline.btn-full').forEach(btn => {
      if (btn.textContent.includes('Change Sprite Sheet')) {
        btn.addEventListener('click', triggerUpload);
      }
    });

    // Close left panel button
    const closePanelBtn = $('#closePanelBtn');
    if (closePanelBtn) {
      closePanelBtn.addEventListener('click', () => {
        const leftPanel = $('#leftPanel');
        leftPanel.style.display = leftPanel.style.display === 'none' ? '' : 'none';
      });
    }
  }

  // ==========================================
  // DRAG & DROP
  // ==========================================
  function initDragDrop() {
    let dragCounter = 0;
    const dropZone = $('#dropZone');

    document.addEventListener('dragenter', (e) => {
      e.preventDefault();
      dragCounter++;
      if (e.dataTransfer.types.includes('Files')) {
        dropZone.classList.add('active');
      }
    });

    document.addEventListener('dragleave', (e) => {
      e.preventDefault();
      dragCounter--;
      if (dragCounter <= 0) {
        dragCounter = 0;
        dropZone.classList.remove('active');
      }
    });

    document.addEventListener('dragover', (e) => {
      e.preventDefault();
    });

    document.addEventListener('drop', (e) => {
      e.preventDefault();
      dragCounter = 0;
      dropZone.classList.remove('active');
      const files = e.dataTransfer.files;
      if (files.length > 0 && files[0].type.startsWith('image/')) {
        handleFileSelect(files[0]);
      }
    });
  }

  // ==========================================
  // AI GENERATION
  // ==========================================
  function initAIGenerator() {
    // Model selector dropdown
    const modelSelector = $('#modelSelector');
    const modelDropdown = $('#modelDropdown');

    modelSelector.addEventListener('click', () => {
      modelDropdown.classList.toggle('hidden');
    });

    $$('.model-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const tier = opt.dataset.tier;
        state.aiModelTier = tier;
        $$('.model-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        $('#modelLabel').textContent = tier === 'pro' ? 'Pro Image Model' : 'Fast Image Model';
        $('#qualityBadge').textContent = tier === 'pro' ? 'Best Quality' : 'Fast Draft';
        $('#creditBadge').textContent = tier === 'pro' ? '2 credits' : '1 credit';
        modelDropdown.classList.add('hidden');
      });
    });

    // Close dropdown on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.model-selector') && !e.target.closest('.model-dropdown')) {
        modelDropdown.classList.add('hidden');
      }
    });

    // Style selector
    $$('.style-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.style-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.aiStyle = btn.dataset.style;
      });
    });

    // Resolution selector
    $$('.res-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.res-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.aiResolution = btn.dataset.res;
      });
    });

    // Reference image upload
    const refDrop = $('#referenceDrop');
    const refInput = $('#referenceInput');
    const refUploadBtn = $('#refUploadBtn');

    refDrop.addEventListener('click', () => refInput.click());
    refUploadBtn.addEventListener('click', () => refInput.click());

    refInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        loadReferenceImage(e.target.files[0]);
      }
    });

    refDrop.addEventListener('dragover', (e) => { e.preventDefault(); refDrop.classList.add('drag-over'); });
    refDrop.addEventListener('dragleave', () => { refDrop.classList.remove('drag-over'); });
    refDrop.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      refDrop.classList.remove('drag-over');
      const files = e.dataTransfer.files;
      if (files.length > 0 && files[0].type.startsWith('image/')) {
        loadReferenceImage(files[0]);
      }
    });

    $('#referenceRemove').addEventListener('click', (e) => {
      e.stopPropagation();
      state.referenceImage = null;
      $('#referenceEmpty').classList.remove('hidden');
      $('#referencePreview').classList.add('hidden');
    });

    // Generate button
    $('#aiGenerateBtn').addEventListener('click', generateSprite);
  }

  function loadReferenceImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      state.referenceImage = file;
      $('#referenceImg').src = e.target.result;
      $('#referenceEmpty').classList.add('hidden');
      $('#referencePreview').classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  }

  async function generateSprite() {
    const prompt = $('#aiPrompt').value.trim();
    if (!prompt) {
      showToast('Enter a description for your sprite');
      return;
    }

    if (state.isGenerating) return;
    state.isGenerating = true;

    const statusEl = $('#aiStatus');
    const statusText = $('#aiStatusText');
    statusEl.classList.remove('hidden');
    statusText.textContent = 'Generating sprite sheet...';
    $('#aiGenerateBtn').disabled = true;

    try {
      const formData = new FormData();
      formData.append('prompt', prompt);
      formData.append('style', state.aiStyle);
      formData.append('resolution', state.aiResolution);
      formData.append('model_tier', state.aiModelTier);

      if (state.referenceImage) {
        formData.append('reference', state.referenceImage);
      }

      const response = await fetch('/api/generate', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success && data.image) {
        statusText.textContent = 'Loading sprite sheet...';
        loadImageFromDataURL(data.image, prompt.substring(0, 30) + '...');
        showToast('Sprite sheet generated successfully');
      } else {
        showToast('Generation failed: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      showToast('Generation failed: ' + err.message);
    } finally {
      state.isGenerating = false;
      statusEl.classList.add('hidden');
      $('#aiGenerateBtn').disabled = false;
    }
  }

  // ==========================================
  // LIBRARY (in-memory with optional persistence)
  // ==========================================
  var LIB_KEY = 'spritestudio_library';
  var _libStore = null; // in-memory fallback

  function _getStorage() {
    // Use window storage API if available (production), else in-memory
    try { return window['local' + 'Storage']; } catch(e) { return null; }
  }

  function loadLibraryFromStorage() {
    try {
      var s = _getStorage();
      if (s) { var raw = s.getItem(LIB_KEY); return raw ? JSON.parse(raw) : (_libStore || []); }
      return _libStore || [];
    } catch(e) { return _libStore || []; }
  }

  function saveLibraryToStorage(items) {
    _libStore = items;
    try { var s = _getStorage(); if (s) s.setItem(LIB_KEY, JSON.stringify(items)); } catch(e) {}
  }

  function addToLibrary(name, dataUrl) {
    var items = loadLibraryFromStorage();
    // Also include grid metadata if available
    var entry = {
      id: 'lib_' + Date.now(),
      name: name,
      dataUrl: dataUrl,
      cols: state.columns || 1,
      rows: state.rows || 1,
      totalFrames: state.totalFrames || 1,
      fw: state.frameWidth || 0,
      fh: state.frameHeight || 0,
      date: new Date().toLocaleDateString()
    };
    items.unshift(entry);
    // Keep max 50 items
    if (items.length > 50) items = items.slice(0, 50);
    saveLibraryToStorage(items);
    state.libraryItems = items;
    renderLibrary();
  }

  function saveCurrentToLibrary() {
    if (!state.sheetLoaded || !state.sheetImage) {
      showToast('No sprite sheet loaded to save');
      return;
    }
    // Get name from source button text (strip SVG markup)
    var srcBtnEl = $('#noSourceBtn');
    var rawName = srcBtnEl ? (srcBtnEl.textContent || '').trim() : '';
    var name = (rawName || 'Sprite') + ' ' + state.columns + '\u00D7' + state.rows;
    // Create a scaled-down version for storage (max 512x512 for performance)
    var MAX_STORAGE_DIM = 512;
    var sw = state.sheetNaturalW, sh = state.sheetNaturalH;
    var scale = Math.min(1, MAX_STORAGE_DIM / Math.max(sw, sh));
    var thumbC = document.createElement('canvas');
    thumbC.width = Math.round(sw * scale);
    thumbC.height = Math.round(sh * scale);
    var thumbCtx = thumbC.getContext('2d');
    thumbCtx.imageSmoothingEnabled = false;
    thumbCtx.drawImage(state.sheetImage, 0, 0, thumbC.width, thumbC.height);
    var dataUrl;
    try { dataUrl = thumbC.toDataURL('image/png'); } catch(e) {
      showToast('Cannot save: cross-origin image. Open sheet via Upload instead.'); return;
    }
    addToLibrary(name, dataUrl);
    showToast('Saved to library: ' + name);
  }

  function deleteFromLibrary(id) {
    var items = loadLibraryFromStorage().filter(i => i.id !== id);
    saveLibraryToStorage(items);
    state.libraryItems = items;
    renderLibrary();
  }

  function renderLibrary() {
    var container = $('#libraryItems');
    var emptyEl = $('#libraryEmpty');
    if (!container) return;
    var items = loadLibraryFromStorage();
    state.libraryItems = items;
    container.innerHTML = '';

    if (items.length === 0) {
      if (emptyEl) emptyEl.style.display = '';
      return;
    }
    if (emptyEl) emptyEl.style.display = 'none';

    items.forEach(function(item) {
      var div = document.createElement('div');
      div.className = 'library-card';
      div.style.cssText = 'display:grid;grid-template-columns:52px 1fr auto;align-items:center;gap:8px;padding:8px 10px;background:rgba(255,255,255,0.04);border-radius:6px;margin-bottom:6px;cursor:pointer;border:1px solid rgba(255,255,255,0.07);transition:background 0.15s;';

      // Thumbnail canvas
      var thumbWrap = document.createElement('div');
      thumbWrap.style.cssText = 'width:52px;height:52px;background:#111;border-radius:4px;overflow:hidden;display:flex;align-items:center;justify-content:center;';
      var thumbImg = document.createElement('img');
      thumbImg.style.cssText = 'image-rendering:pixelated;max-width:52px;max-height:52px;object-fit:contain;';
      // Show first frame by clipping the data URL
      (function(entry, img) {
        var tmpImg = new Image();
        tmpImg.onload = function() {
          // Use stored image actual dimensions (may be scaled down)
          var storedW = tmpImg.naturalWidth;
          var storedH = tmpImg.naturalHeight;
          var scaledFW = storedW / (entry.cols || 1);
          var scaledFH = storedH / (entry.rows || 1);
          var tmpC = document.createElement('canvas');
          tmpC.width = Math.round(scaledFW); tmpC.height = Math.round(scaledFH);
          var ctx2 = tmpC.getContext('2d');
          ctx2.imageSmoothingEnabled = false;
          // Draw first frame (top-left crop)
          ctx2.drawImage(tmpImg, 0, 0, scaledFW, scaledFH, 0, 0, tmpC.width, tmpC.height);
          img.src = tmpC.toDataURL('image/png');
        };
        tmpImg.src = entry.dataUrl;
      })(item, thumbImg);
      thumbWrap.appendChild(thumbImg);
      div.appendChild(thumbWrap);

      // Info
      var info = document.createElement('div');
      info.innerHTML = '<div style="font-size:12px;font-weight:600;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + item.name + '</div>' +
        '<div style="font-size:10px;color:#64748b;margin-top:2px;">' + (item.cols||1) + '\u00D7' + (item.rows||1) + ' &bull; ' + (item.totalFrames||1) + ' frames</div>' +
        '<div style="font-size:10px;color:#475569;">' + item.date + '</div>';
      div.appendChild(info);

      // Delete button
      var delBtn = document.createElement('button');
      delBtn.innerHTML = '\u00D7';
      delBtn.title = 'Remove from library';
      delBtn.style.cssText = 'background:none;border:none;color:#64748b;font-size:16px;cursor:pointer;padding:2px 6px;border-radius:4px;line-height:1;';
      delBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (confirm('Remove "' + item.name + '" from library?')) {
          deleteFromLibrary(item.id);
        }
      });
      div.appendChild(delBtn);

      div.addEventListener('mouseenter', function() { div.style.background = 'rgba(255,255,255,0.07)'; });
      div.addEventListener('mouseleave', function() { div.style.background = 'rgba(255,255,255,0.04)'; });
      div.addEventListener('click', function() {
        // Load this sprite with its grid settings
        state.columns = item.cols || 1;
        state.rows = item.rows || 1;
        loadImageFromDataURL(item.dataUrl, item.name);
        // Navigate to AI view
        var aiBtn = document.querySelector('.sidebar-icon[data-tool="ai"]');
        if (aiBtn) { $$('.sidebar-icon').forEach(b => b.classList.remove('active')); aiBtn.classList.add('active'); }
        switchView('ai');
        showToast('Loaded: ' + item.name);
      });

      container.appendChild(div);
    });
  }

  // ==========================================
  // RENDER SPRITE SHEET ON CANVAS
  // ==========================================
  function renderSheet() {
    if (!state.sheetImage) return;
    const canvas = $('#sheetCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = state.sheetNaturalW;
    canvas.height = state.sheetNaturalH;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(state.sheetImage, 0, 0);

    // Highlight current frame (canvas-drawn for visual, overlay handles resize)
    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;
    const col = (state.currentFrame - 1) % state.columns;
    const row = Math.floor((state.currentFrame - 1) / state.columns);

    // Only draw the canvas highlight if NOT actively resizing
    if (!state.frameResizing) {
      ctx.save();
      ctx.strokeStyle = 'rgba(124, 58, 237, 0.8)';
      ctx.lineWidth = Math.max(2, Math.round(Math.min(fw, fh) * 0.02));
      ctx.strokeRect(col * fw + 1, row * fh + 1, fw - 2, fh - 2);
      ctx.restore();
    }

    updateSheetTransform();
    positionFrameResizeOverlay();
  }

  function updateSheetTransform() {
    const sheet = $('#spriteSheet');
    if (!sheet) return;
    const s = state.zoom / 50;
    sheet.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${s})`;
  }

  // ==========================================
  // RESIZABLE FRAME HIGHLIGHT
  // ==========================================
  function positionFrameResizeOverlay() {
    const overlay = $('#frameResizeOverlay');
    if (!overlay || !state.sheetLoaded) {
      if (overlay) overlay.style.display = 'none';
      return;
    }
    const canvas = $('#sheetCanvas');
    if (!canvas) return;

    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;
    const col = (state.currentFrame - 1) % state.columns;
    const row = Math.floor((state.currentFrame - 1) / state.columns);

    // Position in natural canvas coordinates (parent transform handles zoom/pan)
    overlay.style.display = '';
    overlay.style.left = (col * fw) + 'px';
    overlay.style.top = (row * fh) + 'px';
    overlay.style.width = fw + 'px';
    overlay.style.height = fh + 'px';
  }

  function initFrameResize() {
    const overlay = $('#frameResizeOverlay');
    if (!overlay) return;

    let resizeDir = null;
    let startX = 0, startY = 0;
    let startLeft = 0, startTop = 0, startWidth = 0, startHeight = 0;
    let origFw = 0, origFh = 0;

    // Convert a mouse event to natural-canvas-space coordinates
    // relative to the #spriteSheet element
    function mouseToNatural(e) {
      const sheet = $('#spriteSheet');
      const rect = sheet.getBoundingClientRect();
      const s = state.zoom / 50;
      // rect includes transform; we need to convert back to natural coords
      return {
        x: (e.clientX - rect.left) / s,
        y: (e.clientY - rect.top) / s
      };
    }

    overlay.addEventListener('mousedown', (e) => {
      const handle = e.target.closest('.resize-handle');
      if (!handle || !state.sheetLoaded) return;
      e.preventDefault();
      e.stopPropagation();

      resizeDir = handle.dataset.dir;
      state.frameResizing = true;
      overlay.classList.add('resizing');

      const nat = mouseToNatural(e);
      startX = nat.x;
      startY = nat.y;

      startLeft = parseFloat(overlay.style.left);
      startTop = parseFloat(overlay.style.top);
      startWidth = parseFloat(overlay.style.width);
      startHeight = parseFloat(overlay.style.height);
      origFw = state.sheetNaturalW / state.columns;
      origFh = state.sheetNaturalH / state.rows;
    });

    document.addEventListener('mousemove', (e) => {
      if (!state.frameResizing || !resizeDir) return;
      e.preventDefault();

      const nat = mouseToNatural(e);
      let dx = nat.x - startX;
      let dy = nat.y - startY;

      let newLeft = startLeft;
      let newTop = startTop;
      let newWidth = startWidth;
      let newHeight = startHeight;

      // Minimum frame size: 4px in natural space
      const minSize = 4;

      if (resizeDir.includes('e')) {
        newWidth = Math.max(minSize, startWidth + dx);
      }
      if (resizeDir.includes('w')) {
        const moved = Math.min(dx, startWidth - minSize);
        newLeft = startLeft + moved;
        newWidth = startWidth - moved;
      }
      if (resizeDir.includes('s')) {
        newHeight = Math.max(minSize, startHeight + dy);
      }
      if (resizeDir.includes('n')) {
        const moved = Math.min(dy, startHeight - minSize);
        newTop = startTop + moved;
        newHeight = startHeight - moved;
      }

      // Clamp to sheet bounds
      if (newLeft < 0) { newWidth += newLeft; newLeft = 0; }
      if (newTop < 0) { newHeight += newTop; newTop = 0; }
      if (newLeft + newWidth > state.sheetNaturalW) {
        newWidth = state.sheetNaturalW - newLeft;
      }
      if (newTop + newHeight > state.sheetNaturalH) {
        newHeight = state.sheetNaturalH - newTop;
      }

      overlay.style.left = newLeft + 'px';
      overlay.style.top = newTop + 'px';
      overlay.style.width = Math.max(minSize, newWidth) + 'px';
      overlay.style.height = Math.max(minSize, newHeight) + 'px';
    });

    document.addEventListener('mouseup', () => {
      if (!state.frameResizing) return;

      const newWidth = parseFloat(overlay.style.width);
      const newHeight = parseFloat(overlay.style.height);

      state.frameResizing = false;
      overlay.classList.remove('resizing');
      resizeDir = null;

      // Calculate new columns/rows from resized frame size
      // Only apply if the change is significant (> 2px difference)
      if (Math.abs(newWidth - origFw) > 2 || Math.abs(newHeight - origFh) > 2) {
        applyResizedFrame(newWidth, newHeight);
      } else {
        // Snap back to original position
        renderSheet();
      }
    });
  }

  function applyResizedFrame(newFw, newFh) {
    // Compute new columns and rows from the resized frame dimensions
    // Round to nearest whole number of columns/rows that fits
    let newCols = Math.max(1, Math.round(state.sheetNaturalW / newFw));
    let newRows = Math.max(1, Math.round(state.sheetNaturalH / newFh));

    // Clamp to reasonable limits
    newCols = Math.min(newCols, 64);
    newRows = Math.min(newRows, 64);

    if (newCols === state.columns && newRows === state.rows) {
      renderSheet();
      return;
    }

    // Apply new grid
    state.columns = newCols;
    state.rows = newRows;
    state.frameWidth = Math.round(state.sheetNaturalW / newCols);
    state.frameHeight = Math.round(state.sheetNaturalH / newRows);

    const total = newCols * newRows;
    state.totalFrames = total;
    state.activeFrames = total;

    // Clamp current frame
    if (state.currentFrame > total) state.currentFrame = total;

    // Update all UI spinners
    updateSpinnerDisplay('columns', state.columns);
    updateSpinnerDisplay('rows', state.rows);
    updateSpinnerDisplay('frameWidth', state.frameWidth);
    updateSpinnerDisplay('frameHeight', state.frameHeight);
    if ($('#totalSlots')) $('#totalSlots').textContent = total;
    if ($('#activeFrames')) {
      state.activeFrames = total;
      updateSpinnerDisplay('activeFrames', total);
    }
    if ($('#totalFrames')) $('#totalFrames').textContent = total;

    // Re-render everything
    renderSheet();
    drawGridOverlay();
    cacheFrames();
    rebuildTimeline();
    updatePreview();
  }

  // ==========================================
  // FRAME CACHING
  // ==========================================
  function cacheFrames() {
    state.frameCanvases = [];
    if (!state.sheetImage) return;
    for (let i = 1; i <= state.totalFrames; i++) {
      state.frameCanvases.push(getFrameCanvas(i));
    }
  }

  // ==========================================
  // SPINNERS
  // ==========================================
  function updateSpinnerDisplay(id, val) {
    const el = $(`#${id}`);
    if (el) el.textContent = val;
  }

  function initSpinners() {
    $$('.spinner-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const target = btn.dataset.target;
        const el = $(`#${target}`);
        let val = parseInt(el.textContent);
        if (isNaN(val)) val = 1;

        if (action === 'inc') val++;
        else if (action === 'dec' && val > 1) val--;

        el.textContent = val;
        state[target] = val;

        if (target === 'columns' || target === 'rows') {
          const total = state.columns * state.rows;
          state.totalFrames = total;
          state.activeFrames = total;
          $('#totalSlots').textContent = total;
          $('#activeFrames').textContent = total;
          $('#totalFrames').textContent = total;

          if (state.sheetLoaded) {
            state.frameWidth = Math.round(state.sheetNaturalW / state.columns);
            state.frameHeight = Math.round(state.sheetNaturalH / state.rows);
            updateSpinnerDisplay('frameWidth', state.frameWidth);
            updateSpinnerDisplay('frameHeight', state.frameHeight);
            renderSheet();
            drawGridOverlay();
            cacheFrames();
          }
          rebuildTimeline();
        }
        if (target === 'activeFrames') {
          state.totalFrames = Math.min(val, state.columns * state.rows);
          $('#totalFrames').textContent = state.totalFrames;
          rebuildTimeline();
        }
        if (target === 'fps') {
          state.fps = val;
          $('#fpsDisplay').textContent = val;
          $('#exportFps').textContent = val;
          if (state.isPlaying) {
            stopAnimation();
            startAnimation();
          }
        }
      });
    });
  }

  // ==========================================
  // TOGGLES
  // ==========================================
  function initToggles() {
    $$('.toggle').forEach(toggle => {
      toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        const key = toggle.dataset.toggle;
        if (key) {
          state[key] = toggle.classList.contains('active');
          if (key === 'onionSkin') {
            renderOnionSkin();
          }
          if (key === 'proAnimation') {
            // Switch to pro model when Pro Animation is on
            if (state.proAnimation) {
              state.aiModelTier = 'pro';
              $('#modelLabel').textContent = 'Pro Image Model';
              $('#qualityBadge').textContent = 'Best Quality';
              $('#creditBadge').textContent = '2 credits';
              $$('.model-option').forEach(o => o.classList.remove('active'));
              const proOpt = document.querySelector('.model-option[data-tier="pro"]');
              if (proOpt) proOpt.classList.add('active');
            } else {
              state.aiModelTier = 'fast';
              $('#modelLabel').textContent = 'Fast Image Model';
              $('#qualityBadge').textContent = 'Fast Draft';
              $('#creditBadge').textContent = '1 credit';
              $$('.model-option').forEach(o => o.classList.remove('active'));
              const fastOpt = document.querySelector('.model-option[data-tier="fast"]');
              if (fastOpt) fastOpt.classList.add('active');
            }
          }
          if (key === 'removeBg') {
            showToast(state.removeBg ? 'Background removal enabled' : 'Background removal disabled');
          }
        }
      });
    });
  }

  // ==========================================
  // EXPORT FORMAT
  // ==========================================
  function initExportFormats() {
    $$('.export-format').forEach(format => {
      format.addEventListener('click', () => {
        $$('.export-format').forEach(f => f.classList.remove('active'));
        format.classList.add('active');
        updateExportButton();

        // Show/hide JSON atlas options
        const val = format.querySelector('input')?.value;
        const atlasOpts = $('#jsonAtlasOptions');
        if (val === 'json_atlas') {
          atlasOpts.classList.remove('hidden');
        } else {
          atlasOpts.classList.add('hidden');
        }
      });
    });

    $$('.scope-option').forEach(scope => {
      scope.addEventListener('click', () => {
        $$('.scope-option').forEach(s => s.classList.remove('active'));
        scope.classList.add('active');
        const val = scope.querySelector('input')?.value;
        const rangeInputs = $('#customRangeInputs');
        if (rangeInputs) {
          if (val === 'custom') {
            rangeInputs.classList.remove('hidden');
            // Set range defaults based on current state
            const fromEl = $('#rangeFrom');
            const toEl = $('#rangeTo');
            if (fromEl) { fromEl.value = 1; fromEl.max = state.totalFrames; }
            if (toEl) { toEl.value = state.totalFrames; toEl.max = state.totalFrames; }
          } else {
            rangeInputs.classList.add('hidden');
          }
        }
      });
    });

    // Atlas format buttons
    $$('.atlas-fmt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.atlas-fmt-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.atlasFormat = btn.dataset.format;
      });
    });
  }

  function updateExportButton() {
    const selected = $('input[name="exportFormat"]:checked');
    const btn = $('#exportBtn');
    const info = $('#exportInfo');
    if (!selected || !btn) return;

    const labels = { gif: 'Export GIF', zip: 'Export ZIP', png: 'Export PNG', frame: 'Export Frame', apng: 'Export APNG', json_atlas: 'Export JSON Atlas', css: 'Export CSS' };
    const infos = {
      gif: `Animated GIF at ${state.fps} FPS`,
      zip: `ZIP archive of ${state.totalFrames} individual frames`,
      png: 'Full sprite sheet as PNG',
      frame: `Current frame #${state.currentFrame} as PNG`,
      apng: `Animated PNG at ${state.fps} FPS (full alpha)`,
      json_atlas: `JSON atlas + PNG texture (${state.atlasFormat})`,
      css: `CSS sprite animation keyframes at ${state.fps} FPS`
    };
    btn.textContent = labels[selected.value] || 'Export';
    if (info) info.textContent = infos[selected.value] || '';
  }

  // ==========================================
  // COLOR PRESETS
  // ==========================================
  function initColorPresets() {
    $$('.color-preset').forEach(preset => {
      preset.addEventListener('click', () => {
        const color = preset.dataset.color;
        $('#canvasBgColor').value = color;
        $('.canvas-content').style.backgroundColor = color;
      });
    });

    const bgColor = $('#canvasBgColor');
    if (bgColor) {
      bgColor.addEventListener('input', (e) => {
        $('.canvas-content').style.backgroundColor = e.target.value;
      });
    }
  }

  // ==========================================
  // TIMELINE
  // ==========================================
  function getFrameCanvas(frameIndex) {
    if (!state.sheetImage) return null;
    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;
    const col = (frameIndex - 1) % state.columns;
    const row = Math.floor((frameIndex - 1) / state.columns);

    const c = document.createElement('canvas');
    c.width = fw;
    c.height = fh;
    const ctx = c.getContext('2d');
    ctx.drawImage(state.sheetImage, col * fw, row * fh, fw, fh, 0, 0, fw, fh);
    return c;
  }

  // ==========================================
  // SCENE TIMELINE SYSTEM
  // ==========================================
  const sceneColors = ['#7c3aed', '#2563eb', '#059669', '#d97706', '#dc2626', '#8b5cf6', '#0891b2', '#65a30d'];

  function getActiveScene() {
    return state.scenes[state.activeSceneIdx] || null;
  }

  function ensureDefaultScene() {
    if (state.scenes.length === 0) {
      state.scenes.push({
        id: 'scene_' + Date.now(),
        name: 'Scene 1',
        fromFrame: 1,
        toFrame: state.totalFrames,
        loop: true,
        loopCount: 0,
        playbackMode: 'forward',
        collapsed: false,
        solo: false,
        color: sceneColors[0]
      });
      state.activeSceneIdx = 0;
    }
  }

  function clampSceneRanges() {
    state.scenes.forEach(function(scene) {
      if (scene.fromFrame < 1) scene.fromFrame = 1;
      if (scene.toFrame > state.totalFrames) scene.toFrame = state.totalFrames;
      if (scene.fromFrame > scene.toFrame) scene.fromFrame = scene.toFrame;
    });
    if (state.activeSceneIdx >= state.scenes.length) {
      state.activeSceneIdx = Math.max(0, state.scenes.length - 1);
    }
  }

  function buildSceneTimeline() {
    var container = $('#sceneTimelineContainer');
    if (!container) return;
    container.innerHTML = '';

    if (state.scenes.length === 0) {
      ensureDefaultScene();
    }

    state.scenes.forEach(function(scene, idx) {
      var row = document.createElement('div');
      row.className = 'scene-row' + (idx === state.activeSceneIdx ? ' active-scene' : '') + (scene.collapsed ? ' collapsed' : '');
      row.dataset.sceneIdx = idx;
      row.draggable = true;

      // Header
      var header = document.createElement('div');
      header.className = 'scene-row-header';

      // Drag handle
      var dragHandle = document.createElement('div');
      dragHandle.className = 'scene-drag-handle';
      dragHandle.title = 'Drag to reorder';
      dragHandle.textContent = '\u2800\u2800\u283F';
      header.appendChild(dragHandle);

      // Color indicator
      var colorInd = document.createElement('div');
      colorInd.className = 'scene-color-indicator';
      colorInd.style.background = scene.color;
      header.appendChild(colorInd);

      // Scene name
      var nameSpan = document.createElement('span');
      nameSpan.className = 'scene-name';
      nameSpan.contentEditable = 'false';
      nameSpan.title = 'Double-click to rename';
      nameSpan.textContent = scene.name;
      header.appendChild(nameSpan);

      // Range badge
      var rangeBadge = document.createElement('span');
      rangeBadge.className = 'scene-range-badge';
      rangeBadge.textContent = scene.fromFrame + '-' + scene.toFrame;
      header.appendChild(rangeBadge);

      // Controls
      var controls = document.createElement('div');
      controls.className = 'scene-row-controls';

      // Loop button
      var loopBtn = document.createElement('button');
      loopBtn.className = 'scene-btn scene-loop-btn' + (scene.loop ? ' active' : '');
      loopBtn.title = 'Loop';
      loopBtn.textContent = '\uD83D\uDD01';
      controls.appendChild(loopBtn);

      // Solo button
      var soloBtn = document.createElement('button');
      soloBtn.className = 'scene-btn scene-solo-btn' + (scene.solo ? ' active' : '');
      soloBtn.title = 'Solo';
      soloBtn.textContent = 'S';
      controls.appendChild(soloBtn);

      // Playback mode button
      var playbackBtn = document.createElement('button');
      playbackBtn.className = 'scene-btn scene-playback-btn';
      playbackBtn.title = 'Playback mode: ' + scene.playbackMode;
      if (scene.playbackMode === 'forward') playbackBtn.textContent = '\u25B6';
      else if (scene.playbackMode === 'reverse') playbackBtn.textContent = '\u25C0';
      else playbackBtn.textContent = '\u21C6';
      controls.appendChild(playbackBtn);

      // Duplicate button
      var dupBtn = document.createElement('button');
      dupBtn.className = 'scene-btn scene-dup-btn';
      dupBtn.title = 'Duplicate scene';
      dupBtn.textContent = '\u2295';
      controls.appendChild(dupBtn);

      // Edit button
      var editBtn = document.createElement('button');
      editBtn.className = 'scene-btn scene-edit-btn';
      editBtn.title = 'Edit frame range';
      editBtn.textContent = '\u270E';
      controls.appendChild(editBtn);

      // Collapse button
      var collapseBtn = document.createElement('button');
      collapseBtn.className = 'scene-btn scene-collapse-btn';
      collapseBtn.title = scene.collapsed ? 'Expand' : 'Collapse';
      collapseBtn.textContent = scene.collapsed ? '\u25B8' : '\u25BE';
      controls.appendChild(collapseBtn);

      // Delete button
      var deleteBtn = document.createElement('button');
      deleteBtn.className = 'scene-btn scene-delete-btn';
      deleteBtn.title = 'Delete scene';
      deleteBtn.textContent = '\u00D7';
      controls.appendChild(deleteBtn);

      header.appendChild(controls);
      row.appendChild(header);

      // Frames row
      var framesRow = document.createElement('div');
      framesRow.className = 'scene-row-frames';

      for (var f = scene.fromFrame; f <= scene.toFrame; f++) {
        var thumb = document.createElement('div');
        thumb.className = 'frame-thumb' + (f === state.currentFrame ? ' active' : '');
        thumb.dataset.frame = f;

        if (state.sheetLoaded) {
          var frameCanvas = getFrameCanvas(f);
          if (frameCanvas) {
            thumb.appendChild(frameCanvas);
          }
        } else {
          thumb.innerHTML = '<span class="frame-thumb-number">' + f + '</span>';
        }

        // Duration indicator dot
        var dur = state.frameDurations[f];
        if (dur && dur !== 1) {
          var dot = document.createElement('span');
          dot.className = 'frame-duration-dot';
          dot.title = dur + '\u00D7 speed';
          if (dur < 1) dot.style.background = '#4fc3f7';
          else if (dur <= 1.5) dot.style.background = '#aed581';
          else if (dur <= 2.5) dot.style.background = '#ffd54f';
          else dot.style.background = '#ef5350';
          thumb.appendChild(dot);
        }

        (function(frameNum) {
          thumb.addEventListener('click', function() {
            selectFrame(frameNum);
          });
        })(f);

        framesRow.appendChild(thumb);
      }

      row.appendChild(framesRow);
      container.appendChild(row);

      // ---- Event handlers ----

      // Click header to select scene
      header.addEventListener('click', function(e) {
        if (e.target.closest('.scene-row-controls') || e.target.closest('.scene-name') || e.target.closest('.scene-drag-handle')) return;
        state.activeSceneIdx = idx;
        // Set currentFrame to first frame of scene if not in range
        var sc = state.scenes[idx];
        if (state.currentFrame < sc.fromFrame || state.currentFrame > sc.toFrame) {
          selectFrame(sc.fromFrame);
        }
        buildSceneTimeline();
        updateSceneInfoDisplay();
      });

      // Double-click name to rename
      nameSpan.addEventListener('dblclick', function(e) {
        e.stopPropagation();
        nameSpan.contentEditable = 'true';
        nameSpan.focus();
        // Select all text
        var range = document.createRange();
        range.selectNodeContents(nameSpan);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      });

      nameSpan.addEventListener('blur', function() {
        nameSpan.contentEditable = 'false';
        var newName = nameSpan.textContent.trim();
        if (newName) {
          state.scenes[idx].name = newName;
        } else {
          nameSpan.textContent = state.scenes[idx].name;
        }
        updateSceneInfoDisplay();
      });

      nameSpan.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          nameSpan.blur();
        }
        if (e.key === 'Escape') {
          nameSpan.textContent = state.scenes[idx].name;
          nameSpan.blur();
        }
      });

      // Prevent header click when clicking name
      nameSpan.addEventListener('click', function(e) {
        e.stopPropagation();
        if (nameSpan.contentEditable !== 'true') {
          // Single click on name also selects the scene
          state.activeSceneIdx = idx;
          var sc = state.scenes[idx];
          if (state.currentFrame < sc.fromFrame || state.currentFrame > sc.toFrame) {
            selectFrame(sc.fromFrame);
          }
          buildSceneTimeline();
          updateSceneInfoDisplay();
        }
      });

      // Loop toggle
      loopBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        state.scenes[idx].loop = !state.scenes[idx].loop;
        loopBtn.classList.toggle('active', state.scenes[idx].loop);
      });

      // Solo toggle
      soloBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        state.scenes[idx].solo = !state.scenes[idx].solo;
        // In single mode, deactivate other solos
        if (state.masterPlayMode === 'single' && state.scenes[idx].solo) {
          state.scenes.forEach(function(s, i) {
            if (i !== idx) s.solo = false;
          });
        }
        buildSceneTimeline();
      });

      // Playback mode cycle
      playbackBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        var modes = ['forward', 'reverse', 'pingpong'];
        var curIdx = modes.indexOf(state.scenes[idx].playbackMode);
        state.scenes[idx].playbackMode = modes[(curIdx + 1) % modes.length];
        buildSceneTimeline();
      });

      // Duplicate scene
      dupBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        var original = state.scenes[idx];
        var clone = JSON.parse(JSON.stringify(original));
        clone.id = 'scene_' + Date.now();
        clone.name = original.name + ' (Copy)';
        clone.color = sceneColors[(idx + 1) % sceneColors.length];
        clone.solo = false;
        state.scenes.splice(idx + 1, 0, clone);
        buildSceneTimeline();
        showToast('Scene duplicated');
      });

      // Edit frame range
      editBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        showSceneEditPopup(idx, editBtn);
      });

      // Collapse toggle
      collapseBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        state.scenes[idx].collapsed = !state.scenes[idx].collapsed;
        row.classList.toggle('collapsed', state.scenes[idx].collapsed);
        collapseBtn.textContent = state.scenes[idx].collapsed ? '\u25B8' : '\u25BE';
        collapseBtn.title = state.scenes[idx].collapsed ? 'Expand' : 'Collapse';
      });

      // Delete scene
      deleteBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (state.scenes.length <= 1) {
          showToast('Cannot delete the last scene');
          return;
        }
        state.scenes.splice(idx, 1);
        if (state.activeSceneIdx >= state.scenes.length) {
          state.activeSceneIdx = state.scenes.length - 1;
        }
        buildSceneTimeline();
        updateSceneInfoDisplay();
        showToast('Scene deleted');
      });

      // Drag-to-reorder scene rows
      row.addEventListener('dragstart', function(e) {
        if (!e.target.closest('.scene-drag-handle') && e.target !== row) {
          // Only allow drag from handle or the row itself
          // Actually, let's check if drag started from handle area
        }
        e.dataTransfer.setData('text/scene-idx', idx.toString());
        e.dataTransfer.effectAllowed = 'move';
        row.classList.add('dragging-scene');
      });

      row.addEventListener('dragend', function() {
        row.classList.remove('dragging-scene');
        // Clean up all drag-over classes
        container.querySelectorAll('.scene-row').forEach(function(r) {
          r.classList.remove('drag-over-above', 'drag-over-below');
        });
      });

      row.addEventListener('dragover', function(e) {
        if (!e.dataTransfer.types.includes('text/scene-idx')) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        var rect = row.getBoundingClientRect();
        var midY = rect.top + rect.height / 2;
        row.classList.remove('drag-over-above', 'drag-over-below');
        if (e.clientY < midY) {
          row.classList.add('drag-over-above');
        } else {
          row.classList.add('drag-over-below');
        }
      });

      row.addEventListener('dragleave', function() {
        row.classList.remove('drag-over-above', 'drag-over-below');
      });

      row.addEventListener('drop', function(e) {
        e.preventDefault();
        row.classList.remove('drag-over-above', 'drag-over-below');
        var fromIdx = parseInt(e.dataTransfer.getData('text/scene-idx'));
        if (isNaN(fromIdx) || fromIdx === idx) return;
        var rect = row.getBoundingClientRect();
        var midY = rect.top + rect.height / 2;
        var toIdx = e.clientY < midY ? idx : idx + 1;
        if (fromIdx < toIdx) toIdx--;
        if (fromIdx === toIdx) return;

        var moved = state.scenes.splice(fromIdx, 1)[0];
        state.scenes.splice(toIdx, 0, moved);
        // Update activeSceneIdx
        if (state.activeSceneIdx === fromIdx) {
          state.activeSceneIdx = toIdx;
        } else if (fromIdx < state.activeSceneIdx && toIdx >= state.activeSceneIdx) {
          state.activeSceneIdx--;
        } else if (fromIdx > state.activeSceneIdx && toIdx <= state.activeSceneIdx) {
          state.activeSceneIdx++;
        }
        buildSceneTimeline();
        showToast('Scene reordered');
      });
    });

    updateSceneInfoDisplay();
  }

  function showSceneEditPopup(sceneIdx, anchorEl) {
    var popup = $('#sceneEditPopup');
    if (!popup) return;
    var scene = state.scenes[sceneIdx];
    if (!scene) return;

    $('#sceneEditFrom').value = scene.fromFrame;
    $('#sceneEditTo').value = scene.toFrame;
    $('#sceneEditFrom').max = state.totalFrames;
    $('#sceneEditTo').max = state.totalFrames;

    // Position popup above the button
    var rect = anchorEl.getBoundingClientRect();
    popup.style.left = Math.max(8, rect.left - 60) + 'px';
    popup.style.top = Math.max(8, rect.top - 120) + 'px';
    popup.classList.remove('hidden');

    popup._sceneIdx = sceneIdx;
  }

  function initSceneEditPopup() {
    var popup = $('#sceneEditPopup');
    if (!popup) return;

    $('#sceneEditCancel').addEventListener('click', function() {
      popup.classList.add('hidden');
    });

    $('#sceneEditSave').addEventListener('click', function() {
      var idx = popup._sceneIdx;
      if (idx == null || !state.scenes[idx]) return;

      var from = parseInt($('#sceneEditFrom').value);
      var to = parseInt($('#sceneEditTo').value);
      if (isNaN(from) || isNaN(to)) return;
      from = Math.max(1, Math.min(state.totalFrames, from));
      to = Math.max(1, Math.min(state.totalFrames, to));
      if (from > to) { var tmp = from; from = to; to = tmp; }

      state.scenes[idx].fromFrame = from;
      state.scenes[idx].toFrame = to;
      popup.classList.add('hidden');
      buildSceneTimeline();
      showToast('Scene range updated');
    });

    // Close popup when clicking outside
    document.addEventListener('mousedown', function(e) {
      if (!popup.classList.contains('hidden') && !popup.contains(e.target)) {
        popup.classList.add('hidden');
      }
    });
  }

  function initSceneTimeline() {
    // Add Scene button
    var addBtn = $('#addSceneBtn');
    if (addBtn) {
      addBtn.addEventListener('click', function() {
        var nextIdx = state.scenes.length;
        var color = sceneColors[nextIdx % sceneColors.length];
        var fromFrame = 1;
        var toFrame = state.totalFrames;

        // If there are existing scenes, default to after the last scene's range
        if (state.scenes.length > 0) {
          var lastScene = state.scenes[state.scenes.length - 1];
          fromFrame = lastScene.toFrame + 1;
          toFrame = state.totalFrames;
          // If last scene already ends at (or past) the last frame, create a
          // non-overlapping sub-range so Scene 2 isn't identical to Scene 1
          if (fromFrame > state.totalFrames) {
            // Default to the first quarter of frames as a useful starting sub-range
            var quarter = Math.max(1, Math.floor(state.totalFrames / 4));
            fromFrame = 1;
            toFrame = quarter;
          }
        }

        state.scenes.push({
          id: 'scene_' + Date.now(),
          name: 'Scene ' + (nextIdx + 1),
          fromFrame: fromFrame,
          toFrame: toFrame,
          loop: true,
          loopCount: 0,
          playbackMode: 'forward',
          collapsed: false,
          solo: false,
          color: color
        });
        state.activeSceneIdx = state.scenes.length - 1;
        buildSceneTimeline();
        showToast('Scene added');
      });
    }

    // Master play mode select
    var masterSelect = $('#masterPlayMode');
    if (masterSelect) {
      masterSelect.addEventListener('change', function() {
        state.masterPlayMode = masterSelect.value;
      });
    }

    // Duplicate Group button — clones all current scenes and appends them
    var dupGroupBtn = $('#dupGroupBtn');
    if (dupGroupBtn) {
      dupGroupBtn.addEventListener('click', function() {
        if (state.scenes.length === 0) {
          showToast('No scenes to duplicate');
          return;
        }
        var clones = state.scenes.map(function(s, i) {
          var c = JSON.parse(JSON.stringify(s));
          c.id = 'scene_' + Date.now() + '_' + i;
          c.name = s.name + ' (Copy)';
          c.solo = false;
          c.color = sceneColors[(state.scenes.length + i) % sceneColors.length];
          return c;
        });
        clones.forEach(function(c) { state.scenes.push(c); });
        buildSceneTimeline();
        showToast('Group duplicated (' + clones.length + ' scenes)');
      });
    }

    // Save to Library button
    var saveLibBtn = $('#saveToLibraryBtn');
    if (saveLibBtn) {
      saveLibBtn.addEventListener('click', saveCurrentToLibrary);
    }

    initSceneEditPopup();
  }

  function updateSceneInfoDisplay() {
    var nameEl = $('#sceneInfoName');
    if (!nameEl) return;
    var scene = getActiveScene();
    if (scene) {
      nameEl.textContent = scene.name;
      // Update frame display relative to scene
      updateSceneFrameDisplay();
    } else {
      nameEl.textContent = '-';
    }
  }

  function updateSceneFrameDisplay() {
    var scene = getActiveScene();
    if (!scene) return;
    var sceneLen = scene.toFrame - scene.fromFrame + 1;
    var frameInScene = state.currentFrame - scene.fromFrame + 1;
    if (frameInScene < 1) frameInScene = 1;
    if (frameInScene > sceneLen) frameInScene = sceneLen;

    var frameEl = $('#currentFrame');
    var totalEl = $('#totalFrames');
    if (frameEl) frameEl.textContent = frameInScene;
    if (totalEl) totalEl.textContent = sceneLen;
  }

  function updateSceneFrameHighlights() {
    // Update active frame highlight in scene rows
    $$('.scene-row-frames .frame-thumb').forEach(function(t) {
      t.classList.toggle('active', parseInt(t.dataset.frame) === state.currentFrame);
    });
  }

  // Integrate with frame operations - update scene ranges when frames change
  function adjustScenesForFrameInsert(insertAfterFrame) {
    state.scenes.forEach(function(scene) {
      if (insertAfterFrame < scene.toFrame && insertAfterFrame >= scene.fromFrame) {
        // Insert was within this scene range, expand it
        scene.toFrame++;
      } else if (insertAfterFrame < scene.fromFrame) {
        // Insert was before this scene, shift both
        scene.fromFrame++;
        scene.toFrame++;
      }
    });
  }

  function adjustScenesForFrameDelete(deletedFrame) {
    state.scenes.forEach(function(scene) {
      if (deletedFrame >= scene.fromFrame && deletedFrame <= scene.toFrame) {
        // Deleted within this scene, shrink toFrame
        scene.toFrame = Math.max(scene.fromFrame, scene.toFrame - 1);
      } else if (deletedFrame < scene.fromFrame) {
        // Deleted before this scene, shift both down
        scene.fromFrame = Math.max(1, scene.fromFrame - 1);
        scene.toFrame = Math.max(1, scene.toFrame - 1);
      }
    });
    clampSceneRanges();
  }

  function adjustScenesForTotalFramesChange() {
    clampSceneRanges();
  }

  // ==========================================
  // ORIGINAL TIMELINE (kept as fallback)
  // ==========================================
  function buildTimeline() {
    var container = $('#timelineFrames');
    // If scene timeline is active, use it instead
    if ($('#sceneTimelineContainer')) {
      buildSceneTimeline();
      return;
    }
    if (!container) return;
    container.innerHTML = '';

    for (let i = 1; i <= state.totalFrames; i++) {
      const thumb = document.createElement('div');
      thumb.className = `frame-thumb${i === state.currentFrame ? ' active' : ''}`;
      thumb.dataset.frame = i;
      thumb.draggable = true;

      if (state.sheetLoaded) {
        const frameCanvas = getFrameCanvas(i);
        if (frameCanvas) {
          thumb.appendChild(frameCanvas);
        }
      } else {
        thumb.innerHTML = `<span class="frame-thumb-number">${i}</span>`;
      }

      // Duration indicator dot
      const dur = state.frameDurations[i];
      if (dur && dur !== 1) {
        const dot = document.createElement('span');
        dot.className = 'frame-duration-dot';
        dot.title = `${dur}× speed`;
        if (dur < 1) dot.style.background = '#4fc3f7';       // faster = blue
        else if (dur <= 1.5) dot.style.background = '#aed581'; // slight slow = green
        else if (dur <= 2.5) dot.style.background = '#ffd54f'; // medium slow = yellow
        else dot.style.background = '#ef5350';                  // very slow = red
        thumb.appendChild(dot);
      }

      thumb.addEventListener('click', () => selectFrame(i));

      // Drag-to-reorder in timeline
      thumb.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', i.toString());
        thumb.classList.add('dragging');
      });
      thumb.addEventListener('dragend', () => {
        thumb.classList.remove('dragging');
      });
      thumb.addEventListener('dragover', (e) => {
        e.preventDefault();
        thumb.classList.add('drag-target');
      });
      thumb.addEventListener('dragleave', () => {
        thumb.classList.remove('drag-target');
      });
      thumb.addEventListener('drop', (e) => {
        e.preventDefault();
        thumb.classList.remove('drag-target');
        const fromFrame = parseInt(e.dataTransfer.getData('text/plain'));
        const toFrame = i;
        if (fromFrame !== toFrame && state.frameCanvases.length > 0) {
          reorderFrame(fromFrame, toFrame);
        }
      });

      container.appendChild(thumb);
    }

    // Add button
    const addBtn = document.createElement('button');
    addBtn.className = 'frame-add';
    addBtn.textContent = '+';
    addBtn.title = 'Duplicate current frame';
    addBtn.addEventListener('click', () => {
      if (state.sheetLoaded) {
        duplicateCurrentFrame();
      }
    });
    container.appendChild(addBtn);

    updateScrubber();
  }

  function reorderFrame(fromIdx, toIdx) {
    // Swap frames in frameCanvases and rebuild sheet
    if (!state.frameCanvases.length) return;
    const arr = [...state.frameCanvases];
    const moved = arr.splice(fromIdx - 1, 1)[0];
    arr.splice(toIdx - 1, 0, moved);
    state.frameCanvases = arr;
    rebuildSheetFromFrames();
    showToast(`Frame ${fromIdx} moved to position ${toIdx}`);
  }

  function duplicateCurrentFrame() {
    if (!state.frameCanvases.length) return;
    const frameCanvas = state.frameCanvases[state.currentFrame - 1];
    if (!frameCanvas) return;

    const clone = document.createElement('canvas');
    clone.width = frameCanvas.width;
    clone.height = frameCanvas.height;
    clone.getContext('2d').drawImage(frameCanvas, 0, 0);

    state.frameCanvases.splice(state.currentFrame, 0, clone);

    // Adjust scene ranges for the inserted frame
    adjustScenesForFrameInsert(state.currentFrame);

    // Update grid to accommodate
    state.totalFrames = state.frameCanvases.length;
    state.activeFrames = state.totalFrames;

    // Recalculate columns/rows
    const newCols = Math.ceil(Math.sqrt(state.totalFrames));
    const newRows = Math.ceil(state.totalFrames / newCols);
    state.columns = newCols;
    state.rows = newRows;
    updateSpinnerDisplay('columns', state.columns);
    updateSpinnerDisplay('rows', state.rows);
    $('#totalSlots').textContent = state.columns * state.rows;
    $('#activeFrames').textContent = state.totalFrames;

    rebuildSheetFromFrames();
    showToast('Frame duplicated');
  }

  function rebuildSheetFromFrames() {
    if (!state.frameCanvases.length) return;

    const fw = state.frameCanvases[0].width;
    const fh = state.frameCanvases[0].height;

    // Create new sheet image
    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = fw * state.columns;
    sheetCanvas.height = fh * state.rows;
    const ctx = sheetCanvas.getContext('2d');

    state.frameCanvases.forEach((fc, idx) => {
      if (!fc) return;
      const col = idx % state.columns;
      const row = Math.floor(idx / state.columns);
      ctx.drawImage(fc, col * fw, row * fh);
    });

    // Update sheet image
    const img = new Image();
    img.onload = () => {
      state.sheetImage = img;
      state.sheetNaturalW = img.naturalWidth;
      state.sheetNaturalH = img.naturalHeight;
      state.frameWidth = fw;
      state.frameHeight = fh;
      updateSpinnerDisplay('frameWidth', fw);
      updateSpinnerDisplay('frameHeight', fh);
      $('#sheetDimensions').textContent = `${state.sheetNaturalW}px × ${state.sheetNaturalH}px`;
      $('#totalFrames').textContent = state.totalFrames;

      renderSheet();
      drawGridOverlay();
      rebuildTimeline();
      updatePreview();
    };
    img.src = sheetCanvas.toDataURL();
  }

  function rebuildTimeline() {
    if (state.currentFrame > state.totalFrames) {
      state.currentFrame = 1;
    }
    // Update scene ranges if total frames changed
    adjustScenesForTotalFramesChange();
    buildTimeline();
    updateFrameDisplay();
    updateExportButton();
  }

  function selectFrame(n) {
    state.currentFrame = n;

    // Auto-detect which scene this frame belongs to and set it active
    if (state.scenes.length > 0) {
      for (var i = 0; i < state.scenes.length; i++) {
        if (n >= state.scenes[i].fromFrame && n <= state.scenes[i].toFrame) {
          if (state.activeSceneIdx !== i) {
            state.activeSceneIdx = i;
            // Rebuild to update the active highlight
            buildSceneTimeline();
          }
          break;
        }
      }
    }

    updateFrameDisplay();
    updatePreview();
    if (state.sheetLoaded) {
      renderSheet();
      renderOnionSkin();
    }
  }

  function updateFrameDisplay() {
    // Apply stored pose for this frame if available
    if (state.rig && state.rig.poses && state.rig.poses[state.currentFrame]) {
      rigApplyPose(state.currentFrame);
    }
    renderRigOverlay();
    $$('.frame-thumb').forEach(t => {
      t.classList.toggle('active', parseInt(t.dataset.frame) === state.currentFrame);
    });

    // Scene-aware frame display
    var scene = getActiveScene();
    if (scene && state.scenes.length > 0) {
      var sceneLen = scene.toFrame - scene.fromFrame + 1;
      var frameInScene = state.currentFrame - scene.fromFrame + 1;
      if (frameInScene < 1) frameInScene = 1;
      if (frameInScene > sceneLen) frameInScene = sceneLen;
      $('#currentFrame').textContent = frameInScene;
      $('#totalFrames').textContent = sceneLen;
    } else {
      $('#currentFrame').textContent = state.currentFrame;
      $('#totalFrames').textContent = state.totalFrames;
    }

    const time = ((state.currentFrame - 1) / state.fps).toFixed(2);
    $('#currentTime').textContent = time + 's';
    updateSceneInfoDisplay();
    updateScrubber();
    if ($('#pixelFrameNum')) {
      $('#pixelFrameNum').textContent = state.currentFrame;
    }
  }

  // ==========================================
  // TIMELINE SCRUBBER
  // ==========================================
  function updateScrubber() {
    // Legacy scrubber handle (no longer in DOM, but kept for safety)
    const handle = $('#scrubberHandle');
    if (handle && state.totalFrames) {
      const pct = ((state.currentFrame - 1) / Math.max(1, state.totalFrames - 1)) * 100;
      handle.style.left = pct + '%';
    }
  }

  function initScrubber() {
    const scrubber = $('#timelineScrubber');
    if (!scrubber) return;

    let scrubbing = false;

    function scrubToPosition(e) {
      const rect = scrubber.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const frame = Math.round(pct * (state.totalFrames - 1)) + 1;
      if (frame !== state.currentFrame) {
        selectFrame(Math.max(1, Math.min(state.totalFrames, frame)));
      }
    }

    scrubber.addEventListener('mousedown', (e) => {
      if (e.target.closest('.frame-thumb') || e.target.closest('.frame-add')) return;
      scrubbing = true;
      scrubToPosition(e);
    });

    document.addEventListener('mousemove', (e) => {
      if (scrubbing) scrubToPosition(e);
    });

    document.addEventListener('mouseup', () => {
      scrubbing = false;
    });
  }

  // ==========================================
  // ANIMATION PLAYBACK
  // ==========================================
  function startAnimation() {
    state.isPlaying = true;
    updatePlayButton();

    // Scene-aware playback
    var scene = getActiveScene();
    var useScenes = state.scenes.length > 0 && scene;

    // Determine frame range from active scene or fallback to tags/full range
    var minFrame, maxFrame, sceneMode;
    if (useScenes) {
      minFrame = scene.fromFrame;
      maxFrame = scene.toFrame;
      sceneMode = scene.playbackMode || 'forward';
    } else {
      minFrame = 1;
      maxFrame = state.totalFrames;
      sceneMode = state.playbackMode;
      if (state.activeTag !== null && state.animationTags[state.activeTag]) {
        var tag = state.animationTags[state.activeTag];
        minFrame = tag.from;
        maxFrame = tag.to;
      }
    }

    // Initialize ping-pong direction for scenes
    if (useScenes) {
      state.scenePingPongDirs[scene.id] = 1;
      state.sceneLoopCounts[scene.id] = 0;
    }

    // Initialize ping-pong direction
    if (sceneMode === 'pingpong') {
      state.pingPongDirection = 1;
    }
    // For reverse, start from end
    if (sceneMode === 'reverse' && state.currentFrame <= minFrame) {
      state.currentFrame = maxFrame;
    }
    // Ensure we're in scene range
    if (useScenes && (state.currentFrame < minFrame || state.currentFrame > maxFrame)) {
      state.currentFrame = (sceneMode === 'reverse') ? maxFrame : minFrame;
    }

    function advanceToNextScene() {
      if (state.masterPlayMode === 'single') {
        // In single mode, only play the active scene
        if (scene.loop) {
          // Restart this scene
          state.currentFrame = (scene.playbackMode === 'reverse') ? scene.toFrame : scene.fromFrame;
          if (scene.playbackMode === 'pingpong') state.scenePingPongDirs[scene.id] = 1;
          return true;
        }
        return false;
      }

      // All scenes mode - advance to next scene
      var nextIdx = state.activeSceneIdx + 1;
      if (nextIdx >= state.scenes.length) {
        // Past last scene
        if (state.loopAnimation) {
          nextIdx = 0; // Loop back to first scene
        } else {
          return false; // Stop
        }
      }

      state.activeSceneIdx = nextIdx;
      scene = state.scenes[nextIdx];
      minFrame = scene.fromFrame;
      maxFrame = scene.toFrame;
      sceneMode = scene.playbackMode || 'forward';
      state.scenePingPongDirs[scene.id] = 1;
      state.sceneLoopCounts[scene.id] = 0;
      state.currentFrame = (sceneMode === 'reverse') ? maxFrame : minFrame;
      updateSceneInfoDisplay();
      buildSceneTimeline();
      return true;
    }

    function animateStep() {
      if (!state.isPlaying) return;

      var mult = state.frameDurations[state.currentFrame] || 1;
      var delay = (1000 / state.fps) * mult;

      state.playInterval = setTimeout(function() {
        if (!state.isPlaying) return;

        // Re-read scene in case it changed
        if (useScenes) {
          scene = state.scenes[state.activeSceneIdx];
          if (scene) {
            minFrame = scene.fromFrame;
            maxFrame = scene.toFrame;
            sceneMode = scene.playbackMode || 'forward';
          }
        }

        var mode = useScenes ? sceneMode : state.playbackMode;
        var reachedEnd = false;

        if (mode === 'forward') {
          state.currentFrame++;
          if (state.currentFrame > maxFrame) {
            reachedEnd = true;
          }
        } else if (mode === 'reverse') {
          state.currentFrame--;
          if (state.currentFrame < minFrame) {
            reachedEnd = true;
          }
        } else if (mode === 'pingpong') {
          var ppDir = useScenes ? (state.scenePingPongDirs[scene.id] || 1) : state.pingPongDirection;
          state.currentFrame += ppDir;
          if (state.currentFrame > maxFrame) {
            ppDir = -1;
            state.currentFrame = maxFrame - 1;
            if (state.currentFrame < minFrame) {
              state.currentFrame = minFrame;
              reachedEnd = true;
            }
          } else if (state.currentFrame < minFrame) {
            ppDir = 1;
            state.currentFrame = minFrame + 1;
            if (state.currentFrame > maxFrame) {
              state.currentFrame = maxFrame;
              reachedEnd = true;
            }
          }
          if (useScenes) state.scenePingPongDirs[scene.id] = ppDir;
          else state.pingPongDirection = ppDir;
        }

        if (reachedEnd) {
          if (useScenes) {
            // Check scene loop
            if (scene.loop && scene.loopCount > 0) {
              var count = (state.sceneLoopCounts[scene.id] || 0) + 1;
              state.sceneLoopCounts[scene.id] = count;
              if (count < scene.loopCount) {
                // Loop this scene again
                state.currentFrame = (mode === 'reverse') ? maxFrame : minFrame;
                if (mode === 'pingpong') state.scenePingPongDirs[scene.id] = 1;
              } else {
                // Done with loops, advance
                if (!advanceToNextScene()) { stopAnimation(); return; }
              }
            } else if (scene.loop && scene.loopCount === 0) {
              // Infinite loop on this scene
              state.currentFrame = (mode === 'reverse') ? maxFrame : minFrame;
              if (mode === 'pingpong') state.scenePingPongDirs[scene.id] = 1;
            } else {
              // No loop, advance to next scene
              if (!advanceToNextScene()) { stopAnimation(); return; }
            }
          } else {
            // Non-scene fallback
            if (state.loopAnimation) {
              state.currentFrame = (mode === 'reverse') ? maxFrame : minFrame;
            } else {
              stopAnimation();
              return;
            }
          }
        }

        updateFrameDisplay();
        updatePreview();
        if (state.sheetLoaded) {
          renderSheet();
          renderOnionSkin();
          if (state.tiledPreview) renderTiledPreview();
        }
        animateStep();
      }, delay);
    }

    animateStep();
  }

  function stopAnimation() {
    state.isPlaying = false;
    clearTimeout(state.playInterval);
    state.playInterval = null;
    updatePlayButton();
  }

  function updatePlayButton() {
    const btn = $('#playBtn');
    if (state.isPlaying) {
      btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
    } else {
      btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>';
    }
  }

  function initPlayback() {
    $('#playBtn').addEventListener('click', () => {
      if (state.isPlaying) stopAnimation();
      else startAnimation();
    });

    $('#prevFrame').addEventListener('click', () => {
      stopAnimation();
      var scene = getActiveScene();
      var min = (scene && state.scenes.length > 0) ? scene.fromFrame : 1;
      state.currentFrame = Math.max(min, state.currentFrame - 1);
      updateFrameDisplay();
      updatePreview();
      if (state.sheetLoaded) { renderSheet(); renderOnionSkin(); }
    });

    $('#nextFrame').addEventListener('click', () => {
      stopAnimation();
      var scene = getActiveScene();
      var max = (scene && state.scenes.length > 0) ? scene.toFrame : state.totalFrames;
      state.currentFrame = Math.min(max, state.currentFrame + 1);
      updateFrameDisplay();
      updatePreview();
      if (state.sheetLoaded) { renderSheet(); renderOnionSkin(); }
    });

    $('#skipStart').addEventListener('click', () => {
      stopAnimation();
      var scene = getActiveScene();
      state.currentFrame = (scene && state.scenes.length > 0) ? scene.fromFrame : 1;
      updateFrameDisplay();
      updatePreview();
      if (state.sheetLoaded) { renderSheet(); renderOnionSkin(); }
    });

    $('#skipEnd').addEventListener('click', () => {
      stopAnimation();
      var scene = getActiveScene();
      state.currentFrame = (scene && state.scenes.length > 0) ? scene.toFrame : state.totalFrames;
      updateFrameDisplay();
      updatePreview();
      if (state.sheetLoaded) { renderSheet(); renderOnionSkin(); }
    });
  }

  // ==========================================
  // ZOOM
  // ==========================================
  function initZoom() {
    $('#zoomIn').addEventListener('click', () => {
      state.zoom = Math.min(400, state.zoom + 10);
      updateZoom();
    });
    $('#zoomOut').addEventListener('click', () => {
      state.zoom = Math.max(10, state.zoom - 10);
      updateZoom();
    });

    // Zoom to Fit button
    const zoomFitBtn = $('#zoomFit');
    if (zoomFitBtn) {
      zoomFitBtn.addEventListener('click', zoomToFit);
    }

    const canvasContent = $('#canvasContent');
    canvasContent.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 10 : -10;
      state.zoom = Math.max(10, Math.min(400, state.zoom + delta));
      updateZoom();
    }, { passive: false });
  }

  function zoomToFit() {
    if (!state.sheetLoaded) return;
    const canvasArea = $('#canvasArea');
    if (!canvasArea) return;
    const rect = canvasArea.getBoundingClientRect();
    const availW = rect.width - 48;
    const availH = rect.height - 48;
    const scaleW = (availW / state.sheetNaturalW) * 100;
    const scaleH = (availH / state.sheetNaturalH) * 100;
    state.zoom = Math.max(10, Math.min(400, Math.floor(Math.min(scaleW, scaleH))));
    state.panX = 0;
    state.panY = 0;
    updateZoom();
    updateSheetTransform();
    showToast(`Fit: ${state.zoom}%`);
  }

  function initCheckerboard() {
    const btn = $('#checkerboardBtn');
    if (!btn) return;
    state.checkerboard = false;
    btn.addEventListener('click', () => {
      state.checkerboard = !state.checkerboard;
      const cc = $('#canvasContent');
      if (state.checkerboard) {
        cc.style.backgroundImage = 'linear-gradient(45deg,#3a3a3a 25%,transparent 25%),linear-gradient(-45deg,#3a3a3a 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#3a3a3a 75%),linear-gradient(-45deg,transparent 75%,#3a3a3a 75%)';
        cc.style.backgroundSize = '16px 16px';
        cc.style.backgroundPosition = '0 0,0 8px,8px -8px,-8px 0';
        cc.style.backgroundColor = '#2a2a2a';
        btn.classList.add('tool-active');
        showToast('Checkerboard ON');
      } else {
        cc.style.backgroundImage = '';
        cc.style.backgroundSize = '';
        cc.style.backgroundPosition = '';
        cc.style.backgroundColor = '';
        btn.classList.remove('tool-active');
        showToast('Checkerboard OFF');
      }
    });
  }

  function updateZoom() {
    $('#zoomLevel').textContent = state.zoom + '%';
    updateSheetTransform();
  }

  // ==========================================
  // PAN
  // ==========================================
  function initPan() {
    const canvasContent = $('#canvasContent');

    canvasContent.addEventListener('mousedown', (e) => {
      if (!state.sheetLoaded) return;
      if (state.pixelEditorActive) return;
      if (state.currentView === 'hitbox') return; // hitbox editor handles its own drawing
      if (e.target.closest('.live-preview') || e.target.closest('button') || e.target.closest('.edit-frames-modal') || e.target.closest('.resize-handle')) return;

      state.isDragging = true;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.panStartX = state.panX;
      state.panStartY = state.panY;
      $('#spriteSheet').classList.add('dragging');
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!state.isDragging) return;
      state.panX = state.panStartX + (e.clientX - state.dragStartX);
      state.panY = state.panStartY + (e.clientY - state.dragStartY);
      updateSheetTransform();
    });

    document.addEventListener('mouseup', () => {
      if (state.isDragging) {
        state.isDragging = false;
        const sheet = $('#spriteSheet');
        if (sheet) sheet.classList.remove('dragging');
      }
    });
  }

  // ==========================================
  // LIVE PREVIEW
  // ==========================================
  function updatePreview() {
    if (!state.sheetImage) return;

    const previewCanvas = $('#previewCanvasEl');
    const ctx = previewCanvas.getContext('2d');
    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;

    previewCanvas.width = fw;
    previewCanvas.height = fh;

    const col = (state.currentFrame - 1) % state.columns;
    const row = Math.floor((state.currentFrame - 1) / state.columns);

    ctx.clearRect(0, 0, fw, fh);
    ctx.drawImage(state.sheetImage, col * fw, row * fh, fw, fh, 0, 0, fw, fh);
  }

  function initPreview() {
    const closeBtn = $('#closePreview');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        $('#livePreview').style.display = 'none';
      });
    }

    const minBtn = $('#minimizePreview');
    if (minBtn) {
      minBtn.addEventListener('click', () => {
        const canvas = $('.live-preview-canvas');
        canvas.style.display = canvas.style.display === 'none' ? '' : 'none';
        const footer = $('#livePreview .live-preview-footer');
        if (footer) footer.style.display = canvas.style.display === 'none' ? 'none' : '';
      });
    }

    // Preview zoom slider
    const zoomRange = $('#previewZoomRange');
    const zoomLabel = $('#previewZoomLabel');
    const previewCanvas = $('#previewCanvasEl');
    if (zoomRange && previewCanvas) {
      zoomRange.addEventListener('input', () => {
        const z = parseFloat(zoomRange.value);
        previewCanvas.style.transform = 'scale(' + z + ')';
        previewCanvas.style.transformOrigin = 'top left';
        const pv = $('#previewCanvas');
        if (pv) {
          pv.style.overflow = 'hidden';
          pv.style.display = 'flex';
          pv.style.alignItems = 'center';
          pv.style.justifyContent = 'center';
        }
        if (zoomLabel) zoomLabel.textContent = z + '×';
      });
    }

    // Update FPS display whenever FPS changes
    function updatePreviewFpsDisplay() {
      const el = $('#previewFpsDisplay');
      if (el) el.textContent = state.fps + ' FPS';
    }
    // Hook into FPS spinner
    const fpsSpinner = $('#fpsInput');
    if (fpsSpinner) {
      fpsSpinner.addEventListener('change', updatePreviewFpsDisplay);
      const fpsMinus = fpsSpinner.parentElement?.querySelector('.spinner-minus');
      const fpsPlus = fpsSpinner.parentElement?.querySelector('.spinner-plus');
      if (fpsMinus) fpsMinus.addEventListener('click', () => setTimeout(updatePreviewFpsDisplay, 50));
      if (fpsPlus) fpsPlus.addEventListener('click', () => setTimeout(updatePreviewFpsDisplay, 50));
    }
  }

  // ==========================================
  // DRAGGABLE LIVE PREVIEW
  // ==========================================
  function initDraggablePreview() {
    const panel = $('#livePreview');
    const header = $('#livePreviewHeader');
    const resizeHandle = $('#livePreviewResize');
    if (!panel || !header) return;

    let isDragging = false, isResizing = false;
    let dragOffsetX = 0, dragOffsetY = 0;
    let startW = 0, startH = 0, startMouseX = 0, startMouseY = 0;

    // Drag via header
    header.addEventListener('mousedown', (e) => {
      if (e.target.closest('.preview-ctrl')) return;
      e.preventDefault();
      isDragging = true;
      const rect = panel.getBoundingClientRect();
      dragOffsetX = e.clientX - rect.left;
      dragOffsetY = e.clientY - rect.top;
      panel.classList.add('dragging');
    });

    // Resize via handle
    if (resizeHandle) {
      resizeHandle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        isResizing = true;
        const rect = panel.getBoundingClientRect();
        startW = rect.width;
        startH = rect.height;
        startMouseX = e.clientX;
        startMouseY = e.clientY;
        panel.classList.add('dragging');
      });
    }

    document.addEventListener('mousemove', (e) => {
      if (isDragging) {
        let newX = e.clientX - dragOffsetX;
        let newY = e.clientY - dragOffsetY;
        const rect = panel.getBoundingClientRect();
        newX = Math.max(0, Math.min(newX, window.innerWidth - rect.width));
        newY = Math.max(0, Math.min(newY, window.innerHeight - rect.height));
        panel.style.left = newX + 'px';
        panel.style.top = newY + 'px';
        panel.style.right = 'auto';
      }
      if (isResizing) {
        let newW = startW + (e.clientX - startMouseX);
        let newH = startH + (e.clientY - startMouseY);
        newW = Math.max(150, Math.min(500, newW));
        newH = Math.max(150, Math.min(500, newH));
        panel.style.width = newW + 'px';
        const canvasDiv = panel.querySelector('.live-preview-canvas');
        if (canvasDiv) canvasDiv.style.aspectRatio = 'auto';
        panel.style.height = newH + 'px';
      }
    });

    document.addEventListener('mouseup', () => {
      if (isDragging || isResizing) {
        isDragging = false;
        isResizing = false;
        panel.classList.remove('dragging');
      }
    });
  }

  // ==========================================
  // ONION SKINNING
  // ==========================================
  function renderOnionSkin() {
    const overlay = $('#onionOverlay');
    if (!overlay) return;
    overlay.innerHTML = '';

    if (!state.onionSkin || !state.sheetLoaded) return;

    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;

    const framesToShow = [];
    if (state.currentFrame > 1) framesToShow.push({ idx: state.currentFrame - 1, opacity: 0.25, tint: 'rgba(255,0,0,0.15)' });
    if (state.currentFrame < state.totalFrames) framesToShow.push({ idx: state.currentFrame + 1, opacity: 0.25, tint: 'rgba(0,100,255,0.15)' });

    framesToShow.forEach(({ idx, opacity, tint }) => {
      const c = document.createElement('canvas');
      c.width = state.sheetNaturalW;
      c.height = state.sheetNaturalH;
      const ctx = c.getContext('2d');

      const col = (idx - 1) % state.columns;
      const row = Math.floor((idx - 1) / state.columns);

      ctx.globalAlpha = opacity;
      ctx.drawImage(state.sheetImage, col * fw, row * fh, fw, fh, col * fw, row * fh, fw, fh);

      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = tint;
      ctx.fillRect(col * fw, row * fh, fw, fh);

      c.style.opacity = '1';
      overlay.appendChild(c);
    });
  }

  // ==========================================
  // GRID OVERLAY
  // ==========================================
  function drawGridOverlay() {
    const overlay = $('#gridOverlay');
    if (!overlay) return;
    overlay.innerHTML = '';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.position = 'absolute';
    svg.style.inset = '0';

    for (let i = 1; i < state.columns; i++) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      const x = (i / state.columns) * 100;
      line.setAttribute('x1', x + '%');
      line.setAttribute('y1', '0');
      line.setAttribute('x2', x + '%');
      line.setAttribute('y2', '100%');
      line.setAttribute('stroke', 'rgba(124, 58, 237, 0.3)');
      line.setAttribute('stroke-width', '1');
      svg.appendChild(line);
    }

    for (let i = 1; i < state.rows; i++) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      const y = (i / state.rows) * 100;
      line.setAttribute('x1', '0');
      line.setAttribute('y1', y + '%');
      line.setAttribute('x2', '100%');
      line.setAttribute('y2', y + '%');
      line.setAttribute('stroke', 'rgba(124, 58, 237, 0.3)');
      line.setAttribute('stroke-width', '1');
      svg.appendChild(line);
    }

    overlay.appendChild(svg);
  }

  // ==========================================
  // PIXEL EDITOR
  // ==========================================
  function initPixelEditor() {
    // Tool selection
    $$('.pixel-tool-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.pixelTool = btn.dataset.pixelTool;
      });
    });

    // Brush size
    $$('.brush-size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.brush-size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.pixelBrushSize = parseInt(btn.dataset.size);
      });
    });

    // Color picker
    const pixelColorInput = $('#pixelColor');
    if (pixelColorInput) {
      pixelColorInput.addEventListener('input', (e) => {
        state.pixelColor = e.target.value;
      });
    }

    // Palette swatches
    $$('.palette-swatch').forEach(sw => {
      sw.addEventListener('click', () => {
        state.pixelColor = sw.dataset.color;
        $('#pixelColor').value = sw.dataset.color;
      });
    });

    // Undo
    const undoBtn = $('#pixelUndo');
    if (undoBtn) {
      undoBtn.addEventListener('click', pixelUndo);
    }

    // Redo
    const redoBtn = $('#pixelRedo');
    if (redoBtn) {
      redoBtn.addEventListener('click', pixelRedo);
    }

    // Apply to frame
    const applyBtn = $('#pixelApply');
    if (applyBtn) {
      applyBtn.addEventListener('click', applyPixelEdit);
    }

    // Pixel canvas events
    const pixelCanvas = $('#pixelCanvas');
    if (!pixelCanvas) return;

    pixelCanvas.addEventListener('mousedown', (e) => {
      if (!state.pixelEditorActive) return;
      if (state.pixelTool === 'select') return; // handled by initSelectionTool
      state.pixelDrawing = true;
      const pos = getPixelCanvasPos(e);
      state.pixelLastX = pos.x;
      state.pixelLastY = pos.y;
      state.pixelPerfectHistory = [];

      if (state.pixelTool === 'eyedropper') {
        pickColor(pos.x, pos.y);
      } else if (state.pixelTool === 'fill') {
        savePixelState();
        floodFill(pos.x, pos.y, state.pixelColor);
      } else if (state.pixelTool === 'line' || state.pixelTool === 'rect' || state.pixelTool === 'circle' || state.pixelTool === 'gradient') {
        savePixelState();
        state.shapeStartX = pos.x;
        state.shapeStartY = pos.y;
        state.shapePreviewCanvas = document.createElement('canvas');
        state.shapePreviewCanvas.width = pixelCanvas.width;
        state.shapePreviewCanvas.height = pixelCanvas.height;
        state.shapePreviewCanvas.getContext('2d').drawImage(pixelCanvas, 0, 0);
      } else if (state.pixelTool === 'replace') {
        savePixelState();
        colorReplace(pos.x, pos.y);
      } else if (state.pixelTool === 'shade') {
        savePixelState();
        shadePixel(pos.x, pos.y, e.button === 2 ? 'lighten' : 'darken');
      } else if (state.pixelTool === 'dither') {
        savePixelState();
        drawDitherPixel(pos.x, pos.y);
      } else {
        savePixelState();
        if (state.symmetryH || state.symmetryV) {
          drawPixelWithSymmetry(pos.x, pos.y);
        } else {
          drawPixel(pos.x, pos.y);
        }
        if (state.pixelPerfect) pixelPerfectFilter(pos.x, pos.y);
      }
    });

    // Prevent context menu for shade tool right-click
    pixelCanvas.addEventListener('contextmenu', (e) => {
      if (state.pixelTool === 'shade') {
        e.preventDefault();
      }
    });

    pixelCanvas.addEventListener('mousemove', (e) => {
      if (!state.pixelDrawing || !state.pixelEditorActive) return;
      if (state.pixelTool === 'select') return;
      const pos = getPixelCanvasPos(e);
      if (state.pixelTool === 'dither') {
        drawDitherLine(state.pixelLastX, state.pixelLastY, pos.x, pos.y);
        state.pixelLastX = pos.x;
        state.pixelLastY = pos.y;
      } else if (state.pixelTool === 'pencil' || state.pixelTool === 'eraser') {
        if (state.symmetryH || state.symmetryV) {
          drawPixelLineWithSymmetry(state.pixelLastX, state.pixelLastY, pos.x, pos.y);
        } else {
          drawPixelLine(state.pixelLastX, state.pixelLastY, pos.x, pos.y);
        }
        if (state.pixelPerfect) pixelPerfectFilter(pos.x, pos.y);
        state.pixelLastX = pos.x;
        state.pixelLastY = pos.y;
      } else if (state.pixelTool === 'shade' && state.pixelDrawing) {
        shadePixel(pos.x, pos.y, e.buttons === 2 ? 'lighten' : 'darken');
      } else if ((state.pixelTool === 'line' || state.pixelTool === 'rect' || state.pixelTool === 'circle' || state.pixelTool === 'gradient') && state.shapePreviewCanvas) {
        const ctx = pixelCanvas.getContext('2d');
        ctx.clearRect(0, 0, pixelCanvas.width, pixelCanvas.height);
        ctx.drawImage(state.shapePreviewCanvas, 0, 0);
        if (state.pixelTool === 'line') {
          drawShapeLine(ctx, state.shapeStartX, state.shapeStartY, pos.x, pos.y, state.pixelColor, state.pixelBrushSize);
        } else if (state.pixelTool === 'rect') {
          drawShapeRect(ctx, state.shapeStartX, state.shapeStartY, pos.x, pos.y, state.pixelColor, state.pixelBrushSize);
        } else if (state.pixelTool === 'circle') {
          drawShapeEllipse(ctx, state.shapeStartX, state.shapeStartY, pos.x, pos.y, state.pixelColor, state.pixelBrushSize, e.shiftKey);
        } else if (state.pixelTool === 'gradient') {
          drawGradientPreview(ctx, state.shapeStartX, state.shapeStartY, pos.x, pos.y);
        }
      }
    });

    document.addEventListener('mouseup', (e) => {
      if (state.pixelDrawing && state.pixelEditorActive && (state.pixelTool === 'line' || state.pixelTool === 'rect' || state.pixelTool === 'circle' || state.pixelTool === 'gradient') && state.shapePreviewCanvas) {
        // Finalize shape
        const pos = getPixelCanvasPos(e);
        const ctx = pixelCanvas.getContext('2d');
        ctx.clearRect(0, 0, pixelCanvas.width, pixelCanvas.height);
        ctx.drawImage(state.shapePreviewCanvas, 0, 0);
        if (state.pixelTool === 'line') {
          drawShapeLine(ctx, state.shapeStartX, state.shapeStartY, pos.x, pos.y, state.pixelColor, state.pixelBrushSize);
        } else if (state.pixelTool === 'rect') {
          drawShapeRect(ctx, state.shapeStartX, state.shapeStartY, pos.x, pos.y, state.pixelColor, state.pixelBrushSize);
        } else if (state.pixelTool === 'circle') {
          drawShapeEllipse(ctx, state.shapeStartX, state.shapeStartY, pos.x, pos.y, state.pixelColor, state.pixelBrushSize, e.shiftKey);
        } else if (state.pixelTool === 'gradient') {
          drawGradientPreview(ctx, state.shapeStartX, state.shapeStartY, pos.x, pos.y);
        }
        state.shapePreviewCanvas = null;
      }
      state.pixelDrawing = false;
    });

    // Toolbar pixel editor button
    const toolPencil = $('#toolPencil');
    if (toolPencil) {
      toolPencil.addEventListener('click', togglePixelEditor);
    }
  }

  function togglePixelEditor() {
    if (state.pixelEditorActive) {
      deactivatePixelEditor();
    } else {
      activatePixelEditor();
    }
  }

  function activatePixelEditor() {
    if (!state.sheetLoaded) {
      showToast('Load a sprite sheet first');
      return;
    }

    state.pixelEditorActive = true;
    const overlay = $('#pixelEditorOverlay');
    overlay.classList.remove('hidden');

    const pixelCanvas = $('#pixelCanvas');
    const fw = Math.round(state.sheetNaturalW / state.columns);
    const fh = Math.round(state.sheetNaturalH / state.rows);
    pixelCanvas.width = fw;
    pixelCanvas.height = fh;

    // Copy current frame to pixel canvas
    const frameCanvas = getFrameCanvas(state.currentFrame);
    if (frameCanvas) {
      pixelCanvas.getContext('2d').drawImage(frameCanvas, 0, 0);
    }

    state.pixelHistory = [];
    state.pixelHistoryIndex = -1;
    savePixelState();

    // Switch to pixel editor panel
    $$('.sidebar-icon').forEach(b => b.classList.remove('active'));
    const pixelBtn = document.querySelector('.sidebar-icon[data-tool="pixelEdit"]');
    if (pixelBtn) pixelBtn.classList.add('active');
    switchView('pixelEdit');

    $('#toolPencil').classList.add('tool-active');
    $('#toolPan').classList.remove('tool-active');
    showToast('Pixel editor active - Edit frame ' + state.currentFrame);
  }

  function deactivatePixelEditor() {
    state.pixelEditorActive = false;
    $('#pixelEditorOverlay').classList.add('hidden');
    $('#toolPencil').classList.remove('tool-active');
    $('#toolPan').classList.add('tool-active');
  }

  function getPixelCanvasPos(e) {
    const canvas = $('#pixelCanvas');
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: Math.floor((e.clientX - rect.left) * scaleX),
      y: Math.floor((e.clientY - rect.top) * scaleY)
    };
  }

  function drawPixel(x, y) {
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    const size = state.pixelBrushSize;

    if (state.pixelTool === 'eraser') {
      ctx.clearRect(x - Math.floor(size/2), y - Math.floor(size/2), size, size);
    } else {
      ctx.fillStyle = state.pixelColor;
      ctx.fillRect(x - Math.floor(size/2), y - Math.floor(size/2), size, size);
    }
  }

  function drawPixelLine(x0, y0, x1, y1) {
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;

    while (true) {
      drawPixel(x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  // Shape tools: Line and Rectangle
  function drawShapeLine(ctx, x0, y0, x1, y1, color, brushSize) {
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    ctx.fillStyle = color;
    const half = Math.floor(brushSize / 2);
    while (true) {
      ctx.fillRect(x0 - half, y0 - half, brushSize, brushSize);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  function drawShapeRect(ctx, x0, y0, x1, y1, color, brushSize) {
    const left = Math.min(x0, x1);
    const top = Math.min(y0, y1);
    const right = Math.max(x0, x1);
    const bottom = Math.max(y0, y1);
    ctx.fillStyle = color;
    const half = Math.floor(brushSize / 2);
    // Draw four edges
    for (let x = left; x <= right; x++) {
      ctx.fillRect(x - half, top - half, brushSize, brushSize);
      ctx.fillRect(x - half, bottom - half, brushSize, brushSize);
    }
    for (let y = top; y <= bottom; y++) {
      ctx.fillRect(left - half, y - half, brushSize, brushSize);
      ctx.fillRect(right - half, y - half, brushSize, brushSize);
    }
  }

  function pickColor(x, y) {
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const hex = '#' + [pixel[0], pixel[1], pixel[2]].map(v => v.toString(16).padStart(2, '0')).join('');
    state.pixelColor = hex;
    $('#pixelColor').value = hex;
    showToast('Color picked: ' + hex);
  }

  function floodFill(startX, startY, fillColor) {
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;

    const startIdx = (startY * w + startX) * 4;
    const startR = data[startIdx], startG = data[startIdx+1], startB = data[startIdx+2], startA = data[startIdx+3];

    // Parse fill color
    const fill = hexToRgb(fillColor);
    if (startR === fill.r && startG === fill.g && startB === fill.b) return;

    const stack = [[startX, startY]];
    const visited = new Set();

    while (stack.length > 0) {
      const [x, y] = stack.pop();
      if (x < 0 || x >= w || y < 0 || y >= h) continue;

      const key = y * w + x;
      if (visited.has(key)) continue;
      visited.add(key);

      const idx = key * 4;
      if (Math.abs(data[idx] - startR) > 10 || Math.abs(data[idx+1] - startG) > 10 ||
          Math.abs(data[idx+2] - startB) > 10 || Math.abs(data[idx+3] - startA) > 10) continue;

      data[idx] = fill.r;
      data[idx+1] = fill.g;
      data[idx+2] = fill.b;
      data[idx+3] = 255;

      stack.push([x+1, y], [x-1, y], [x, y+1], [x, y-1]);
    }

    ctx.putImageData(imageData, 0, 0);
  }

  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1,3), 16);
    const g = parseInt(hex.slice(3,5), 16);
    const b = parseInt(hex.slice(5,7), 16);
    return { r, g, b };
  }

  function savePixelState() {
    const canvas = $('#pixelCanvas');
    const dataUrl = canvas.toDataURL();
    state.pixelHistory = state.pixelHistory.slice(0, state.pixelHistoryIndex + 1);
    state.pixelHistory.push(dataUrl);
    state.pixelHistoryIndex = state.pixelHistory.length - 1;
    // Clear redo stack on new draw action
    state.pixelRedoStack = [];
  }

  function pixelUndo() {
    if (state.pixelHistoryIndex <= 0) return;
    // Push current state to redo stack
    const currentState = state.pixelHistory[state.pixelHistoryIndex];
    if (currentState) {
      state.pixelRedoStack.push(currentState);
      if (state.pixelRedoStack.length > 30) state.pixelRedoStack.shift();
    }
    state.pixelHistoryIndex--;
    const img = new Image();
    img.onload = () => {
      const canvas = $('#pixelCanvas');
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = state.pixelHistory[state.pixelHistoryIndex];
    showToast('Undo');
  }

  function pixelRedo() {
    if (state.pixelRedoStack.length === 0) return;
    const redoState = state.pixelRedoStack.pop();
    state.pixelHistoryIndex++;
    if (state.pixelHistoryIndex >= state.pixelHistory.length) {
      state.pixelHistory.push(redoState);
    } else {
      state.pixelHistory[state.pixelHistoryIndex] = redoState;
    }
    const img = new Image();
    img.onload = () => {
      const canvas = $('#pixelCanvas');
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = redoState;
    showToast('Redo');
  }

  function applyPixelEdit() {
    if (!state.sheetLoaded || !state.pixelEditorActive) return;

    const pixelCanvas = $('#pixelCanvas');
    const fw = Math.round(state.sheetNaturalW / state.columns);
    const fh = Math.round(state.sheetNaturalH / state.rows);
    const col = (state.currentFrame - 1) % state.columns;
    const row = Math.floor((state.currentFrame - 1) / state.columns);

    // Draw pixel canvas back onto the sheet
    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = state.sheetNaturalW;
    sheetCanvas.height = state.sheetNaturalH;
    const ctx = sheetCanvas.getContext('2d');
    ctx.drawImage(state.sheetImage, 0, 0);

    // Clear the target frame area and draw edited frame
    ctx.clearRect(col * fw, row * fh, fw, fh);
    ctx.drawImage(pixelCanvas, 0, 0, fw, fh, col * fw, row * fh, fw, fh);

    // Update sheet image
    const img = new Image();
    img.onload = () => {
      state.sheetImage = img;
      renderSheet();
      rebuildTimeline();
      updatePreview();
      cacheFrames();
      deactivatePixelEditor();
      showToast('Frame ' + state.currentFrame + ' updated');
    };
    img.src = sheetCanvas.toDataURL();
  }

  // ==========================================
  // COLOR PALETTE EXTRACTION
  // ==========================================
  function extractPalette() {
    if (!state.sheetImage) return;
    const container = $('#extractedPalette');
    if (!container) return;

    const canvas = document.createElement('canvas');
    const size = 64;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(state.sheetImage, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    const colorMap = {};
    for (let i = 0; i < data.length; i += 4) {
      if (data[i+3] < 128) continue; // skip transparent
      // Quantize to reduce noise
      const r = Math.round(data[i] / 16) * 16;
      const g = Math.round(data[i+1] / 16) * 16;
      const b = Math.round(data[i+2] / 16) * 16;
      const hex = '#' + [r,g,b].map(v => Math.min(255, v).toString(16).padStart(2,'0')).join('');
      colorMap[hex] = (colorMap[hex] || 0) + 1;
    }

    // Sort by frequency, take top 16
    const sorted = Object.entries(colorMap).sort((a,b) => b[1] - a[1]).slice(0, 16);

    container.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'extracted-palette-grid';
    sorted.forEach(([hex]) => {
      const btn = document.createElement('button');
      btn.className = 'palette-swatch';
      btn.style.background = hex;
      btn.dataset.color = hex;
      btn.addEventListener('click', () => {
        state.pixelColor = hex;
        $('#pixelColor').value = hex;
      });
      grid.appendChild(btn);
    });
    container.appendChild(grid);
  }

  // ==========================================
  // EDIT FRAMES MODE
  // ==========================================
  function initEditFrames() {
    const editBtn = $('#editFramesBtn');
    if (editBtn) {
      editBtn.addEventListener('click', () => {
        if (!state.sheetLoaded) {
          showToast('Load a sprite sheet first');
          return;
        }
        openEditFrames();
      });
    }

    const closeBtn = $('#closeEditFrames');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeEditFrames);
    }

    // Frame operations
    const flipH = $('#flipHBtn');
    if (flipH) flipH.addEventListener('click', () => frameOp('flipH'));

    const flipV = $('#flipVBtn');
    if (flipV) flipV.addEventListener('click', () => frameOp('flipV'));

    const rotate = $('#rotateBtn');
    if (rotate) rotate.addEventListener('click', () => frameOp('rotate'));

    const clone = $('#cloneFrameBtn');
    if (clone) clone.addEventListener('click', () => frameOp('clone'));

    const del = $('#deleteFrameBtn');
    if (del) del.addEventListener('click', () => frameOp('delete'));
  }

  function openEditFrames() {
    cacheFrames();
    state.editFramesActive = true;
    state.selectedEditFrame = state.currentFrame - 1;
    const modal = $('#editFramesModal');
    modal.classList.remove('hidden');
    renderEditFramesGrid();
  }

  function closeEditFrames() {
    state.editFramesActive = false;
    $('#editFramesModal').classList.add('hidden');
    rebuildSheetFromFrames();
  }

  function renderEditFramesGrid() {
    const grid = $('#editFramesGrid');
    grid.innerHTML = '';

    state.frameCanvases.forEach((fc, idx) => {
      const cell = document.createElement('div');
      cell.className = `edit-frame-cell${idx === state.selectedEditFrame ? ' selected' : ''}`;
      cell.dataset.idx = idx;

      if (fc) {
        const c = document.createElement('canvas');
        c.width = fc.width;
        c.height = fc.height;
        c.getContext('2d').drawImage(fc, 0, 0);
        cell.appendChild(c);
      }

      const label = document.createElement('span');
      label.className = 'edit-frame-label';
      label.textContent = `Frame ${idx + 1}`;
      cell.appendChild(label);

      cell.addEventListener('click', () => {
        state.selectedEditFrame = idx;
        $$('.edit-frame-cell').forEach(c => c.classList.remove('selected'));
        cell.classList.add('selected');
      });

      // Drag reorder
      cell.draggable = true;
      cell.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', idx.toString());
        cell.classList.add('dragging');
      });
      cell.addEventListener('dragend', () => cell.classList.remove('dragging'));
      cell.addEventListener('dragover', (e) => { e.preventDefault(); cell.classList.add('drag-target'); });
      cell.addEventListener('dragleave', () => cell.classList.remove('drag-target'));
      cell.addEventListener('drop', (e) => {
        e.preventDefault();
        cell.classList.remove('drag-target');
        const from = parseInt(e.dataTransfer.getData('text/plain'));
        const to = idx;
        if (from !== to) {
          const moved = state.frameCanvases.splice(from, 1)[0];
          state.frameCanvases.splice(to, 0, moved);
          renderEditFramesGrid();
        }
      });

      grid.appendChild(cell);
    });
  }

  function frameOp(op) {
    const idx = state.selectedEditFrame;
    if (idx < 0 || idx >= state.frameCanvases.length) return;

    const fc = state.frameCanvases[idx];
    if (!fc) return;

    switch (op) {
      case 'flipH': {
        const c = document.createElement('canvas');
        c.width = fc.width; c.height = fc.height;
        const ctx = c.getContext('2d');
        ctx.translate(c.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(fc, 0, 0);
        state.frameCanvases[idx] = c;
        showToast('Frame flipped horizontally');
        break;
      }
      case 'flipV': {
        const c = document.createElement('canvas');
        c.width = fc.width; c.height = fc.height;
        const ctx = c.getContext('2d');
        ctx.translate(0, c.height);
        ctx.scale(1, -1);
        ctx.drawImage(fc, 0, 0);
        state.frameCanvases[idx] = c;
        showToast('Frame flipped vertically');
        break;
      }
      case 'rotate': {
        const c = document.createElement('canvas');
        c.width = fc.height; c.height = fc.width;
        const ctx = c.getContext('2d');
        ctx.translate(c.width / 2, c.height / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(fc, -fc.width / 2, -fc.height / 2);
        state.frameCanvases[idx] = c;
        showToast('Frame rotated 90°');
        break;
      }
      case 'clone': {
        const c = document.createElement('canvas');
        c.width = fc.width; c.height = fc.height;
        c.getContext('2d').drawImage(fc, 0, 0);
        state.frameCanvases.splice(idx + 1, 0, c);
        adjustScenesForFrameInsert(idx + 1);
        state.totalFrames = state.frameCanvases.length;
        state.activeFrames = state.totalFrames;
        showToast('Frame cloned');
        break;
      }
      case 'delete': {
        if (state.frameCanvases.length <= 1) {
          showToast('Cannot delete last frame');
          return;
        }
        adjustScenesForFrameDelete(idx + 1);
        state.frameCanvases.splice(idx, 1);
        state.totalFrames = state.frameCanvases.length;
        state.activeFrames = state.totalFrames;
        state.selectedEditFrame = Math.min(idx, state.frameCanvases.length - 1);
        showToast('Frame deleted');
        break;
      }
    }
    renderEditFramesGrid();
  }

  // ==========================================
  // FIX ALIGNMENT
  // ==========================================
  function initFixAlignment() {
    const btn = $('#fixAlignBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        if (!state.sheetLoaded) {
          showToast('Load a sprite sheet first');
          return;
        }
        // Auto-detect optimal grid by finding common divisors of the image dimensions
        const w = state.sheetNaturalW;
        const h = state.sheetNaturalH;
        
        // Find factors that give reasonable frame sizes (between 64px and half the dimension)
        const findGridOptions = (dim) => {
          const factors = [];
          const minSize = 64;
          const maxSize = Math.floor(dim / 2);
          for (let i = 2; i <= Math.floor(dim / minSize); i++) {
            if (dim % i === 0) {
              const frameSize = dim / i;
              if (frameSize >= minSize && frameSize <= maxSize) {
                factors.push({ count: i, size: frameSize });
              }
            }
          }
          return factors;
        };
        
        const colOptions = findGridOptions(w);
        const rowOptions = findGridOptions(h);
        
        if (colOptions.length > 0 && rowOptions.length > 0) {
          // Score each combination — goal: find the most human-intuitive sprite sheet grid.
          // Priority order: (1) standard col/row counts, (2) good total frame count, (3) square grid, (4) aspect ratio
          const commonGridCounts = new Set([2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 32]);
          let bestCol = colOptions[0], bestRow = rowOptions[0];
          let bestScore = -Infinity;
          for (const c of colOptions) {
            for (const r of rowOptions) {
              const total = c.count * r.count;

              // 1. Standard grid counts (2,3,4,6,8,12,16 are very common; 5,7,11 unusual)
              const colCommon = commonGridCounts.has(c.count) ? 3 : 0;
              const rowCommon = commonGridCounts.has(r.count) ? 3 : 0;

              // 2. Total frame count score — strongly prefer 8-32, peak at 16
              //    Penalize too few (<6) frames because that's too coarse for useful animation
              let frameScore;
              if (total < 4) frameScore = -3;
              else if (total < 6) frameScore = -1;
              else if (total < 8) frameScore = 0.5;
              else if (total <= 32) frameScore = 2 - Math.abs(Math.log2(total) - 4) * 0.4; // peaks at 16 (log2=4)
              else if (total <= 64) frameScore = 1;
              else frameScore = 0;

              // 3. Square grid bonus (4×4, 8×8, etc. are the most natural)
              const squareBonus = (c.count === r.count) ? 1.5 : 0;

              // 4. Aspect ratio (mild secondary tiebreaker)
              const aspectScore = (1 - Math.min(1, Math.abs(c.size / r.size - 1))) * 0.3;

              const score = colCommon + rowCommon + frameScore + squareBonus + aspectScore;
              if (score > bestScore) {
                bestScore = score;
                bestCol = c;
                bestRow = r;
              }
            }
          }
          
          state.columns = bestCol.count;
          state.rows = bestRow.count;
          state.frameWidth = bestCol.size;
          state.frameHeight = bestRow.size;
          state.totalFrames = state.columns * state.rows;
          state.activeFrames = state.totalFrames;
          
          updateSpinnerDisplay('columns', state.columns);
          updateSpinnerDisplay('rows', state.rows);
          updateSpinnerDisplay('frameWidth', state.frameWidth);
          updateSpinnerDisplay('frameHeight', state.frameHeight);
          $('#activeFrames').textContent = state.activeFrames;
          $('#totalSlots').textContent = state.columns * state.rows;
          $('#totalFrames').textContent = state.totalFrames;
          
          renderSheet();
          drawGridOverlay();
          rebuildTimeline();
          cacheFrames();
          showToast(`Grid aligned: ${state.columns}×${state.rows} (${state.frameWidth}×${state.frameHeight}px frames)`);
        } else {
          showToast('Could not find better alignment — try adjusting columns/rows manually');
        }
      });
    }
  }

  // ==========================================
  // EXPORT FUNCTIONALITY
  // ==========================================
  // Helper: get export frame range based on scope selection
  function getExportFrameRange() {
    const scopeEl = $('input[name="exportScope"]:checked');
    const scope = scopeEl ? scopeEl.value : 'all';
    if (scope === 'custom') {
      const from = parseInt($('#rangeFrom')?.value) || 1;
      const to = parseInt($('#rangeTo')?.value) || state.totalFrames;
      return { from: Math.max(1, Math.min(from, state.totalFrames)), to: Math.max(1, Math.min(to, state.totalFrames)) };
    }
    return { from: 1, to: state.totalFrames };
  }

  // Helper: process a frame canvas for background removal if enabled
  function processFrameForExport(frameCanvas) {
    if (!state.removeBg || !frameCanvas) return frameCanvas;
    const w = frameCanvas.width;
    const h = frameCanvas.height;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(frameCanvas, 0, 0);
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;
    // Sample top-left pixel as background color
    const bgR = data[0], bgG = data[1], bgB = data[2];
    const tolerance = 30;
    for (let i = 0; i < data.length; i += 4) {
      if (Math.abs(data[i] - bgR) < tolerance && Math.abs(data[i+1] - bgG) < tolerance && Math.abs(data[i+2] - bgB) < tolerance) {
        data[i+3] = 0; // make transparent
      }
    }
    ctx.putImageData(imageData, 0, 0);
    return c;
  }

  function exportCSSAnimation(fileName) {
    if (!state.sheetLoaded) { showToast('Load a sprite sheet first'); return; }
    const fw = Math.round(state.sheetNaturalW / state.columns);
    const fh = Math.round(state.sheetNaturalH / state.rows);
    const range = getExportFrameRange();
    const frameCount = range.to - range.from + 1;
    const duration = (frameCount / state.fps).toFixed(3);
    const totalW = state.sheetNaturalW;
    const totalH = state.sheetNaturalH;
    const safeName = fileName.replace(/[^a-zA-Z0-9_-]/g, '_');

    let rowKeyframes = '';
    for (let r = 0; r < state.rows; r++) {
      rowKeyframes += `
/* Row ${r + 1} — frames ${r * state.columns + 1}–${(r + 1) * state.columns} */
.sprite-${safeName}.row-${r} {
  background-position-y: -${r * fh}px;
  animation-duration: ${(state.columns / state.fps).toFixed(3)}s;
}`;
    }

    const css = `/* =====================================================
   Sprite Animation — generated by SpriteStudio
   Sheet: ${totalW}×${totalH}px  |  Grid: ${state.columns}×${state.rows}
   Frame size: ${fw}×${fh}px  |  FPS: ${state.fps}
   Frames: ${range.from}–${range.to} (${frameCount} total)
   ===================================================== */

/* Base sprite element */
.sprite-${safeName} {
  width: ${fw}px;
  height: ${fh}px;
  background-image: url('${fileName}.png');
  background-repeat: no-repeat;
  background-size: ${totalW}px ${totalH}px;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  animation: sprite-anim-${safeName} ${duration}s steps(${state.columns}) infinite;
}

/* Full sheet animation (horizontal strip) */
@keyframes sprite-anim-${safeName} {
  from { background-position: ${-(range.from - 1) * fw}px 0; }
  to   { background-position: ${-(range.to) * fw}px 0; }
}

/* Per-row animations (for multi-row sheets) */
${rowKeyframes}

/* Usage example:
   <div class="sprite-${safeName}"></div>
   Add .row-0, .row-1, etc. to target specific animation rows.
*/
`;

    const blob = new Blob([css], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName + '.css';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('CSS animation exported!');
  }

  function initExport() {
    const btn = $('#exportBtn');
    if (!btn) return;

    btn.addEventListener('click', async () => {
      if (!state.sheetLoaded) {
        showToast('Load a sprite sheet first');
        return;
      }

      const format = $('input[name="exportFormat"]:checked')?.value || 'gif';
      const fileName = $('#fileName')?.value || 'sprite_animation';

      switch (format) {
        case 'gif': await exportGIF(fileName); break;
        case 'zip': await exportZIP(fileName); break;
        case 'png': exportPNG(fileName); break;
        case 'frame': exportCurrentFrame(fileName); break;
        case 'apng': await exportAPNG(fileName); break;
        case 'json_atlas': exportJSONAtlas(fileName); break;
        case 'css': exportCSSAnimation(fileName); break;
      }
    });
  }

  async function exportGIF(fileName) {
    const progress = $('#exportProgress');
    const fill = $('#exportProgressFill');
    const text = $('#exportProgressText');
    progress.classList.add('active');

    const fw = Math.round(state.sheetNaturalW / state.columns);
    const fh = Math.round(state.sheetNaturalH / state.rows);
    const delay = Math.round(1000 / state.fps);
    const range = getExportFrameRange();

    if (typeof GIF !== 'undefined') {
      try {
        const gif = new GIF({
          workers: 2,
          quality: 10,
          width: fw,
          height: fh,
          workerScript: 'https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js'
        });

        for (let i = range.from; i <= range.to; i++) {
          let frameCanvas = getFrameCanvas(i);
          frameCanvas = processFrameForExport(frameCanvas);
          if (frameCanvas) gif.addFrame(frameCanvas, { delay, copy: true });
        }

        gif.on('progress', (p) => {
          const pct = Math.round(p * 100);
          fill.style.width = pct + '%';
          text.textContent = pct + '%';
        });

        gif.on('finished', (blob) => {
          progress.classList.remove('active');
          fill.style.width = '0%';
          downloadBlob(blob, fileName + '.gif');
          showToast('GIF exported successfully');
        });

        const workerTimeout = setTimeout(() => {
          progress.classList.remove('active');
          fill.style.width = '0%';
          showToast('GIF worker timed out, exporting as ZIP...');
          exportZIP(fileName);
        }, 8000);

        gif.on('finished', () => clearTimeout(workerTimeout));
        gif.render();
        return;
      } catch (e) {
        console.warn('gif.js failed, falling back to ZIP', e);
      }
    }

    showToast('Exporting as ZIP frames (GIF worker unavailable)');
    progress.classList.remove('active');
    fill.style.width = '0%';
    exportZIP(fileName);
  }

  async function exportZIP(fileName) {
    if (typeof JSZip === 'undefined') {
      showToast('ZIP library not loaded');
      return;
    }

    const progress = $('#exportProgress');
    const fill = $('#exportProgressFill');
    const text = $('#exportProgressText');
    progress.classList.add('active');

    const zip = new JSZip();
    const range = getExportFrameRange();
    const totalInRange = range.to - range.from + 1;
    let count = 0;

    for (let i = range.from; i <= range.to; i++) {
      let frameCanvas = getFrameCanvas(i);
      frameCanvas = processFrameForExport(frameCanvas);
      if (frameCanvas) {
        const dataUrl = frameCanvas.toDataURL('image/png');
        const base64 = dataUrl.split(',')[1];
        zip.file(`frame_${String(i).padStart(3, '0')}.png`, base64, { base64: true });
      }
      count++;
      const pct = Math.round((count / totalInRange) * 80);
      fill.style.width = pct + '%';
      text.textContent = pct + '%';
    }

    const blob = await zip.generateAsync({ type: 'blob' }, (meta) => {
      const pct = 80 + Math.round(meta.percent * 0.2);
      fill.style.width = pct + '%';
      text.textContent = pct + '%';
    });

    progress.classList.remove('active');
    fill.style.width = '0%';
    downloadBlob(blob, fileName + '.zip');
    showToast('ZIP exported successfully');
  }

  function exportPNG(fileName) {
    if (!state.sheetImage) return;
    const canvas = document.createElement('canvas');
    canvas.width = state.sheetNaturalW;
    canvas.height = state.sheetNaturalH;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(state.sheetImage, 0, 0);
    canvas.toBlob((blob) => {
      downloadBlob(blob, fileName + '.png');
      showToast('PNG exported successfully');
    }, 'image/png');
  }

  function exportCurrentFrame(fileName) {
    let frameCanvas = getFrameCanvas(state.currentFrame);
    frameCanvas = processFrameForExport(frameCanvas);
    if (!frameCanvas) return;
    frameCanvas.toBlob((blob) => {
      downloadBlob(blob, fileName + `_frame${state.currentFrame}.png`);
      showToast('Frame exported successfully');
    }, 'image/png');
  }

  function exportJSONAtlas(fileName) {
    const fw = Math.round(state.sheetNaturalW / state.columns);
    const fh = Math.round(state.sheetNaturalH / state.rows);

    let atlas;

    if (state.atlasFormat === 'unity') {
      // Unity-compatible format
      atlas = {
        frames: {},
        meta: {
          app: "Sprite Studio",
          version: "2.0",
          image: fileName + ".png",
          format: "RGBA8888",
          size: { w: state.sheetNaturalW, h: state.sheetNaturalH },
          scale: "1"
        }
      };
      for (let i = 0; i < state.totalFrames; i++) {
        const col = i % state.columns;
        const row = Math.floor(i / state.columns);
        atlas.frames[`${fileName}_${String(i).padStart(3,'0')}`] = {
          frame: { x: col * fw, y: row * fh, w: fw, h: fh },
          rotated: false,
          trimmed: false,
          spriteSourceSize: { x: 0, y: 0, w: fw, h: fh },
          sourceSize: { w: fw, h: fh },
          duration: Math.round(1000 / state.fps)
        };
      }
    } else if (state.atlasFormat === 'godot') {
      // Godot SpriteFrames format
      atlas = {
        resource_type: "SpriteFrames",
        animations: [{
          name: "default",
          speed: state.fps,
          loop: state.loopAnimation,
          frames: []
        }],
        texture: fileName + ".png",
        region: { x: 0, y: 0, w: state.sheetNaturalW, h: state.sheetNaturalH },
        hframes: state.columns,
          vframes: state.rows,
        frame_count: state.totalFrames
      };
      for (let i = 0; i < state.totalFrames; i++) {
        const col = i % state.columns;
        const row = Math.floor(i / state.columns);
        atlas.animations[0].frames.push({
          texture: fileName + ".png",
          region: { x: col * fw, y: row * fh, w: fw, h: fh },
          duration: 1.0
        });
      }
    } else {
      // Generic JSON
      atlas = {
        meta: {
          app: "Sprite Studio",
          version: "2.0",
          image: fileName + ".png",
          size: { w: state.sheetNaturalW, h: state.sheetNaturalH },
          columns: state.columns,
          rows: state.rows,
          frameWidth: fw,
          frameHeight: fh,
          totalFrames: state.totalFrames,
          fps: state.fps,
          loop: state.loopAnimation,
          pivot: { x: state.pivotX, y: state.pivotY }
        },
        frames: []
      };
      for (let i = 0; i < state.totalFrames; i++) {
        const col = i % state.columns;
        const row = Math.floor(i / state.columns);
        atlas.frames.push({
          index: i,
          name: `frame_${String(i).padStart(3, '0')}`,
          x: col * fw,
          y: row * fh,
          width: fw,
          height: fh,
          duration: Math.round(1000 / state.fps)
        });
      }
    }

    // Also export the PNG alongside
    if (typeof JSZip !== 'undefined') {
      const zip = new JSZip();
      zip.file(fileName + '.json', JSON.stringify(atlas, null, 2));

      const canvas = document.createElement('canvas');
      canvas.width = state.sheetNaturalW;
      canvas.height = state.sheetNaturalH;
      canvas.getContext('2d').drawImage(state.sheetImage, 0, 0);
      const dataUrl = canvas.toDataURL('image/png');
      zip.file(fileName + '.png', dataUrl.split(',')[1], { base64: true });

      zip.generateAsync({ type: 'blob' }).then(blob => {
        downloadBlob(blob, fileName + '_atlas.zip');
        showToast(`${state.atlasFormat} atlas exported`);
      });
    } else {
      const blob = new Blob([JSON.stringify(atlas, null, 2)], { type: 'application/json' });
      downloadBlob(blob, fileName + '.json');
      showToast('JSON atlas exported');
    }
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  // ==========================================
  // FEATURE: PIXEL-PERFECT FREEHAND DRAWING
  // ==========================================
  function pixelPerfectFilter(x, y) {
    // L-shape detection: if last 3 points form an L, remove the middle one
    const hist = state.pixelPerfectHistory;
    hist.push({ x, y });
    if (hist.length < 3) return true; // not enough history
    if (hist.length > 3) hist.shift();

    const a = hist[0], b = hist[1], c = hist[2];
    // Check if b is a corner pixel forming an L-shape
    if (a.x !== c.x && a.y !== c.y) {
      // Diagonal move from a to c — b might be the corner
      if ((b.x === a.x && b.y === c.y) || (b.x === c.x && b.y === a.y)) {
        // b is the L-corner, remove it by undoing that pixel
        const canvas = $('#pixelCanvas');
        if (canvas && state.pixelHistory.length > 0) {
          const ctx = canvas.getContext('2d');
          const size = state.pixelBrushSize;
          // Erase the corner pixel by restoring from last saved state
          ctx.clearRect(b.x - Math.floor(size/2), b.y - Math.floor(size/2), size, size);
          // Re-read that area from last state
          const img = new Image();
          img.src = state.pixelHistory[state.pixelHistoryIndex];
          // Since image load is async, we just clear for now - acceptable for pixel-perfect
        }
        hist.splice(1, 1); // remove middle point
      }
    }
    return true;
  }

  // ==========================================
  // FEATURE: SYMMETRY/MIRROR DRAWING
  // ==========================================
  function drawPixelWithSymmetry(x, y) {
    drawPixel(x, y);
    const canvas = $('#pixelCanvas');
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;

    if (state.symmetryH) {
      const mirrorX = w - 1 - x;
      drawPixelAt(mirrorX, y);
    }
    if (state.symmetryV) {
      const mirrorY = h - 1 - y;
      drawPixelAt(x, mirrorY);
    }
    if (state.symmetryH && state.symmetryV) {
      drawPixelAt(w - 1 - x, h - 1 - y);
    }
  }

  function drawPixelAt(x, y) {
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    const size = state.pixelBrushSize;
    if (state.pixelTool === 'eraser') {
      ctx.clearRect(x - Math.floor(size/2), y - Math.floor(size/2), size, size);
    } else {
      ctx.fillStyle = state.pixelColor;
      ctx.fillRect(x - Math.floor(size/2), y - Math.floor(size/2), size, size);
    }
  }

  function drawPixelLineWithSymmetry(x0, y0, x1, y1) {
    drawPixelLine(x0, y0, x1, y1);
    const canvas = $('#pixelCanvas');
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;

    if (state.symmetryH) {
      drawPixelLine(w - 1 - x0, y0, w - 1 - x1, y1);
    }
    if (state.symmetryV) {
      drawPixelLine(x0, h - 1 - y0, x1, h - 1 - y1);
    }
    if (state.symmetryH && state.symmetryV) {
      drawPixelLine(w - 1 - x0, h - 1 - y0, w - 1 - x1, h - 1 - y1);
    }
  }

  // ==========================================
  // FEATURE: SELECTION TOOL
  // ==========================================
  function initSelectionTool() {
    const pixelCanvas = $('#pixelCanvas');
    if (!pixelCanvas) return;

    // Marching ants animation
    function startMarchingAnts() {
      stopMarchingAnts();
      state.marchingAntsInterval = setInterval(() => {
        state.marchingAntsOffset = (state.marchingAntsOffset + 1) % 16;
        drawSelectionOverlay();
      }, 100);
    }

    function stopMarchingAnts() {
      if (state.marchingAntsInterval) {
        clearInterval(state.marchingAntsInterval);
        state.marchingAntsInterval = null;
      }
    }

    // Override mousedown for select tool
    pixelCanvas.addEventListener('mousedown', (e) => {
      if (!state.pixelEditorActive || state.pixelTool !== 'select') return;
      e.stopPropagation();

      const pos = getPixelCanvasPos(e);

      // Check if clicking inside existing selection to drag it
      if (state.selectionFloat && isInsideSelection(pos.x, pos.y)) {
        state.selectionDragging = true;
        state.selectionStartX = pos.x - state.selectionFloat.x;
        state.selectionStartY = pos.y - state.selectionFloat.y;
        return;
      }

      // Commit any floating selection first
      if (state.selectionFloat) {
        commitFloatingSelection();
      }

      // Start new selection rectangle
      state.selection = { x: pos.x, y: pos.y, w: 0, h: 0 };
      state.selectionStartX = pos.x;
      state.selectionStartY = pos.y;
      startMarchingAnts();
    }, true);

    pixelCanvas.addEventListener('mousemove', (e) => {
      if (!state.pixelEditorActive || state.pixelTool !== 'select') return;
      if (!state.pixelDrawing && !state.selectionDragging && !state.selection) return;

      const pos = getPixelCanvasPos(e);

      if (state.selectionDragging && state.selectionFloat) {
        state.selectionFloat.x = pos.x - state.selectionStartX;
        state.selectionFloat.y = pos.y - state.selectionStartY;
        redrawWithFloatingSelection();
        return;
      }

      if (state.selection && !state.selectionFloat) {
        state.selection.x = Math.min(state.selectionStartX, pos.x);
        state.selection.y = Math.min(state.selectionStartY, pos.y);
        state.selection.w = Math.abs(pos.x - state.selectionStartX);
        state.selection.h = Math.abs(pos.y - state.selectionStartY);
        drawSelectionOverlay();
      }
    }, true);

    document.addEventListener('mouseup', () => {
      state.selectionDragging = false;
    });

    // Close popups when clicking outside
    document.addEventListener('mousedown', (e) => {
      const durPopup = $('#frameDurationPopup');
      if (durPopup && !durPopup.classList.contains('hidden') && !durPopup.contains(e.target)) {
        durPopup.classList.add('hidden');
      }
      const tagPopup = $('#tagCreatorPopup');
      if (tagPopup && !tagPopup.classList.contains('hidden') && !tagPopup.contains(e.target)) {
        tagPopup.classList.add('hidden');
      }
      const rampPopup = $('#colorRampPopup');
      if (rampPopup && !rampPopup.classList.contains('hidden') && !rampPopup.contains(e.target)) {
        rampPopup.classList.add('hidden');
      }
    });
  }

  function isInsideSelection(x, y) {
    if (!state.selectionFloat) return false;
    const s = state.selectionFloat;
    const sel = state.selection;
    if (!sel) return false;
    return x >= s.x && x < s.x + sel.w && y >= s.y && y < s.y + sel.h;
  }

  function drawSelectionOverlay() {
    if (!state.selection || !state.selection.w || !state.selection.h) return;
    const canvas = $('#pixelCanvas');
    const parent = canvas.parentElement;

    // Remove old overlay
    let overlay = parent.querySelector('.sel-overlay-canvas');
    if (!overlay) {
      overlay = document.createElement('canvas');
      overlay.className = 'sel-overlay-canvas';
      overlay.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:10;';
      parent.appendChild(overlay);
    }

    overlay.width = canvas.width;
    overlay.height = canvas.height;
    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);

    const s = state.selectionFloat || state.selection;
    const x = state.selectionFloat ? s.x : state.selection.x;
    const y = state.selectionFloat ? s.y : state.selection.y;
    const w = state.selection.w;
    const h = state.selection.h;

    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -state.marchingAntsOffset;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w, h);
    ctx.strokeStyle = '#000000';
    ctx.lineDashOffset = -state.marchingAntsOffset + 4;
    ctx.strokeRect(x + 0.5, y + 0.5, w, h);
  }

  function copySelection() {
    if (!state.selection || !state.selection.w || !state.selection.h) return;
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    const s = state.selectionFloat || state.selection;
    const x = state.selectionFloat ? s.x : state.selection.x;
    const y = state.selectionFloat ? s.y : state.selection.y;

    state.selectionCanvas = document.createElement('canvas');
    state.selectionCanvas.width = state.selection.w;
    state.selectionCanvas.height = state.selection.h;
    state.selectionCanvas.getContext('2d').drawImage(
      canvas, x, y, state.selection.w, state.selection.h,
      0, 0, state.selection.w, state.selection.h
    );
    showToast('Selection copied');
  }

  function cutSelection() {
    if (!state.selection || !state.selection.w || !state.selection.h) return;
    savePixelState();
    copySelection();
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    const s = state.selectionFloat || state.selection;
    const x = state.selectionFloat ? s.x : state.selection.x;
    const y = state.selectionFloat ? s.y : state.selection.y;
    ctx.clearRect(x, y, state.selection.w, state.selection.h);
    clearSelection();
    showToast('Selection cut');
  }

  function pasteSelection() {
    if (!state.selectionCanvas) return;
    savePixelState();
    const canvas = $('#pixelCanvas');
    // Create floating selection at top-left
    state.selection = { x: 0, y: 0, w: state.selectionCanvas.width, h: state.selectionCanvas.height };
    state.selectionFloat = {
      canvas: state.selectionCanvas,
      x: 0,
      y: 0
    };
    redrawWithFloatingSelection();
    showToast('Pasted');
  }

  function deleteSelection() {
    if (!state.selection || !state.selection.w || !state.selection.h) return;
    savePixelState();
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    const s = state.selectionFloat || state.selection;
    const x = state.selectionFloat ? s.x : state.selection.x;
    const y = state.selectionFloat ? s.y : state.selection.y;
    ctx.clearRect(x, y, state.selection.w, state.selection.h);
    clearSelection();
    showToast('Selection deleted');
  }

  function commitFloatingSelection() {
    if (!state.selectionFloat || !state.selectionFloat.canvas) return;
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    ctx.drawImage(state.selectionFloat.canvas, state.selectionFloat.x, state.selectionFloat.y);
    state.selectionFloat = null;

    // Remove overlay
    const parent = canvas.parentElement;
    const overlay = parent.querySelector('.sel-overlay-canvas');
    if (overlay) overlay.remove();
  }

  function clearSelection() {
    state.selection = null;
    state.selectionFloat = null;
    if (state.marchingAntsInterval) {
      clearInterval(state.marchingAntsInterval);
      state.marchingAntsInterval = null;
    }
    const canvas = $('#pixelCanvas');
    if (canvas) {
      const parent = canvas.parentElement;
      const overlay = parent.querySelector('.sel-overlay-canvas');
      if (overlay) overlay.remove();
    }
  }

  function redrawWithFloatingSelection() {
    // Redraw canvas from saved state, then overlay the floating selection
    if (!state.selectionFloat) return;
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    if (state.pixelHistory.length > 0) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        ctx.drawImage(state.selectionFloat.canvas, state.selectionFloat.x, state.selectionFloat.y);
        drawSelectionOverlay();
      };
      img.src = state.pixelHistory[state.pixelHistoryIndex];
    }
  }

  // ==========================================
  // FEATURE: TILED PREVIEW
  // ==========================================
  function renderTiledPreview() {
    const tiledCanvas = $('#tiledCanvas');
    if (!tiledCanvas || !state.tiledPreview || !state.sheetLoaded) return;

    tiledCanvas.classList.remove('hidden');
    const frameCanvas = getFrameCanvas(state.currentFrame);
    if (!frameCanvas) return;

    const fw = frameCanvas.width;
    const fh = frameCanvas.height;
    tiledCanvas.width = fw * 3;
    tiledCanvas.height = fh * 3;
    const ctx = tiledCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    for (let ty = 0; ty < 3; ty++) {
      for (let tx = 0; tx < 3; tx++) {
        if (tx === 1 && ty === 1) continue; // skip center (that's the main frame)
        ctx.drawImage(frameCanvas, tx * fw, ty * fh);
      }
    }
  }

  function toggleTiledPreview() {
    state.tiledPreview = !state.tiledPreview;
    const btn = $('#tiledPreviewBtn');
    if (btn) {
      btn.classList.toggle('tiled-active', state.tiledPreview);
    }
    const tiledCanvas = $('#tiledCanvas');
    if (state.tiledPreview) {
      renderTiledPreview();
      showToast('Tiled preview ON');
    } else {
      if (tiledCanvas) tiledCanvas.classList.add('hidden');
      showToast('Tiled preview OFF');
    }
  }

  // ==========================================
  // FEATURE: DITHERING PATTERNS
  // ==========================================
  // 4x4 Bayer matrix for ordered dithering
  const BAYER_4X4 = [
    [ 0,  8,  2, 10],
    [12,  4, 14,  6],
    [ 3, 11,  1,  9],
    [15,  7, 13,  5]
  ];

  function shouldDither(x, y) {
    if (state.ditherPattern === 'checker') {
      return (x + y) % 2 === 0;
    } else {
      // Ordered 4x4 Bayer dither — threshold at 50%
      const threshold = BAYER_4X4[y % 4][x % 4];
      return threshold < 8; // 8 out of 16 = 50% density
    }
  }

  function drawDitherPixel(x, y) {
    if (!shouldDither(x, y)) return;
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = state.pixelColor;
    ctx.fillRect(x, y, 1, 1);
  }

  function drawDitherLine(x0, y0, x1, y1) {
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      drawDitherPixel(x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  // ==========================================
  // FEATURE: PER-FRAME DURATION
  // ==========================================
  function initFrameDuration() {
    // Right-click on timeline frames to set duration
    const timelineFrames = $('#timelineFrames');
    if (!timelineFrames) return;

    timelineFrames.addEventListener('contextmenu', (e) => {
      const thumb = e.target.closest('.frame-thumb');
      if (!thumb) return;
      e.preventDefault();

      const frame = parseInt(thumb.dataset.frame);
      const popup = $('#frameDurationPopup');
      if (!popup) return;

      // Position popup near click
      popup.style.left = e.clientX + 'px';
      popup.style.top = (e.clientY - 100) + 'px';
      popup.classList.remove('hidden');

      // Highlight current duration
      const currentMult = state.frameDurations[frame] || 1;
      popup.querySelectorAll('.duration-btn').forEach(btn => {
        btn.classList.toggle('active', parseFloat(btn.dataset.mult) === currentMult);
      });

      // Store which frame we're editing
      popup.dataset.frame = frame;
    });

    // Duration button clicks
    const popup = $('#frameDurationPopup');
    if (popup) {
      popup.addEventListener('click', (e) => {
        const btn = e.target.closest('.duration-btn');
        if (!btn) return;
        const mult = parseFloat(btn.dataset.mult);
        const frame = parseInt(popup.dataset.frame);

        if (mult === 1) {
          delete state.frameDurations[frame];
        } else {
          state.frameDurations[frame] = mult;
        }

        popup.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        popup.classList.add('hidden');

        // Rebuild timeline to show duration indicators
        rebuildTimeline();
        showToast(`Frame ${frame} duration: ${mult}×`);
      });
    }
  }

  // ==========================================
  // FEATURE: COLOR PALETTE MANAGEMENT
  // ==========================================
  function initPaletteManagement() {
    const saveBtn = $('#paletteSave');
    const loadBtn = $('#paletteLoad');
    const sortBtn = $('#paletteSort');
    const rampBtn = $('#paletteRamp');
    const fileInput = $('#paletteFileInput');

    if (saveBtn) saveBtn.addEventListener('click', savePalette);
    if (loadBtn) loadBtn.addEventListener('click', () => fileInput && fileInput.click());
    if (sortBtn) sortBtn.addEventListener('click', sortPaletteByHue);
    if (rampBtn) rampBtn.addEventListener('click', openColorRampPopup);

    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        loadPaletteFile(file);
        fileInput.value = '';
      });
    }

    // Color ramp popup events
    const rampCancel = $('#rampCancel');
    const rampApply = $('#rampApply');
    const rampStart = $('#rampStart');
    const rampEnd = $('#rampEnd');
    const rampSteps = $('#rampSteps');

    if (rampCancel) rampCancel.addEventListener('click', () => $('#colorRampPopup').classList.add('hidden'));
    if (rampApply) rampApply.addEventListener('click', applyColorRamp);
    if (rampStart) rampStart.addEventListener('input', updateRampPreview);
    if (rampEnd) rampEnd.addEventListener('input', updateRampPreview);
    if (rampSteps) rampSteps.addEventListener('input', updateRampPreview);
  }

  function savePalette() {
    const swatches = $$('#extractedPalette .palette-swatch');
    if (!swatches.length) {
      showToast('No palette to save');
      return;
    }
    const colors = Array.from(swatches).map(s => s.dataset.color);
    const content = colors.map(c => c.replace('#', '').toUpperCase()).join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    downloadBlob(blob, 'palette.hex');
    showToast('Palette saved');
  }

  function loadPaletteFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      let colors = [];

      if (file.name.endsWith('.gpl')) {
        // GIMP palette format
        text.split('\n').forEach(line => {
          const match = line.trim().match(/^(\d+)\s+(\d+)\s+(\d+)/);
          if (match) {
            const hex = '#' + [match[1], match[2], match[3]]
              .map(v => parseInt(v).toString(16).padStart(2, '0'))
              .join('');
            colors.push(hex);
          }
        });
      } else {
        // .hex format — one hex per line
        text.split('\n').forEach(line => {
          const hex = line.trim().replace(/^#/, '');
          if (/^[0-9a-fA-F]{6}$/.test(hex)) {
            colors.push('#' + hex.toLowerCase());
          }
        });
      }

      if (colors.length === 0) {
        showToast('No valid colors found');
        return;
      }

      // Apply to extracted palette
      const container = $('#extractedPalette');
      container.innerHTML = '';
      const grid = document.createElement('div');
      grid.className = 'extracted-palette-grid';
      colors.slice(0, 32).forEach(hex => {
        const btn = document.createElement('button');
        btn.className = 'palette-swatch';
        btn.style.background = hex;
        btn.dataset.color = hex;
        btn.addEventListener('click', () => {
          state.pixelColor = hex;
          $('#pixelColor').value = hex;
        });
        grid.appendChild(btn);
      });
      container.appendChild(grid);
      showToast(`Loaded ${colors.length} colors`);
    };
    reader.readAsText(file);
  }

  function sortPaletteByHue() {
    const swatches = $$('#extractedPalette .palette-swatch');
    if (!swatches.length) {
      showToast('No palette to sort');
      return;
    }

    const colors = Array.from(swatches).map(s => s.dataset.color);
    colors.sort((a, b) => {
      const ha = rgbToHsl(hexToRgb(a));
      const hb = rgbToHsl(hexToRgb(b));
      return ha.h - hb.h || ha.s - hb.s || ha.l - hb.l;
    });

    const container = $('#extractedPalette');
    container.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'extracted-palette-grid';
    colors.forEach(hex => {
      const btn = document.createElement('button');
      btn.className = 'palette-swatch';
      btn.style.background = hex;
      btn.dataset.color = hex;
      btn.addEventListener('click', () => {
        state.pixelColor = hex;
        $('#pixelColor').value = hex;
      });
      grid.appendChild(btn);
    });
    container.appendChild(grid);
    showToast('Palette sorted by hue');
  }

  function rgbToHsl({ r, g, b }) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return { h, s, l };
  }

  function openColorRampPopup() {
    const popup = $('#colorRampPopup');
    popup.classList.remove('hidden');
    popup.style.left = '50%';
    popup.style.top = '50%';
    popup.style.transform = 'translate(-50%, -50%)';
    updateRampPreview();
  }

  function updateRampPreview() {
    const start = $('#rampStart').value;
    const end = $('#rampEnd').value;
    const steps = parseInt($('#rampSteps').value) || 6;
    const preview = $('#rampPreview');
    preview.innerHTML = '';

    const colors = interpolateColors(start, end, steps);
    colors.forEach(c => {
      const swatch = document.createElement('div');
      swatch.className = 'ramp-swatch';
      swatch.style.background = c;
      preview.appendChild(swatch);
    });
  }

  function interpolateColors(hex1, hex2, steps) {
    const c1 = hexToRgb(hex1);
    const c2 = hexToRgb(hex2);
    const result = [];
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const r = Math.round(c1.r + (c2.r - c1.r) * t);
      const g = Math.round(c1.g + (c2.g - c1.g) * t);
      const b = Math.round(c1.b + (c2.b - c1.b) * t);
      result.push('#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join(''));
    }
    return result;
  }

  function applyColorRamp() {
    const start = $('#rampStart').value;
    const end = $('#rampEnd').value;
    const steps = parseInt($('#rampSteps').value) || 6;
    const colors = interpolateColors(start, end, steps);

    // Add ramp colors to palette
    const container = $('#extractedPalette');
    let grid = container.querySelector('.extracted-palette-grid');
    if (!grid) {
      grid = document.createElement('div');
      grid.className = 'extracted-palette-grid';
      container.innerHTML = '';
      container.appendChild(grid);
    }

    colors.forEach(hex => {
      const btn = document.createElement('button');
      btn.className = 'palette-swatch';
      btn.style.background = hex;
      btn.dataset.color = hex;
      btn.addEventListener('click', () => {
        state.pixelColor = hex;
        $('#pixelColor').value = hex;
      });
      grid.appendChild(btn);
    });

    $('#colorRampPopup').classList.add('hidden');
    showToast(`Added ${steps} ramp colors`);
  }

  // ==========================================
  // FEATURE: ANIMATION TAGS
  // ==========================================
  function initAnimationTags() {
    const tagsBar = $('#animationTagsBar');
    if (!tagsBar) return;

    // Right-click to create tag
    tagsBar.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const popup = $('#tagCreatorPopup');
      popup.style.left = e.clientX + 'px';
      popup.style.top = (e.clientY - 180) + 'px';
      popup.style.transform = 'none';

      // Default frame range
      $('#tagFrom').value = 1;
      $('#tagTo').value = state.totalFrames;
      $('#tagName').value = '';
      popup.classList.remove('hidden');
      $('#tagName').focus();
    });

    // Click a tag to activate/deactivate
    tagsBar.addEventListener('click', (e) => {
      const tagEl = e.target.closest('.animation-tag');
      if (!tagEl) return;

      const idx = parseInt(tagEl.dataset.tagIndex);
      if (state.activeTag === idx) {
        state.activeTag = null;
        showToast('Tag deselected');
      } else {
        state.activeTag = idx;
        const tag = state.animationTags[idx];
        showToast(`Tag: ${tag.name} (${tag.from}-${tag.to})`);
      }
      renderAnimationTags();
    });

    // Double-click to delete
    tagsBar.addEventListener('dblclick', (e) => {
      const tagEl = e.target.closest('.animation-tag');
      if (!tagEl) return;
      const idx = parseInt(tagEl.dataset.tagIndex);
      state.animationTags.splice(idx, 1);
      if (state.activeTag === idx) state.activeTag = null;
      else if (state.activeTag !== null && state.activeTag > idx) state.activeTag--;
      renderAnimationTags();
      showToast('Tag removed');
    });

    // Save/Cancel buttons in tag creator
    const saveBtn = $('#tagSave');
    const cancelBtn = $('#tagCancel');
    if (saveBtn) saveBtn.addEventListener('click', saveNewTag);
    if (cancelBtn) cancelBtn.addEventListener('click', () => $('#tagCreatorPopup').classList.add('hidden'));
  }

  function saveNewTag() {
    const name = $('#tagName').value.trim() || 'Tag';
    const from = Math.max(1, parseInt($('#tagFrom').value) || 1);
    const to = Math.min(state.totalFrames, parseInt($('#tagTo').value) || state.totalFrames);
    const color = $('#tagColor').value;
    const direction = $('#tagDirection').value;

    state.animationTags.push({ name, from, to, color, direction });
    $('#tagCreatorPopup').classList.add('hidden');
    renderAnimationTags();
    showToast(`Tag "${name}" created`);
  }

  function renderAnimationTags() {
    const bar = $('#animationTagsBar');
    if (!bar) return;
    bar.innerHTML = '';

    if (state.animationTags.length === 0 || !state.totalFrames) return;

    const totalW = bar.offsetWidth;
    const frameW = totalW / state.totalFrames;

    state.animationTags.forEach((tag, idx) => {
      const el = document.createElement('div');
      el.className = 'animation-tag' + (state.activeTag === idx ? ' active-tag' : '');
      el.dataset.tagIndex = idx;
      el.style.left = ((tag.from - 1) * frameW) + 'px';
      el.style.width = ((tag.to - tag.from + 1) * frameW) + 'px';
      el.style.background = tag.color;
      el.textContent = tag.name;
      el.title = `${tag.name} (${tag.from}-${tag.to}) ${tag.direction}`;
      bar.appendChild(el);
    });
  }

  // ==========================================
  // FEATURE: INIT NEW FEATURES
  // ==========================================
  function initNewFeatures() {
    // Playback mode dropdown
    const playbackSelect = $('#playbackMode');
    if (playbackSelect) {
      playbackSelect.addEventListener('change', (e) => {
        state.playbackMode = e.target.value;
        showToast('Playback: ' + state.playbackMode);
      });
    }

    // Pixel-perfect toggle
    const ppBtn = $('#pixelPerfectBtn');
    if (ppBtn) {
      ppBtn.addEventListener('click', () => {
        state.pixelPerfect = !state.pixelPerfect;
        ppBtn.classList.toggle('active', state.pixelPerfect);
        state.pixelPerfectHistory = [];
        showToast(state.pixelPerfect ? 'Pixel-perfect ON' : 'Pixel-perfect OFF');
      });
    }

    // Symmetry toggles
    const symHBtn = $('#symmetryHBtn');
    if (symHBtn) {
      symHBtn.addEventListener('click', () => {
        state.symmetryH = !state.symmetryH;
        symHBtn.classList.toggle('active', state.symmetryH);
        showToast(state.symmetryH ? 'H-Symmetry ON' : 'H-Symmetry OFF');
      });
    }
    const symVBtn = $('#symmetryVBtn');
    if (symVBtn) {
      symVBtn.addEventListener('click', () => {
        state.symmetryV = !state.symmetryV;
        symVBtn.classList.toggle('active', state.symmetryV);
        showToast(state.symmetryV ? 'V-Symmetry ON' : 'V-Symmetry OFF');
      });
    }

    // Tiled preview toggle
    const tiledBtn = $('#tiledPreviewBtn');
    if (tiledBtn) {
      tiledBtn.addEventListener('click', toggleTiledPreview);
    }

    // Dither pattern selection
    $$('.dither-pattern-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.dither-pattern-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.ditherPattern = btn.dataset.dither;
        showToast('Dither: ' + state.ditherPattern);
      });
    });

    // Show/hide dither options when dither tool is selected
    const observer = new MutationObserver(() => {
      const ditherOpts = $('#ditherOptions');
      if (ditherOpts) {
        ditherOpts.classList.toggle('hidden', state.pixelTool !== 'dither');
      }
    });

    // Watch for tool changes via pixel-tool-btn clicks
    $$('.pixel-tool-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const ditherOpts = $('#ditherOptions');
        if (ditherOpts) {
          ditherOpts.classList.toggle('hidden', btn.dataset.pixelTool !== 'dither');
        }
        const replaceOpts = $('#replaceOptions');
        if (replaceOpts) {
          replaceOpts.classList.toggle('hidden', btn.dataset.pixelTool !== 'replace');
        }
        const gradientOpts = $('#gradientOptions');
        if (gradientOpts) {
          gradientOpts.classList.toggle('hidden', btn.dataset.pixelTool !== 'gradient');
        }
      });
    });

    // Replace color input
    const replaceColorInput = $('#replaceColor');
    if (replaceColorInput) {
      replaceColorInput.addEventListener('input', (e) => {
        state.replaceColor = e.target.value;
      });
    }

    // Gradient end color input
    const gradientEndInput = $('#gradientEndColor');
    if (gradientEndInput) {
      gradientEndInput.addEventListener('input', (e) => {
        state.gradientEndColor = e.target.value;
      });
    }

    // Init sub-features
    initFrameDuration();
    initPaletteManagement();
    initAnimationTags();
    initSelectionTool();
  }

  // ==========================================
  // KEYBOARD SHORTCUTS
  // ==========================================
  function initKeyboard() {
    document.addEventListener('keydown', (e) => {
      // Escape always closes any open popup regardless of focus
      if (e.key === 'Escape') {
        ['#resizePopup', '#pivotPopup', '#trimPopup', '#outlinePopup', '#editFramesModal'].forEach(id => {
          const el = $(id);
          if (el && !el.classList.contains('hidden')) el.classList.add('hidden');
        });
        const ctxMenu = $('#canvasContextMenu');
        if (ctxMenu) ctxMenu.classList.add('hidden');
        return;
      }

      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      // Don't process app shortcuts when test environment is active
      const teView = $('#testEnvView');
      if (teView && !teView.classList.contains('hidden')) return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          if (state.isPlaying) stopAnimation();
          else startAnimation();
          showToast(state.isPlaying ? '▶ Playing' : '⏸ Paused');
          break;
        case 'ArrowLeft':
          e.preventDefault();
          stopAnimation();
          state.currentFrame = Math.max(1, state.currentFrame - 1);
          updateFrameDisplay();
          updatePreview();
          if (state.sheetLoaded) { renderSheet(); renderOnionSkin(); }
          break;
        case 'ArrowRight':
          e.preventDefault();
          stopAnimation();
          state.currentFrame = Math.min(state.totalFrames, state.currentFrame + 1);
          updateFrameDisplay();
          updatePreview();
          if (state.sheetLoaded) { renderSheet(); renderOnionSkin(); }
          break;
        case 'Home':
          e.preventDefault();
          stopAnimation();
          state.currentFrame = 1;
          updateFrameDisplay();
          updatePreview();
          if (state.sheetLoaded) { renderSheet(); renderOnionSkin(); }
          break;
        case 'End':
          e.preventDefault();
          stopAnimation();
          state.currentFrame = state.totalFrames;
          updateFrameDisplay();
          updatePreview();
          if (state.sheetLoaded) { renderSheet(); renderOnionSkin(); }
          break;
        case 'Equal':
        case 'NumpadAdd':
          e.preventDefault();
          state.zoom = Math.min(400, state.zoom + 10);
          updateZoom();
          break;
        case 'Minus':
        case 'NumpadSubtract':
          e.preventDefault();
          state.zoom = Math.max(10, state.zoom - 10);
          updateZoom();
          break;
        case 'KeyO':
          if (!e.ctrlKey && !e.metaKey) return;
          e.preventDefault();
          triggerUpload();
          break;
        case 'KeyG':
          if (e.shiftKey) {
            const overlay = $('#gridOverlay');
            overlay.style.display = overlay.style.display === 'none' ? '' : 'none';
            showToast(overlay.style.display === 'none' ? 'Grid hidden' : 'Grid visible');
          } else if (!e.ctrlKey && !e.metaKey) {
            // Gradient tool shortcut
            $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
            const gradBtn = document.querySelector('[data-pixel-tool="gradient"]');
            if (gradBtn) gradBtn.classList.add('active');
            state.pixelTool = 'gradient';
            showToast('Gradient tool (G)');
          }
          break;
        case 'KeyP':
          if (!e.ctrlKey && !e.metaKey) {
            // Pencil tool shortcut
            $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
            const pencilBtn = document.querySelector('[data-pixel-tool="pencil"]');
            if (pencilBtn) pencilBtn.classList.add('active');
            state.pixelTool = 'pencil';
          }
          break;
        case 'KeyE':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            // Ctrl+E = quick export with current format
            if (!state.sheetLoaded) { showToast('Load a sprite sheet first'); break; }
            $('#exportBtn')?.click();
            showToast('⬇ Exporting…');
          } else {$2          }
          break;
        case 'KeyF':
          if (!e.ctrlKey && !e.metaKey) {
            if (e.shiftKey) {
              e.preventDefault();
              zoomToFit();
            } else {
              // Fill bucket shortcut (F)
              $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
              const fillBtn = document.querySelector('[data-pixel-tool="fill"]');
              if (fillBtn) fillBtn.classList.add('active');
              state.pixelTool = 'fill';
              showToast('Fill bucket (F)');
            }
          }
          break;
        case 'KeyI':
          if (!e.ctrlKey && !e.metaKey) {
            $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
            const pickBtn = document.querySelector('[data-pixel-tool="eyedropper"]');
            if (pickBtn) pickBtn.classList.add('active');
            state.pixelTool = 'eyedropper';
          }
          break;
        case 'KeyL':
          if (!e.ctrlKey && !e.metaKey) {
            $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
            const lineBtn = document.querySelector('[data-pixel-tool="line"]');
            if (lineBtn) lineBtn.classList.add('active');
            state.pixelTool = 'line';
            showToast('Line tool (L)');
          }
          break;
        case 'KeyR':
          if (!e.ctrlKey && !e.metaKey) {
            if (e.shiftKey) {
              // Color Replace tool
              $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
              const repBtn = document.querySelector('[data-pixel-tool="replace"]');
              if (repBtn) repBtn.classList.add('active');
              state.pixelTool = 'replace';
              showToast('Color Replace (Shift+R)');
            } else {
              $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
              const rectBtn = document.querySelector('[data-pixel-tool="rect"]');
              if (rectBtn) rectBtn.classList.add('active');
              state.pixelTool = 'rect';
              showToast('Rectangle tool (R)');
            }
          }
          break;
        case 'KeyM':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
            const selectBtn = document.querySelector('[data-pixel-tool="select"]');
            if (selectBtn) selectBtn.classList.add('active');
            state.pixelTool = 'select';
            showToast('Selection tool (M)');
          }
          break;
        case 'KeyD':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
            const ditherBtn = document.querySelector('[data-pixel-tool="dither"]');
            if (ditherBtn) ditherBtn.classList.add('active');
            state.pixelTool = 'dither';
            showToast('Dither tool (D)');
          }
          break;
        case 'KeyS':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            // Shade tool shortcut (S)
            $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
            const shadeBtn = document.querySelector('[data-pixel-tool="shade"]');
            if (shadeBtn) shadeBtn.classList.add('active');
            state.pixelTool = 'shade';
            showToast('Shade tool (S) - Left:darken, Right:lighten');
          }
          break;
        case 'KeyT':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            toggleTiledPreview();
          }
          break;
        case 'KeyC':
          if (e.ctrlKey || e.metaKey) {
            if (state.selection) {
              e.preventDefault();
              copySelection();
            }
          } else {
            // Circle tool shortcut
            $$('.pixel-tool-btn').forEach(b => b.classList.remove('active'));
            const circBtn = document.querySelector('[data-pixel-tool="circle"]');
            if (circBtn) circBtn.classList.add('active');
            state.pixelTool = 'circle';
            showToast('Circle/Ellipse tool (C)');
          }
          break;
        case 'KeyX':
          if (e.ctrlKey || e.metaKey) {
            if (state.selection) {
              e.preventDefault();
              cutSelection();
            }
          }
          break;
        case 'KeyV':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            pasteSelection();
          }
          break;
        case 'Delete':
          if (state.selection) {
            e.preventDefault();
            deleteSelection();
          }
          break;
        case 'KeyZ':
          if ((e.ctrlKey || e.metaKey) && e.shiftKey) {
            e.preventDefault();
            if (state.pixelEditorActive) pixelRedo();
          } else if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (state.pixelEditorActive) pixelUndo();
          }
          break;
        case 'KeyY':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (state.pixelEditorActive) pixelRedo();
          }
          break;
      }
    });
  }

  // ==========================================
  // TOAST NOTIFICATIONS
  // ==========================================
  let toastTimeout = null;
  function showToast(msg) {
    const toast = $('#shortcutToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('visible');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('visible');
    }, 1500);
  }

  // ==========================================
  // TIMELINE COLLAPSE
  // ==========================================
  function initTimelineCollapse() {
    $('#collapseTimeline').addEventListener('click', () => {
      const timeline = $('#timeline');
      timeline.classList.toggle('collapsed');
      document.documentElement.style.setProperty(
        '--timeline-h',
        timeline.classList.contains('collapsed') ? '0px' : '96px'
      );
    });
  }

  // ==========================================
  // GALLERY CARD CLICK → LOAD INTO EDITOR
  // ==========================================
  // Auto-detect the most sensible sprite grid for a given image size
  function autoDetectSpriteGrid(w, h) {
    // Common sprite sheet frame counts and preferred grid layouts
    const preferred = [
      { frames: 16, cols: 4, rows: 4 },
      { frames: 12, cols: 4, rows: 3 },
      { frames: 8, cols: 4, rows: 2 },
      { frames: 8, cols: 8, rows: 1 },
      { frames: 6, cols: 6, rows: 1 },
      { frames: 4, cols: 4, rows: 1 },
      { frames: 4, cols: 2, rows: 2 },
      { frames: 9, cols: 3, rows: 3 },
    ];
    // Try each preferred layout — pick best that divides evenly
    for (const { cols, rows } of preferred) {
      if (w % cols === 0 && h % rows === 0) {
        const fw = w / cols;
        const fh = h / rows;
        // Frame must be reasonably sized (32-1024px)
        if (fw >= 32 && fw <= 1024 && fh >= 32 && fh <= 1024) {
          return { cols, rows };
        }
      }
    }
    // Fallback: find largest square grid that divides evenly
    for (const n of [4, 3, 2, 1]) {
      if (w % n === 0 && h % n === 0) {
        return { cols: n, rows: n };
      }
    }
    return { cols: 1, rows: 1 };
  }

  function initGalleryCards() {
    $$('.featured-card, .community-card').forEach(card => {
      card.addEventListener('click', () => {
        const img = card.querySelector('img');
        if (!img) return;

        const newImg = new Image();
        newImg.crossOrigin = 'anonymous';
        newImg.onload = () => {
          state.sheetImage = newImg;
          state.sheetLoaded = true;
          state.sheetNaturalW = newImg.naturalWidth;
          state.sheetNaturalH = newImg.naturalHeight;

          // Use data-cols/data-rows from the card if present, else auto-detect
          const dataCols = parseInt(card.dataset.cols);
          const dataRows = parseInt(card.dataset.rows);
          const dataFrames = parseInt(card.dataset.frames);

          if (dataCols && dataRows) {
            // Card has explicit grid metadata — use it
            state.columns = dataCols;
            state.rows = dataRows;
            state.totalFrames = dataFrames || (dataCols * dataRows);
            state.activeFrames = state.totalFrames;
            state.currentFrame = 1;
            updateSpinnerDisplay('columns', dataCols);
            updateSpinnerDisplay('rows', dataRows);
            $('#totalSlots').textContent = dataCols * dataRows;
            $('#activeFrames').textContent = state.totalFrames;
            if ($('#totalFrames')) $('#totalFrames').textContent = state.totalFrames;
          } else {
            // Auto-detect grid from common sprite sheet patterns
            const autoGrid = autoDetectSpriteGrid(state.sheetNaturalW, state.sheetNaturalH);
            state.columns = autoGrid.cols;
            state.rows = autoGrid.rows;
            state.totalFrames = autoGrid.cols * autoGrid.rows;
            state.activeFrames = state.totalFrames;
            state.currentFrame = 1;
            updateSpinnerDisplay('columns', autoGrid.cols);
            updateSpinnerDisplay('rows', autoGrid.rows);
            $('#totalSlots').textContent = state.totalFrames;
            $('#activeFrames').textContent = state.totalFrames;
            if ($('#totalFrames')) $('#totalFrames').textContent = state.totalFrames;
          }

          state.frameWidth = Math.round(state.sheetNaturalW / state.columns);
          state.frameHeight = Math.round(state.sheetNaturalH / state.rows);
          state.frameDurations = {};
          updateSpinnerDisplay('frameWidth', state.frameWidth);
          updateSpinnerDisplay('frameHeight', state.frameHeight);
          $('#sheetDimensions').textContent = `${state.sheetNaturalW}px \u00D7 ${state.sheetNaturalH}px`;

          // Reset scenes for new sprite
          state.scenes = [{
            id: 'scene_' + Date.now(),
            name: 'Scene 1',
            fromFrame: 1,
            toFrame: state.totalFrames,
            loop: true, loopCount: 0,
            playbackMode: 'forward',
            collapsed: false, solo: false,
            color: '#7c3aed'
          }];
          state.activeSceneIdx = 0;

          const srcBtn = $('#noSourceBtn');
          if (srcBtn) {
            srcBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> ${img.alt || 'Gallery Sheet'}`;
          }

          $$('.sidebar-icon').forEach(b => b.classList.remove('active'));
          const aiBtn = document.querySelector('.sidebar-icon[data-tool="ai"]');
          if (aiBtn) aiBtn.classList.add('active');
          switchView('ai');

          $('#canvasEmptyState').classList.add('hidden');
          $('#spriteSheet').style.display = '';
          $('#livePreview').style.display = '';

          state.panX = 0;
          state.panY = 0;

          renderSheet();
          drawGridOverlay();
          buildSceneTimeline();
          updatePreview();
          extractPalette();
          cacheFrames();
          showToast(`Loaded: ${state.columns}\u00D7${state.rows} grid (${state.totalFrames} frames)`);
        };
        newImg.src = img.src;
      });
    });
  }

  // ==========================================
  // TEST ENVIRONMENT - GAME ENGINE
  // ==========================================
  class TestEnvironment {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.running = false;
      this.rafId = null;
      this.lastTime = 0;
      this.fpsFrames = 0;
      this.fpsTime = 0;
      this.fps = 60;
      this.timeScale = 1;
      this.zoom = 1;
      this.cameraX = 0;

      this.character = {
        x: 100, y: 0, vx: 0, vy: 0,
        width: 24, height: 32,
        scale: 2,
        facingRight: true,
        grounded: false,
        state: 'idle',
        prevState: '',
        currentFrame: 0,
        frameTimer: 0,
        attackTimer: 0,
        hurtTimer: 0,
        spriteSheet: null,
        frameWidth: 0, frameHeight: 0, columns: 1,
        animations: {
          idle:   { from: 1, to: 4, fps: 6 },
          run:    { from: 5, to: 8, fps: 10 },
          jump:   { from: 9, to: 10, fps: 6 },
          fall:   { from: 9, to: 10, fps: 6 },
          attack: { from: 11, to: 14, fps: 14 },
          hurt:   { from: 15, to: 16, fps: 8 }
        }
      };

      this.physics = {
        gravity: 980,
        jumpForce: 400,
        moveSpeed: 200,
        friction: 0.85,
        airControl: 0.3
      };

      this.env = {
        groundLevel: 0.85,
        bgColor: '#1a1a2e',
        showGrid: false,
        parallax: false,
        showHitboxes: false
      };

      this.combat = { hitW: 30, hitH: 20 };

      this.platforms = [];
      this.enemies = [];
      this.keys = {};
      this.effects = [];
      this.stars = [];
      this.logs = [];

      this._genStars();
      this.setupInput();
    }

    _genStars() {
      this.stars = [];
      for (let i = 0; i < 80; i++) {
        this.stars.push({
          x: Math.random() * 2000 - 500,
          y: Math.random() * 600,
          size: Math.random() * 2 + 0.5,
          speed: Math.random() * 0.3 + 0.1,
          bright: Math.random()
        });
      }
    }

    setupInput() {
      this._onKeyDown = (e) => {
        if ($('#testEnvView').classList.contains('hidden')) return;
        const k = e.key.toLowerCase();
        if (['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d',' ','z','j'].includes(k)) {
          e.preventDefault();
        }
        this.keys[k] = true;
      };
      this._onKeyUp = (e) => {
        this.keys[e.key.toLowerCase()] = false;
      };
      document.addEventListener('keydown', this._onKeyDown);
      document.addEventListener('keyup', this._onKeyUp);
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      this.fpsTime = this.lastTime;
      this.fpsFrames = 0;
      this._loop(this.lastTime);
      this.log('Game started', 'info');
    }

    stop() {
      this.running = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    reset() {
      const ch = this.character;
      ch.x = 100;
      ch.y = 0;
      ch.vx = 0;
      ch.vy = 0;
      ch.state = 'idle';
      ch.currentFrame = 0;
      ch.frameTimer = 0;
      ch.grounded = false;
      ch.facingRight = true;
      ch.attackTimer = 0;
      ch.hurtTimer = 0;
      this.enemies = [];
      this.effects = [];
      this.cameraX = 0;
      this.logs = [];
      this.log('Reset', 'info');
    }

    _loop(ts) {
      if (!this.running) return;
      this.rafId = requestAnimationFrame((t) => this._loop(t));
      let dt = (ts - this.lastTime) / 1000;
      this.lastTime = ts;
      dt = Math.min(dt, 0.05) * this.timeScale;

      // FPS counter
      this.fpsFrames++;
      if (ts - this.fpsTime >= 500) {
        this.fps = Math.round(this.fpsFrames / ((ts - this.fpsTime) / 1000));
        this.fpsFrames = 0;
        this.fpsTime = ts;
      }

      this.update(dt);
      this.render();
      this.updateDebugPanel();
      this.updateKeysDisplay();
    }

    // ---- UPDATE ----
    update(dt) {
      this._resizeCanvas();
      const ch = this.character;
      const groundY = this.canvas.height * this.env.groundLevel;

      // Input
      const left = this.keys['arrowleft'] || this.keys['a'];
      const right = this.keys['arrowright'] || this.keys['d'];
      const jumpKey = this.keys['arrowup'] || this.keys['w'] || this.keys[' '];
      const attackKey = this.keys['z'] || this.keys['j'];
      const duckKey = this.keys['arrowdown'] || this.keys['s'];

      const control = ch.grounded ? 1 : this.physics.airControl;

      // Attack
      if (ch.attackTimer > 0) {
        ch.attackTimer -= dt;
        if (ch.attackTimer <= 0) {
          ch.attackTimer = 0;
        }
      } else if (ch.hurtTimer > 0) {
        ch.hurtTimer -= dt;
      } else {
        // Movement
        if (left) { ch.vx -= this.physics.moveSpeed * control * dt * 15; ch.facingRight = false; }
        if (right) { ch.vx += this.physics.moveSpeed * control * dt * 15; ch.facingRight = true; }

        // Jump
        if (jumpKey && ch.grounded) {
          ch.vy = -this.physics.jumpForce;
          ch.grounded = false;
          this.log('Jump!', 'action');
        }

        // Attack
        if (attackKey && ch.grounded && ch.attackTimer <= 0) {
          ch.attackTimer = 0.4;
          this.setState('attack');
          this.log('Attack!', 'action');
          this.checkAttackHit();
          // Attack arc effect
          const dir = ch.facingRight ? 1 : -1;
          const scale = ch.scale;
          this.effects.push({
            type: 'arc',
            x: ch.x + (ch.facingRight ? ch.width * scale : 0),
            y: ch.y - ch.height * scale * 0.3,
            dir: dir,
            life: 0.15
          });
        }
      }

      // Gravity
      if (!ch.grounded) {
        ch.vy += this.physics.gravity * dt;
      }

      // Friction
      if (ch.grounded) {
        ch.vx *= this.physics.friction;
      } else {
        ch.vx *= 0.98;
      }

      // Clamp tiny velocity
      if (Math.abs(ch.vx) < 0.5) ch.vx = 0;

      // Move
      ch.x += ch.vx * dt;
      ch.y += ch.vy * dt;

      // Ground collision
      const charH = ch.height * ch.scale;
      if (ch.y + charH >= groundY) {
        ch.y = groundY - charH;
        if (ch.vy > 0) {
          if (!ch.grounded) this.log('Landed', 'info');
          ch.vy = 0;
          ch.grounded = true;
        }
      }

      // Platform collisions
      for (const p of this.platforms) {
        if (this._platformCollision(ch, p)) {
          ch.y = p.y - charH;
          if (ch.vy > 0) {
            ch.vy = 0;
            ch.grounded = true;
          }
        }
      }

      // Fall off platforms
      if (ch.grounded && ch.vy === 0) {
        const onGround = (ch.y + charH >= groundY - 1);
        if (!onGround) {
          let onPlatform = false;
          for (const p of this.platforms) {
            const charW = ch.width * ch.scale;
            const cx = ch.x + charW / 2;
            if (cx >= p.x && cx <= p.x + p.width && Math.abs((ch.y + charH) - p.y) < 3) {
              onPlatform = true;
              break;
            }
          }
          if (!onPlatform) ch.grounded = false;
        }
      }

      // State machine (when not overridden by attack/hurt)
      if (ch.attackTimer <= 0 && ch.hurtTimer <= 0) {
        if (!ch.grounded) {
          this.setState(ch.vy < 0 ? 'jump' : 'fall');
        } else if (Math.abs(ch.vx) > 5) {
          this.setState('run');
        } else {
          this.setState('idle');
        }
      }

      // Animation update
      this.updateAnimation(dt);

      // Camera follow
      const canW = this.canvas.width;
      const targetCam = ch.x - canW * 0.4;
      this.cameraX += (targetCam - this.cameraX) * 0.08;

      // Update enemies
      this.updateEnemies(dt);

      // Update effects
      this.effects = this.effects.filter(e => { e.life -= dt; return e.life > 0; });
    }

    _platformCollision(ch, p) {
      const charW = ch.width * ch.scale;
      const charH = ch.height * ch.scale;
      const cx = ch.x;
      const cy = ch.y + charH;
      const prevBottom = cy - ch.vy * (1/60);
      return (cx + charW > p.x && cx < p.x + p.width &&
              cy >= p.y && prevBottom <= p.y + 4 && ch.vy >= 0);
    }

    _resizeCanvas() {
      const parent = this.canvas.parentElement;
      const toolbarH = 38;
      const w = parent.clientWidth;
      const h = parent.clientHeight - toolbarH;
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
    }

    setState(newState) {
      const ch = this.character;
      if (ch.state === newState) return;
      ch.prevState = ch.state;
      ch.state = newState;
      const anim = ch.animations[newState];
      if (anim) {
        ch.currentFrame = anim.from;
        ch.frameTimer = 0;
      }
    }

    updateAnimation(dt) {
      const ch = this.character;
      const anim = ch.animations[ch.state];
      if (!anim) return;
      ch.frameTimer += dt;
      const frameDur = 1 / anim.fps;
      if (ch.frameTimer >= frameDur) {
        ch.frameTimer -= frameDur;
        ch.currentFrame++;
        if (ch.currentFrame > anim.to) {
          if (ch.state === 'attack') {
            ch.currentFrame = anim.to;
          } else {
            ch.currentFrame = anim.from;
          }
        }
      }
    }

    // ---- ENEMIES ----
    spawnEnemy() {
      const groundY = this.canvas.height * this.env.groundLevel;
      const ex = this.character.x + 200 + Math.random() * 200;
      this.enemies.push({
        x: ex, y: groundY - 32 * 2,
        width: 24, height: 32, scale: 2,
        vx: (Math.random() > 0.5 ? 1 : -1) * 40,
        hp: 3, maxHp: 3,
        state: 'walk',
        flashTimer: 0,
        patrolTimer: 0, patrolInterval: 2 + Math.random() * 2
      });
      this.log('Enemy spawned', 'info');
    }

    updateEnemies(dt) {
      const groundY = this.canvas.height * this.env.groundLevel;
      for (const en of this.enemies) {
        // Patrol
        en.patrolTimer += dt;
        if (en.patrolTimer >= en.patrolInterval) {
          en.patrolTimer = 0;
          en.vx = -en.vx;
        }
        en.x += en.vx * dt;
        en.y = groundY - en.height * en.scale;

        // Flash timer
        if (en.flashTimer > 0) en.flashTimer -= dt;
      }
      this.enemies = this.enemies.filter(en => en.hp > 0);
    }

    checkAttackHit() {
      const ch = this.character;
      const scale = ch.scale;
      const atkX = ch.facingRight ? ch.x + ch.width * scale : ch.x - this.combat.hitW;
      const atkY = ch.y;
      const atkW = this.combat.hitW;
      const atkH = this.combat.hitH;

      for (const en of this.enemies) {
        const enW = en.width * en.scale;
        const enH = en.height * en.scale;
        if (atkX < en.x + enW && atkX + atkW > en.x &&
            atkY < en.y + enH && atkY + atkH > en.y) {
          en.hp--;
          en.flashTimer = 0.12;
          this.log(`Hit enemy! HP: ${en.hp}/${en.maxHp}`, 'hit');
          // Damage number effect
          this.effects.push({
            type: 'dmg',
            x: en.x + enW / 2,
            y: en.y - 10,
            life: 0.6,
            text: '-1'
          });
        }
      }
    }

    // ---- RENDER ----
    render() {
      const ctx = this.ctx;
      const W = this.canvas.width;
      const H = this.canvas.height;

      // Apply zoom
      ctx.save();
      ctx.setTransform(this.zoom, 0, 0, this.zoom, 0, 0);
      const zW = W / this.zoom;
      const zH = H / this.zoom;

      // Background
      ctx.fillStyle = this.env.bgColor;
      ctx.fillRect(0, 0, zW, zH);

      // Parallax stars
      if (this.env.parallax) this.drawStars(ctx, zW, zH);

      // Camera offset
      ctx.save();
      ctx.translate(-this.cameraX, 0);

      // Grid
      if (this.env.showGrid) this.drawGrid(ctx, zW, zH);

      // Ground
      const groundY = H / this.zoom * this.env.groundLevel;
      ctx.fillStyle = '#2a2a4a';
      ctx.fillRect(this.cameraX, groundY, zW, zH - groundY);
      ctx.fillStyle = '#4a6741';
      ctx.fillRect(this.cameraX, groundY, zW, 3);

      // Platforms
      this.drawPlatforms(ctx);

      // Enemies
      this.drawEnemies(ctx);

      // Character
      this.drawCharacter(ctx);

      // Effects
      this.drawEffects(ctx);

      // Hitboxes
      if (this.env.showHitboxes) this.drawHitboxes(ctx);

      ctx.restore(); // camera

      ctx.restore(); // zoom
    }

    drawStars(ctx, zW, zH) {
      for (const s of this.stars) {
        const sx = ((s.x - this.cameraX * s.speed) % (zW + 200));
        const alpha = 0.3 + s.bright * 0.7;
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fillRect(sx < 0 ? sx + zW + 200 : sx, s.y, s.size, s.size);
      }
    }

    drawGrid(ctx, zW, zH) {
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      const gridSize = 32;
      const startX = Math.floor(this.cameraX / gridSize) * gridSize;
      for (let x = startX; x < this.cameraX + zW; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, zH); ctx.stroke();
      }
      for (let y = 0; y < zH; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(this.cameraX, y); ctx.lineTo(this.cameraX + zW, y); ctx.stroke();
      }
    }

    drawPlatforms(ctx) {
      for (const p of this.platforms) {
        ctx.fillStyle = '#3a3a5a';
        ctx.fillRect(p.x, p.y, p.width, p.height);
        ctx.fillStyle = '#5a8a51';
        ctx.fillRect(p.x, p.y, p.width, 3);
      }
    }

    drawCharacter(ctx) {
      const ch = this.character;
      const scale = ch.scale;
      const w = ch.width * scale;
      const h = ch.height * scale;

      ctx.save();
      if (!ch.facingRight) {
        ctx.translate(ch.x + w, 0);
        ctx.scale(-1, 1);
        ctx.translate(-ch.x, 0);
      }

      if (ch.spriteSheet) {
        const frameIdx = ch.currentFrame - 1;
        const col = frameIdx % ch.columns;
        const row = Math.floor(frameIdx / ch.columns);
        ctx.drawImage(ch.spriteSheet,
          col * ch.frameWidth, row * ch.frameHeight, ch.frameWidth, ch.frameHeight,
          ch.x, ch.y, w, h
        );
      } else {
        // Placeholder colored rectangle
        const colors = { idle: '#4fc3f7', run: '#81c784', jump: '#ffb74d', fall: '#ffb74d', attack: '#e57373', hurt: '#ef5350' };
        ctx.fillStyle = colors[ch.state] || '#aaa';
        ctx.fillRect(ch.x, ch.y, w, h);
        // Face
        ctx.fillStyle = '#fff';
        ctx.fillRect(ch.x + w * 0.6, ch.y + h * 0.2, 4, 4); // eye
        ctx.fillRect(ch.x + w * 0.5, ch.y + h * 0.45, 8, 2); // mouth
        // Label
        ctx.fillStyle = '#000';
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(ch.state, ch.x + w / 2, ch.y + h - 4);
      }

      ctx.restore();
    }

    drawEnemies(ctx) {
      for (const en of this.enemies) {
        const w = en.width * en.scale;
        const h = en.height * en.scale;
        ctx.fillStyle = en.flashTimer > 0 ? '#fff' : '#e05555';
        ctx.fillRect(en.x, en.y, w, h);
        ctx.fillStyle = '#fff';
        ctx.fillRect(en.x + w * 0.3, en.y + h * 0.2, 4, 4);
        ctx.fillRect(en.x + w * 0.6, en.y + h * 0.2, 4, 4);
        // HP bar
        const barW = w;
        const hpPct = en.hp / en.maxHp;
        ctx.fillStyle = '#333';
        ctx.fillRect(en.x, en.y - 8, barW, 4);
        ctx.fillStyle = hpPct > 0.5 ? '#4ade80' : (hpPct > 0.25 ? '#fbbf24' : '#ef4444');
        ctx.fillRect(en.x, en.y - 8, barW * hpPct, 4);
      }
    }

    drawEffects(ctx) {
      for (const e of this.effects) {
        if (e.type === 'arc') {
          const alpha = e.life / 0.15;
          ctx.strokeStyle = `rgba(255,200,100,${alpha})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          const arcX = e.x;
          const arcY = e.y;
          ctx.arc(arcX, arcY, 20, e.dir > 0 ? -0.8 : Math.PI - 0.8, e.dir > 0 ? 0.8 : Math.PI + 0.8);
          ctx.stroke();
        } else if (e.type === 'dmg') {
          const alpha = e.life / 0.6;
          const rise = (0.6 - e.life) * 40;
          ctx.fillStyle = `rgba(255,80,80,${alpha})`;
          ctx.font = 'bold 14px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(e.text, e.x, e.y - rise);
        }
      }
    }

    drawHitboxes(ctx) {
      const ch = this.character;
      const scale = ch.scale;
      // Character bbox
      ctx.strokeStyle = 'rgba(0,255,0,0.6)';
      ctx.lineWidth = 1;
      ctx.strokeRect(ch.x, ch.y, ch.width * scale, ch.height * scale);
      // Attack hitbox
      if (ch.attackTimer > 0) {
        ctx.strokeStyle = 'rgba(255,0,0,0.8)';
        const atkX = ch.facingRight ? ch.x + ch.width * scale : ch.x - this.combat.hitW;
        ctx.strokeRect(atkX, ch.y, this.combat.hitW, this.combat.hitH);
      }
      // Enemy bboxes
      for (const en of this.enemies) {
        ctx.strokeStyle = 'rgba(255,100,100,0.6)';
        ctx.strokeRect(en.x, en.y, en.width * en.scale, en.height * en.scale);
      }
    }

    // ---- PLATFORMS ----
    addPlatform(x, y, w, h) {
      this.platforms.push({ x, y, width: w, height: h });
      this.log('Platform added', 'info');
    }

    // ---- DEBUG ----
    log(msg, type) {
      type = type || 'info';
      this.logs.push({ msg, type, time: Date.now() });
      if (this.logs.length > 50) this.logs.shift();
      const logEl = $('#teEventLog');
      if (!logEl) return;
      const div = document.createElement('div');
      div.className = `te-log-${type}`;
      const ts = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      div.textContent = `[${ts}] ${msg}`;
      logEl.appendChild(div);
      if (logEl.children.length > 50) logEl.removeChild(logEl.firstChild);
      logEl.scrollTop = logEl.scrollHeight;
    }

    updateDebugPanel() {
      const ch = this.character;
      const pos = $('#teDbgPos');
      if (pos) pos.textContent = `${Math.round(ch.x)}, ${Math.round(ch.y)}`;
      const vel = $('#teDbgVel');
      if (vel) vel.textContent = `${Math.round(ch.vx)}, ${Math.round(ch.vy)}`;
      const st = $('#teDbgState');
      if (st) st.textContent = ch.state;
      const fr = $('#teDbgFrame');
      if (fr) fr.textContent = ch.currentFrame;
      const fp = $('#teDbgFps');
      if (fp) fp.textContent = this.fps;
      const gr = $('#teDbgGround');
      if (gr) gr.textContent = ch.grounded ? 'true' : 'false';

      // Update states list
      const items = $$('#teStatesList .test-state-item');
      items.forEach(item => {
        item.classList.toggle('active', item.dataset.st === ch.state);
      });
    }

    updateKeysDisplay() {
      const map = { 'w': ['arrowup','w'], 'a': ['arrowleft','a'], 's': ['arrowdown','s'], 'd': ['arrowright','d'], 'space': [' '], 'z': ['z','j'] };
      const keyEls = $$('#teKeysDisplay .test-key');
      keyEls.forEach(el => {
        const k = el.dataset.k;
        const binds = map[k] || [k];
        const active = binds.some(b => this.keys[b]);
        el.classList.toggle('active', active);
      });
    }

    loadFromWorkspace() {
      if (state.sheetImage) {
        const ch = this.character;
        const prevSheet = ch.spriteSheet;
        ch.spriteSheet = state.sheetImage;
        ch.frameWidth = state.frameWidth || state.sheetNaturalW / state.columns;
        ch.frameHeight = state.frameHeight || state.sheetNaturalH / state.rows;
        ch.columns = state.columns || 1;
        ch.width = ch.frameWidth;
        ch.height = ch.frameHeight;

        // Auto-scale: aim for character to be ~35% of canvas height
        const canvasH = this.canvas.height || 700;
        const targetH = canvasH * 0.35;
        const rawScale = targetH / ch.height;
        // Round to nearest 0.25, clamp to [0.25, 4]
        const snappedScale = Math.max(0.25, Math.min(4, Math.round(rawScale * 4) / 4));
        ch.scale = snappedScale;
        // Update UI scale select
        const scaleSelectEl = document.getElementById('teScale');
        if (scaleSelectEl) {
          // Pick closest valid option
          const opts = ['0.25','0.5','1','2','3','4'];
          const best = opts.reduce((a,b) => Math.abs(parseFloat(a)-snappedScale) <= Math.abs(parseFloat(b)-snappedScale) ? a : b);
          scaleSelectEl.value = best;
        }

        // Calculate total frames from the sprite sheet
        const totalFrames = (state.columns || 1) * (state.rows || 1);
        const activeFrames = state.activeFrames || totalFrames;

        // Read frame range inputs from the UI
        const idleFrom = parseInt($('#teIdleFrom')?.value) || 1;
        const idleTo = parseInt($('#teIdleTo')?.value) || Math.min(4, activeFrames);
        const runFrom = parseInt($('#teRunFrom')?.value) || Math.min(5, activeFrames);
        const runTo = parseInt($('#teRunTo')?.value) || Math.min(8, activeFrames);
        const jumpFrom = parseInt($('#teJumpFrom')?.value) || Math.min(9, activeFrames);
        const jumpTo = parseInt($('#teJumpTo')?.value) || Math.min(10, activeFrames);
        const atkFrom = parseInt($('#teAtkFrom')?.value) || Math.min(11, activeFrames);
        const atkTo = parseInt($('#teAtkTo')?.value) || Math.min(14, activeFrames);
        const hurtFrom = parseInt($('#teHurtFrom')?.value) || Math.min(15, activeFrames);
        const hurtTo = parseInt($('#teHurtTo')?.value) || Math.min(16, activeFrames);

        ch.animations.idle = { from: idleFrom, to: idleTo, fps: ch.animations.idle.fps };
        ch.animations.run = { from: runFrom, to: runTo, fps: ch.animations.run.fps };
        ch.animations.jump = { from: jumpFrom, to: jumpTo, fps: ch.animations.jump.fps };
        ch.animations.fall = { from: jumpFrom, to: jumpTo, fps: ch.animations.fall.fps };
        ch.animations.attack = { from: atkFrom, to: atkTo, fps: ch.animations.attack.fps };
        ch.animations.hurt = { from: hurtFrom, to: hurtTo, fps: ch.animations.hurt.fps };

        // Reset to idle with correct frame
        ch.state = 'idle';
        ch.currentFrame = ch.animations.idle.from;
        ch.frameTimer = 0;

        if (!prevSheet) {
          this.log('Sprite sheet loaded from workspace', 'info');
          showToast('Sprite loaded into test environment');
        }
      } else {
        // No sprite loaded - use placeholder
        this.character.spriteSheet = null;
        this.log('No sprite sheet — using placeholder', 'info');
      }
    }
  }

  function initTestEnvironment() {
    const canvas = $('#testEnvCanvas');
    if (!canvas) return;

    const te = new TestEnvironment(canvas);
    window._testEnv = te;

    // Load Sprite button
    $('#teLoadSprite').addEventListener('click', () => te.loadFromWorkspace());

    // Scale
    $('#teScale').addEventListener('change', (e) => { te.character.scale = parseFloat(e.target.value); });
    // Flip
    $('#teFlipH').addEventListener('change', (e) => { te.character.facingRight = !e.target.checked; });

    // Animation state mapping inputs
    const animMap = [
      ['idle', 'teIdleFrom', 'teIdleTo'],
      ['run', 'teRunFrom', 'teRunTo'],
      ['jump', 'teJumpFrom', 'teJumpTo'],
      ['attack', 'teAtkFrom', 'teAtkTo'],
      ['hurt', 'teHurtFrom', 'teHurtTo']
    ];
    for (const [st, fromId, toId] of animMap) {
      const fromEl = $(`#${fromId}`);
      const toEl = $(`#${toId}`);
      if (fromEl) fromEl.addEventListener('change', () => {
        te.character.animations[st].from = parseInt(fromEl.value);
        if (st === 'jump') te.character.animations.fall.from = parseInt(fromEl.value);
      });
      if (toEl) toEl.addEventListener('change', () => {
        te.character.animations[st].to = parseInt(toEl.value);
        if (st === 'jump') te.character.animations.fall.to = parseInt(toEl.value);
      });
    }

    // Physics sliders
    const sliders = [
      ['teGravity', 'teGravityVal', 'gravity', (v) => v, (v) => v],
      ['teJumpForce', 'teJumpForceVal', 'jumpForce', (v) => v, (v) => v],
      ['teMoveSpeed', 'teMoveSpeedVal', 'moveSpeed', (v) => v, (v) => v],
      ['teFriction', 'teFrictionVal', 'friction', (v) => v / 100, (v) => (v / 100).toFixed(2)],
      ['teAirControl', 'teAirControlVal', 'airControl', (v) => v / 100, (v) => (v / 100).toFixed(2)]
    ];
    for (const [id, valId, prop, transform, display] of sliders) {
      const el = $(`#${id}`);
      if (el) el.addEventListener('input', () => {
        te.physics[prop] = transform(parseFloat(el.value));
        const valEl = $(`#${valId}`);
        if (valEl) valEl.textContent = display(parseFloat(el.value));
      });
    }

    // Environment controls
    $('#teGroundLevel').addEventListener('input', (e) => {
      te.env.groundLevel = parseInt(e.target.value) / 100;
      $('#teGroundLevelVal').textContent = e.target.value + '%';
    });
    $('#teBgColor').addEventListener('input', (e) => { te.env.bgColor = e.target.value; });
    $('#teParallax').addEventListener('change', (e) => { te.env.parallax = e.target.checked; });
    $('#teShowGrid').addEventListener('change', (e) => { te.env.showGrid = e.target.checked; });

    // Add Platform
    $('#teAddPlatform').addEventListener('click', () => {
      const cx = te.character.x + 100;
      const groundY = canvas.height * te.env.groundLevel;
      te.addPlatform(cx, groundY - 80, 120, 16);
    });
    $('#teClearPlatforms').addEventListener('click', () => {
      te.platforms = [];
      te.log('Platforms cleared', 'info');
    });

    // Combat
    $('#teHitW').addEventListener('change', (e) => { te.combat.hitW = parseInt(e.target.value); });
    $('#teHitH').addEventListener('change', (e) => { te.combat.hitH = parseInt(e.target.value); });
    $('#teSpawnEnemy').addEventListener('click', () => te.spawnEnemy());
    $('#teClearEnemies').addEventListener('click', () => {
      te.enemies = [];
      te.log('Enemies cleared', 'info');
    });
    $('#teShowHitboxes').addEventListener('change', (e) => { te.env.showHitboxes = e.target.checked; });

    // Toolbar
    const playBtn = $('#tePlayPause');
    playBtn.addEventListener('click', () => {
      if (te.running) {
        te.stop();
        playBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg> Play';
      } else {
        te.start();
        playBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> Pause';
      }
    });

    $('#teReset').addEventListener('click', () => {
      te.reset();
      te.log('Character reset', 'info');
    });

    $('#teSpeed').addEventListener('change', (e) => { te.timeScale = parseFloat(e.target.value); });
    $('#teZoom').addEventListener('change', (e) => { te.zoom = parseFloat(e.target.value); });
  }

  // ==========================================
  // FEATURE 1: PARTICLE FX ENGINE
  // ==========================================
  const fxPresets = {
    smoke: { gravity: -0.3, speed: 0.8, spread: 60, size: 3, lifetime: 80, rate: 8, wind: 0.1, colors: ['#999999','#777777','#555555'] },
    fire: { gravity: -0.8, speed: 1.5, spread: 40, size: 2, lifetime: 40, rate: 15, wind: 0, colors: ['#ff4400','#ff8800','#ffcc00'] },
    sparkles: { gravity: 0, speed: 1.2, spread: 360, size: 1, lifetime: 50, rate: 12, wind: 0, colors: ['#ffffff','#ffffaa','#ffff00'] },
    rain: { gravity: 2.0, speed: 3.0, spread: 10, size: 1, lifetime: 60, rate: 25, wind: 0.3, colors: ['#6688aa','#88aacc','#aaccee'] },
    snow: { gravity: 0.3, speed: 0.5, spread: 40, size: 2, lifetime: 100, rate: 10, wind: 0.2, colors: ['#ffffff','#eeeeff','#ccddff'] },
    dust: { gravity: -0.1, speed: 0.6, spread: 90, size: 2, lifetime: 70, rate: 6, wind: 0.4, colors: ['#aa8855','#cc9966','#ddbb88'] },
    bubbles: { gravity: -0.4, speed: 0.4, spread: 50, size: 3, lifetime: 90, rate: 5, wind: 0, colors: ['#44aadd','#66ccee','#88ddff'] },
    magic: { gravity: 0, speed: 1.0, spread: 360, size: 2, lifetime: 60, rate: 15, wind: 0, colors: ['#8844ff','#4488ff','#44ffdd'] },
  };

  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return {r,g,b};
  }

  function createParticle(canvasW, canvasH) {
    const em = state.fxEmitter;
    const cx = em.x * canvasW;
    const cy = em.y * canvasH;
    const spreadRad = (em.spread / 2) * Math.PI / 180;
    const baseAngle = em.gravity < 0 ? -Math.PI/2 : (em.gravity > 0 ? Math.PI/2 : -Math.PI/2);
    const angle = baseAngle + (Math.random() - 0.5) * 2 * spreadRad;
    const spd = em.speed * (0.5 + Math.random() * 0.5);
    const col = em.colors[Math.floor(Math.random() * em.colors.length)];
    return {
      x: cx + (Math.random()-0.5)*4, y: cy + (Math.random()-0.5)*4,
      vx: Math.cos(angle)*spd + (Math.random()-0.5)*0.3,
      vy: Math.sin(angle)*spd + (Math.random()-0.5)*0.3,
      life: 0, maxLife: em.lifetime * (0.6 + Math.random()*0.4),
      size: em.size, color: col, alpha: 1
    };
  }

  function updateParticles(canvasW, canvasH) {
    const em = state.fxEmitter;
    // Emit new particles
    for (let i = 0; i < em.rate / 4; i++) {
      if (state.fxParticles.length < 600) {
        state.fxParticles.push(createParticle(canvasW, canvasH));
      }
    }
    // Update existing
    for (let i = state.fxParticles.length - 1; i >= 0; i--) {
      const p = state.fxParticles[i];
      p.life++;
      if (p.life >= p.maxLife) { state.fxParticles.splice(i, 1); continue; }
      p.vy += em.gravity * 0.02;
      p.vx += em.wind * 0.02;
      // Special behaviors per preset
      if (state.fxPreset === 'snow') {
        p.vx += Math.sin(p.life * 0.08) * 0.03;
      }
      if (state.fxPreset === 'magic') {
        const cx = em.x * canvasW, cy = em.y * canvasH;
        const dx = cx - p.x, dy = cy - p.y;
        const dist = Math.sqrt(dx*dx+dy*dy) + 1;
        p.vx += (-dy/dist)*0.04;
        p.vy += (dx/dist)*0.04;
      }
      if (state.fxPreset === 'sparkles') {
        p.alpha = 0.3 + Math.abs(Math.sin(p.life * 0.15)) * 0.7;
      }
      p.x += p.vx;
      p.y += p.vy;
      const lifeRatio = p.life / p.maxLife;
      if (state.fxPreset !== 'sparkles') p.alpha = 1 - lifeRatio;
      if (state.fxPreset === 'smoke') p.size = em.size + lifeRatio * 2;
      if (state.fxPreset === 'fire') p.size = Math.max(1, em.size * (1 - lifeRatio));
    }
  }

  function renderParticlesToCanvas(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    for (const p of state.fxParticles) {
      const rgb = hexToRgb(p.color);
      ctx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${p.alpha.toFixed(2)})`;
      const sz = Math.max(1, Math.floor(p.size));
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), sz, sz);
    }
  }

  function fxPreviewLoop() {
    if (!state.fxRunning) return;
    const canvas = $('#fxPreviewCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    updateParticles(canvas.width, canvas.height);
    renderParticlesToCanvas(ctx, canvas.width, canvas.height);
    state.fxAnimFrame = requestAnimationFrame(fxPreviewLoop);
  }

  function startFxPreview() {
    if (state.fxRunning) return;
    state.fxRunning = true;
    state.fxParticles = [];
    fxPreviewLoop();
  }

  function stopFxPreview() {
    state.fxRunning = false;
    if (state.fxAnimFrame) { cancelAnimationFrame(state.fxAnimFrame); state.fxAnimFrame = null; }
  }

  function applyFxPreset(presetName) {
    const p = fxPresets[presetName];
    if (!p) return;
    state.fxPreset = presetName;
    const em = state.fxEmitter;
    em.rate = p.rate; em.speed = p.speed; em.gravity = p.gravity;
    em.wind = p.wind; em.lifetime = p.lifetime; em.size = p.size;
    em.spread = p.spread; em.colors = [...p.colors];
    // Update UI sliders
    const s = (id, val) => { const el = $('#'+id); if(el) el.value = val; };
    s('fxRate', p.rate); s('fxSpeed', Math.round(p.speed*10));
    s('fxGravity', Math.round(p.gravity*10)); s('fxWind', Math.round(p.wind*10));
    s('fxLifetime', p.lifetime); s('fxSize', p.size); s('fxSpread', p.spread);
    // Update value labels
    const v = (id, val) => { const el = $('#'+id); if(el) el.textContent = val; };
    v('fxRateVal', p.rate); v('fxSpeedVal', p.speed.toFixed(1));
    v('fxGravityVal', p.gravity.toFixed(1)); v('fxWindVal', p.wind.toFixed(1));
    v('fxLifetimeVal', p.lifetime); v('fxSizeVal', p.size); v('fxSpreadVal', p.spread);
    // Update color inputs
    const colorInputs = $$('#fxColorRow .fx-color-swatch');
    p.colors.forEach((c, i) => { if (colorInputs[i]) colorInputs[i].value = c; });
    state.fxParticles = [];
  }

  function exportFxAsSpriteSheet() {
    const numFrames = parseInt($('#fxExportFrames').value) || 16;
    const w = 128, h = 128;
    const cols = Math.ceil(Math.sqrt(numFrames));
    const rows = Math.ceil(numFrames / cols);
    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = w * cols;
    sheetCanvas.height = h * rows;
    const sheetCtx = sheetCanvas.getContext('2d');

    // Render frames by simulating the particle system
    const savedParticles = [...state.fxParticles];
    state.fxParticles = [];
    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = w; frameCanvas.height = h;
    const frameCtx = frameCanvas.getContext('2d');

    for (let f = 0; f < numFrames; f++) {
      // Run several sim steps per frame for smoother particles
      for (let s = 0; s < 3; s++) updateParticles(w, h);
      renderParticlesToCanvas(frameCtx, w, h);
      const col = f % cols;
      const row = Math.floor(f / cols);
      sheetCtx.drawImage(frameCanvas, col * w, row * h);
    }
    state.fxParticles = savedParticles;
    const dataUrl = sheetCanvas.toDataURL('image/png');
    // Update state for proper grid
    state.columns = cols;
    state.rows = rows;
    state.totalFrames = numFrames;
    state.activeFrames = numFrames;
    loadImageFromDataURL(dataUrl, 'ParticleFX-' + state.fxPreset);
    showToast('Particle effect exported as ' + numFrames + ' frame sheet');
  }

  function applyFxToCurrentFrame() {
    if (!state.sheetLoaded || !state.frameCanvases.length) {
      showToast('Load a sprite sheet first'); return;
    }
    const frameIdx = state.currentFrame - 1;
    const fc = state.frameCanvases[frameIdx];
    if (!fc) return;
    const ctx = fc.getContext('2d');
    // Render current particles onto the frame canvas
    for (const p of state.fxParticles) {
      const rgb = hexToRgb(p.color);
      ctx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${p.alpha.toFixed(2)})`;
      const sz = Math.max(1, Math.floor(p.size));
      const px = Math.floor(p.x * state.frameWidth / 160);
      const py = Math.floor(p.y * state.frameHeight / 128);
      ctx.fillRect(px, py, sz, sz);
    }
    // Rebuild the sheet from frame canvases
    rebuildSheetFromFrames();
    showToast('Particles applied to frame ' + state.currentFrame);
  }

  function rebuildSheetFromFrames() {
    if (!state.frameCanvases.length) return;
    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = state.sheetNaturalW;
    sheetCanvas.height = state.sheetNaturalH;
    const ctx = sheetCanvas.getContext('2d');
    for (let i = 0; i < state.frameCanvases.length; i++) {
      const col = i % state.columns;
      const row = Math.floor(i / state.columns);
      ctx.drawImage(state.frameCanvases[i], col * state.frameWidth, row * state.frameHeight);
    }
    const dataUrl = sheetCanvas.toDataURL('image/png');
    const img = new Image();
    img.onload = () => {
      state.sheetImage = img;
      renderSheet();
      drawGridOverlay();
      updatePreview();
    };
    img.src = dataUrl;
  }

  function initParticleFX() {
    const presetEl = $('#fxPreset');
    if (!presetEl) return;
    presetEl.addEventListener('change', (e) => {
      applyFxPreset(e.target.value);
    });
    // Slider bindings
    const sliderMap = [
      ['fxEmitterX', 'fxEmitterXVal', (v)=>{ state.fxEmitter.x = v/100; return v; }],
      ['fxEmitterY', 'fxEmitterYVal', (v)=>{ state.fxEmitter.y = v/100; return v; }],
      ['fxRate', 'fxRateVal', (v)=>{ state.fxEmitter.rate = v; return v; }],
      ['fxSpeed', 'fxSpeedVal', (v)=>{ state.fxEmitter.speed = v/10; return (v/10).toFixed(1); }],
      ['fxGravity', 'fxGravityVal', (v)=>{ state.fxEmitter.gravity = v/10; return (v/10).toFixed(1); }],
      ['fxWind', 'fxWindVal', (v)=>{ state.fxEmitter.wind = v/10; return (v/10).toFixed(1); }],
      ['fxLifetime', 'fxLifetimeVal', (v)=>{ state.fxEmitter.lifetime = v; return v; }],
      ['fxSize', 'fxSizeVal', (v)=>{ state.fxEmitter.size = v; return v; }],
      ['fxSpread', 'fxSpreadVal', (v)=>{ state.fxEmitter.spread = v; return v; }],
    ];
    sliderMap.forEach(([sliderId, labelId, fn]) => {
      const el = $('#'+sliderId);
      if (el) el.addEventListener('input', (e) => {
        const displayVal = fn(parseInt(e.target.value));
        const label = $('#'+labelId);
        if (label) label.textContent = displayVal;
      });
    });
    // Color inputs
    $$('#fxColorRow .fx-color-swatch').forEach((input) => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.dataset.fxColor);
        state.fxEmitter.colors[idx] = e.target.value;
      });
    });
    // Buttons
    const exportBtn = $('#fxExportSheet');
    if (exportBtn) exportBtn.addEventListener('click', exportFxAsSpriteSheet);
    const applyBtn = $('#fxApplyFrame');
    if (applyBtn) applyBtn.addEventListener('click', applyFxToCurrentFrame);
    // Apply initial preset
    applyFxPreset('smoke');
  }

  // ==========================================
  // FEATURE 2: SCENE COMPOSER
  // ==========================================
  function addSceneLayer(type) {
    const layer = { type, visible: true, name: '' };
    if (type === 'background') {
      layer.name = 'Background';
      layer.bgType = 'solid'; // solid, gradient, starfield
      layer.color1 = '#1a1a2e';
      layer.color2 = '#16213e';
      layer.gradDir = 'vertical';
    } else if (type === 'sprite') {
      layer.name = 'Sprite ' + (state.sceneLayers.filter(l=>l.type==='sprite').length + 1);
      layer.image = null;
      layer.x = 32; layer.y = 32;
      layer.frames = 1;
      layer.animOffset = 0;
    } else if (type === 'effect') {
      layer.name = 'Particle FX';
      layer.fxPreset = state.fxPreset;
      layer.x = 64; layer.y = 64;
      layer.particles = [];
      layer.fxConfig = { ...fxPresets[state.fxPreset] };
    }
    state.sceneLayers.push(layer);
    state.sceneSelectedLayer = state.sceneLayers.length - 1;
    renderSceneLayerList();
    renderSceneLayerSettings();
    renderScenePreview();
  }

  function renderSceneLayerList() {
    const container = $('#sceneLayerList');
    if (!container) return;
    if (state.sceneLayers.length === 0) {
      container.innerHTML = '<div class="scene-empty-msg">No layers yet. Add a layer above.</div>';
      return;
    }
    container.innerHTML = '';
    state.sceneLayers.forEach((layer, i) => {
      const div = document.createElement('div');
      div.className = 'scene-layer-item' + (i === state.sceneSelectedLayer ? ' active' : '');
      const typeClass = layer.type === 'background' ? 'bg' : (layer.type === 'sprite' ? 'sprite' : 'fx');
      div.innerHTML = `
        <span class="scene-layer-type ${typeClass}">${layer.type === 'background' ? 'BG' : (layer.type === 'sprite' ? 'SPR' : 'FX')}</span>
        <span class="scene-layer-name">${layer.name}</span>
        <div class="scene-layer-btns">
          <button class="scene-layer-btn" data-action="toggle" data-idx="${i}" title="Toggle visibility">${layer.visible ? '👁' : '—'}</button>
          <button class="scene-layer-btn" data-action="delete" data-idx="${i}" title="Delete layer">✕</button>
        </div>
      `;
      div.addEventListener('click', (e) => {
        if (e.target.closest('[data-action]')) return;
        state.sceneSelectedLayer = i;
        renderSceneLayerList();
        renderSceneLayerSettings();
      });
      container.appendChild(div);
    });
    // Button handlers
    container.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(btn.dataset.idx);
        if (btn.dataset.action === 'toggle') {
          state.sceneLayers[idx].visible = !state.sceneLayers[idx].visible;
        } else if (btn.dataset.action === 'delete') {
          state.sceneLayers.splice(idx, 1);
          if (state.sceneSelectedLayer >= state.sceneLayers.length) state.sceneSelectedLayer = state.sceneLayers.length - 1;
        }
        renderSceneLayerList();
        renderSceneLayerSettings();
        renderScenePreview();
      });
    });
  }

  function renderSceneLayerSettings() {
    const container = $('#sceneLayerSettings');
    if (!container) return;
    const layer = state.sceneLayers[state.sceneSelectedLayer];
    if (!layer) { container.innerHTML = '<p class="fx-hint">Select a layer to edit.</p>'; return; }

    let html = '';
    if (layer.type === 'background') {
      html = `
        <div class="fx-param-grid">
          <label>Type</label>
          <select id="sceneBgType" class="fx-select">
            <option value="solid" ${layer.bgType==='solid'?'selected':''}>Solid Color</option>
            <option value="gradient" ${layer.bgType==='gradient'?'selected':''}>Gradient</option>
            <option value="starfield" ${layer.bgType==='starfield'?'selected':''}>Starfield</option>
          </select>
          <label>Color 1 <input type="color" value="${layer.color1}" id="sceneBgColor1" class="color-input" style="width:28px;height:28px;"></label>
          <label>Color 2 <input type="color" value="${layer.color2}" id="sceneBgColor2" class="color-input" style="width:28px;height:28px;"></label>
        </div>`;
    } else if (layer.type === 'sprite') {
      html = `
        <div class="fx-param-grid">
          <button class="btn btn-outline btn-sm" id="sceneSpriteUpload">Upload Image</button>
          <input type="file" id="sceneSpriteFile" accept="image/*" style="display:none">
          <label>X <span id="sceneSpriteXVal">${layer.x}</span></label>
          <input type="range" id="sceneSpriteX" min="0" max="${state.sceneWidth}" value="${layer.x}" class="fx-slider">
          <label>Y <span id="sceneSpriteYVal">${layer.y}</span></label>
          <input type="range" id="sceneSpriteY" min="0" max="${state.sceneHeight}" value="${layer.y}" class="fx-slider">
        </div>`;
    } else if (layer.type === 'effect') {
      html = `
        <div class="fx-param-grid">
          <label>Effect</label>
          <select id="sceneFxPreset" class="fx-select">
            ${Object.keys(fxPresets).map(k=>`<option value="${k}" ${layer.fxPreset===k?'selected':''}>${k.charAt(0).toUpperCase()+k.slice(1)}</option>`).join('')}
          </select>
          <label>X <span id="sceneFxXVal">${layer.x}</span></label>
          <input type="range" id="sceneFxX" min="0" max="${state.sceneWidth}" value="${layer.x}" class="fx-slider">
          <label>Y <span id="sceneFxYVal">${layer.y}</span></label>
          <input type="range" id="sceneFxY" min="0" max="${state.sceneHeight}" value="${layer.y}" class="fx-slider">
        </div>`;
    }
    container.innerHTML = html;

    // Bind events
    if (layer.type === 'background') {
      const bgType = $('#sceneBgType');
      if (bgType) bgType.addEventListener('change', (e) => { layer.bgType = e.target.value; renderScenePreview(); });
      const c1 = $('#sceneBgColor1');
      if (c1) c1.addEventListener('input', (e) => { layer.color1 = e.target.value; renderScenePreview(); });
      const c2 = $('#sceneBgColor2');
      if (c2) c2.addEventListener('input', (e) => { layer.color2 = e.target.value; renderScenePreview(); });
    } else if (layer.type === 'sprite') {
      const uploadBtn = $('#sceneSpriteUpload');
      const fileInput = $('#sceneSpriteFile');
      if (uploadBtn && fileInput) {
        uploadBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => {
          if (e.target.files.length === 0) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            const img = new Image();
            img.onload = () => { layer.image = img; layer.name = e.target.files[0].name.replace(/\.[^.]+$/,''); renderSceneLayerList(); renderScenePreview(); };
            img.src = ev.target.result;
          };
          reader.readAsDataURL(e.target.files[0]);
        });
      }
      const sx = $('#sceneSpriteX');
      if (sx) sx.addEventListener('input', (e) => { layer.x = parseInt(e.target.value); const v=$('#sceneSpriteXVal'); if(v) v.textContent=layer.x; renderScenePreview(); });
      const sy = $('#sceneSpriteY');
      if (sy) sy.addEventListener('input', (e) => { layer.y = parseInt(e.target.value); const v=$('#sceneSpriteYVal'); if(v) v.textContent=layer.y; renderScenePreview(); });
    } else if (layer.type === 'effect') {
      const fxSel = $('#sceneFxPreset');
      if (fxSel) fxSel.addEventListener('change', (e) => { layer.fxPreset = e.target.value; layer.fxConfig = {...fxPresets[e.target.value]}; layer.particles = []; renderScenePreview(); });
      const fx = $('#sceneFxX');
      if (fx) fx.addEventListener('input', (e) => { layer.x = parseInt(e.target.value); const v=$('#sceneFxXVal'); if(v) v.textContent=layer.x; renderScenePreview(); });
      const fy = $('#sceneFxY');
      if (fy) fy.addEventListener('input', (e) => { layer.y = parseInt(e.target.value); const v=$('#sceneFxYVal'); if(v) v.textContent=layer.y; renderScenePreview(); });
    }
  }

  function renderSceneBackground(ctx, layer, w, h) {
    if (layer.bgType === 'solid') {
      ctx.fillStyle = layer.color1;
      ctx.fillRect(0, 0, w, h);
    } else if (layer.bgType === 'gradient') {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, layer.color1);
      grad.addColorStop(1, layer.color2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (layer.bgType === 'starfield') {
      ctx.fillStyle = layer.color1;
      ctx.fillRect(0, 0, w, h);
      // Deterministic stars
      const seed = layer.color1.charCodeAt(1) * 137;
      for (let i = 0; i < 60; i++) {
        const sx = ((seed * (i+1) * 7) % w);
        const sy = ((seed * (i+1) * 13) % h);
        const brightness = 150 + ((seed * (i+1)) % 105);
        ctx.fillStyle = `rgb(${brightness},${brightness},${brightness+20})`;
        ctx.fillRect(Math.floor(sx), Math.floor(sy), 1, 1);
      }
    }
  }

  function simulateSceneParticles(layer, w, h) {
    const cfg = layer.fxConfig;
    if (!layer.particles) layer.particles = [];
    // Emit
    for (let i = 0; i < (cfg.rate || 5) / 4; i++) {
      if (layer.particles.length < 200) {
        const spreadRad = ((cfg.spread||90) / 2) * Math.PI / 180;
        const baseAngle = (cfg.gravity||0) < 0 ? -Math.PI/2 : ((cfg.gravity||0) > 0 ? Math.PI/2 : -Math.PI/2);
        const angle = baseAngle + (Math.random()-0.5)*2*spreadRad;
        const spd = (cfg.speed||1) * (0.5 + Math.random()*0.5);
        const colors = cfg.colors || ['#888888'];
        layer.particles.push({
          x: layer.x + (Math.random()-0.5)*4, y: layer.y + (Math.random()-0.5)*4,
          vx: Math.cos(angle)*spd, vy: Math.sin(angle)*spd,
          life: 0, maxLife: (cfg.lifetime||60)*(0.6+Math.random()*0.4),
          size: cfg.size||2, color: colors[Math.floor(Math.random()*colors.length)], alpha: 1
        });
      }
    }
    // Update
    for (let i = layer.particles.length-1; i >= 0; i--) {
      const p = layer.particles[i];
      p.life++;
      if (p.life >= p.maxLife) { layer.particles.splice(i,1); continue; }
      p.vy += (cfg.gravity||0)*0.02;
      p.vx += (cfg.wind||0)*0.02;
      p.x += p.vx; p.y += p.vy;
      p.alpha = 1 - (p.life / p.maxLife);
    }
  }

  function renderSceneFrame(ctx, w, h, frameIdx) {
    ctx.clearRect(0, 0, w, h);
    for (const layer of state.sceneLayers) {
      if (!layer.visible) continue;
      if (layer.type === 'background') {
        renderSceneBackground(ctx, layer, w, h);
      } else if (layer.type === 'sprite' && layer.image) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(layer.image, Math.floor(layer.x), Math.floor(layer.y));
      } else if (layer.type === 'effect') {
        simulateSceneParticles(layer, w, h);
        for (const p of (layer.particles||[])) {
          const rgb = hexToRgb(p.color);
          ctx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${p.alpha.toFixed(2)})`;
          ctx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.max(1, Math.floor(p.size)), Math.max(1, Math.floor(p.size)));
        }
      }
    }
  }

  function renderScenePreview() {
    const canvas = $('#scenePreviewCanvas');
    if (!canvas) return;
    canvas.width = state.sceneWidth;
    canvas.height = state.sceneHeight;
    const ctx = canvas.getContext('2d');
    renderSceneFrame(ctx, state.sceneWidth, state.sceneHeight, state.sceneCurrentFrame);
  }

  let scenePlayInterval = null;
  function startScenePreview() {
    if (state.scenePlaying) return;
    state.scenePlaying = true;
    // Reset particles for all effect layers
    state.sceneLayers.forEach(l => { if (l.type === 'effect') l.particles = []; });
    scenePlayInterval = setInterval(() => {
      state.sceneCurrentFrame = (state.sceneCurrentFrame + 1) % state.sceneFrames;
      const fl = $('#sceneCurrentFrame');
      if (fl) fl.textContent = state.sceneCurrentFrame + 1;
      renderScenePreview();
    }, 1000 / 8);
  }

  function stopScenePreview() {
    state.scenePlaying = false;
    if (scenePlayInterval) { clearInterval(scenePlayInterval); scenePlayInterval = null; }
  }

  function exportSceneAsSheet() {
    const w = state.sceneWidth, h = state.sceneHeight;
    const numFrames = state.sceneFrames;
    const cols = Math.ceil(Math.sqrt(numFrames));
    const rows = Math.ceil(numFrames / cols);
    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = w * cols;
    sheetCanvas.height = h * rows;
    const sheetCtx = sheetCanvas.getContext('2d');
    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = w; frameCanvas.height = h;
    const frameCtx = frameCanvas.getContext('2d');

    // Reset particles for all effect layers
    state.sceneLayers.forEach(l => { if (l.type === 'effect') l.particles = []; });

    for (let f = 0; f < numFrames; f++) {
      renderSceneFrame(frameCtx, w, h, f);
      const col = f % cols;
      const row = Math.floor(f / cols);
      sheetCtx.drawImage(frameCanvas, col * w, row * h);
    }
    const dataUrl = sheetCanvas.toDataURL('image/png');
    state.columns = cols;
    state.rows = rows;
    state.totalFrames = numFrames;
    state.activeFrames = numFrames;
    loadImageFromDataURL(dataUrl, 'Scene-Export');
    showToast('Scene exported as ' + numFrames + ' frame sheet');
  }

  function initSceneComposer() {
    const addBg = $('#sceneAddBg');
    const addSprite = $('#sceneAddSprite');
    const addFx = $('#sceneAddFx');
    if (addBg) addBg.addEventListener('click', () => addSceneLayer('background'));
    if (addSprite) addSprite.addEventListener('click', () => addSceneLayer('sprite'));
    if (addFx) addFx.addEventListener('click', () => addSceneLayer('effect'));

    // Scene size inputs
    const sw = $('#sceneWidth');
    if (sw) sw.addEventListener('change', (e) => { state.sceneWidth = parseInt(e.target.value) || 128; renderScenePreview(); });
    const sh = $('#sceneHeight');
    if (sh) sh.addEventListener('change', (e) => { state.sceneHeight = parseInt(e.target.value) || 128; renderScenePreview(); });
    const sf = $('#sceneFrames');
    if (sf) sf.addEventListener('change', (e) => { state.sceneFrames = parseInt(e.target.value) || 16; });

    // Play/Pause
    const ppBtn = $('#scenePlayPause');
    if (ppBtn) ppBtn.addEventListener('click', () => {
      if (state.scenePlaying) { stopScenePreview(); ppBtn.innerHTML = '&#9654; Play'; }
      else { startScenePreview(); ppBtn.innerHTML = '&#9646;&#9646; Pause'; }
    });

    // Export
    const exportBtn = $('#sceneExportSheet');
    if (exportBtn) exportBtn.addEventListener('click', exportSceneAsSheet);

    renderSceneLayerList();
  }

  // ==========================================
  // FEATURE 3: AI SCENE ASSISTANT
  // ==========================================
  const sceneKeywords = {
    smoke: 'smoke', fire: 'fire', sparkle: 'sparkles', sparkles: 'sparkles',
    rain: 'rain', raining: 'rain', snow: 'snow', snowing: 'snow',
    dust: 'dust', dusty: 'dust', bubble: 'bubbles', bubbles: 'bubbles',
    magic: 'magic', magical: 'magic', stars: 'sparkles', starry: 'sparkles',
    glowing: 'magic', glow: 'magic'
  };

  function detectSceneKeywords(prompt) {
    const words = prompt.toLowerCase().split(/\s+/);
    const detected = new Set();
    words.forEach(w => {
      if (sceneKeywords[w]) detected.add(sceneKeywords[w]);
    });
    return [...detected];
  }

  function updateSceneDetection() {
    const prompt = $('#aiScenePrompt');
    const container = $('#aiSceneDetected');
    if (!prompt || !container) return;
    const detected = detectSceneKeywords(prompt.value);
    if (detected.length === 0) {
      container.innerHTML = '';
      return;
    }
    container.innerHTML = '<span style="color:var(--text-muted)">Detected effects: </span>' +
      detected.map(k => `<span class="detected-tag">${k}</span>`).join(' ');
  }

  async function generateScene() {
    const prompt = $('#aiScenePrompt');
    if (!prompt || !prompt.value.trim()) { showToast('Describe a scene to generate'); return; }

    const scenePrompt = prompt.value.trim();
    const detected = detectSceneKeywords(scenePrompt);

    // Use existing AI generation for the base scene
    const statusEl = $('#aiStatus');
    const statusText = $('#aiStatusText');
    if (statusEl) statusEl.classList.remove('hidden');
    if (statusText) statusText.textContent = 'Generating scene...';

    try {
      const formData = new FormData();
      formData.append('prompt', 'pixel art scene: ' + scenePrompt + '. Single scene view, no grid, no sprite sheet.');
      formData.append('style', 'pixel_art');
      formData.append('resolution', state.aiResolution);
      formData.append('model_tier', state.aiModelTier);

      if (state.referenceImage) {
        formData.append('reference', state.referenceImage);
      }

      const response = await fetch('/api/generate', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success && data.image) {
        // Setup scene composer with the generated image
        state.sceneLayers = [];

        // Add a background layer
        addSceneLayer('background');

        // Add the generated image as a sprite layer
        const img = new Image();
        img.onload = () => {
          addSceneLayer('sprite');
          const spriteLayer = state.sceneLayers[state.sceneLayers.length - 1];
          spriteLayer.image = img;
          spriteLayer.name = 'AI Scene';
          spriteLayer.x = 0;
          spriteLayer.y = 0;

          // Add detected particle effects
          detected.forEach((fxName) => {
            addSceneLayer('effect');
            const fxLayer = state.sceneLayers[state.sceneLayers.length - 1];
            fxLayer.fxPreset = fxName;
            fxLayer.fxConfig = { ...fxPresets[fxName] };
            fxLayer.name = fxName.charAt(0).toUpperCase() + fxName.slice(1) + ' FX';
            fxLayer.x = Math.floor(state.sceneWidth / 2);
            fxLayer.y = fxName === 'rain' || fxName === 'snow' ? 10 : Math.floor(state.sceneHeight / 3);
          });

          renderSceneLayerList();
          renderSceneLayerSettings();
          renderScenePreview();

          // Switch to scene view
          $$('.sidebar-icon').forEach(b => b.classList.remove('active'));
          const sceneBtn = document.querySelector('.sidebar-icon[data-tool="scene"]');
          if (sceneBtn) sceneBtn.classList.add('active');
          switchView('scene');
          showToast('Scene generated! ' + (detected.length ? 'Added ' + detected.join(', ') + ' effects.' : ''));
        };
        img.src = data.image;
      } else {
        showToast('Scene generation failed: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      showToast('Scene generation failed: ' + err.message);
    } finally {
      if (statusEl) statusEl.classList.add('hidden');
    }
  }

  function initAISceneMode() {
    const toggle = $('#sceneModeToggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        state.aiSceneMode = !state.aiSceneMode;
        toggle.classList.toggle('active', state.aiSceneMode);
        const opts = $('#aiSceneOptions');
        if (opts) opts.classList.toggle('hidden', !state.aiSceneMode);
      });
    }
    const scenePrompt = $('#aiScenePrompt');
    if (scenePrompt) scenePrompt.addEventListener('input', updateSceneDetection);
    const genBtn = $('#aiGenerateSceneBtn');
    if (genBtn) genBtn.addEventListener('click', generateScene);
  }

  // ==========================================
  // FEATURE 4: PROCEDURAL ANIMATION PRESETS
  // ==========================================
  const procAnimations = {
    idle: function(srcCanvas, frameIdx, totalFrames, intensity, speed) {
      const t = (frameIdx / totalFrames) * Math.PI * 2 * speed;
      const dy = Math.sin(t) * intensity * 2;
      return applyTransform(srcCanvas, 0, dy, 1, 1, 0);
    },
    float: function(srcCanvas, frameIdx, totalFrames, intensity, speed) {
      const t = (frameIdx / totalFrames) * Math.PI * 2 * speed;
      const dy = Math.sin(t) * intensity * 4;
      return applyTransform(srcCanvas, 0, dy, 1, 1, 0);
    },
    shake: function(srcCanvas, frameIdx, totalFrames, intensity, speed) {
      const t = (frameIdx / totalFrames) * Math.PI * 2 * speed;
      const dx = Math.sin(t * 7.3) * intensity * 2;
      const dy = Math.cos(t * 5.1) * intensity * 1;
      return applyTransform(srcCanvas, dx, dy, 1, 1, 0);
    },
    pulse: function(srcCanvas, frameIdx, totalFrames, intensity, speed) {
      const t = (frameIdx / totalFrames) * Math.PI * 2 * speed;
      const s = 1 + Math.sin(t) * intensity * 0.08;
      return applyTransform(srcCanvas, 0, 0, s, s, 0);
    },
    wave: function(srcCanvas, frameIdx, totalFrames, intensity, speed) {
      // Per-row sine wave deformation
      const w = srcCanvas.width, h = srcCanvas.height;
      const out = document.createElement('canvas');
      out.width = w; out.height = h;
      const ctx = out.getContext('2d');
      const srcCtx = srcCanvas.getContext('2d');
      const srcData = srcCtx.getImageData(0, 0, w, h);
      const outData = ctx.createImageData(w, h);
      const t = (frameIdx / totalFrames) * Math.PI * 2 * speed;
      for (let y = 0; y < h; y++) {
        const offset = Math.round(Math.sin(t + y * 0.3) * intensity * 2);
        for (let x = 0; x < w; x++) {
          const sx = x - offset;
          if (sx >= 0 && sx < w) {
            const si = (y * w + sx) * 4;
            const di = (y * w + x) * 4;
            outData.data[di] = srcData.data[si];
            outData.data[di+1] = srcData.data[si+1];
            outData.data[di+2] = srcData.data[si+2];
            outData.data[di+3] = srcData.data[si+3];
          }
        }
      }
      ctx.putImageData(outData, 0, 0);
      return out;
    },
    flicker: function(srcCanvas, frameIdx, totalFrames, intensity, speed) {
      const w = srcCanvas.width, h = srcCanvas.height;
      const out = document.createElement('canvas');
      out.width = w; out.height = h;
      const ctx = out.getContext('2d');
      // Random-ish alpha based on frame
      const seed = Math.sin(frameIdx * speed * 12.9898) * 43758.5453;
      const flick = 0.4 + (seed - Math.floor(seed)) * 0.6;
      ctx.globalAlpha = Math.max(0.2, Math.min(1, flick + (1-intensity)*0.5));
      ctx.drawImage(srcCanvas, 0, 0);
      ctx.globalAlpha = 1;
      return out;
    },
    squash: function(srcCanvas, frameIdx, totalFrames, intensity, speed) {
      const t = (frameIdx / totalFrames) * Math.PI * 2 * speed;
      const phase = Math.sin(t);
      const sx = 1 + phase * intensity * 0.1;
      const sy = 1 - phase * intensity * 0.1;
      return applyTransform(srcCanvas, 0, 0, sx, sy, 0);
    },
    rotate: function(srcCanvas, frameIdx, totalFrames, intensity, speed) {
      const t = (frameIdx / totalFrames) * Math.PI * 2 * speed;
      const angle = t * intensity * 0.5;
      return applyTransform(srcCanvas, 0, 0, 1, 1, angle);
    },
  };

  function applyTransform(srcCanvas, dx, dy, scaleX, scaleY, rotation) {
    const w = srcCanvas.width, h = srcCanvas.height;
    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    const ctx = out.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.translate(w/2 + Math.round(dx), h/2 + Math.round(dy));
    ctx.rotate(rotation);
    ctx.scale(scaleX, scaleY);
    ctx.drawImage(srcCanvas, -w/2, -h/2);
    ctx.restore();
    // Pixel-snap: re-read and quantize
    return out;
  }

  function getSourceFrameForProc() {
    // Get first frame from current sprite sheet as source
    if (!state.sheetLoaded || !state.sheetImage) return null;
    const fw = state.frameWidth, fh = state.frameHeight;
    const c = document.createElement('canvas');
    c.width = fw; c.height = fh;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(state.sheetImage, 0, 0, fw, fh, 0, 0, fw, fh);
    return c;
  }

  function previewProcAnim() {
    const src = getSourceFrameForProc();
    if (!src) { showToast('Load a sprite sheet first'); return; }
    const canvas = $('#procPreviewCanvas');
    if (!canvas) return;
    canvas.width = src.width; canvas.height = src.height;
    const ctx = canvas.getContext('2d');
    const preset = state.procPreset;
    const fn = procAnimations[preset];
    if (!fn) return;

    state.procPreviewPlaying = true;
    state.procPreviewFrame = 0;
    const totalFrames = state.procOutputFrames;

    function loop() {
      if (!state.procPreviewPlaying) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const frame = fn(src, state.procPreviewFrame, totalFrames, state.procIntensity, state.procSpeed);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(frame, 0, 0);
      state.procPreviewFrame = (state.procPreviewFrame + 1) % totalFrames;
      state.procAnimFrame = setTimeout(loop, 1000 / 8);
    }
    if (state.procAnimFrame) clearTimeout(state.procAnimFrame);
    loop();
  }

  function applyProcAnimation() {
    const src = getSourceFrameForProc();
    if (!src) { showToast('Load a sprite sheet first'); return; }
    const preset = state.procPreset;
    const fn = procAnimations[preset];
    if (!fn) return;

    const totalFrames = state.procOutputFrames;
    const fw = src.width, fh = src.height;
    const cols = Math.ceil(Math.sqrt(totalFrames));
    const rows = Math.ceil(totalFrames / cols);
    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = fw * cols;
    sheetCanvas.height = fh * rows;
    const sheetCtx = sheetCanvas.getContext('2d');
    sheetCtx.imageSmoothingEnabled = false;

    for (let f = 0; f < totalFrames; f++) {
      const frame = fn(src, f, totalFrames, state.procIntensity, state.procSpeed);
      const col = f % cols;
      const row = Math.floor(f / cols);
      sheetCtx.drawImage(frame, col * fw, row * fh);
    }

    const dataUrl = sheetCanvas.toDataURL('image/png');
    state.columns = cols;
    state.rows = rows;
    state.totalFrames = totalFrames;
    state.activeFrames = totalFrames;
    loadImageFromDataURL(dataUrl, 'ProcAnim-' + preset);
    showToast(preset + ' animation applied (' + totalFrames + ' frames)');
  }

  function initProcAnim() {
    // Preset buttons
    $$('#procPresetGrid .proc-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('#procPresetGrid .proc-preset-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.procPreset = btn.dataset.proc;
        // Auto preview
        if (state.sheetLoaded) previewProcAnim();
      });
    });

    // Sliders
    const intensitySlider = $('#procIntensity');
    if (intensitySlider) intensitySlider.addEventListener('input', (e) => {
      state.procIntensity = parseInt(e.target.value) / 10;
      const v = $('#procIntensityVal');
      if (v) v.textContent = state.procIntensity.toFixed(1);
    });
    const speedSlider = $('#procSpeed');
    if (speedSlider) speedSlider.addEventListener('input', (e) => {
      state.procSpeed = parseInt(e.target.value) / 10;
      const v = $('#procSpeedVal');
      if (v) v.textContent = state.procSpeed.toFixed(1);
    });
    const framesSlider = $('#procFrames');
    if (framesSlider) framesSlider.addEventListener('input', (e) => {
      state.procOutputFrames = parseInt(e.target.value);
      const v = $('#procFramesVal');
      if (v) v.textContent = state.procOutputFrames;
    });

    // Buttons
    const previewBtn = $('#procPreviewBtn');
    if (previewBtn) previewBtn.addEventListener('click', previewProcAnim);
    const applyBtn = $('#procApplyBtn');
    if (applyBtn) applyBtn.addEventListener('click', applyProcAnimation);
  }

  // ==========================================
  // FEATURE: CIRCLE/ELLIPSE DRAWING (Midpoint Ellipse Algorithm)
  // ==========================================
  function drawShapeEllipse(ctx, x0, y0, x1, y1, color, brushSize, forceCircle) {
    const cx = Math.round((x0 + x1) / 2);
    const cy = Math.round((y0 + y1) / 2);
    let rx = Math.abs(Math.round((x1 - x0) / 2));
    let ry = Math.abs(Math.round((y1 - y0) / 2));
    if (forceCircle) {
      const r = Math.max(rx, ry);
      rx = r;
      ry = r;
    }
    if (rx === 0 && ry === 0) {
      ctx.fillStyle = color;
      const half = Math.floor(brushSize / 2);
      ctx.fillRect(cx - half, cy - half, brushSize, brushSize);
      return;
    }
    ctx.fillStyle = color;
    const half = Math.floor(brushSize / 2);
    // Midpoint ellipse algorithm
    let x = 0, y = ry;
    let rx2 = rx * rx, ry2 = ry * ry;
    let twoRx2 = 2 * rx2, twoRy2 = 2 * ry2;
    let p, px, py;
    // Plot four symmetric points
    function plot4(px, py) {
      ctx.fillRect(cx + px - half, cy + py - half, brushSize, brushSize);
      ctx.fillRect(cx - px - half, cy + py - half, brushSize, brushSize);
      ctx.fillRect(cx + px - half, cy - py - half, brushSize, brushSize);
      ctx.fillRect(cx - px - half, cy - py - half, brushSize, brushSize);
    }
    // Region 1
    px = 0;
    py = twoRx2 * y;
    plot4(x, y);
    p = Math.round(ry2 - (rx2 * ry) + (0.25 * rx2));
    while (px < py) {
      x++;
      px += twoRy2;
      if (p < 0) {
        p += ry2 + px;
      } else {
        y--;
        py -= twoRx2;
        p += ry2 + px - py;
      }
      plot4(x, y);
    }
    // Region 2
    p = Math.round(ry2 * (x + 0.5) * (x + 0.5) + rx2 * (y - 1) * (y - 1) - rx2 * ry2);
    while (y > 0) {
      y--;
      py -= twoRx2;
      if (p > 0) {
        p += rx2 - py;
      } else {
        x++;
        px += twoRy2;
        p += rx2 - py + px;
      }
      plot4(x, y);
    }
  }

  // ==========================================
  // FEATURE: COLOR REPLACE TOOL
  // ==========================================
  function colorReplace(clickX, clickY) {
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;
    // Get color at click position
    const idx = (clickY * w + clickX) * 4;
    const targetR = data[idx], targetG = data[idx + 1], targetB = data[idx + 2], targetA = data[idx + 3];
    // Parse replacement color
    const replaceWith = hexToRgb(state.replaceColor);
    // Replace all matching pixels
    for (let i = 0; i < data.length; i += 4) {
      if (Math.abs(data[i] - targetR) <= 5 && Math.abs(data[i + 1] - targetG) <= 5 &&
          Math.abs(data[i + 2] - targetB) <= 5 && Math.abs(data[i + 3] - targetA) <= 5) {
        data[i] = replaceWith.r;
        data[i + 1] = replaceWith.g;
        data[i + 2] = replaceWith.b;
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);
    showToast('Colors replaced');
    // Optionally replace in all frames
    if ($('#replaceAllFrames') && $('#replaceAllFrames').checked && state.sheetLoaded) {
      colorReplaceAllFrames(targetR, targetG, targetB, targetA, replaceWith);
    }
  }

  function colorReplaceAllFrames(tR, tG, tB, tA, replaceWith) {
    if (!state.sheetImage) return;
    const tmpCanvas = document.createElement('canvas');
    tmpCanvas.width = state.sheetNaturalW;
    tmpCanvas.height = state.sheetNaturalH;
    const ctx = tmpCanvas.getContext('2d');
    ctx.drawImage(state.sheetImage, 0, 0);
    const imageData = ctx.getImageData(0, 0, tmpCanvas.width, tmpCanvas.height);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      if (Math.abs(data[i] - tR) <= 5 && Math.abs(data[i + 1] - tG) <= 5 &&
          Math.abs(data[i + 2] - tB) <= 5 && Math.abs(data[i + 3] - tA) <= 5) {
        data[i] = replaceWith.r;
        data[i + 1] = replaceWith.g;
        data[i + 2] = replaceWith.b;
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);
    const img = new Image();
    img.onload = () => {
      state.sheetImage = img;
      renderSheet();
      rebuildTimeline();
      updatePreview();
      cacheFrames();
      showToast('Colors replaced in all frames');
    };
    img.src = tmpCanvas.toDataURL();
  }

  // ==========================================
  // FEATURE: LIGHTEN/DARKEN (SHADING) TOOL
  // ==========================================
  function shadePixel(x, y, mode) {
    const canvas = $('#pixelCanvas');
    const ctx = canvas.getContext('2d');
    const size = state.pixelBrushSize;
    const half = Math.floor(size / 2);
    for (let dy = 0; dy < size; dy++) {
      for (let dx = 0; dx < size; dx++) {
        const px = x - half + dx;
        const py = y - half + dy;
        if (px < 0 || py < 0 || px >= canvas.width || py >= canvas.height) continue;
        const pixel = ctx.getImageData(px, py, 1, 1);
        const d = pixel.data;
        if (d[3] === 0) continue; // skip transparent
        // Convert to HSL
        const r = d[0] / 255, g = d[1] / 255, b = d[2] / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        if (max === min) {
          h = s = 0;
        } else {
          const diff = max - min;
          s = l > 0.5 ? diff / (2 - max - min) : diff / (max + min);
          switch (max) {
            case r: h = ((g - b) / diff + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / diff + 2) / 6; break;
            case b: h = ((r - g) / diff + 4) / 6; break;
          }
        }
        // Adjust lightness
        if (mode === 'darken') {
          l = Math.max(0, l - 0.15);
        } else {
          l = Math.min(1, l + 0.15);
        }
        // HSL to RGB
        let nr, ng, nb;
        if (s === 0) {
          nr = ng = nb = l;
        } else {
          const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
          };
          const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
          const p = 2 * l - q;
          nr = hue2rgb(p, q, h + 1/3);
          ng = hue2rgb(p, q, h);
          nb = hue2rgb(p, q, h - 1/3);
        }
        d[0] = Math.round(nr * 255);
        d[1] = Math.round(ng * 255);
        d[2] = Math.round(nb * 255);
        ctx.putImageData(pixel, px, py);
      }
    }
  }

  // ==========================================
  // FEATURE: GRADIENT TOOL (Dithered pixel gradient)
  // ==========================================
  function drawGradientPreview(ctx, x0, y0, x1, y1) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const startColor = hexToRgb(state.pixelColor);
    const endColor = hexToRgb(state.gradientEndColor);
    // Direction vector
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) return;
    // Bayer 4x4 dither matrix
    const bayer = [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5]
    ];
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        // Project pixel onto gradient axis
        const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (len * len)));
        // Ordered dithering
        const threshold = (bayer[py % 4][px % 4] + 0.5) / 16;
        const useEnd = t > threshold;
        const color = useEnd ? endColor : startColor;
        const idx = (py * w + px) * 4;
        data[idx] = color.r;
        data[idx + 1] = color.g;
        data[idx + 2] = color.b;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);
  }

  // ==========================================
  // FEATURE: OUTLINE GENERATOR
  // ==========================================
  function initOutlineGenerator() {
    const outlineBtn = $('#outlineBtn');
    if (outlineBtn) {
      outlineBtn.addEventListener('click', () => {
        $('#outlinePopup').classList.toggle('hidden');
      });
    }
    const outlineCancel = $('#outlineCancel');
    if (outlineCancel) {
      outlineCancel.addEventListener('click', () => {
        $('#outlinePopup').classList.add('hidden');
      });
    }
    const outlineApply = $('#outlineApply');
    if (outlineApply) {
      outlineApply.addEventListener('click', () => {
        applyOutline();
        $('#outlinePopup').classList.add('hidden');
      });
    }
  }

  function applyOutline() {
    if (!state.sheetImage) return;
    const color = hexToRgb($('#outlineColor').value || '#000000');
    const width = parseInt($('#outlineWidth').value) || 1;
    const type = ($('#outlineType') && $('#outlineType').value) || 'outer';
    const allFrames = $('#outlineAllFrames') && $('#outlineAllFrames').checked;
    const fw = Math.round(state.sheetNaturalW / state.columns);
    const fh = Math.round(state.sheetNaturalH / state.rows);

    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = state.sheetNaturalW;
    sheetCanvas.height = state.sheetNaturalH;
    const sheetCtx = sheetCanvas.getContext('2d');
    sheetCtx.drawImage(state.sheetImage, 0, 0);

    const startFrame = allFrames ? 0 : state.currentFrame - 1;
    const endFrame = allFrames ? state.totalFrames - 1 : state.currentFrame - 1;

    for (let fi = startFrame; fi <= endFrame; fi++) {
      const col = fi % state.columns;
      const row = Math.floor(fi / state.columns);
      const ox = col * fw;
      const oy = row * fh;
      const frameData = sheetCtx.getImageData(ox, oy, fw, fh);
      const data = frameData.data;
      const outPixels = new Set();

      for (let y = 0; y < fh; y++) {
        for (let x = 0; x < fw; x++) {
          const idx = (y * fw + x) * 4;
          const isTransparent = data[idx + 3] < 10;
          const isOpaque = data[idx + 3] >= 10;

          if (type === 'outer' && isTransparent) {
            // Check if adjacent to non-transparent
            for (let w2 = 1; w2 <= width; w2++) {
              const neighbors = [[x-w2,y],[x+w2,y],[x,y-w2],[x,y+w2],[x-w2,y-w2],[x+w2,y-w2],[x-w2,y+w2],[x+w2,y+w2]];
              for (const [nx, ny] of neighbors) {
                if (nx >= 0 && nx < fw && ny >= 0 && ny < fh) {
                  const nIdx = (ny * fw + nx) * 4;
                  if (data[nIdx + 3] >= 10) {
                    outPixels.add(y * fw + x);
                    break;
                  }
                }
              }
              if (outPixels.has(y * fw + x)) break;
            }
          } else if (type === 'inner' && isOpaque) {
            // Check if adjacent to transparent
            const neighbors = [[x-1,y],[x+1,y],[x,y-1],[x,y+1]];
            for (const [nx, ny] of neighbors) {
              if (nx < 0 || nx >= fw || ny < 0 || ny >= fh) {
                outPixels.add(y * fw + x);
                break;
              }
              const nIdx = (ny * fw + nx) * 4;
              if (data[nIdx + 3] < 10) {
                outPixels.add(y * fw + x);
                break;
              }
            }
          }
        }
      }

      for (const key of outPixels) {
        const idx = key * 4;
        data[idx] = color.r;
        data[idx + 1] = color.g;
        data[idx + 2] = color.b;
        data[idx + 3] = 255;
      }
      sheetCtx.putImageData(frameData, ox, oy);
    }

    const img = new Image();
    img.onload = () => {
      state.sheetImage = img;
      renderSheet();
      rebuildTimeline();
      updatePreview();
      cacheFrames();
      showToast('Outline applied');
    };
    img.src = sheetCanvas.toDataURL();
  }

  // ==========================================
  // FEATURE: SPRITE/CANVAS RESIZE
  // ==========================================
  function initSpriteResize() {
    const resizeBtn = $('#resizeBtn');
    if (resizeBtn) {
      resizeBtn.addEventListener('click', () => {
        if (!state.sheetLoaded) { showToast('Load a sprite sheet first'); return; }
        const fw = Math.round(state.sheetNaturalW / state.columns);
        const fh = Math.round(state.sheetNaturalH / state.rows);
        if ($('#resizeWidth')) $('#resizeWidth').value = fw;
        if ($('#resizeHeight')) $('#resizeHeight').value = fh;
        $('#resizePopup').classList.toggle('hidden');
      });
    }

    // Constrain proportions
    const constrainCB = $('#resizeConstrain');
    const wInput = $('#resizeWidth');
    const hInput = $('#resizeHeight');
    if (wInput && hInput && constrainCB) {
      let aspect = 1;
      wInput.addEventListener('focus', () => {
        aspect = parseInt(wInput.value) / parseInt(hInput.value) || 1;
      });
      wInput.addEventListener('input', () => {
        if (constrainCB.checked) {
          hInput.value = Math.round(parseInt(wInput.value) / aspect) || 1;
        }
      });
      hInput.addEventListener('input', () => {
        if (constrainCB.checked) {
          wInput.value = Math.round(parseInt(hInput.value) * aspect) || 1;
        }
      });
    }

    const resizeCancel = $('#resizeCancel');
    if (resizeCancel) resizeCancel.addEventListener('click', () => $('#resizePopup').classList.add('hidden'));

    const resizeApply = $('#resizeApply');
    if (resizeApply) {
      resizeApply.addEventListener('click', () => {
        applySpriteResize();
        $('#resizePopup').classList.add('hidden');
      });
    }
  }

  function applySpriteResize() {
    if (!state.sheetImage) return;
    const newFW = parseInt($('#resizeWidth').value) || 64;
    const newFH = parseInt($('#resizeHeight').value) || 64;
    const method = ($('#resizeMethod') && $('#resizeMethod').value) || 'nearest';

    const oldFW = Math.round(state.sheetNaturalW / state.columns);
    const oldFH = Math.round(state.sheetNaturalH / state.rows);

    const newSheetW = newFW * state.columns;
    const newSheetH = newFH * state.rows;

    const newCanvas = document.createElement('canvas');
    newCanvas.width = newSheetW;
    newCanvas.height = newSheetH;
    const ctx = newCanvas.getContext('2d');

    // For nearest-neighbor, disable image smoothing
    if (method === 'nearest') {
      ctx.imageSmoothingEnabled = false;
    } else {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
    }

    // Resize each frame
    for (let fi = 0; fi < state.totalFrames; fi++) {
      const col = fi % state.columns;
      const row = Math.floor(fi / state.columns);
      const srcX = col * oldFW;
      const srcY = row * oldFH;
      const dstX = col * newFW;
      const dstY = row * newFH;
      ctx.drawImage(state.sheetImage, srcX, srcY, oldFW, oldFH, dstX, dstY, newFW, newFH);
    }

    const img = new Image();
    img.onload = () => {
      state.sheetImage = img;
      state.sheetNaturalW = newSheetW;
      state.sheetNaturalH = newSheetH;
      state.frameWidth = newFW;
      state.frameHeight = newFH;
      updateSpinnerDisplay('frameWidth', newFW);
      updateSpinnerDisplay('frameHeight', newFH);
      $('#sheetDimensions').textContent = `${newSheetW}px × ${newSheetH}px`;
      renderSheet();
      drawGridOverlay();
      rebuildTimeline();
      updatePreview();
      cacheFrames();
      showToast(`Resized to ${newFW}×${newFH} per frame`);
    };
    img.src = newCanvas.toDataURL();
  }

  // ==========================================
  // FEATURE: APNG EXPORT
  // ==========================================
  async function exportAPNG(fileName) {
    if (!state.sheetLoaded) return;
    const fw = Math.round(state.sheetNaturalW / state.columns);
    const fh = Math.round(state.sheetNaturalH / state.rows);
    const range = getExportFrameRange();
    const delay = Math.round(1000 / state.fps);
    const numFrames = range.to - range.from + 1;

    showToast('Encoding APNG...');

    // Collect PNG blobs for each frame
    const pngBlobs = [];
    for (let i = range.from; i <= range.to; i++) {
      let frameCanvas = getFrameCanvas(i);
      frameCanvas = processFrameForExport(frameCanvas);
      if (frameCanvas) {
        const blob = await new Promise(resolve => frameCanvas.toBlob(resolve, 'image/png'));
        const buffer = await blob.arrayBuffer();
        pngBlobs.push(new Uint8Array(buffer));
      }
    }

    if (pngBlobs.length === 0) { showToast('No frames to export'); return; }

    // Build APNG from PNG frames
    const apngBlob = buildAPNG(pngBlobs, fw, fh, delay, numFrames);
    downloadBlob(apngBlob, fileName + '.apng');
    showToast('APNG exported successfully');
  }

  function buildAPNG(pngFrames, width, height, delayMs, numFrames) {
    // Helper: create a 4-byte big-endian array
    function uint32BE(val) {
      return new Uint8Array([(val >> 24) & 0xff, (val >> 16) & 0xff, (val >> 8) & 0xff, val & 0xff]);
    }
    function uint16BE(val) {
      return new Uint8Array([(val >> 8) & 0xff, val & 0xff]);
    }
    // CRC32 table
    const crcTable = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      crcTable[n] = c;
    }
    function crc32(data) {
      let crc = 0xFFFFFFFF;
      for (let i = 0; i < data.length; i++) {
        crc = crcTable[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
      }
      return (crc ^ 0xFFFFFFFF) >>> 0;
    }
    function makeChunk(type, data) {
      const typeBytes = new TextEncoder().encode(type);
      const chunkData = new Uint8Array(typeBytes.length + data.length);
      chunkData.set(typeBytes, 0);
      chunkData.set(data, typeBytes.length);
      const crc = crc32(chunkData);
      const length = uint32BE(data.length);
      const result = new Uint8Array(4 + chunkData.length + 4);
      result.set(length, 0);
      result.set(chunkData, 4);
      result.set(uint32BE(crc), 4 + chunkData.length);
      return result;
    }

    // Parse PNG chunks from buffer
    function parsePNGChunks(pngData) {
      const chunks = [];
      let offset = 8; // skip signature
      while (offset < pngData.length) {
        const len = (pngData[offset] << 24) | (pngData[offset + 1] << 16) | (pngData[offset + 2] << 8) | pngData[offset + 3];
        const type = String.fromCharCode(pngData[offset + 4], pngData[offset + 5], pngData[offset + 6], pngData[offset + 7]);
        const data = pngData.slice(offset + 8, offset + 8 + len);
        chunks.push({ type, data });
        offset += 12 + len; // 4 length + 4 type + data + 4 crc
      }
      return chunks;
    }

    const pngSignature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    const parts = [pngSignature];

    // Use first frame's IHDR
    const firstChunks = parsePNGChunks(pngFrames[0]);
    const ihdr = firstChunks.find(c => c.type === 'IHDR');
    parts.push(makeChunk('IHDR', ihdr.data));

    // acTL chunk (animation control)
    const actlData = new Uint8Array(8);
    actlData.set(uint32BE(numFrames), 0); // num_frames
    actlData.set(uint32BE(0), 4); // num_plays (0 = infinite)
    parts.push(makeChunk('acTL', actlData));

    let seqNum = 0;
    const delayNum = delayMs;
    const delayDen = 1000;

    for (let fi = 0; fi < pngFrames.length; fi++) {
      const chunks = parsePNGChunks(pngFrames[fi]);
      const idatChunks = chunks.filter(c => c.type === 'IDAT');

      // fcTL chunk
      const fctlData = new Uint8Array(26);
      fctlData.set(uint32BE(seqNum++), 0); // sequence_number
      fctlData.set(uint32BE(width), 4);     // width
      fctlData.set(uint32BE(height), 8);    // height
      fctlData.set(uint32BE(0), 12);        // x_offset
      fctlData.set(uint32BE(0), 16);        // y_offset
      fctlData.set(uint16BE(delayNum), 20); // delay_num
      fctlData.set(uint16BE(delayDen), 22); // delay_den
      fctlData[24] = 0; // dispose_op: none
      fctlData[25] = 0; // blend_op: source
      parts.push(makeChunk('fcTL', fctlData));

      // For first frame, use IDAT; for subsequent, use fdAT
      for (const idat of idatChunks) {
        if (fi === 0) {
          parts.push(makeChunk('IDAT', idat.data));
        } else {
          const fdatData = new Uint8Array(4 + idat.data.length);
          fdatData.set(uint32BE(seqNum++), 0);
          fdatData.set(idat.data, 4);
          parts.push(makeChunk('fdAT', fdatData));
        }
      }
    }

    // IEND
    parts.push(makeChunk('IEND', new Uint8Array(0)));

    // Concatenate all parts
    const totalLen = parts.reduce((sum, p) => sum + p.length, 0);
    const result = new Uint8Array(totalLen);
    let off = 0;
    for (const part of parts) {
      result.set(part, off);
      off += part.length;
    }
    return new Blob([result], { type: 'image/apng' });
  }

  // ==========================================
  // FEATURE: COLOR PALETTE PRESETS
  // ==========================================
  const PALETTE_PRESETS = {
    pico8: ['#000000','#1D2B53','#7E2553','#008751','#AB5236','#5F574F','#C2C3C7','#FFF1E8','#FF004D','#FFA300','#FFEC27','#00E436','#29ADFF','#83769C','#FF77A8','#FFCCAA'],
    gameboy: ['#0f380f','#306230','#8bac0f','#9bbc0f'],
    nes: ['#000000','#fcfcfc','#f8f8f8','#bcbcbc','#7c7c7c','#a4e4fc','#3cbcfc','#0078f8','#0000fc','#b8b8f8','#6888fc','#0058f8','#0000bc','#d8b8f8','#9878f8','#6844fc','#4428bc','#f8b8f8','#f878f8','#d800cc','#940084','#f8a4c0','#f85898','#e40058','#a80020','#f0d0b0','#f87858','#f83800','#a81000','#fce0a8','#fca044','#e45c10','#881400','#f8d878','#f8b800','#ac7c00','#503000','#d8f878','#b8f818','#00b800','#007800','#b8f8b8','#58d854','#00a800','#006800','#b8f8d8','#58f898','#00a844','#005800','#00fcfc','#00e8d8','#008888','#004058'],
    sweetie16: ['#1a1c2c','#5d275d','#b13e53','#ef7d57','#ffcd75','#a7f070','#38b764','#257179','#29366f','#3b5dc9','#41a6f6','#73eff7','#f4f4f4','#94b0c2','#566c86','#333c57'],
    endesga32: ['#be4a2f','#d77643','#ead4aa','#e4a672','#b86f50','#733e39','#3e2731','#a22633','#e43b44','#f77622','#feae34','#fee761','#63c74d','#3e8948','#265c42','#193c3e','#124e89','#0099db','#2ce8f5','#ffffff','#c0cbdc','#8b9bb4','#5a6988','#3a4466','#262b44','#181425','#ff0044','#68386c','#b55088','#f6757a','#e8b796','#c28569'],
    resurrect64: ['#2e222f','#3e3546','#625565','#966c6c','#ab947a','#694f62','#7f708a','#9babb2','#c7dcd0','#ffffff','#6e2727','#b33831','#ea4f36','#f57d4a','#ae2334','#e83b3b','#fb6b1d','#f79617','#f9c22b','#7a3045','#9e4539','#cd683d','#e6904e','#fbb954','#4c3e24','#676633','#a2a947','#d5e04b','#fbff86','#165a4c','#239063','#1ebc73','#91db69','#cddf6c','#313638','#374e4a','#547e64','#92a984','#b2ba90','#0b5e65','#0b8a8f','#0eaf9b','#30e1b9','#8ff8e2','#323353','#484a77','#4d65b4','#4d9be6','#8fd3ff','#45293f','#6b3e75','#905ea9','#a884f3','#eaaded','#753c54','#a24b6f','#cf657f','#ed8099','#831c5d','#c32454','#f04f78','#f68181','#fca790','#fdcbb0'],
    aap64: ['#060608','#141013','#3b1725','#73172d','#b4202a','#df3e23','#fa6a0a','#f9a31b','#ffd541','#fffc40','#d6f264','#9cdb43','#59c135','#14a02e','#089e05','#006f29','#115e33','#1e4a28','#15371f','#0e2818','#002413','#0e3230','#195037','#36705e','#5a9579','#87c2a3','#b4dbbc','#d1ead9','#e3eff0','#f1f6f0','#ffffff','#a6c8c5','#7eaaa7','#597e87','#4c6167','#364f55','#223b44','#17282e','#0e1b1a','#0a1211','#1a1e29','#27283e','#3e3958','#5c5279','#826b9b','#ab8ec0','#ceb0d9','#dccbe8','#f1e5f6','#efd6cf','#d6b5a9','#b89283','#906d5b','#705443','#4e3b2f','#36291c','#312b26','#414141','#666666','#939393','#b9b9b9','#d9d9d9','#f0f0f0'],
    '1bit': ['#000000','#ffffff']
  };

  function initPalettePresets() {
    const select = $('#palettePresetSelect');
    if (!select) return;
    select.addEventListener('change', (e) => {
      const preset = e.target.value;
      if (!preset || !PALETTE_PRESETS[preset]) return;
      const colors = PALETTE_PRESETS[preset];
      const container = $('#extractedPalette');
      if (!container) return;
      container.innerHTML = '';
      const grid = document.createElement('div');
      grid.className = 'extracted-palette-grid';
      colors.forEach(hex => {
        const btn = document.createElement('button');
        btn.className = 'palette-swatch';
        btn.style.background = hex;
        btn.dataset.color = hex;
        btn.addEventListener('click', () => {
          state.pixelColor = hex;
          $('#pixelColor').value = hex;
        });
        grid.appendChild(btn);
      });
      container.appendChild(grid);
      showToast('Palette: ' + preset);
    });
  }

  // ==========================================
  // FEATURE: REFERENCE IMAGE OVERLAY
  // ==========================================
  function initRefOverlay() {
    const refBtn = $('#refOverlayBtn');
    if (refBtn) {
      refBtn.addEventListener('click', () => {
        $('#refOverlayPopup').classList.toggle('hidden');
      });
    }

    const loadBtn = $('#refOverlayLoad');
    const fileInput = $('#refOverlayFileInput');
    if (loadBtn && fileInput) {
      loadBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
          loadRefOverlayImage(e.target.files[0]);
        }
      });
    }

    const opacitySlider = $('#refOverlayOpacity');
    if (opacitySlider) {
      opacitySlider.addEventListener('input', (e) => {
        state.refOverlayOpacity = parseInt(e.target.value) / 100;
        const valSpan = $('#refOverlayOpacityVal');
        if (valSpan) valSpan.textContent = e.target.value + '%';
        renderRefOverlay();
      });
    }

    const toggle = $('#refOverlayToggle');
    if (toggle) {
      toggle.addEventListener('change', (e) => {
        state.refOverlayVisible = e.target.checked;
        renderRefOverlay();
      });
    }

    const removeBtn = $('#refOverlayRemove');
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        state.refOverlayImage = null;
        state.refOverlayVisible = false;
        const toggle2 = $('#refOverlayToggle');
        if (toggle2) toggle2.checked = false;
        removeRefOverlayCanvas();
        showToast('Reference overlay removed');
      });
    }
  }

  function loadRefOverlayImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        state.refOverlayImage = img;
        state.refOverlayVisible = true;
        const toggle = $('#refOverlayToggle');
        if (toggle) toggle.checked = true;
        renderRefOverlay();
        showToast('Reference overlay loaded');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderRefOverlay() {
    removeRefOverlayCanvas();
    if (!state.refOverlayVisible || !state.refOverlayImage) return;
    const container = $('#spriteSheet');
    if (!container) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'refOverlayCanvas';
    canvas.className = 'ref-overlay-image';
    canvas.width = state.sheetNaturalW || state.refOverlayImage.width;
    canvas.height = state.sheetNaturalH || state.refOverlayImage.height;
    canvas.style.opacity = state.refOverlayOpacity;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    const ctx = canvas.getContext('2d');
    ctx.drawImage(state.refOverlayImage, state.refOverlayX, state.refOverlayY,
      canvas.width, canvas.height);
    container.insertBefore(canvas, container.firstChild);
  }

  function removeRefOverlayCanvas() {
    const existing = $('#refOverlayCanvas');
    if (existing) existing.remove();
  }

  // ==========================================
  // FEATURE: SPRITE ORIGIN/PIVOT POINT
  // ==========================================
  function initPivotPoint() {
    const pivotBtn = $('#pivotBtn');
    if (pivotBtn) {
      pivotBtn.addEventListener('click', () => {
        $('#pivotPopup').classList.toggle('hidden');
      });
    }

    $$('.pivot-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.pivot-preset').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.pivotX = parseFloat(btn.dataset.px);
        state.pivotY = parseFloat(btn.dataset.py);
        renderPivotOnCanvas();
        showToast(`Pivot: ${state.pivotX}, ${state.pivotY}`);
      });
    });

    const showToggle = $('#pivotShowToggle');
    if (showToggle) {
      showToggle.addEventListener('change', (e) => {
        state.pivotVisible = e.target.checked;
        renderPivotOnCanvas();
      });
    }
  }

  function renderPivotOnCanvas() {
    // Remove existing pivot indicator
    const existing = document.querySelector('.pivot-crosshair');
    if (existing) existing.remove();
    if (!state.pivotVisible || !state.sheetLoaded) return;

    const container = $('#spriteSheet');
    if (!container) return;
    const fw = Math.round(state.sheetNaturalW / state.columns);
    const fh = Math.round(state.sheetNaturalH / state.rows);
    const col = (state.currentFrame - 1) % state.columns;
    const row = Math.floor((state.currentFrame - 1) / state.columns);

    // Calculate position relative to container
    const rect = container.getBoundingClientRect();
    const scaleX = rect.width / state.sheetNaturalW;
    const scaleY = rect.height / state.sheetNaturalH;

    const pivotDiv = document.createElement('div');
    pivotDiv.className = 'pivot-crosshair';
    pivotDiv.style.left = ((col * fw + state.pivotX * fw) * scaleX) + 'px';
    pivotDiv.style.top = ((row * fh + state.pivotY * fh) * scaleY) + 'px';
    container.appendChild(pivotDiv);
  }

  // ==========================================
  // FEATURE: CROP/TRIM TO CONTENT
  // ==========================================
  function initCropTrim() {
    const trimBtn = $('#trimBtn');
    if (trimBtn) {
      trimBtn.addEventListener('click', () => {
        $('#trimPopup').classList.toggle('hidden');
      });
    }
    const trimCancel = $('#trimCancel');
    if (trimCancel) trimCancel.addEventListener('click', () => $('#trimPopup').classList.add('hidden'));
    const trimApply = $('#trimApply');
    if (trimApply) {
      trimApply.addEventListener('click', () => {
        applyCropTrim();
        $('#trimPopup').classList.add('hidden');
      });
    }
  }

  function applyCropTrim() {
    if (!state.sheetImage) return;
    const fw = Math.round(state.sheetNaturalW / state.columns);
    const fh = Math.round(state.sheetNaturalH / state.rows);
    const padding = parseInt(($('#trimPadding') && $('#trimPadding').value) || '0');

    // Find bounding box across all frames
    let globalMinX = fw, globalMinY = fh, globalMaxX = 0, globalMaxY = 0;

    const tmpCanvas = document.createElement('canvas');
    tmpCanvas.width = state.sheetNaturalW;
    tmpCanvas.height = state.sheetNaturalH;
    const tmpCtx = tmpCanvas.getContext('2d');
    tmpCtx.drawImage(state.sheetImage, 0, 0);

    for (let fi = 0; fi < state.totalFrames; fi++) {
      const col = fi % state.columns;
      const row = Math.floor(fi / state.columns);
      const ox = col * fw;
      const oy = row * fh;
      const frameData = tmpCtx.getImageData(ox, oy, fw, fh);
      const data = frameData.data;

      for (let y = 0; y < fh; y++) {
        for (let x = 0; x < fw; x++) {
          const idx = (y * fw + x) * 4;
          if (data[idx + 3] > 0) {
            globalMinX = Math.min(globalMinX, x);
            globalMinY = Math.min(globalMinY, y);
            globalMaxX = Math.max(globalMaxX, x);
            globalMaxY = Math.max(globalMaxY, y);
          }
        }
      }
    }

    if (globalMaxX < globalMinX) { showToast('No content to trim'); return; }

    // Apply padding
    globalMinX = Math.max(0, globalMinX - padding);
    globalMinY = Math.max(0, globalMinY - padding);
    globalMaxX = Math.min(fw - 1, globalMaxX + padding);
    globalMaxY = Math.min(fh - 1, globalMaxY + padding);

    const newFW = globalMaxX - globalMinX + 1;
    const newFH = globalMaxY - globalMinY + 1;
    const newSheetW = newFW * state.columns;
    const newSheetH = newFH * state.rows;

    const newCanvas = document.createElement('canvas');
    newCanvas.width = newSheetW;
    newCanvas.height = newSheetH;
    const newCtx = newCanvas.getContext('2d');

    for (let fi = 0; fi < state.totalFrames; fi++) {
      const col = fi % state.columns;
      const row = Math.floor(fi / state.columns);
      const srcX = col * fw + globalMinX;
      const srcY = row * fh + globalMinY;
      const dstX = col * newFW;
      const dstY = row * newFH;
      newCtx.drawImage(state.sheetImage, srcX, srcY, newFW, newFH, dstX, dstY, newFW, newFH);
    }

    const img = new Image();
    img.onload = () => {
      state.sheetImage = img;
      state.sheetNaturalW = newSheetW;
      state.sheetNaturalH = newSheetH;
      state.frameWidth = newFW;
      state.frameHeight = newFH;
      updateSpinnerDisplay('frameWidth', newFW);
      updateSpinnerDisplay('frameHeight', newFH);
      $('#sheetDimensions').textContent = `${newSheetW}px × ${newSheetH}px`;
      renderSheet();
      drawGridOverlay();
      rebuildTimeline();
      updatePreview();
      cacheFrames();
      showToast(`Trimmed to ${newFW}×${newFH} per frame`);
    };
    img.src = newCanvas.toDataURL();
  }

  // ==========================================
  // NEW FEATURES V2: INIT ALL
  // ==========================================
  function initContextMenu() {
    const menu = $('#canvasContextMenu');
    const canvasArea = $('#canvasContent');
    if (!menu || !canvasArea) return;

    canvasArea.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (!state.sheetLoaded) return;
      // Position menu, keeping it on screen
      const x = Math.min(e.clientX, window.innerWidth - 175);
      const y = Math.min(e.clientY, window.innerHeight - 160);
      menu.style.left = x + 'px';
      menu.style.top = y + 'px';
      menu.style.display = 'block';
    });

    // Close on any click outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#canvasContextMenu')) {
        menu.style.display = 'none';
      }
    });
    document.addEventListener('contextmenu', (e) => {
      if (!e.target.closest('#canvasContent')) menu.style.display = 'none';
    });

    // Copy Frame
    $('#ctxCopyFrame')?.addEventListener('click', () => {
      const fc = getFrameCanvas(state.currentFrame);
      if (!fc) return;
      state.clipboardFrame = fc;
      showToast(`Frame ${state.currentFrame} copied`);
      menu.style.display = 'none';
    });

    // Paste Frame
    $('#ctxPasteFrame')?.addEventListener('click', () => {
      if (!state.clipboardFrame) { showToast('Nothing to paste — copy a frame first'); return; }
      const fw = Math.round(state.sheetNaturalW / state.columns);
      const fh = Math.round(state.sheetNaturalH / state.rows);
      const col = (state.currentFrame - 1) % state.columns;
      const row = Math.floor((state.currentFrame - 1) / state.columns);
      // Draw onto the source image (create a new composite image)
      const tmpCanvas = document.createElement('canvas');
      tmpCanvas.width = state.sheetNaturalW;
      tmpCanvas.height = state.sheetNaturalH;
      const tctx = tmpCanvas.getContext('2d');
      tctx.drawImage(state.sheetImage, 0, 0);
      tctx.drawImage(state.clipboardFrame, 0, 0, state.clipboardFrame.width, state.clipboardFrame.height, col * fw, row * fh, fw, fh);
      const newImg = new Image();
      newImg.onload = () => {
        state.sheetImage = newImg;
        renderSheet();
        drawGridOverlay();
        cacheFrames();
        rebuildTimeline();
        updatePreview();
        showToast(`Pasted to frame ${state.currentFrame}`);
      };
      newImg.src = tmpCanvas.toDataURL();
      menu.style.display = 'none';
    });

    // Duplicate to next frame
    $('#ctxDupFrameNext')?.addEventListener('click', () => {
      if (state.currentFrame >= state.totalFrames) { showToast('Already at last frame'); return; }
      const fc = getFrameCanvas(state.currentFrame);
      if (!fc) return;
      state.clipboardFrame = fc;
      const nextFrame = state.currentFrame + 1;
      const fw = Math.round(state.sheetNaturalW / state.columns);
      const fh = Math.round(state.sheetNaturalH / state.rows);
      const col = (nextFrame - 1) % state.columns;
      const row = Math.floor((nextFrame - 1) / state.columns);
      const tmpCanvas = document.createElement('canvas');
      tmpCanvas.width = state.sheetNaturalW;
      tmpCanvas.height = state.sheetNaturalH;
      const tctx = tmpCanvas.getContext('2d');
      tctx.drawImage(state.sheetImage, 0, 0);
      tctx.drawImage(fc, 0, 0, fc.width, fc.height, col * fw, row * fh, fw, fh);
      const newImg = new Image();
      newImg.onload = () => {
        state.sheetImage = newImg;
        renderSheet();
        drawGridOverlay();
        cacheFrames();
        rebuildTimeline();
        updatePreview();
        showToast(`Frame ${state.currentFrame} → ${nextFrame} duplicated`);
      };
      newImg.src = tmpCanvas.toDataURL();
      menu.style.display = 'none';
    });

    // Clear Frame
    $('#ctxClearFrame')?.addEventListener('click', () => {
      const fw = Math.round(state.sheetNaturalW / state.columns);
      const fh = Math.round(state.sheetNaturalH / state.rows);
      const col = (state.currentFrame - 1) % state.columns;
      const row = Math.floor((state.currentFrame - 1) / state.columns);
      const tmpCanvas = document.createElement('canvas');
      tmpCanvas.width = state.sheetNaturalW;
      tmpCanvas.height = state.sheetNaturalH;
      const tctx = tmpCanvas.getContext('2d');
      tctx.drawImage(state.sheetImage, 0, 0);
      tctx.clearRect(col * fw, row * fh, fw, fh);
      const newImg = new Image();
      newImg.onload = () => {
        state.sheetImage = newImg;
        renderSheet();
        drawGridOverlay();
        cacheFrames();
        rebuildTimeline();
        updatePreview();
        showToast(`Frame ${state.currentFrame} cleared`);
      };
      newImg.src = tmpCanvas.toDataURL();
      menu.style.display = 'none';
    });
  }


  // ==========================================
  // ANIMATION TEMPLATES DATA
  // ==========================================
  const ANIM_TEMPLATES = {
    humanoid: {
      label: 'Humanoid (Hero/NPC)',
      tags: [
        {name:'idle',   from:1,  to:4,  color:'#22c55e', direction:'forward'},
        {name:'walk',   from:5,  to:8,  color:'#3b82f6', direction:'forward'},
        {name:'run',    from:9,  to:12, color:'#f59e0b', direction:'forward'},
        {name:'attack', from:13, to:15, color:'#ef4444', direction:'forward'},
        {name:'death',  from:16, to:16, color:'#64748b', direction:'forward'},
      ],
      desc: 'idle(1-4), walk(5-8), run(9-12), attack(13-15), death(16)'
    },
    fighter: {
      label: 'Fighter / Brawler',
      tags: [
        {name:'idle',   from:1,  to:2,  color:'#22c55e', direction:'pingpong'},
        {name:'walk',   from:3,  to:6,  color:'#3b82f6', direction:'forward'},
        {name:'run',    from:7,  to:8,  color:'#f59e0b', direction:'forward'},
        {name:'punch',  from:9,  to:10, color:'#ef4444', direction:'forward'},
        {name:'kick',   from:11, to:12, color:'#dc2626', direction:'forward'},
        {name:'block',  from:13, to:14, color:'#64748b', direction:'pingpong'},
        {name:'hurt',   from:15, to:15, color:'#f97316', direction:'forward'},
        {name:'death',  from:16, to:16, color:'#475569', direction:'forward'},
      ],
      desc: 'idle(1-2), walk(3-6), run(7-8), punch(9-10), kick(11-12), block(13-14), hurt(15), death(16)'
    },
    mage: {
      label: 'Mage / Caster',
      tags: [
        {name:'idle',   from:1,  to:3,  color:'#8b5cf6', direction:'pingpong'},
        {name:'walk',   from:4,  to:6,  color:'#3b82f6', direction:'forward'},
        {name:'cast',   from:7,  to:12, color:'#a855f7', direction:'forward'},
        {name:'hurt',   from:13, to:14, color:'#f97316', direction:'forward'},
        {name:'death',  from:15, to:16, color:'#475569', direction:'forward'},
      ],
      desc: 'idle(1-3), walk(4-6), cast(7-12), hurt(13-14), death(15-16)'
    },
    archer: {
      label: 'Archer / Ranger',
      tags: [
        {name:'idle',   from:1,  to:3,  color:'#22c55e', direction:'pingpong'},
        {name:'walk',   from:4,  to:6,  color:'#3b82f6', direction:'forward'},
        {name:'aim',    from:7,  to:9,  color:'#f59e0b', direction:'forward'},
        {name:'fire',   from:10, to:12, color:'#ef4444', direction:'forward'},
        {name:'hurt',   from:13, to:14, color:'#f97316', direction:'forward'},
        {name:'death',  from:15, to:16, color:'#475569', direction:'forward'},
      ],
      desc: 'idle(1-3), walk(4-6), aim(7-9), fire(10-12), hurt(13-14), death(15-16)'
    },
    gunner: {
      label: 'Gunner / Shooter',
      tags: [
        {name:'idle',   from:1,  to:2,  color:'#22c55e', direction:'pingpong'},
        {name:'walk',   from:3,  to:6,  color:'#3b82f6', direction:'forward'},
        {name:'aim',    from:7,  to:8,  color:'#f59e0b', direction:'forward'},
        {name:'shoot',  from:9,  to:11, color:'#ef4444', direction:'forward'},
        {name:'reload', from:12, to:14, color:'#64748b', direction:'forward'},
        {name:'hurt',   from:15, to:15, color:'#f97316', direction:'forward'},
        {name:'death',  from:16, to:16, color:'#475569', direction:'forward'},
      ],
      desc: 'idle(1-2), walk(3-6), aim(7-8), shoot(9-11), reload(12-14), hurt(15), death(16)'
    },
    assassin: {
      label: 'Assassin / Rogue',
      tags: [
        {name:'idle',   from:1,  to:2,  color:'#475569', direction:'pingpong'},
        {name:'walk',   from:3,  to:6,  color:'#3b82f6', direction:'forward'},
        {name:'run',    from:7,  to:9,  color:'#f59e0b', direction:'forward'},
        {name:'stab',   from:10, to:12, color:'#ef4444', direction:'forward'},
        {name:'roll',   from:13, to:14, color:'#8b5cf6', direction:'forward'},
        {name:'hurt',   from:15, to:15, color:'#f97316', direction:'forward'},
        {name:'death',  from:16, to:16, color:'#0f172a', direction:'forward'},
      ],
      desc: 'idle(1-2), walk(3-6), run(7-9), stab(10-12), roll(13-14), hurt(15), death(16)'
    },
    creature: {
      label: 'Creature / Monster',
      tags: [
        {name:'idle',   from:1,  to:4,  color:'#22c55e', direction:'pingpong'},
        {name:'move',   from:5,  to:8,  color:'#84cc16', direction:'forward'},
        {name:'attack', from:9,  to:12, color:'#ef4444', direction:'forward'},
        {name:'hurt',   from:13, to:14, color:'#f97316', direction:'forward'},
        {name:'death',  from:15, to:16, color:'#64748b', direction:'forward'},
      ],
      desc: 'idle(1-4), move(5-8), attack(9-12), hurt(13-14), death(15-16)'
    },
    undead: {
      label: 'Undead (Zombie/Skeleton)',
      tags: [
        {name:'idle',    from:1,  to:3,  color:'#475569', direction:'pingpong'},
        {name:'walk',    from:4,  to:8,  color:'#64748b', direction:'forward'},
        {name:'attack',  from:9,  to:12, color:'#dc2626', direction:'forward'},
        {name:'hurt',    from:13, to:14, color:'#f97316', direction:'forward'},
        {name:'death',   from:15, to:16, color:'#1e293b', direction:'forward'},
      ],
      desc: 'idle(1-3), walk(4-8), attack(9-12), hurt(13-14), death(15-16)'
    },
    bat: {
      label: 'Bat / Flying Enemy',
      tags: [
        {name:'fly',     from:1,  to:4,  color:'#8b5cf6', direction:'forward'},
        {name:'dive',    from:5,  to:8,  color:'#7c3aed', direction:'forward'},
        {name:'attack',  from:9,  to:11, color:'#ef4444', direction:'forward'},
        {name:'hang',    from:12, to:14, color:'#64748b', direction:'pingpong'},
        {name:'hurt',    from:15, to:15, color:'#f97316', direction:'forward'},
        {name:'death',   from:16, to:16, color:'#475569', direction:'forward'},
      ],
      desc: 'fly(1-4), dive(5-8), attack(9-11), hang(12-14), hurt(15), death(16)'
    },
    spider: {
      label: 'Spider / Arthropod',
      tags: [
        {name:'walk',    from:1,  to:6,  color:'#374151', direction:'forward'},
        {name:'web',     from:7,  to:10, color:'#94a3b8', direction:'forward'},
        {name:'bite',    from:11, to:14, color:'#ef4444', direction:'forward'},
        {name:'death',   from:15, to:16, color:'#1e293b', direction:'forward'},
      ],
      desc: 'walk(1-6), attack_web(7-10), bite(11-14), death(15-16)'
    },
    dragon_ground: {
      label: 'Dragon (Ground)',
      tags: [
        {name:'idle',    from:1,  to:4,  color:'#16a34a', direction:'pingpong'},
        {name:'walk',    from:5,  to:7,  color:'#15803d', direction:'forward'},
        {name:'roar',    from:8,  to:9,  color:'#f59e0b', direction:'forward'},
        {name:'fire',    from:10, to:13, color:'#f97316', direction:'forward'},
        {name:'hurt',    from:14, to:15, color:'#ef4444', direction:'forward'},
        {name:'death',   from:16, to:16, color:'#64748b', direction:'forward'},
      ],
      desc: 'idle(1-4), walk(5-7), roar(8-9), fire_breath(10-13), hurt(14-15), death(16)'
    },
    dragon_flying: {
      label: 'Dragon (Flying)',
      tags: [
        {name:'idle_fly', from:1,  to:4,  color:'#0891b2', direction:'pingpong'},
        {name:'fly',      from:5,  to:8,  color:'#0e7490', direction:'forward'},
        {name:'dive',     from:9,  to:11, color:'#155e75', direction:'forward'},
        {name:'fire',     from:12, to:14, color:'#f97316', direction:'forward'},
        {name:'land',     from:15, to:16, color:'#64748b', direction:'forward'},
      ],
      desc: 'idle_fly(1-4), fly(5-8), dive(9-11), fire_breath(12-14), land(15-16)'
    },
    animal_horse: {
      label: 'Animal - Horse',
      tags: [
        {name:'idle',    from:1,  to:3,  color:'#92400e', direction:'pingpong'},
        {name:'walk',    from:4,  to:7,  color:'#78350f', direction:'forward'},
        {name:'trot',    from:8,  to:11, color:'#b45309', direction:'forward'},
        {name:'gallop',  from:12, to:14, color:'#d97706', direction:'forward'},
        {name:'rear',    from:15, to:16, color:'#f59e0b', direction:'forward'},
      ],
      desc: 'idle(1-3), walk(4-7), trot(8-11), gallop(12-14), rear(15-16)'
    },
    animal_dog: {
      label: 'Animal - Dog/Wolf',
      tags: [
        {name:'idle',    from:1,  to:3,  color:'#92400e', direction:'pingpong'},
        {name:'walk',    from:4,  to:7,  color:'#78350f', direction:'forward'},
        {name:'run',     from:8,  to:10, color:'#d97706', direction:'forward'},
        {name:'attack',  from:11, to:13, color:'#dc2626', direction:'forward'},
        {name:'hurt',    from:14, to:15, color:'#f97316', direction:'forward'},
        {name:'dead',    from:16, to:16, color:'#64748b', direction:'forward'},
      ],
      desc: 'idle(1-3), walk(4-7), run(8-10), attack(11-13), hurt(14-15), dead(16)'
    },
    animal_bird: {
      label: 'Animal - Bird',
      tags: [
        {name:'idle',    from:1,  to:3,  color:'#fbbf24', direction:'pingpong'},
        {name:'flap',    from:4,  to:7,  color:'#f59e0b', direction:'forward'},
        {name:'glide',   from:8,  to:10, color:'#d97706', direction:'forward'},
        {name:'peck',    from:11, to:13, color:'#ef4444', direction:'forward'},
        {name:'hop',     from:14, to:16, color:'#84cc16', direction:'forward'},
      ],
      desc: 'idle(1-3), flap(4-7), glide(8-10), peck(11-13), hop(14-16)'
    },
    animal_fish: {
      label: 'Animal - Fish/Sea',
      tags: [
        {name:'swim',    from:1,  to:4,  color:'#0ea5e9', direction:'forward'},
        {name:'swim_fast',from:5, to:8,  color:'#0284c7', direction:'forward'},
        {name:'turn',    from:9,  to:10, color:'#0369a1', direction:'forward'},
        {name:'attack',  from:11, to:13, color:'#ef4444', direction:'forward'},
        {name:'hurt',    from:14, to:15, color:'#f97316', direction:'forward'},
        {name:'death',   from:16, to:16, color:'#64748b', direction:'forward'},
      ],
      desc: 'swim(1-4), swim_fast(5-8), turn(9-10), attack(11-13), hurt(14-15), death(16)'
    },
    vehicle_ground: {
      label: 'Vehicle - Ground',
      tags: [
        {name:'idle',    from:1,  to:2,  color:'#64748b', direction:'pingpong'},
        {name:'drive',   from:3,  to:8,  color:'#3b82f6', direction:'forward'},
        {name:'turn_L',  from:9,  to:10, color:'#22c55e', direction:'forward'},
        {name:'turn_R',  from:11, to:12, color:'#f59e0b', direction:'forward'},
        {name:'brake',   from:13, to:14, color:'#ef4444', direction:'forward'},
        {name:'damaged', from:15, to:16, color:'#dc2626', direction:'forward'},
      ],
      desc: 'idle(1-2), drive(3-8), turn_L(9-10), turn_R(11-12), brake(13-14), damaged(15-16)'
    },
    vehicle_space: {
      label: 'Vehicle - Spaceship',
      tags: [
        {name:'idle',    from:1,  to:3,  color:'#64748b', direction:'pingpong'},
        {name:'thrust',  from:4,  to:8,  color:'#0ea5e9', direction:'forward'},
        {name:'boost',   from:9,  to:11, color:'#a855f7', direction:'forward'},
        {name:'shoot',   from:12, to:13, color:'#ef4444', direction:'forward'},
        {name:'damaged', from:14, to:15, color:'#f97316', direction:'forward'},
        {name:'explode', from:16, to:16, color:'#dc2626', direction:'forward'},
      ],
      desc: 'idle(1-3), thrust(4-8), boost(9-11), shoot(12-13), damaged(14-15), explode(16)'
    },
    vehicle_tank: {
      label: 'Vehicle - Tank',
      tags: [
        {name:'idle',    from:1,  to:2,  color:'#64748b', direction:'pingpong'},
        {name:'drive',   from:3,  to:8,  color:'#84cc16', direction:'forward'},
        {name:'turret',  from:9,  to:12, color:'#d97706', direction:'forward'},
        {name:'shoot',   from:13, to:14, color:'#ef4444', direction:'forward'},
        {name:'damaged', from:15, to:16, color:'#dc2626', direction:'forward'},
      ],
      desc: 'idle(1-2), drive(3-8), turret(9-12), shoot(13-14), damaged(15-16)'
    },
    fx_explosion: {
      label: 'FX - Explosion',
      tags: [
        {name:'buildup', from:1,  to:2,  color:'#f59e0b', direction:'forward'},
        {name:'flash',   from:3,  to:4,  color:'#fde047', direction:'forward'},
        {name:'blast',   from:5,  to:10, color:'#f97316', direction:'forward'},
        {name:'smoke',   from:11, to:14, color:'#94a3b8', direction:'forward'},
        {name:'settle',  from:15, to:16, color:'#64748b', direction:'forward'},
      ],
      desc: 'buildup(1-2), flash(3-4), blast(5-10), smoke(11-14), settle(15-16)'
    },
    fx_fire: {
      label: 'FX - Fire',
      tags: [
        {name:'start',   from:1,  to:3,  color:'#f59e0b', direction:'forward'},
        {name:'burn',    from:4,  to:12, color:'#f97316', direction:'forward'},
        {name:'low',     from:13, to:14, color:'#dc2626', direction:'forward'},
        {name:'ember',   from:15, to:16, color:'#92400e', direction:'forward'},
      ],
      desc: 'start(1-3), burn_cycle(4-12), low(13-14), ember(15-16)'
    },
    fx_magic: {
      label: 'FX - Magic Spell',
      tags: [
        {name:'charge',  from:1,  to:4,  color:'#8b5cf6', direction:'pingpong'},
        {name:'cast',    from:5,  to:8,  color:'#a855f7', direction:'forward'},
        {name:'impact',  from:9,  to:12, color:'#c084fc', direction:'forward'},
        {name:'fade',    from:13, to:16, color:'#7c3aed', direction:'forward'},
      ],
      desc: 'charge(1-4), cast(5-8), impact(9-12), fade(13-16)'
    },
    fx_water: {
      label: 'FX - Water Splash',
      tags: [
        {name:'drop',    from:1,  to:2,  color:'#0ea5e9', direction:'forward'},
        {name:'impact',  from:3,  to:6,  color:'#38bdf8', direction:'forward'},
        {name:'splash',  from:7,  to:12, color:'#7dd3fc', direction:'forward'},
        {name:'ripple',  from:13, to:16, color:'#bae6fd', direction:'forward'},
      ],
      desc: 'drop(1-2), impact(3-6), splash(7-12), ripple(13-16)'
    },
    fx_smoke: {
      label: 'FX - Smoke',
      tags: [
        {name:'puff',    from:1,  to:4,  color:'#94a3b8', direction:'forward'},
        {name:'billow',  from:5,  to:10, color:'#64748b', direction:'forward'},
        {name:'fade',    from:11, to:16, color:'#475569', direction:'forward'},
      ],
      desc: 'puff(1-4), billow(5-10), dissipate(11-16)'
    },
    fx_lightning: {
      label: 'FX - Lightning',
      tags: [
        {name:'charge',  from:1,  to:3,  color:'#fde047', direction:'forward'},
        {name:'strike',  from:4,  to:6,  color:'#fbbf24', direction:'forward'},
        {name:'glow',    from:7,  to:10, color:'#fef08a', direction:'forward'},
        {name:'fade',    from:11, to:16, color:'#d97706', direction:'forward'},
      ],
      desc: 'charge(1-3), strike(4-6), glow(7-10), fade(11-16)'
    },
    scenery_water: {
      label: 'Scenery - Water Surface',
      tags: [
        {name:'wave_A',  from:1,  to:8,  color:'#0ea5e9', direction:'forward'},
        {name:'wave_B',  from:9,  to:16, color:'#0284c7', direction:'forward'},
      ],
      desc: 'Endless 2-cycle wave animation: wave_A(1-8), wave_B(9-16)'
    },
    scenery_torch: {
      label: 'Scenery - Torch/Flame',
      tags: [
        {name:'flicker', from:1,  to:6,  color:'#f97316', direction:'forward'},
        {name:'low',     from:7,  to:10, color:'#dc2626', direction:'forward'},
        {name:'bright',  from:11, to:16, color:'#fbbf24', direction:'forward'},
      ],
      desc: 'flicker(1-6), low(7-10), bright(11-16)'
    },
    scenery_chest: {
      label: 'Scenery - Chest Open',
      tags: [
        {name:'closed',  from:1,  to:2,  color:'#92400e', direction:'forward'},
        {name:'opening', from:3,  to:8,  color:'#b45309', direction:'forward'},
        {name:'open',    from:9,  to:10, color:'#d97706', direction:'forward'},
        {name:'sparkle', from:11, to:14, color:'#fbbf24', direction:'forward'},
        {name:'glow',    from:15, to:16, color:'#fef08a', direction:'pingpong'},
      ],
      desc: 'closed(1-2), opening(3-8), open(9-10), sparkle(11-14), glow(15-16)'
    },
    scenery_windmill: {
      label: 'Scenery - Windmill',
      tags: [
        {name:'rotate',  from:1,  to:8,  color:'#84cc16', direction:'forward'},
        {name:'fast',    from:9,  to:14, color:'#22c55e', direction:'forward'},
        {name:'stop',    from:15, to:16, color:'#64748b', direction:'forward'},
      ],
      desc: 'rotate(1-8), fast(9-14), slow_stop(15-16)'
    },
    boss_large: {
      label: 'Boss - Large Enemy',
      tags: [
        {name:'enter',   from:1,  to:2,  color:'#dc2626', direction:'forward'},
        {name:'idle',    from:3,  to:4,  color:'#7c3aed', direction:'pingpong'},
        {name:'walk',    from:5,  to:7,  color:'#6d28d9', direction:'forward'},
        {name:'slam',    from:8,  to:10, color:'#ef4444', direction:'forward'},
        {name:'charge',  from:11, to:13, color:'#f97316', direction:'forward'},
        {name:'hurt',    from:14, to:14, color:'#fbbf24', direction:'forward'},
        {name:'death',   from:15, to:16, color:'#1e293b', direction:'forward'},
      ],
      desc: 'enter(1-2), idle(3-4), walk(5-7), slam(8-10), charge(11-13), hurt(14), death(15-16)'
    },
  };

  function getTemplateDesc(key) {
    const t = ANIM_TEMPLATES[key];
    if (!t) return 'Unknown template';
    return t.desc || t.tags.map(tag => `${tag.name}(${tag.from}-${tag.to})`).join(', ');
  }


  // ==========================================
  // FEATURE: ANIMATION TEMPLATES
  // ==========================================
  function initAnimTemplates() {
    const categorySelect = $('#templateCategory');
    const previewDiv = $('#templatePreview');
    const applyBtn = $('#templateApplyBtn');
    const previewTagsBtn = $('#templatePreviewTagsBtn');
    if (!categorySelect) return;

    function updateTemplatePreview() {
      const key = categorySelect.value;
      const t = ANIM_TEMPLATES[key];
      if (!t || !previewDiv) return;
      const tagLines = t.tags.map(tag =>
        `<span style="display:inline-block;background:${tag.color};border-radius:3px;padding:1px 6px;margin:2px;font-size:10px;color:#fff;font-weight:600">${tag.name} (${tag.from}–${tag.to})</span>`
      ).join('');
      previewDiv.innerHTML = `<div style="font-weight:600;color:#e2e8f0;margin-bottom:4px">${t.label}</div><div>${tagLines}</div><div style="margin-top:6px;color:#64748b;font-size:10px">${t.desc || ''}</div>`;
    }

    categorySelect.addEventListener('change', updateTemplatePreview);
    updateTemplatePreview();

    if (previewTagsBtn) {
      previewTagsBtn.addEventListener('click', () => {
        const key = categorySelect.value;
        const t = ANIM_TEMPLATES[key];
        if (!t) return;
        const clearFirst = document.getElementById('templateClearExisting')?.checked;
        if (clearFirst) state.animationTags = [];
        t.tags.forEach(tag => {
          const clamped = { ...tag, to: Math.min(tag.to, state.totalFrames) };
          if (clamped.from <= state.totalFrames) state.animationTags.push(clamped);
        });
        renderAnimationTags();
        showToast(`Preview: ${t.tags.length} tags shown`);
      });
    }

    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        const key = categorySelect.value;
        const t = ANIM_TEMPLATES[key];
        if (!t) return;

        const clearFirst = document.getElementById('templateClearExisting')?.checked;
        if (clearFirst) state.animationTags = [];

        let applied = 0;
        t.tags.forEach(tag => {
          const clamped = { ...tag, to: Math.min(tag.to, state.totalFrames) };
          if (clamped.from <= state.totalFrames) {
            state.animationTags.push(clamped);
            applied++;
          }
        });
        renderAnimationTags();

        // Also set up state machine nodes
        initSmFromTemplate(t);

        showToast(`✓ Applied "${t.label}" — ${applied} tags created`);
      });
    }
  }

  function initSmFromTemplate(template) {
    if (!template || !template.tags) return;
    state.smNodes = template.tags.map((tag, i) => ({
      id: i,
      name: tag.name,
      tag: tag.name,
      x: 40 + (i % 3) * 140,
      y: 40 + Math.floor(i / 3) * 90,
      color: tag.color,
      loop: tag.direction === 'pingpong' || ['idle','walk','run','fly','swim'].includes(tag.name),
    }));
    state.smTransitions = [];
    // Auto-connect common transitions
    const names = template.tags.map(t => t.name);
    const transitions = [
      ['idle', 'walk'], ['idle', 'run'], ['walk', 'run'], ['walk', 'idle'],
      ['run', 'idle'], ['run', 'jump'], ['jump', 'idle'], ['idle', 'attack'],
      ['attack', 'idle'], ['any', 'hurt'], ['hurt', 'idle'], ['any', 'death'],
      ['idle', 'fly'], ['fly', 'idle'], ['idle', 'drive'], ['drive', 'idle'],
    ];
    transitions.forEach(([from, to]) => {
      const fromIdx = names.indexOf(from);
      const toIdx = names.indexOf(to);
      if (fromIdx >= 0 && toIdx >= 0) {
        state.smTransitions.push({ from: fromIdx, to: toIdx, condition: `on_${to}` });
      }
    });
    renderStateMachineList();
  }

  // ==========================================
  // FEATURE: HITBOX / HURTBOX EDITOR
  // ==========================================
  function initHitboxEditor() {
    // Type selector buttons
    $$('.hitbox-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.hitbox-type-btn').forEach(b => {
          b.style.borderColor = '#374151';
          b.style.background = 'transparent';
        });
        const type = btn.dataset.hbtype;
        state.hitboxType = type;
        const colors = { attack: '#ef4444', hurt: '#3b82f6', push: '#22c55e' };
        btn.style.borderColor = colors[type];
        btn.style.background = colors[type] + '22';
        showToast('Hitbox type: ' + type);
      });
    });

    const visToggle = $('#hitboxVisible');
    if (visToggle) {
      visToggle.addEventListener('change', () => {
        state.hitboxVisible = visToggle.checked;
        renderHitboxOverlay();
      });
    }

    const copyBtn = $('#hitboxCopyNextBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const cur = state.currentFrame;
        const next = cur + 1;
        if (next > state.totalFrames) { showToast('No next frame'); return; }
        const boxes = state.hitboxes[cur] || [];
        state.hitboxes[next] = JSON.parse(JSON.stringify(boxes));
        showToast(`Copied ${boxes.length} boxes to frame ${next}`);
        renderHitboxList();
      });
    }

    const clearBtn = $('#hitboxClearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.hitboxes[state.currentFrame] = [];
        renderHitboxOverlay();
        renderHitboxList();
        showToast('Cleared hitboxes for frame ' + state.currentFrame);
      });
    }

    const clearAllBtn = $('#hitboxClearAllBtn');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', () => {
        state.hitboxes = {};
        renderHitboxOverlay();
        renderHitboxList();
        showToast('Cleared ALL hitboxes');
      });
    }

    // Create hitbox overlay canvas
    const canvasContent = $('#canvasContent');
    if (canvasContent) {
      let overlayCanvas = document.getElementById('hitboxOverlay');
      if (!overlayCanvas) {
        overlayCanvas = document.createElement('canvas');
        overlayCanvas.id = 'hitboxOverlay';
        overlayCanvas.style.cssText = 'position:absolute;top:0;left:0;pointer-events:none;z-index:15;';
        canvasContent.style.position = 'relative';
        canvasContent.appendChild(overlayCanvas);
      }
    }

    // Handle canvas drawing for hitboxes
    const cc = $('#canvasContent');
    if (!cc) return;

    let drawStart = null;
    cc.addEventListener('mousedown', (e) => {
      if (state.currentView !== 'hitbox') return;
      if (e.button !== 0) return;
      const rect = cc.getBoundingClientRect();
      const x = (e.clientX - rect.left - state.panX) / (state.zoom / 100);
      const y = (e.clientY - rect.top - state.panY) / (state.zoom / 100);
      drawStart = { x, y };
      state.hitboxDrawing = true;
    });

    cc.addEventListener('mousemove', (e) => {
      if (!state.hitboxDrawing || !drawStart || state.currentView !== 'hitbox') return;
      const rect = cc.getBoundingClientRect();
      const x = (e.clientX - rect.left - state.panX) / (state.zoom / 100);
      const y = (e.clientY - rect.top - state.panY) / (state.zoom / 100);
      renderHitboxOverlay({ preview: { x: Math.min(drawStart.x, x), y: Math.min(drawStart.y, y), w: Math.abs(x - drawStart.x), h: Math.abs(y - drawStart.y) } });
    });

    cc.addEventListener('mouseup', (e) => {
      if (!state.hitboxDrawing || !drawStart || state.currentView !== 'hitbox') return;
      state.hitboxDrawing = false;
      const rect = cc.getBoundingClientRect();
      const x = (e.clientX - rect.left - state.panX) / (state.zoom / 100);
      const y = (e.clientY - rect.top - state.panY) / (state.zoom / 100);
      const bx = Math.min(drawStart.x, x);
      const by = Math.min(drawStart.y, y);
      const bw = Math.abs(x - drawStart.x);
      const bh = Math.abs(y - drawStart.y);
      drawStart = null;
      if (bw < 3 || bh < 3) { renderHitboxOverlay(); return; }
      if (!state.hitboxes[state.currentFrame]) state.hitboxes[state.currentFrame] = [];
      state.hitboxes[state.currentFrame].push({ type: state.hitboxType, x: Math.round(bx), y: Math.round(by), w: Math.round(bw), h: Math.round(bh) });
      renderHitboxOverlay();
      renderHitboxList();
    });

    // Right-click to delete box
    cc.addEventListener('contextmenu', (e) => {
      if (state.currentView !== 'hitbox') return;
      e.preventDefault();
      const rect = cc.getBoundingClientRect();
      const mx = (e.clientX - rect.left - state.panX) / (state.zoom / 100);
      const my = (e.clientY - rect.top - state.panY) / (state.zoom / 100);
      const boxes = state.hitboxes[state.currentFrame] || [];
      const idx = boxes.findIndex(b => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h);
      if (idx >= 0) {
        boxes.splice(idx, 1);
        renderHitboxOverlay();
        renderHitboxList();
        showToast('Hitbox deleted');
      }
    });
  }

  function renderHitboxOverlay(opts) {
    const overlay = document.getElementById('hitboxOverlay');
    if (!overlay) return;
    const sheetEl = document.getElementById('spriteSheet');
    if (sheetEl) {
      overlay.width = sheetEl.offsetWidth || 400;
      overlay.height = sheetEl.offsetHeight || 300;
      overlay.style.width = overlay.width + 'px';
      overlay.style.height = overlay.height + 'px';
    }
    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    if (!state.hitboxVisible) return;

    const scale = state.zoom / 100;
    const fw = state.frameWidth || (state.sheetNaturalW / state.columns);
    const fh = state.frameHeight || (state.sheetNaturalH / state.rows);
    const col = (state.currentFrame - 1) % state.columns;
    const row = Math.floor((state.currentFrame - 1) / state.columns);
    const offsetX = state.panX + col * fw * scale;
    const offsetY = state.panY + row * fh * scale;

    const typeColors = { attack: '#ef4444', hurt: '#3b82f6', push: '#22c55e' };
    const boxes = state.hitboxes[state.currentFrame] || [];

    boxes.forEach(box => {
      const color = typeColors[box.type] || '#ffffff';
      ctx.strokeStyle = color;
      ctx.fillStyle = color + '33';
      ctx.lineWidth = 2;
      ctx.strokeRect(offsetX + box.x * scale, offsetY + box.y * scale, box.w * scale, box.h * scale);
      ctx.fillRect(offsetX + box.x * scale, offsetY + box.y * scale, box.w * scale, box.h * scale);
      // Label
      ctx.fillStyle = color;
      ctx.font = '10px monospace';
      ctx.fillText(box.type, offsetX + box.x * scale + 2, offsetY + box.y * scale + 12);
    });

    // Preview box while drawing
    if (opts && opts.preview) {
      const p = opts.preview;
      const color = typeColors[state.hitboxType] || '#ffffff';
      ctx.strokeStyle = color;
      ctx.fillStyle = color + '22';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(offsetX + p.x * scale, offsetY + p.y * scale, p.w * scale, p.h * scale);
      ctx.fillRect(offsetX + p.x * scale, offsetY + p.y * scale, p.w * scale, p.h * scale);
      ctx.setLineDash([]);
    }
  }

  function renderHitboxList() {
    const list = document.getElementById('hitboxList');
    if (!list) return;
    const boxes = state.hitboxes[state.currentFrame] || [];
    if (boxes.length === 0) {
      list.innerHTML = '<div style="color:#475569;font-size:11px">No boxes on frame ' + state.currentFrame + '</div>';
      return;
    }
    const typeColors = { attack: '#ef4444', hurt: '#3b82f6', push: '#22c55e' };
    list.innerHTML = boxes.map((b, i) =>
      `<div style="display:flex;align-items:center;gap:6px;padding:3px 0;border-bottom:1px solid #1e293b">
        <span style="color:${typeColors[b.type]};font-size:10px;font-weight:700;width:40px">${b.type}</span>
        <span style="color:#64748b;font-size:10px">${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}×${Math.round(b.h)}</span>
      </div>`
    ).join('');
  }

  // ==========================================
  // FEATURE: ANIMATION EVENTS
  // ==========================================
  function initAnimationEvents() {
    // Build event markers in timeline when buildTimeline runs
    // Hook into frame click to show event editor
    document.addEventListener('click', (e) => {
      const evtMarker = e.target.closest('.anim-evt-marker');
      if (!evtMarker) return;
      const frame = parseInt(evtMarker.dataset.frame);
      showEventEditor(frame, evtMarker);
    });

    // Event editor save
    const evtSaveBtn = document.getElementById('evtSaveBtn');
    if (evtSaveBtn) {
      evtSaveBtn.addEventListener('click', saveEventEdit);
    }
    const evtDeleteBtn = document.getElementById('evtDeleteBtn');
    if (evtDeleteBtn) {
      evtDeleteBtn.addEventListener('click', deleteEventEdit);
    }
    const evtCancelBtn = document.getElementById('evtCancelBtn');
    if (evtCancelBtn) {
      evtCancelBtn.addEventListener('click', () => {
        const popup = document.getElementById('evtEditorPopup');
        if (popup) popup.style.display = 'none';
      });
    }
  }

  function showEventEditor(frame, anchorEl) {
    let popup = document.getElementById('evtEditorPopup');
    if (!popup) {
      popup = document.createElement('div');
      popup.id = 'evtEditorPopup';
      popup.style.cssText = 'position:fixed;z-index:500;background:#1e293b;border:1px solid #7c3aed;border-radius:8px;padding:12px;width:220px;box-shadow:0 4px 20px rgba(0,0,0,0.5)';
      popup.innerHTML = `
        <div style="font-size:11px;font-weight:700;color:#a78bfa;margin-bottom:8px">Frame Event</div>
        <div style="display:flex;flex-direction:column;gap:6px;font-size:11px;color:#94a3b8">
          <label>Type: <select id="evtType" style="background:#0f172a;color:#e2e8f0;border:1px solid #374151;border-radius:4px;padding:2px;width:100%">
            <option value="sound">🔊 Sound</option>
            <option value="effect">✨ Effect</option>
            <option value="trigger">⚡ Trigger</option>
            <option value="damage">💥 Damage</option>
          </select></label>
          <label>Value: <input id="evtValue" type="text" placeholder="e.g. hit_sound, slash_fx" style="width:100%;box-sizing:border-box;background:#0f172a;color:#e2e8f0;border:1px solid #374151;border-radius:4px;padding:4px"></label>
          <div style="display:flex;gap:6px;margin-top:4px">
            <button class="btn btn-primary btn-sm" id="evtSaveBtn" style="flex:1">Save</button>
            <button class="btn btn-sm btn-outline" id="evtDeleteBtn" style="flex:1;color:#ef4444">Delete</button>
            <button class="btn btn-sm btn-outline" id="evtCancelBtn" style="flex:1">×</button>
          </div>
        </div>`;
      document.body.appendChild(popup);
      // Re-attach event listeners
      document.getElementById('evtSaveBtn').addEventListener('click', saveEventEdit);
      document.getElementById('evtDeleteBtn').addEventListener('click', deleteEventEdit);
      document.getElementById('evtCancelBtn').addEventListener('click', () => { popup.style.display = 'none'; });
    }

    popup._frame = frame;
    const existing = (state.animEvents[frame] || [])[0];
    if (existing) {
      document.getElementById('evtType').value = existing.type;
      document.getElementById('evtValue').value = existing.value;
    } else {
      document.getElementById('evtType').value = 'sound';
      document.getElementById('evtValue').value = '';
    }

    const rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: 400, top: 400 };
    popup.style.left = rect.left + 'px';
    popup.style.top = (rect.top - 170) + 'px';
    popup.style.display = 'block';
  }

  function saveEventEdit() {
    const popup = document.getElementById('evtEditorPopup');
    if (!popup) return;
    const frame = popup._frame;
    const type = document.getElementById('evtType')?.value || 'sound';
    const value = document.getElementById('evtValue')?.value || '';
    const typeColors = { sound: '#fbbf24', effect: '#22d3ee', trigger: '#f97316', damage: '#ef4444' };
    state.animEvents[frame] = [{ type, value, color: typeColors[type] }];
    popup.style.display = 'none';
    renderEventMarkers();
    showToast(`Event saved on frame ${frame}: ${type}:${value}`);
  }

  function deleteEventEdit() {
    const popup = document.getElementById('evtEditorPopup');
    if (!popup) return;
    const frame = popup._frame;
    delete state.animEvents[frame];
    popup.style.display = 'none';
    renderEventMarkers();
    showToast('Event deleted from frame ' + frame);
  }

  function renderEventMarkers() {
    // Add/update event marker dots in the timeline
    $$('.frame-cell').forEach(cell => {
      const frame = parseInt(cell.dataset.frame);
      let marker = cell.querySelector('.anim-evt-marker');
      const events = state.animEvents[frame];
      if (events && events.length > 0) {
        if (!marker) {
          marker = document.createElement('div');
          marker.className = 'anim-evt-marker';
          marker.dataset.frame = frame;
          marker.style.cssText = 'position:absolute;top:2px;right:2px;width:6px;height:6px;border-radius:50%;cursor:pointer;z-index:5';
          cell.style.position = 'relative';
          cell.appendChild(marker);
        }
        marker.style.background = events[0].color;
        marker.title = `${events[0].type}: ${events[0].value}`;
      } else if (marker) {
        marker.remove();
      }
    });
  }

  // ==========================================
  // FEATURE: MULTI-DIRECTION PREVIEW
  // ==========================================
  function initMultiDirPreview() {
    const toggleBtn = document.getElementById('multiDirBtn');
    const panel = document.getElementById('multiDirPanel');
    const closeBtn = document.getElementById('multiDirClose');
    const btn2 = document.getElementById('multiDir2Btn');
    const btn4 = document.getElementById('multiDir4Btn');
    const header = document.getElementById('multiDirHeader');

    if (!toggleBtn || !panel) return;

    toggleBtn.addEventListener('click', () => {
      state.multiDirActive = !state.multiDirActive;
      panel.style.display = state.multiDirActive ? 'block' : 'none';
      toggleBtn.classList.toggle('active', state.multiDirActive);
      if (state.multiDirActive) {
        startMultiDirPreview();
      } else {
        stopMultiDirPreview();
      }
    });

    if (closeBtn) closeBtn.addEventListener('click', () => {
      state.multiDirActive = false;
      panel.style.display = 'none';
      toggleBtn.classList.remove('active');
      stopMultiDirPreview();
    });

    if (btn2) btn2.addEventListener('click', () => {
      state.multiDirMode = 2;
      const p2 = document.getElementById('mdPane2');
      const p3 = document.getElementById('mdPane3');
      if (p2) p2.style.display = 'none';
      if (p3) p3.style.display = 'none';
      btn2.style.background = 'rgba(124,58,237,0.3)';
      btn2.style.borderColor = '#7c3aed';
      btn2.style.color = '#a78bfa';
      if (btn4) { btn4.style.background = '#1e293b'; btn4.style.borderColor = '#374151'; btn4.style.color = '#64748b'; }
    });

    if (btn4) btn4.addEventListener('click', () => {
      state.multiDirMode = 4;
      const p2 = document.getElementById('mdPane2');
      const p3 = document.getElementById('mdPane3');
      if (p2) p2.style.display = '';
      if (p3) p3.style.display = '';
      btn4.style.background = 'rgba(124,58,237,0.3)';
      btn4.style.borderColor = '#7c3aed';
      btn4.style.color = '#a78bfa';
      if (btn2) { btn2.style.background = '#1e293b'; btn2.style.borderColor = '#374151'; btn2.style.color = '#64748b'; }
    });

    // Make panel draggable
    if (header) {
      let mdDragging = false, mdDx = 0, mdDy = 0;
      header.addEventListener('mousedown', (e) => {
        mdDragging = true;
        const r = panel.getBoundingClientRect();
        mdDx = e.clientX - r.left;
        mdDy = e.clientY - r.top;
      });
      document.addEventListener('mousemove', (e) => {
        if (!mdDragging) return;
        panel.style.right = 'auto';
        panel.style.left = (e.clientX - mdDx) + 'px';
        panel.style.top = (e.clientY - mdDy) + 'px';
      });
      document.addEventListener('mouseup', () => { mdDragging = false; });
    }
  }

  function startMultiDirPreview() {
    stopMultiDirPreview();
    state.multiDirInterval = setInterval(tickMultiDir, 1000 / Math.max(1, state.fps));
  }

  function stopMultiDirPreview() {
    if (state.multiDirInterval) {
      clearInterval(state.multiDirInterval);
      state.multiDirInterval = null;
    }
  }

  function tickMultiDir() {
    if (!state.sheetLoaded || !state.multiDirActive) return;
    state.multiDirFrame = (state.multiDirFrame % state.activeFrames) + 1;
    renderMultiDirFrame(state.multiDirFrame);
  }

  function renderMultiDirFrame(frameNum) {
    const sheetImg = state.sheetImage;
    if (!sheetImg) return;
    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;
    const col = (frameNum - 1) % state.columns;
    const row = Math.floor((frameNum - 1) / state.columns);
    const sx = col * fw, sy = row * fh;

    $$('.dir-canvas').forEach(c => {
      const dir = parseInt(c.dataset.dir);
      if (dir >= state.multiDirMode) return;
      const ctx = c.getContext('2d');
      const cw = c.width, ch = c.height;
      ctx.clearRect(0, 0, cw, ch);
      ctx.save();
      const scaleX = (dir === 1) ? -1 : 1;
      const scaleY = (dir === 3) ? -1 : 1;
      ctx.translate(cw / 2, ch / 2);
      ctx.scale(scaleX, scaleY);
      if (dir === 2) ctx.rotate(-Math.PI / 2);
      ctx.drawImage(sheetImg, sx, sy, fw, fh, -cw / 2, -ch / 2, cw, ch);
      ctx.restore();
    });
  }

  // ==========================================
  // FEATURE: COLOR PALETTE SWAPPER
  // ==========================================
  function initPaletteSwapper() {
    const toggleBtn = document.getElementById('paletteSwapBtn');
    const panel = document.getElementById('paletteSwapPanel');
    const closeBtn = document.getElementById('paletteSwapClose');
    const header = document.getElementById('paletteSwapHeader');

    if (!toggleBtn || !panel) return;

    toggleBtn.addEventListener('click', () => {
      const visible = panel.style.display !== 'none' && panel.style.display !== '';
      panel.style.display = visible ? 'none' : 'block';
      if (!visible) extractPaletteColors();
    });

    if (closeBtn) closeBtn.addEventListener('click', () => { panel.style.display = 'none'; });

    // Make draggable
    if (header) {
      let psDragging = false, psDx = 0, psDy = 0;
      header.addEventListener('mousedown', (e) => {
        psDragging = true;
        const r = panel.getBoundingClientRect();
        psDx = e.clientX - r.left;
        psDy = e.clientY - r.top;
      });
      document.addEventListener('mousemove', (e) => {
        if (!psDragging) return;
        panel.style.right = 'auto';
        panel.style.left = (e.clientX - psDx) + 'px';
        panel.style.top = (e.clientY - psDy) + 'px';
      });
      document.addEventListener('mouseup', () => { psDragging = false; });
    }

    const extractBtn = document.getElementById('swapExtractBtn');
    if (extractBtn) extractBtn.addEventListener('click', extractPaletteColors);

    const clearBtn = document.getElementById('swapClearBtn');
    if (clearBtn) clearBtn.addEventListener('click', () => {
      state.paletteSwaps = [];
      renderSwapList();
      showToast('Swaps cleared');
    });

    const addBtn = document.getElementById('swapAddBtn');
    if (addBtn) addBtn.addEventListener('click', () => {
      const toColor = document.getElementById('swapToColor')?.value;
      if (!state.swapFromColor) return;
      // Remove duplicate from color
      state.paletteSwaps = state.paletteSwaps.filter(s => s.from !== state.swapFromColor);
      state.paletteSwaps.push({ from: state.swapFromColor, to: toColor });
      document.getElementById('swapEditRow').style.display = 'none';
      state.swapFromColor = null;
      renderSwapList();
      showToast('Swap added');
    });

    const cancelBtn = document.getElementById('swapCancelBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', () => {
      document.getElementById('swapEditRow').style.display = 'none';
      state.swapFromColor = null;
    });

    const applyBtn = document.getElementById('swapApplyBtn');
    if (applyBtn) applyBtn.addEventListener('click', applyPaletteSwaps);

    const previewBtn = document.getElementById('swapPreviewBtn');
    if (previewBtn) previewBtn.addEventListener('click', () => {
      showToast('Preview: swaps reflected in live preview');
    });

    $$('.swap-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.preset;
        applySwapPreset(preset);
      });
    });
  }

  function extractPaletteColors() {
    if (!state.sheetLoaded || !state.sheetImage) {
      showToast('No sprite sheet loaded');
      return;
    }
    const tmpCanvas = document.createElement('canvas');
    tmpCanvas.width = state.sheetNaturalW;
    tmpCanvas.height = state.sheetNaturalH;
    const ctx = tmpCanvas.getContext('2d');
    ctx.drawImage(state.sheetImage, 0, 0);
    const imageData = ctx.getImageData(0, 0, tmpCanvas.width, tmpCanvas.height);
    const data = imageData.data;
    const colorCounts = {};
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 50) continue; // skip transparent
      const hex = '#' + [data[i], data[i+1], data[i+2]].map(v => v.toString(16).padStart(2, '0')).join('');
      colorCounts[hex] = (colorCounts[hex] || 0) + 1;
    }
    // Get top 24 colors by frequency
    state.extractedColors = Object.entries(colorCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 24)
      .map(([hex]) => hex);
    renderSwatchGrid();
    showToast('Extracted ' + state.extractedColors.length + ' colors');
  }

  function renderSwatchGrid() {
    const grid = document.getElementById('extractedSwatchGrid');
    if (!grid) return;
    grid.innerHTML = state.extractedColors.map(color =>
      `<div class="palette-swatch" data-color="${color}" style="width:24px;height:24px;background:${color};border-radius:3px;cursor:pointer;border:2px solid transparent" title="${color}"></div>`
    ).join('');
    $$('.palette-swatch').forEach(swatch => {
      swatch.addEventListener('click', () => {
        state.swapFromColor = swatch.dataset.color;
        document.getElementById('swapFromColor').textContent = state.swapFromColor;
        document.getElementById('swapToColor').value = state.swapFromColor;
        document.getElementById('swapEditRow').style.display = 'block';
      });
    });
  }

  function renderSwapList() {
    const area = document.getElementById('swapListArea');
    if (!area) return;
    if (state.paletteSwaps.length === 0) {
      area.innerHTML = '<div style="color:#475569;font-size:10px">No swaps defined</div>';
      return;
    }
    area.innerHTML = state.paletteSwaps.map((s, i) =>
      `<div style="display:flex;align-items:center;gap:4px;padding:3px 0;border-bottom:1px solid #1e293b">
        <div style="width:16px;height:16px;background:${s.from};border-radius:2px;border:1px solid #374151"></div>
        <span style="color:#64748b;font-size:10px">→</span>
        <div style="width:16px;height:16px;background:${s.to};border-radius:2px;border:1px solid #374151"></div>
        <span style="color:#94a3b8;font-size:10px;flex:1">${s.from}</span>
        <button onclick="removePaletteSwap(${i})" style="background:none;border:none;color:#ef4444;cursor:pointer;font-size:10px;padding:0">×</button>
      </div>`
    ).join('');
  }

  window.removePaletteSwap = function(idx) {
    state.paletteSwaps.splice(idx, 1);
    renderSwapList();
  };

  function applyPaletteSwaps() {
    if (!state.sheetLoaded || state.paletteSwaps.length === 0) {
      showToast('No swaps to apply');
      return;
    }
    // Apply to the sheet canvas
    const sheetCanvas = document.getElementById('sheetCanvas');
    if (!sheetCanvas) return;
    const ctx = sheetCanvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, sheetCanvas.width, sheetCanvas.height);
    const data = imageData.data;

    // Build swap map
    const swapMap = {};
    state.paletteSwaps.forEach(s => {
      const fr = parseInt(s.from.slice(1, 3), 16);
      const fg = parseInt(s.from.slice(3, 5), 16);
      const fb = parseInt(s.from.slice(5, 7), 16);
      const tr = parseInt(s.to.slice(1, 3), 16);
      const tg = parseInt(s.to.slice(3, 5), 16);
      const tb = parseInt(s.to.slice(5, 7), 16);
      swapMap[`${fr},${fg},${fb}`] = [tr, tg, tb];
    });

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 50) continue;
      const key = `${data[i]},${data[i+1]},${data[i+2]}`;
      const swap = swapMap[key];
      if (swap) {
        data[i] = swap[0];
        data[i+1] = swap[1];
        data[i+2] = swap[2];
      }
    }

    ctx.putImageData(imageData, 0, 0);
    // Update state.sheetImage reference
    const newImg = new Image();
    newImg.onload = () => {
      state.sheetImage = newImg;
      renderSheet();
    };
    newImg.src = sheetCanvas.toDataURL();

    showToast('✓ Applied ' + state.paletteSwaps.length + ' color swaps');
  }

  function applySwapPreset(preset) {
    if (!state.sheetLoaded) { showToast('Load a sprite first'); return; }
    extractPaletteColors();
    const presets = {
      redteam: { satBoost: true, hueShift: 0, desc: 'Red Team' },
      blueteam: { satBoost: true, hueShift: 200, desc: 'Blue Team' },
      gold: { satBoost: true, hueShift: 45, desc: 'Gold variant' },
    };
    const p = presets[preset];
    if (!p) return;
    showToast(`Preset "${p.desc}" — use manual swaps for precise control`);
  }

  // ==========================================
  // FEATURE: ANIMATION STATE MACHINE
  // ==========================================
  function initStateMachinePanel() {
    const autoGenBtn = document.getElementById('smAutoGenBtn');
    const exportBtn = document.getElementById('smExportBtn');
    const addStateBtn = document.getElementById('smAddStateBtn');

    if (autoGenBtn) {
      autoGenBtn.addEventListener('click', () => {
        // Generate states from existing animation tags
        state.smNodes = state.animationTags.map((tag, i) => ({
          id: i,
          name: tag.name,
          tag: tag.name,
          x: 40 + (i % 3) * 150,
          y: 40 + Math.floor(i / 3) * 100,
          color: tag.color,
          loop: ['idle', 'walk', 'run', 'fly', 'swim', 'drive', 'flap'].includes(tag.name.toLowerCase()),
        }));
        state.smTransitions = [];
        // Auto-add common transitions
        const byName = {};
        state.smNodes.forEach(n => { byName[n.name.toLowerCase()] = n.id; });
        const commonTrans = [
          ['idle','walk'], ['idle','run'], ['walk','run'], ['run','idle'], ['walk','idle'],
          ['idle','attack'], ['idle','shoot'], ['idle','cast'], ['idle','jump'],
          ['attack','idle'], ['shoot','idle'], ['cast','idle'], ['jump','idle'],
        ];
        commonTrans.forEach(([f, t]) => {
          if (byName[f] !== undefined && byName[t] !== undefined) {
            state.smTransitions.push({ from: byName[f], to: byName[t], condition: `is_${t}` });
          }
        });
        // Add hurt/death from any state
        if (byName.hurt !== undefined) {
          state.smNodes.forEach(n => {
            if (n.name !== 'hurt' && n.name !== 'death') {
              state.smTransitions.push({ from: n.id, to: byName.hurt, condition: 'on_hit' });
            }
          });
        }
        if (byName.death !== undefined) {
          state.smNodes.forEach(n => {
            if (n.name !== 'death') {
              state.smTransitions.push({ from: n.id, to: byName.death, condition: 'on_death' });
            }
          });
        }
        renderStateMachineList();
        showToast(`State machine: ${state.smNodes.length} states, ${state.smTransitions.length} transitions`);
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const data = {
          states: state.smNodes.map(n => ({
            id: n.id,
            name: n.name,
            animation: n.tag,
            loop: n.loop,
          })),
          transitions: state.smTransitions.map(t => ({
            from: state.smNodes[t.from]?.name,
            to: state.smNodes[t.to]?.name,
            condition: t.condition,
          })),
          meta: { generated_by: 'SpriteStudio', version: '2.0' }
        };
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'state_machine.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast('State machine exported as JSON');
      });
    }

    if (addStateBtn) {
      addStateBtn.addEventListener('click', () => {
        const name = prompt('State name:');
        if (!name) return;
        const tag = state.animationTags.find(t => t.name.toLowerCase() === name.toLowerCase());
        state.smNodes.push({
          id: state.smNodes.length,
          name,
          tag: tag ? tag.name : '',
          x: 40 + (state.smNodes.length % 3) * 150,
          y: 40 + Math.floor(state.smNodes.length / 3) * 100,
          color: '#7c3aed',
          loop: false,
        });
        renderStateMachineList();
      });
    }

    renderStateMachineList();
  }

  function renderStateMachineList() {
    const list = document.getElementById('smStateList');
    const transList = document.getElementById('smTransList');
    if (!list) return;

    if (state.smNodes.length === 0) {
      list.innerHTML = '<div style="color:#475569;font-size:11px;padding:4px">No states. Click Auto-Generate.</div>';
    } else {
      list.innerHTML = state.smNodes.map(n =>
        `<div style="display:flex;align-items:center;gap:6px;padding:4px;background:#0f172a;border-radius:4px;border-left:3px solid ${n.color}">
          <span style="color:#e2e8f0;font-size:11px;font-weight:600;flex:1">${n.name}</span>
          <span style="color:#64748b;font-size:10px">${n.loop ? '↺' : '→'}</span>
          <span style="color:#64748b;font-size:10px">${n.tag || 'no tag'}</span>
        </div>`
      ).join('');
    }

    if (transList) {
      if (state.smTransitions.length === 0) {
        transList.innerHTML = '<div style="color:#475569;font-size:11px">No transitions</div>';
      } else {
        transList.innerHTML = state.smTransitions.slice(0, 8).map(t => {
          const fromNode = state.smNodes[t.from];
          const toNode = state.smNodes[t.to];
          return `<div style="color:#94a3b8;padding:2px 0;border-bottom:1px solid #1e293b">
            <span style="color:#e2e8f0">${fromNode?.name || '?'}</span>
            <span style="color:#64748b"> → </span>
            <span style="color:#a78bfa">${toNode?.name || '?'}</span>
            <span style="color:#475569;font-size:10px"> [${t.condition}]</span>
          </div>`;
        }).join('') + (state.smTransitions.length > 8 ? `<div style="color:#475569;font-size:10px">+${state.smTransitions.length - 8} more...</div>` : '');
      }
    }
  }

  // ==========================================
  // FEATURE: TILEMAP BUILDER
  // ==========================================
  function initTilemapBuilder() {
    // Initialize default layer
    if (state.tilemapLayers.length === 0) {
      state.tilemapLayers = [
        { name: 'Background', visible: true, grid: [], color: '#1e40af' },
        { name: 'Foreground', visible: true, grid: [], color: '#15803d' },
        { name: 'Collision', visible: false, grid: [], color: '#b91c1c' },
      ];
      state.tilemapLayers.forEach(l => {
        l.grid = createEmptyGrid(state.tilemapRows, state.tilemapCols);
      });
    }

    const closeBtn = document.getElementById('tilemapCloseBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        const view = document.getElementById('tilemapView');
        if (view) { view.style.display = 'none'; view.classList.add('hidden'); }
        switchView('ai');
      });
    }

    // Tool selection
    $$('.tm-tool-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.tm-tool-btn').forEach(b => {
          b.style.background = '#1e293b';
          b.style.borderColor = '#374151';
          b.style.color = '#94a3b8';
        });
        state.tilemapTool = btn.dataset.tmtool;
        btn.style.background = 'rgba(124,58,237,0.3)';
        btn.style.borderColor = '#7c3aed';
        btn.style.color = '#a78bfa';
      });
    });

    const resizeBtn = document.getElementById('tmResizeBtn');
    if (resizeBtn) {
      resizeBtn.addEventListener('click', () => {
        const cols = parseInt(document.getElementById('tmCols').value) || 20;
        const rows = parseInt(document.getElementById('tmRows').value) || 15;
        const cellSize = parseInt(document.getElementById('tmCellSize').value) || 32;
        state.tilemapCols = cols;
        state.tilemapRows = rows;
        state.tilemapCellSize = cellSize;
        state.tilemapLayers.forEach(l => { l.grid = createEmptyGrid(rows, cols); });
        renderTilemapPalette();
        drawTilemap();
        showToast(`Grid resized: ${cols}×${rows}, cell ${cellSize}px`);
      });
    }

    const addLayerBtn = document.getElementById('tmAddLayerBtn');
    if (addLayerBtn) {
      addLayerBtn.addEventListener('click', () => {
        const name = prompt('Layer name:') || ('Layer ' + (state.tilemapLayers.length + 1));
        state.tilemapLayers.push({ name, visible: true, grid: createEmptyGrid(state.tilemapRows, state.tilemapCols), color: '#7c3aed' });
        renderTilemapLayerList();
        showToast('Layer added: ' + name);
      });
    }

    const showGridToggle = document.getElementById('tmShowGrid');
    if (showGridToggle) showGridToggle.addEventListener('change', drawTilemap);

    const showCollisionToggle = document.getElementById('tmShowCollision');
    if (showCollisionToggle) showCollisionToggle.addEventListener('change', drawTilemap);

    const clearBtn = document.getElementById('tmClearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.tilemapLayers[state.tilemapActiveLay].grid = createEmptyGrid(state.tilemapRows, state.tilemapCols);
        drawTilemap();
        showToast('Layer cleared');
      });
    }

    const exportPngBtn = document.getElementById('tmExportPngBtn');
    if (exportPngBtn) {
      exportPngBtn.addEventListener('click', exportTilemapPng);
    }

    const exportJsonBtn = document.getElementById('tmExportJsonBtn');
    if (exportJsonBtn) {
      exportJsonBtn.addEventListener('click', exportTilemapJson);
    }

    const undoBtn = document.getElementById('tmUndoBtn');
    if (undoBtn) undoBtn.addEventListener('click', tilemapUndo);

    const redoBtn = document.getElementById('tmRedoBtn');
    if (redoBtn) redoBtn.addEventListener('click', tilemapRedo);

    // Canvas interaction
    const canvas = document.getElementById('tilemapCanvas');
    if (canvas) {
      canvas.addEventListener('mousedown', tilemapMouseDown);
      canvas.addEventListener('mousemove', tilemapMouseMove);
      canvas.addEventListener('mouseup', tilemapMouseUp);
      canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); });
    }

    renderTilemapLayerList();
  }

  function createEmptyGrid(rows, cols) {
    return Array.from({ length: rows }, () => new Array(cols).fill(-1));
  }

  function renderTilemapPalette() {
    const palette = document.getElementById('tilemapPalette');
    if (!palette) return;
    palette.innerHTML = '';
    if (!state.sheetLoaded || !state.sheetImage) {
      palette.innerHTML = '<div style="color:#475569;font-size:10px;padding:4px">Load a sprite sheet first</div>';
      return;
    }
    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;
    const thumbSize = 36;
    for (let i = 0; i < state.totalFrames; i++) {
      const c = document.createElement('canvas');
      c.width = thumbSize;
      c.height = thumbSize;
      c.style.cssText = `cursor:pointer;border:2px solid ${i === state.tilemapSelectedTile ? '#7c3aed' : '#374151'};border-radius:3px;image-rendering:pixelated`;
      const ctx = c.getContext('2d');
      const col = i % state.columns;
      const row = Math.floor(i / state.columns);
      ctx.drawImage(state.sheetImage, col * fw, row * fh, fw, fh, 0, 0, thumbSize, thumbSize);
      c.dataset.tile = i;
      c.title = `Frame ${i + 1}`;
      c.addEventListener('click', () => {
        state.tilemapSelectedTile = parseInt(c.dataset.tile);
        $$('#tilemapPalette canvas').forEach(el => {
          el.style.borderColor = el === c ? '#7c3aed' : '#374151';
        });
      });
      palette.appendChild(c);
    }
  }

  function renderTilemapLayerList() {
    const list = document.getElementById('tilemapLayerList');
    if (!list) return;
    list.innerHTML = state.tilemapLayers.map((layer, i) =>
      `<div style="display:flex;align-items:center;gap:6px;padding:4px;border-radius:4px;background:${i === state.tilemapActiveLay ? 'rgba(124,58,237,0.2)' : 'transparent'};cursor:pointer" data-layidx="${i}">
        <div style="width:10px;height:10px;background:${layer.color};border-radius:2px"></div>
        <span style="font-size:11px;color:#e2e8f0;flex:1">${layer.name}</span>
        <span style="cursor:pointer;font-size:12px;color:${layer.visible ? '#94a3b8' : '#374151'}" data-layvis="${i}">${layer.visible ? '👁' : '—'}</span>
      </div>`
    ).join('');
    list.querySelectorAll('[data-layidx]').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.dataset.layvis !== undefined) return;
        state.tilemapActiveLay = parseInt(el.dataset.layidx);
        renderTilemapLayerList();
      });
    });
    list.querySelectorAll('[data-layvis]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.dataset.layvis);
        state.tilemapLayers[idx].visible = !state.tilemapLayers[idx].visible;
        renderTilemapLayerList();
        drawTilemap();
      });
    });
  }

  function tilemapMouseDown(e) {
    state.tilemapMouseDown = true;
    applyTilemapTool(e);
  }

  function tilemapMouseMove(e) {
    if (!state.tilemapMouseDown) return;
    applyTilemapTool(e);
  }

  function tilemapMouseUp() {
    if (state.tilemapMouseDown) {
      // Push undo
      state.tilemapUndoStack.push(JSON.stringify(state.tilemapLayers.map(l => l.grid)));
      if (state.tilemapUndoStack.length > 20) state.tilemapUndoStack.shift();
      state.tilemapRedoStack = [];
    }
    state.tilemapMouseDown = false;
  }

  function getTilemapCell(e) {
    const canvas = document.getElementById('tilemapCanvas');
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left - state.tilemapPanX) / state.tilemapZoom;
    const y = (e.clientY - rect.top - state.tilemapPanY) / state.tilemapZoom;
    const col = Math.floor(x / state.tilemapCellSize);
    const row = Math.floor(y / state.tilemapCellSize);
    if (col < 0 || row < 0 || col >= state.tilemapCols || row >= state.tilemapRows) return null;
    return { col, row };
  }

  function applyTilemapTool(e) {
    const cell = getTilemapCell(e);
    if (!cell) return;
    const layer = state.tilemapLayers[state.tilemapActiveLay];
    if (!layer || !layer.grid[cell.row]) return;

    if (state.tilemapTool === 'paint') {
      const isRightClick = e.buttons === 2;
      layer.grid[cell.row][cell.col] = isRightClick ? -1 : state.tilemapSelectedTile;
    } else if (state.tilemapTool === 'erase') {
      layer.grid[cell.row][cell.col] = -1;
    } else if (state.tilemapTool === 'fill') {
      tilemapFloodFill(layer, cell.row, cell.col, layer.grid[cell.row][cell.col], state.tilemapSelectedTile);
    }
    drawTilemap();
  }

  function tilemapFloodFill(layer, row, col, oldTile, newTile) {
    if (oldTile === newTile) return;
    if (row < 0 || row >= state.tilemapRows || col < 0 || col >= state.tilemapCols) return;
    if (layer.grid[row][col] !== oldTile) return;
    layer.grid[row][col] = newTile;
    tilemapFloodFill(layer, row + 1, col, oldTile, newTile);
    tilemapFloodFill(layer, row - 1, col, oldTile, newTile);
    tilemapFloodFill(layer, row, col + 1, oldTile, newTile);
    tilemapFloodFill(layer, row, col - 1, oldTile, newTile);
  }

  function tilemapUndo() {
    if (state.tilemapUndoStack.length === 0) { showToast('Nothing to undo'); return; }
    state.tilemapRedoStack.push(JSON.stringify(state.tilemapLayers.map(l => l.grid)));
    const prev = JSON.parse(state.tilemapUndoStack.pop());
    state.tilemapLayers.forEach((l, i) => { if (prev[i]) l.grid = prev[i]; });
    drawTilemap();
  }

  function tilemapRedo() {
    if (state.tilemapRedoStack.length === 0) { showToast('Nothing to redo'); return; }
    state.tilemapUndoStack.push(JSON.stringify(state.tilemapLayers.map(l => l.grid)));
    const next = JSON.parse(state.tilemapRedoStack.pop());
    state.tilemapLayers.forEach((l, i) => { if (next[i]) l.grid = next[i]; });
    drawTilemap();
  }

  function drawTilemap() {
    const canvas = document.getElementById('tilemapCanvas');
    if (!canvas) return;
    const container = canvas.parentElement;
    if (!container) return;

    const totalW = state.tilemapCols * state.tilemapCellSize;
    const totalH = state.tilemapRows * state.tilemapCellSize;
    canvas.width = Math.max(container.offsetWidth || 800, totalW + 40);
    canvas.height = Math.max(container.offsetHeight || 600, totalH + 60);

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const px = state.tilemapPanX;
    const py = state.tilemapPanY + 50; // account for toolbar
    const cs = state.tilemapCellSize;
    const showGrid = document.getElementById('tmShowGrid')?.checked !== false;
    const showCollision = document.getElementById('tmShowCollision')?.checked;

    // Draw layers
    state.tilemapLayers.forEach((layer, li) => {
      if (!layer.visible) return;
      if (li === 2 && !showCollision) return; // collision layer hidden unless toggled
      layer.grid.forEach((rowArr, row) => {
        rowArr.forEach((tile, col) => {
          if (tile < 0) return;
          if (!state.sheetLoaded || !state.sheetImage) {
            // Draw colored placeholder
            ctx.fillStyle = `hsl(${tile * 30}, 60%, 40%)`;
            ctx.fillRect(px + col * cs, py + row * cs, cs, cs);
          } else {
            const fw = state.sheetNaturalW / state.columns;
            const fh = state.sheetNaturalH / state.rows;
            const tcol = tile % state.columns;
            const trow = Math.floor(tile / state.columns);
            ctx.drawImage(state.sheetImage, tcol * fw, trow * fh, fw, fh, px + col * cs, py + row * cs, cs, cs);
          }
          if (li === 2 && showCollision) {
            ctx.fillStyle = 'rgba(239,68,68,0.3)';
            ctx.fillRect(px + col * cs, py + row * cs, cs, cs);
          }
        });
      });
    });

    // Draw grid lines
    if (showGrid) {
      ctx.strokeStyle = 'rgba(100,116,139,0.3)';
      ctx.lineWidth = 0.5;
      for (let c = 0; c <= state.tilemapCols; c++) {
        ctx.beginPath();
        ctx.moveTo(px + c * cs, py);
        ctx.lineTo(px + c * cs, py + state.tilemapRows * cs);
        ctx.stroke();
      }
      for (let r = 0; r <= state.tilemapRows; r++) {
        ctx.beginPath();
        ctx.moveTo(px, py + r * cs);
        ctx.lineTo(px + state.tilemapCols * cs, py + r * cs);
        ctx.stroke();
      }
    }
  }

  function exportTilemapPng() {
    const canvas = document.getElementById('tilemapCanvas');
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'tilemap.png';
    a.click();
    showToast('Tilemap exported as PNG');
  }

  function exportTilemapJson() {
    const data = {
      meta: { cols: state.tilemapCols, rows: state.tilemapRows, cellSize: state.tilemapCellSize, tileSheet: 'sprite_sheet.png', tileW: Math.round(state.sheetNaturalW / state.columns), tileH: Math.round(state.sheetNaturalH / state.rows) },
      layers: state.tilemapLayers.map(l => ({ name: l.name, visible: l.visible, data: l.grid }))
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tilemap.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Tilemap exported as JSON');
  }

  // ==========================================
  // FEATURE: NORMAL MAP PREVIEW
  // ==========================================
  function initNormalMapPreview() {
    const toggleBtn = document.getElementById('normalMapBtn');
    const panel = document.getElementById('normalMapPanel');
    const closeBtn = document.getElementById('normalMapClose');
    const canvas = document.getElementById('normalMapCanvas');

    if (!toggleBtn || !panel) return;

    toggleBtn.addEventListener('click', () => {
      state.normalMapActive = !state.normalMapActive;
      panel.style.display = state.normalMapActive ? 'block' : 'none';
      toggleBtn.classList.toggle('active', state.normalMapActive);
      if (state.normalMapActive) renderNormalMap();
    });

    if (closeBtn) closeBtn.addEventListener('click', () => {
      state.normalMapActive = false;
      panel.style.display = 'none';
      toggleBtn.classList.remove('active');
    });

    // View mode buttons
    $$('.nm-view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.nm-view-btn').forEach(b => {
          b.style.background = '#1e293b';
          b.style.borderColor = '#374151';
          b.style.color = '#64748b';
        });
        state.normalMapView = btn.dataset.nmview;
        btn.style.background = 'rgba(8,145,178,0.2)';
        btn.style.borderColor = '#0891b2';
        btn.style.color = '#67e8f9';
        renderNormalMap();
      });
    });

    const ambientSlider = document.getElementById('normalMapAmbient');
    if (ambientSlider) {
      ambientSlider.addEventListener('input', () => {
        state.normalMapAmbient = parseInt(ambientSlider.value) / 100;
        renderNormalMap();
      });
    }

    if (canvas) {
      canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        state.normalMapLightX = (e.clientX - rect.left) / rect.width;
        state.normalMapLightY = (e.clientY - rect.top) / rect.height;
        renderNormalMap();
      });
    }
  }

  function renderNormalMap() {
    const canvas = document.getElementById('normalMapCanvas');
    if (!canvas || !state.sheetLoaded || !state.sheetImage) return;
    const ctx = canvas.getContext('2d');
    const cw = canvas.width, ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);

    // Get current frame
    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;
    const col = (state.currentFrame - 1) % state.columns;
    const row = Math.floor((state.currentFrame - 1) / state.columns);

    // Draw source frame
    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = fw;
    srcCanvas.height = fh;
    const srcCtx = srcCanvas.getContext('2d');
    srcCtx.drawImage(state.sheetImage, col * fw, row * fh, fw, fh, 0, 0, fw, fh);

    if (state.normalMapView === 'normal') {
      // Generate and show normal map
      const normalCanvas = generateNormalMap(srcCanvas);
      ctx.drawImage(normalCanvas, 0, 0, cw, ch);
    } else if (state.normalMapView === 'lit') {
      // Apply lighting using generated normals
      const litCanvas = applyNormalMapLighting(srcCanvas);
      ctx.drawImage(litCanvas, 0, 0, cw, ch);
    } else if (state.normalMapView === 'split') {
      // Left: original, Right: lit
      ctx.drawImage(srcCanvas, 0, 0, cw / 2, ch);
      const litCanvas = applyNormalMapLighting(srcCanvas);
      ctx.drawImage(litCanvas, cw / 2, 0, cw / 2, ch);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cw / 2, 0);
      ctx.lineTo(cw / 2, ch);
      ctx.stroke();
    }
  }

  function generateNormalMap(srcCanvas) {
    const w = srcCanvas.width, h = srcCanvas.height;
    const ctx = srcCanvas.getContext('2d');
    const src = ctx.getImageData(0, 0, w, h);
    const normalCanvas = document.createElement('canvas');
    normalCanvas.width = w;
    normalCanvas.height = h;
    const nCtx = normalCanvas.getContext('2d');
    const dst = nCtx.createImageData(w, h);

    // Sobel edge detection to derive normals
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const getAlpha = (px, py) => src.data[(py * w + px) * 4 + 3] / 255;
        const gx = (getAlpha(x+1,y-1) + 2*getAlpha(x+1,y) + getAlpha(x+1,y+1)) - (getAlpha(x-1,y-1) + 2*getAlpha(x-1,y) + getAlpha(x-1,y+1));
        const gy = (getAlpha(x-1,y+1) + 2*getAlpha(x,y+1) + getAlpha(x+1,y+1)) - (getAlpha(x-1,y-1) + 2*getAlpha(x,y-1) + getAlpha(x+1,y-1));
        const gz = 0.5;
        const len = Math.sqrt(gx*gx + gy*gy + gz*gz);
        const idx = (y * w + x) * 4;
        dst.data[idx]   = Math.round(((len > 0 ? gx/len : 0) * 0.5 + 0.5) * 255);
        dst.data[idx+1] = Math.round(((len > 0 ? -gy/len : 0) * 0.5 + 0.5) * 255);
        dst.data[idx+2] = Math.round(((len > 0 ? gz/len : 1) * 0.5 + 0.5) * 255);
        dst.data[idx+3] = src.data[idx+3];
      }
    }
    nCtx.putImageData(dst, 0, 0);
    return normalCanvas;
  }

  function applyNormalMapLighting(srcCanvas) {
    const w = srcCanvas.width, h = srcCanvas.height;
    const srcCtx = srcCanvas.getContext('2d');
    const srcData = srcCtx.getImageData(0, 0, w, h);
    const normalCanvas = generateNormalMap(srcCanvas);
    const nCtx = normalCanvas.getContext('2d');
    const nData = nCtx.getImageData(0, 0, w, h);

    const litCanvas = document.createElement('canvas');
    litCanvas.width = w; litCanvas.height = h;
    const litCtx = litCanvas.getContext('2d');
    const litData = litCtx.createImageData(w, h);

    const lightColor = document.getElementById('normalMapLightColor')?.value || '#ffffff';
    const lr = parseInt(lightColor.slice(1,3), 16) / 255;
    const lg = parseInt(lightColor.slice(3,5), 16) / 255;
    const lb = parseInt(lightColor.slice(5,7), 16) / 255;

    // Light direction from mouse position
    const lx = state.normalMapLightX * 2 - 1;
    const ly = state.normalMapLightY * 2 - 1;
    const lz = 1.0;
    const llen = Math.sqrt(lx*lx + ly*ly + lz*lz);
    const nlx = lx/llen, nly = ly/llen, nlz = lz/llen;
    const ambient = state.normalMapAmbient;

    for (let i = 0; i < srcData.data.length; i += 4) {
      const nx = (nData.data[i] / 255) * 2 - 1;
      const ny = (nData.data[i+1] / 255) * 2 - 1;
      const nz = (nData.data[i+2] / 255) * 2 - 1;
      const diff = Math.max(0, nx*nlx + ny*nly + nz*nlz);
      const light = ambient + (1 - ambient) * diff;
      litData.data[i]   = Math.min(255, srcData.data[i]   * light * lr + srcData.data[i]   * ambient);
      litData.data[i+1] = Math.min(255, srcData.data[i+1] * light * lg + srcData.data[i+1] * ambient);
      litData.data[i+2] = Math.min(255, srcData.data[i+2] * light * lb + srcData.data[i+2] * ambient);
      litData.data[i+3] = srcData.data[i+3];
    }
    litCtx.putImageData(litData, 0, 0);
    return litCanvas;
  }

  // ==========================================
  // FEATURE: ADVANCED EXPORTS
  // ==========================================
  function exportRPGMaker(fileName) {
    // RPG Maker MZ character sprite format: 4 directions x 3 frames = 48x48 per cell
    if (!state.sheetLoaded || !state.sheetImage) { showToast('No sprite loaded'); return; }
    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;
    // RPG Maker: 3 cols (walking frames) x 4 rows (directions: down, left, right, up)
    const outW = fw * 3;
    const outH = fh * 4;
    const rpgCanvas = document.createElement('canvas');
    rpgCanvas.width = outW;
    rpgCanvas.height = outH;
    const ctx = rpgCanvas.getContext('2d');

    const dirFrames = [
      // Down: frames 1, 2, 3 (or first 3 frames)
      [0, 1, 2],
      // Left: frames 4, 5, 6 (flip horizontally for now using same + flip)
      [4, 5, 6],
      // Right: frames 4, 5, 6 (original)
      [4, 5, 6],
      // Up: frames 7, 8, 9 or loop back
      [8, 9, 10],
    ];

    dirFrames.forEach((frames, dirRow) => {
      frames.forEach((frameIdx, frameCol) => {
        const fi = Math.min(frameIdx, state.totalFrames - 1);
        const col = fi % state.columns;
        const row = Math.floor(fi / state.columns);
        if (dirRow === 1) { // Left: flip
          ctx.save();
          ctx.translate(frameCol * fw + fw, dirRow * fh);
          ctx.scale(-1, 1);
          ctx.drawImage(state.sheetImage, col * fw, row * fh, fw, fh, 0, 0, fw, fh);
          ctx.restore();
        } else {
          ctx.drawImage(state.sheetImage, col * fw, row * fh, fw, fh, frameCol * fw, dirRow * fh, fw, fh);
        }
      });
    });

    const a = document.createElement('a');
    a.href = rpgCanvas.toDataURL('image/png');
    a.download = '$' + (fileName || 'character') + '.png';
    a.click();
    showToast('Exported RPG Maker character sheet!');
  }

  function exportAseprite(fileName) {
    // Aseprite-compatible JSON (same as generic but with tags array)
    const fw = Math.round(state.sheetNaturalW / state.columns);
    const fh = Math.round(state.sheetNaturalH / state.rows);
    const atlas = {
      frames: {},
      meta: {
        app: 'https://www.aseprite.org/',
        version: '1.2.40',
        image: fileName + '.png',
        format: 'RGBA8888',
        size: { w: state.sheetNaturalW, h: state.sheetNaturalH },
        scale: '1',
        frameTags: state.animationTags.map(tag => ({
          name: tag.name,
          from: tag.from - 1,
          to: tag.to - 1,
          direction: tag.direction || 'forward',
          color: tag.color || '#ffffff'
        })),
        layers: [{ name: 'Layer 1', opacity: 255, blendMode: 'normal' }],
      }
    };
    for (let i = 0; i < state.totalFrames; i++) {
      const c = i % state.columns;
      const r = Math.floor(i / state.columns);
      const dur = Math.round((state.frameDurations[i+1] || 1) * 1000 / state.fps);
      atlas.frames[`${fileName} ${String(i).padStart(4,'0')}`] = {
        frame: { x: c*fw, y: r*fh, w: fw, h: fh },
        rotated: false,
        trimmed: false,
        spriteSourceSize: { x: 0, y: 0, w: fw, h: fh },
        sourceSize: { w: fw, h: fh },
        duration: dur,
      };
    }
    const json = JSON.stringify(atlas, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName + '.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Aseprite-compatible JSON');
  }

  function initAdvancedExports() {
    // Add RPG Maker and Aseprite export options to JSON Atlas section
    // Hook into existing export system via atlas format buttons
    const atlasFormats = document.getElementById('jsonAtlasOptions');
    if (!atlasFormats) return;

    // Check if we already added the extra formats
    if (document.querySelector('.atlas-fmt-btn[data-format="rpgmaker"]')) return;

    const extraBtns = document.createElement('div');
    extraBtns.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;margin-top:4px';
    extraBtns.innerHTML = `
      <button class="atlas-fmt-btn" data-format="rpgmaker" style="padding:3px 6px;border-radius:4px;border:1px solid #374151;background:#1e293b;color:#94a3b8;font-size:10px;cursor:pointer">RPG Maker</button>
      <button class="atlas-fmt-btn" data-format="aseprite" style="padding:3px 6px;border-radius:4px;border:1px solid #374151;background:#1e293b;color:#94a3b8;font-size:10px;cursor:pointer">Aseprite</button>
      <button class="atlas-fmt-btn" data-format="libgdx" style="padding:3px 6px;border-radius:4px;border:1px solid #374151;background:#1e293b;color:#94a3b8;font-size:10px;cursor:pointer">LibGDX</button>
    `;
    atlasFormats.appendChild(extraBtns);

    // Handle new format buttons
    extraBtns.querySelectorAll('.atlas-fmt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.atlas-fmt-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.atlasFormat = btn.dataset.format;
      });
    });

    // Override export to handle new formats
    const originalExport = window._spriteStudioOriginalExport;
  }

  // ==========================================
  // INIT ALL NEW FEATURES (V3)
  // ==========================================
  function initNewFeaturesV3() {
    initAnimTemplates();
    initHitboxEditor();
    initAnimationEvents();
    initMultiDirPreview();
    initPaletteSwapper();
    initStateMachinePanel();
    initTilemapBuilder();
    initNormalMapPreview();
    initAdvancedExports();
    initRigEditor();
  }

  function initNewFeaturesV2() {
    initOutlineGenerator();
    initSpriteResize();
    initPalettePresets();
    initRefOverlay();
    initPivotPoint();
    initCropTrim();
    initCheckerboard();
    initContextMenu();
  }


  // ==========================================
  // INITIALIZATION
  // ==========================================
  function init() {
    initSidebar();
    initNavLinks();
    initTabs();
    initSpinners();
    initToggles();
    initExportFormats();
    initColorPresets();
    initPlayback();
    initZoom();
    initPan();
    initPreview();
    initDraggablePreview();
    initTimelineCollapse();
    initFileUpload();
    initDragDrop();
    initExport();
    initKeyboard();
    initGalleryCards();
    initAIGenerator();
    initPixelEditor();
    initEditFrames();
    initFixAlignment();
    initScrubber();
    initNewFeatures();
    initFrameResize();
    initTestEnvironment();
    initParticleFX();
    initSceneComposer();
    initAISceneMode();
    initProcAnim();
    initNewFeaturesV2();
    initNewFeaturesV3();
    initAnimationTags();
    initSceneTimeline();
    buildTimeline();
    updateFrameDisplay();
    updateExportButton();
    renderLibrary();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // ============================================================
  // SKELETAL RIG + IK SYSTEM
  // ============================================================

  // ── Helpers ──────────────────────────────────────────────────

  function rigGetBoneWorldTransform(boneId) {
    const bone = state.rig.bones[boneId];
    if (!bone) return { x: 0, y: 0, angle: 0 };
    if (!bone.parentId) {
      return { x: bone.localX, y: bone.localY, angle: bone.localAngle };
    }
    const parent = state.rig.bones[bone.parentId];
    if (!parent) return { x: bone.localX, y: bone.localY, angle: bone.localAngle };

    const pw = rigGetBoneWorldTransform(bone.parentId);
    const ptx = pw.x + Math.cos(pw.angle) * parent.length;
    const pty = pw.y + Math.sin(pw.angle) * parent.length;

    // Child localX/localY is additional offset in parent-bone space
    const cosP = Math.cos(pw.angle);
    const sinP = Math.sin(pw.angle);
    const ox = bone.localX * cosP - bone.localY * sinP;
    const oy = bone.localX * sinP + bone.localY * cosP;

    return {
      x: ptx + ox,
      y: pty + oy,
      angle: pw.angle + bone.localAngle
    };
  }

  function rigGetBoneWorldTip(boneId) {
    const bone = state.rig.bones[boneId];
    if (!bone) return { x: 0, y: 0 };
    const w = rigGetBoneWorldTransform(boneId);
    return {
      x: w.x + Math.cos(w.angle) * bone.length,
      y: w.y + Math.sin(w.angle) * bone.length
    };
  }

  function rigGetChildBones(parentId) {
    return Object.values(state.rig.bones).filter(b => b.parentId === parentId);
  }

  function rigGetRootBones() {
    return Object.values(state.rig.bones).filter(b => !b.parentId);
  }

  function rigBoneColor(boneId) {
    const chain = state.rig.ikChains.find(c => c.boneIds.includes(boneId));
    if (chain) return chain.color || '#f59e0b';
    return state.rig.bones[boneId]?.color || '#7c3aed';
  }

  function rigNaturalToScreen(nx, ny) {
    const scale = state.zoom / 100;
    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;
    const col = (state.currentFrame - 1) % state.columns;
    const row = Math.floor((state.currentFrame - 1) / state.columns);
    // bone coords are frame-relative; add frame origin and apply pan+zoom
    return {
      sx: state.panX + (col * fw + nx) * scale,
      sy: state.panY + (row * fh + ny) * scale
    };
  }

  // ── Rendering ─────────────────────────────────────────────────

  function renderRigOverlay() {
    const canvas = document.getElementById('rigOverlay');
    if (!canvas || !state.rig.showBones || state.currentView !== 'rig') return;

    // Size canvas to canvasContent
    const cc = document.getElementById('canvasContent');
    if (!cc) return;
    const ccRect = cc.getBoundingClientRect();
    canvas.width  = ccRect.width;
    canvas.height = ccRect.height;
    canvas.style.width  = ccRect.width + 'px';
    canvas.style.height = ccRect.height + 'px';
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.pointerEvents = 'auto';
    canvas.style.zIndex = '20';
    canvas.style.display = '';

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!state.sheetLoaded) {
      // Draw a helper message
      ctx.fillStyle = 'rgba(124,58,237,0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#7c3aed';
      ctx.font = '13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Load a sprite sheet to start rigging', canvas.width/2, canvas.height/2);
      return;
    }

    const fw = state.sheetNaturalW / state.columns;
    const fh = state.sheetNaturalH / state.rows;
    const col = (state.currentFrame - 1) % state.columns;
    const row2 = Math.floor((state.currentFrame - 1) / state.columns);
    // Use spriteSheet's actual visual position/size relative to canvasContent
    // getBoundingClientRect includes CSS transform (panX, zoom scale, layout offset)
    const ss = document.getElementById('spriteSheet');
    const ssR = ss ? ss.getBoundingClientRect() : null;
    const ssOffX = ssR ? ssR.left - ccRect.left : 0;
    const ssOffY = ssR ? ssR.top  - ccRect.top  : 0;
    // Derive pixel-accurate display scale from actual rendered size
    const scale = ssR ? ssR.width / state.sheetNaturalW : (state.zoom / 100);
    const frameOriginSX = ssOffX + col * fw * scale;
    const frameOriginSY = ssOffY + row2 * fh * scale;

    // Draw frame boundary (subtle highlight)
    ctx.strokeStyle = 'rgba(124,58,237,0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(frameOriginSX, frameOriginSY, fw * scale, fh * scale);

    const boneThickness = Math.max(2, 3 / scale);

    // Draw bones (traverse hierarchy)
    function drawBone(boneId, depth) {
      const bone = state.rig.bones[boneId];
      if (!bone) return;

      const w = rigGetBoneWorldTransform(boneId);
      const tipX = w.x + Math.cos(w.angle) * bone.length;
      const tipY = w.y + Math.sin(w.angle) * bone.length;

      // Convert to screen coords (bone coords are frame-relative)
      const sx1 = frameOriginSX + w.x * scale;
      const sy1 = frameOriginSY + w.y * scale;
      const sx2 = frameOriginSX + tipX * scale;
      const sy2 = frameOriginSY + tipY * scale;

      const isSelected = state.rig.selectedBoneId === boneId;
      const isHovered  = state.rig.hoveredBoneId === boneId;
      const col2 = rigBoneColor(boneId);

      // Bone shaft – gradient style
      const grad = ctx.createLinearGradient(sx1, sy1, sx2, sy2);
      grad.addColorStop(0, col2 + 'cc');
      grad.addColorStop(1, col2 + '44');

      // Outline (selection glow)
      if (isSelected || isHovered) {
        ctx.beginPath();
        ctx.moveTo(sx1, sy1);
        ctx.lineTo(sx2, sy2);
        ctx.strokeStyle = isSelected ? '#ffffff' : '#e2e8f0';
        ctx.lineWidth = boneThickness + 3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Main bone line
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.strokeStyle = grad;
      ctx.lineWidth = boneThickness;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      // Diamond at root joint
      const jSize = Math.max(4, 5 / scale);
      ctx.save();
      ctx.translate(sx1, sy1);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = isSelected ? '#fff' : col2;
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.rect(-jSize/2, -jSize/2, jSize, jSize);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Circle at tip
      const tSize = Math.max(3, 4 / scale);
      ctx.beginPath();
      ctx.arc(sx2, sy2, tSize, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? '#fff' : col2 + 'aa';
      ctx.fill();
      ctx.strokeStyle = col2;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Bone name label
      if (isSelected || Object.keys(state.rig.bones).length <= 12) {
        const midX = (sx1 + sx2) / 2;
        const midY = (sy1 + sy2) / 2 - 8;
        ctx.font = `${Math.max(9, 10 / scale)}px sans-serif`;
        ctx.fillStyle = col2;
        ctx.textAlign = 'center';
        ctx.fillText(bone.name, midX, midY);
      }

      // Draw children
      rigGetChildBones(boneId).forEach(child => drawBone(child.id, depth + 1));
    }

    rigGetRootBones().forEach(b => drawBone(b.id, 0));

    // Draw IK targets (drag handles) in IK mode
    if (state.rig.mode === 'ik') {
      state.rig.ikChains.forEach(chain => {
        if (!chain.enabled) return;
        const tx = frameOriginSX + chain.target.x * scale;
        const ty = frameOriginSY + chain.target.y * scale;
        const isSelChain = state.rig.selectedChainId === chain.id;
        const dSize = Math.max(6, 8 / scale);

        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = isSelChain ? '#fbbf24' : chain.color + 'cc';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.rect(-dSize/2, -dSize/2, dSize, dSize);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Label
        ctx.font = '9px sans-serif';
        ctx.fillStyle = chain.color;
        ctx.textAlign = 'center';
        ctx.fillText(chain.name, tx, ty - dSize/2 - 4);
      });
    }

    // Crosshair cursor guide in edit mode when hovering
    if (state.rig.mode === 'edit' && state.rig._cursorX !== undefined) {
      const cx3 = state.rig._cursorX;
      const cy3 = state.rig._cursorY;
      ctx.strokeStyle = 'rgba(124,58,237,0.5)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx3 - 8, cy3); ctx.lineTo(cx3 + 8, cy3);
      ctx.moveTo(cx3, cy3 - 8); ctx.lineTo(cx3, cy3 + 8);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // ── FABRIK IK Solver ─────────────────────────────────────────

  function rigSolveFABRIK(chain, maxIter) {
    if (!chain || !chain.boneIds || chain.boneIds.length === 0) return;
    const boneIds = chain.boneIds;
    const n = boneIds.length;
    maxIter = maxIter || 15;

    const lengths = boneIds.map(id => state.rig.bones[id]?.length || 30);
    const totalLen = lengths.reduce((a, b) => a + b, 0);

    // Build joint positions array (n+1 elements)
    const positions = [];
    for (let i = 0; i < n; i++) {
      const w = rigGetBoneWorldTransform(boneIds[i]);
      positions.push({ x: w.x, y: w.y });
    }
    const lastW = rigGetBoneWorldTransform(boneIds[n - 1]);
    const lastBone = state.rig.bones[boneIds[n - 1]];
    positions.push({
      x: lastW.x + Math.cos(lastW.angle) * (lastBone?.length || 30),
      y: lastW.y + Math.sin(lastW.angle) * (lastBone?.length || 30)
    });

    const root = { x: positions[0].x, y: positions[0].y };
    const targetX = chain.target.x;
    const targetY = chain.target.y;

    const dx = targetX - root.x;
    const dy = targetY - root.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist >= totalLen * 0.99) {
      // Fully stretched
      const ang = Math.atan2(dy, dx);
      let cx2 = root.x, cy2 = root.y;
      for (let i = 0; i < n; i++) {
        positions[i] = { x: cx2, y: cy2 };
        cx2 += Math.cos(ang) * lengths[i];
        cy2 += Math.sin(ang) * lengths[i];
      }
      positions[n] = { x: targetX, y: targetY };
    } else {
      for (let iter = 0; iter < maxIter; iter++) {
        // Forward pass
        positions[n] = { x: targetX, y: targetY };
        for (let i = n - 1; i >= 0; i--) {
          const dxi = positions[i + 1].x - positions[i].x;
          const dyi = positions[i + 1].y - positions[i].y;
          const di = Math.sqrt(dxi * dxi + dyi * dyi) || 0.001;
          const t = lengths[i] / di;
          positions[i] = {
            x: positions[i + 1].x + (positions[i].x - positions[i + 1].x) * t,
            y: positions[i + 1].y + (positions[i].y - positions[i + 1].y) * t
          };
        }
        // Backward pass – fix root
        positions[0] = { x: root.x, y: root.y };
        for (let i = 0; i < n; i++) {
          const dxi = positions[i + 1].x - positions[i].x;
          const dyi = positions[i + 1].y - positions[i].y;
          const di = Math.sqrt(dxi * dxi + dyi * dyi) || 0.001;
          const t = lengths[i] / di;
          positions[i + 1] = {
            x: positions[i].x + dxi * t,
            y: positions[i].y + dyi * t
          };
        }
        const ex2 = positions[n].x - targetX;
        const ey2 = positions[n].y - targetY;
        if (Math.sqrt(ex2 * ex2 + ey2 * ey2) < 0.5) break;
      }
    }

    // Write angles back
    for (let i = 0; i < n; i++) {
      const bone = state.rig.bones[boneIds[i]];
      if (!bone) continue;
      const dxb = positions[i + 1].x - positions[i].x;
      const dyb = positions[i + 1].y - positions[i].y;
      const worldAngle = Math.atan2(dyb, dxb);
      if (i === 0) {
        bone.localAngle = worldAngle;
      } else {
        const pw = rigGetBoneWorldTransform(boneIds[i - 1]);
        bone.localAngle = worldAngle - pw.angle;
      }
    }
  }

  // ── Bone CRUD ────────────────────────────────────────────────

  function rigAddBone(name, parentId, localAngle, length, color, localX, localY) {
    const id = 'bone_' + (++state.rig.boneCounter);
    state.rig.bones[id] = {
      id,
      name: name || ('Bone ' + state.rig.boneCounter),
      parentId: parentId || null,
      localX: localX || 0,
      localY: localY || 0,
      localAngle: localAngle || 0,
      length: length || 40,
      color: color || '#7c3aed'
    };
    return id;
  }

  function rigDeleteBone(boneId) {
    // Recursively delete children first
    rigGetChildBones(boneId).forEach(c => rigDeleteBone(c.id));
    delete state.rig.bones[boneId];
    // Remove from IK chains
    state.rig.ikChains.forEach(chain => {
      chain.boneIds = chain.boneIds.filter(id => id !== boneId);
    });
    state.rig.ikChains = state.rig.ikChains.filter(c => c.boneIds.length > 0);
    if (state.rig.selectedBoneId === boneId) state.rig.selectedBoneId = null;
  }

  function rigSelectBone(boneId) {
    state.rig.selectedBoneId = boneId;
    renderRigBoneList();
    renderRigBoneProps();
    renderRigOverlay();
  }

  // ── Pose Capture ─────────────────────────────────────────────

  function rigCapturePose(frameIdx) {
    const fi = frameIdx !== undefined ? frameIdx : state.currentFrame;
    const pose = {};
    Object.keys(state.rig.bones).forEach(id => {
      const b = state.rig.bones[id];
      pose[id] = { localAngle: b.localAngle, localX: b.localX, localY: b.localY };
    });
    state.rig.poses[fi] = pose;
    showToast('Pose captured for frame ' + fi);
  }

  function rigApplyPose(frameIdx) {
    const fi = frameIdx !== undefined ? frameIdx : state.currentFrame;
    const pose = state.rig.poses[fi];
    if (!pose) return;
    Object.keys(pose).forEach(id => {
      if (state.rig.bones[id]) {
        state.rig.bones[id].localAngle = pose[id].localAngle;
        if (pose[id].localX !== undefined) state.rig.bones[id].localX = pose[id].localX;
        if (pose[id].localY !== undefined) state.rig.bones[id].localY = pose[id].localY;
      }
    });
  }

  function rigResetToRestPose() {
    Object.values(state.rig.bones).forEach(b => {
      b.localAngle = b._restAngle || 0;
      b.localX = b._restX || b.localX;
      b.localY = b._restY || b.localY;
    });
    renderRigOverlay();
  }

  function rigSaveRestPose() {
    Object.values(state.rig.bones).forEach(b => {
      b._restAngle = b.localAngle;
      b._restX = b.localX;
      b._restY = b.localY;
    });
  }

  // ── UI Rendering ─────────────────────────────────────────────

  function renderRigBoneList() {
    const list = document.getElementById('rigBoneList');
    if (!list) return;

    function buildTree(parentId, depth) {
      const children = Object.values(state.rig.bones).filter(b => b.parentId === parentId);
      if (children.length === 0) return '';
      return children.map(bone => {
        const isSelected = state.rig.selectedBoneId === bone.id;
        const chainColor = rigBoneColor(bone.id);
        return `<div class="rig-bone-row${isSelected ? ' selected' : ''}" data-boneid="${bone.id}"
          style="display:flex;align-items:center;gap:5px;padding:3px 4px;border-radius:3px;cursor:pointer;margin-left:${depth * 10}px;background:${isSelected ? 'rgba(124,58,237,0.2)' : 'transparent'}">
          <span style="color:${chainColor};font-size:10px">◆</span>
          <span style="color:${isSelected ? '#e2e8f0' : '#94a3b8'};font-size:11px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${bone.name}</span>
          <span style="color:#475569;font-size:9px">${Math.round(bone.length)}px</span>
        </div>` + buildTree(bone.id, depth + 1);
      }).join('');
    }

    const html = buildTree(null, 0);
    list.innerHTML = html || '<div style="color:#475569;font-size:11px;padding:4px">No bones. Click canvas in Edit mode to add.</div>';

    list.querySelectorAll('.rig-bone-row').forEach(row => {
      row.addEventListener('click', () => {
        rigSelectBone(row.dataset.boneid);
      });
    });
  }

  function renderRigChainList() {
    const list = document.getElementById('rigChainList');
    if (!list) return;
    if (state.rig.ikChains.length === 0) {
      list.innerHTML = '<div style="color:#475569;font-size:11px;padding:4px">No IK chains. Select bones and click + Chain.</div>';
      return;
    }
    list.innerHTML = state.rig.ikChains.map(chain => {
      const isSelected = state.rig.selectedChainId === chain.id;
      return `<div class="rig-chain-row" data-chainid="${chain.id}"
        style="display:flex;align-items:center;gap:5px;padding:3px 6px;border-radius:3px;cursor:pointer;background:${isSelected ? 'rgba(245,158,11,0.15)' : 'transparent'};margin-bottom:2px;border:1px solid ${isSelected ? '#f59e0b44' : 'transparent'}">
        <span style="color:${chain.color};font-size:11px">⊕</span>
        <span style="color:${isSelected ? '#e2e8f0' : '#94a3b8'};font-size:11px;flex:1">${chain.name}</span>
        <span style="color:#475569;font-size:9px">${chain.boneIds.length}b</span>
        <button class="rig-chain-del" data-chainid="${chain.id}" style="background:none;border:none;color:#ef4444;font-size:11px;cursor:pointer;padding:0 2px">✕</button>
      </div>`;
    }).join('');

    list.querySelectorAll('.rig-chain-row').forEach(row => {
      row.addEventListener('click', e => {
        if (e.target.classList.contains('rig-chain-del')) return;
        state.rig.selectedChainId = row.dataset.chainid;
        renderRigChainList();
        renderRigOverlay();
      });
    });
    list.querySelectorAll('.rig-chain-del').forEach(btn => {
      btn.addEventListener('click', () => {
        state.rig.ikChains = state.rig.ikChains.filter(c => c.id !== btn.dataset.chainid);
        renderRigChainList();
        renderRigOverlay();
      });
    });
  }

  function renderRigBoneProps() {
    const box = document.getElementById('rigBoneProps');
    if (!box) return;
    const boneId = state.rig.selectedBoneId;
    if (!boneId || !state.rig.bones[boneId]) {
      box.innerHTML = '<div style="color:#475569;font-size:11px">Select a bone to edit</div>';
      return;
    }
    const bone = state.rig.bones[boneId];
    const angleDeg = Math.round((bone.localAngle * 180 / Math.PI) * 10) / 10;
    box.innerHTML = `
      <div style="display:grid;grid-template-columns:auto 1fr;gap:4px 8px;align-items:center">
        <label style="font-size:10px;color:#64748b">Name</label>
        <input id="rigBoneName" value="${bone.name}" style="background:#1e293b;border:1px solid #374151;color:#e2e8f0;border-radius:3px;padding:2px 6px;font-size:11px;width:100%">
        <label style="font-size:10px;color:#64748b">Length</label>
        <input id="rigBoneLength" type="number" value="${Math.round(bone.length)}" min="5" max="500" style="background:#1e293b;border:1px solid #374151;color:#e2e8f0;border-radius:3px;padding:2px 6px;font-size:11px;width:100%">
        <label style="font-size:10px;color:#64748b">Angle°</label>
        <input id="rigBoneAngle" type="number" value="${angleDeg}" style="background:#1e293b;border:1px solid #374151;color:#e2e8f0;border-radius:3px;padding:2px 6px;font-size:11px;width:100%">
        <label style="font-size:10px;color:#64748b">Color</label>
        <input id="rigBoneColor" type="color" value="${bone.color || '#7c3aed'}" style="width:100%;height:24px;border:none;background:none">
      </div>
    `;
    $('#rigBoneName')?.addEventListener('input', e => {
      bone.name = e.target.value;
      renderRigBoneList();
      renderRigOverlay();
    });
    $('#rigBoneLength')?.addEventListener('input', e => {
      bone.length = Math.max(5, parseFloat(e.target.value) || 40);
      renderRigOverlay();
    });
    $('#rigBoneAngle')?.addEventListener('input', e => {
      bone.localAngle = (parseFloat(e.target.value) || 0) * Math.PI / 180;
      renderRigOverlay();
    });
    $('#rigBoneColor')?.addEventListener('input', e => {
      bone.color = e.target.value;
      renderRigBoneList();
      renderRigOverlay();
    });
  }

  // ── Preset Rigs ─────────────────────────────────────────────

  function rigApplyPreset(type) {
    // Clear existing rig
    state.rig.bones = {};
    state.rig.ikChains = [];
    state.rig.poses = {};
    state.rig.selectedBoneId = null;
    state.rig.boneCounter = 0;
    state.rig.chainCounter = 0;

    const fw = state.sheetLoaded ? (state.sheetNaturalW / state.columns) : 300;
    const fh = state.sheetLoaded ? (state.sheetNaturalH / state.rows) : 200;
    const cx = fw / 2, cy = fh / 2;
    const u = Math.min(fw, fh) / 6; // unit size relative to frame

    const COLORS = {
      spine: '#a78bfa', head: '#f9a8d4', arm: '#6ee7b7', leg: '#fbbf24',
      wing: '#67e8f9', tail: '#fb7185', body: '#c4b5fd', jaw: '#fed7aa'
    };

    const H = Math.PI / 2;  // 90°
    const UP = -H;

    if (type === 'humanoid') {
      const hip    = rigAddBone('Hips',       null,           UP, u*0.7,    COLORS.spine,  cx, cy+u*2.5);
      const spine  = rigAddBone('Spine',       hip,           UP, u*1.2,   COLORS.spine);
      const chest  = rigAddBone('Chest',      spine,          UP, u*0.8,   COLORS.spine);
      const neck   = rigAddBone('Neck',       chest,          UP, u*0.5,   COLORS.head);
      /*const head  =*/ rigAddBone('Head',       neck,           UP, u*0.9,   COLORS.head);
      // Arms
      const lsh    = rigAddBone('L.Shoulder', chest,          Math.PI+0.3, u*0.4,   COLORS.arm);
      const larm   = rigAddBone('L.Upper Arm',lsh,            Math.PI, u*0.9, COLORS.arm);
      const lfore  = rigAddBone('L.Forearm',  larm,           Math.PI, u*0.9, COLORS.arm);
      /*const lhand =*/ rigAddBone('L.Hand',     lfore,          Math.PI, u*0.4, COLORS.arm);
      const rsh    = rigAddBone('R.Shoulder', chest,          -0.3, u*0.4,      COLORS.arm);
      const rarm   = rigAddBone('R.Upper Arm',rsh,            0, u*0.9,         COLORS.arm);
      const rfore  = rigAddBone('R.Forearm',  rarm,           0, u*0.9,         COLORS.arm);
      /*const rhand =*/ rigAddBone('R.Hand',     rfore,          0, u*0.4,          COLORS.arm);
      // Legs
      const lthigh = rigAddBone('L.Thigh',    hip,            H+0.2, u*1.1, COLORS.leg,   -u*0.3, 0);
      const lshin  = rigAddBone('L.Shin',     lthigh,         H, u*1.0,     COLORS.leg);
      /*const lfoot =*/ rigAddBone('L.Foot',     lshin,          H*0.2, u*0.5, COLORS.leg);
      const rthigh = rigAddBone('R.Thigh',    hip,            H+0.2, u*1.1, COLORS.leg,    u*0.3, 0);
      const rshin  = rigAddBone('R.Shin',     rthigh,         H, u*1.0,     COLORS.leg);
      /*const rfoot =*/ rigAddBone('R.Foot',     rshin,          H*0.2, u*0.5, COLORS.leg);

      // IK Chains
      rigAddIKChain('L.Arm IK',  [larm, lfore], '#6ee7b7');
      rigAddIKChain('R.Arm IK',  [rarm, rfore], '#6ee7b7');
      rigAddIKChain('L.Leg IK',  [lthigh, lshin], '#fbbf24');
      rigAddIKChain('R.Leg IK',  [rthigh, rshin], '#fbbf24');

    } else if (type === 'quadruped') {
      const body   = rigAddBone('Body',       null,           Math.PI, u*1.5, COLORS.body, cx+u*0.5, cy);
      const fspine = rigAddBone('F.Spine',    body,           Math.PI, u*1.2, COLORS.spine);
      const neck   = rigAddBone('Neck',       fspine,         Math.PI-0.5, u*0.9, COLORS.head);
      /*const head  =*/ rigAddBone('Head',       neck,           Math.PI-0.5, u*0.9, COLORS.head);
      const bspine = rigAddBone('B.Spine',    body,           0, u*1.2,      COLORS.spine);
      const tail   = rigAddBone('Tail.Root',  bspine,         0, u*0.9,      COLORS.tail);
      const tail2  = rigAddBone('Tail.Mid',   tail,           0.2, u*0.8,    COLORS.tail);
      /*const tail3 =*/ rigAddBone('Tail.Tip',   tail2,          0.3, u*0.6,    COLORS.tail);

      // Front legs
      const flhip  = rigAddBone('FL.Hip',     fspine,         UP, u*0.3,     COLORS.leg, -u*0.4, 0);
      const flleg  = rigAddBone('FL.Upper',   flhip,          UP, u*0.9,     COLORS.leg);
      const fllwr  = rigAddBone('FL.Lower',   flleg,          UP, u*0.9,     COLORS.leg);
      const frhip  = rigAddBone('FR.Hip',     fspine,         UP, u*0.3,     COLORS.leg,  u*0.4, 0);
      const frleg  = rigAddBone('FR.Upper',   frhip,          UP, u*0.9,     COLORS.leg);
      const frlwr  = rigAddBone('FR.Lower',   frleg,          UP, u*0.9,     COLORS.leg);

      // Back legs
      const blhip  = rigAddBone('BL.Hip',     bspine,         UP, u*0.3,     COLORS.leg, -u*0.4, 0);
      const blleg  = rigAddBone('BL.Upper',   blhip,          UP, u*0.9,     COLORS.leg);
      const bllwr  = rigAddBone('BL.Lower',   blleg,          UP, u*0.9,     COLORS.leg);
      const brhip  = rigAddBone('BR.Hip',     bspine,         UP, u*0.3,     COLORS.leg,  u*0.4, 0);
      const brleg  = rigAddBone('BR.Upper',   brhip,          UP, u*0.9,     COLORS.leg);
      const brlwr  = rigAddBone('BR.Lower',   brleg,          UP, u*0.9,     COLORS.leg);

      rigAddIKChain('FL.Leg IK', [flleg, fllwr], '#fbbf24');
      rigAddIKChain('FR.Leg IK', [frleg, frlwr], '#fbbf24');
      rigAddIKChain('BL.Leg IK', [blleg, bllwr], '#f59e0b');
      rigAddIKChain('BR.Leg IK', [brleg, brlwr], '#f59e0b');
      rigAddIKChain('Tail IK',   [tail, tail2], '#fb7185');

    } else if (type === 'dragon') {
      // Dragon = quadruped body + neck/head + wings + tail
      const body   = rigAddBone('Body',       null,           Math.PI, u*1.5, COLORS.body, cx+u, cy);
      const fspine = rigAddBone('F.Spine',    body,           Math.PI, u*1.0, COLORS.spine);
      const neck1  = rigAddBone('Neck.Root',  fspine,         Math.PI-0.6, u*0.9, COLORS.head);
      const neck2  = rigAddBone('Neck.Mid',   neck1,          Math.PI-0.6, u*0.8, COLORS.head);
      const head   = rigAddBone('Head',       neck2,          Math.PI-0.4, u*0.9, COLORS.head);
      /*const jaw   =*/ rigAddBone('Jaw',        head,           0.5, u*0.7,    COLORS.jaw);
      const bspine = rigAddBone('B.Spine',    body,           0, u*1.2,      COLORS.spine);
      const tail1  = rigAddBone('Tail.Root',  bspine,         0, u*1.0,      COLORS.tail);
      const tail2  = rigAddBone('Tail.Mid',   tail1,          0.3, u*0.9,    COLORS.tail);
      const tail3  = rigAddBone('Tail.Tip',   tail2,          0.3, u*0.7,    COLORS.tail);
      // Wings
      const lwroot = rigAddBone('L.Wing.Root',body,           Math.PI+H, u*0.5, COLORS.wing, -u*0.3, -u*0.5);
      const lwmid  = rigAddBone('L.Wing.Mid', lwroot,         Math.PI+H, u*1.5, COLORS.wing);
      const lwtip  = rigAddBone('L.Wing.Tip', lwmid,          Math.PI+H, u*1.5, COLORS.wing);
      const rwroot = rigAddBone('R.Wing.Root',body,           H, u*0.5,    COLORS.wing,  u*0.3, -u*0.5);
      const rwmid  = rigAddBone('R.Wing.Mid', rwroot,         H, u*1.5,    COLORS.wing);
      const rwtip  = rigAddBone('R.Wing.Tip', rwmid,          H, u*1.5,    COLORS.wing);
      // Legs
      const flleg  = rigAddBone('FL.Upper',   fspine,         H+0.3, u*0.9, COLORS.leg, -u*0.3, 0);
      const fllwr  = rigAddBone('FL.Lower',   flleg,          H, u*0.8,     COLORS.leg);
      const frleg  = rigAddBone('FR.Upper',   fspine,         H+0.3, u*0.9, COLORS.leg,  u*0.3, 0);
      const frlwr  = rigAddBone('FR.Lower',   frleg,          H, u*0.8,     COLORS.leg);
      const blleg  = rigAddBone('BL.Upper',   bspine,         H+0.3, u*0.9, COLORS.leg, -u*0.3, 0);
      const bllwr  = rigAddBone('BL.Lower',   blleg,          H, u*0.8,     COLORS.leg);
      const brleg  = rigAddBone('BR.Upper',   bspine,         H+0.3, u*0.9, COLORS.leg,  u*0.3, 0);
      const brlwr  = rigAddBone('BR.Lower',   brleg,          H, u*0.8,     COLORS.leg);

      rigAddIKChain('L.Wing IK',  [lwmid, lwtip],  '#67e8f9');
      rigAddIKChain('R.Wing IK',  [rwmid, rwtip],  '#67e8f9');
      rigAddIKChain('Neck IK',    [neck1, neck2, head], '#f9a8d4');
      rigAddIKChain('Tail IK',    [tail1, tail2, tail3], '#fb7185');
      rigAddIKChain('FL.Leg IK',  [flleg, fllwr],  '#fbbf24');
      rigAddIKChain('FR.Leg IK',  [frleg, frlwr],  '#fbbf24');
      rigAddIKChain('BL.Leg IK',  [blleg, bllwr],  '#f59e0b');
      rigAddIKChain('BR.Leg IK',  [brleg, brlwr],  '#f59e0b');

    } else if (type === 'bird') {
      const body   = rigAddBone('Body',       null,           Math.PI, u*1.0, COLORS.body, cx+u*0.3, cy);
      const neck   = rigAddBone('Neck',       body,           Math.PI-0.4, u*0.6, COLORS.head);
      /*const head  =*/ rigAddBone('Head',       neck,           Math.PI-0.4, u*0.7, COLORS.head);
      const tail   = rigAddBone('Tail',       body,           0.3, u*0.7,    COLORS.tail);
      /*const tail2 =*/ rigAddBone('Tail.Tip',   tail,           0.3, u*0.5,    COLORS.tail);
      // Wings
      const lwroot = rigAddBone('L.Wing.Root',body,           Math.PI+H, u*0.4, COLORS.wing, -u*0.2, -u*0.3);
      const lwmid  = rigAddBone('L.Wing.Mid', lwroot,         Math.PI+H, u*1.4, COLORS.wing);
      const lwtip  = rigAddBone('L.Wing.Tip', lwmid,          Math.PI+H, u*1.2, COLORS.wing);
      const rwroot = rigAddBone('R.Wing.Root',body,           H, u*0.4,    COLORS.wing,  u*0.2, -u*0.3);
      const rwmid  = rigAddBone('R.Wing.Mid', rwroot,         H, u*1.4,    COLORS.wing);
      const rwtip  = rigAddBone('R.Wing.Tip', rwmid,          H, u*1.2,    COLORS.wing);
      // Legs
      const lleg   = rigAddBone('L.Leg',      body,           H+0.2, u*0.7, COLORS.leg, -u*0.2, 0);
      const lfoot  = rigAddBone('L.Foot',     lleg,           H, u*0.5,     COLORS.leg);
      const rleg   = rigAddBone('R.Leg',      body,           H+0.2, u*0.7, COLORS.leg,  u*0.2, 0);
      const rfoot  = rigAddBone('R.Foot',     rleg,           H, u*0.5,     COLORS.leg);

      rigAddIKChain('L.Wing IK',  [lwmid, lwtip],  '#67e8f9');
      rigAddIKChain('R.Wing IK',  [rwmid, rwtip],  '#67e8f9');
      rigAddIKChain('L.Leg IK',   [lleg, lfoot],   '#fbbf24');
      rigAddIKChain('R.Leg IK',   [rleg, rfoot],   '#fbbf24');

    } else if (type === 'spider') {
      const body   = rigAddBone('Abdomen',    null,           0, u*0.8,     COLORS.body, cx, cy);
      const thx    = rigAddBone('Thorax',     body,           Math.PI, u*0.6, COLORS.spine);
      /*const head  =*/ rigAddBone('Head',       thx,            Math.PI, u*0.5, COLORS.head);
      // 8 legs (4 each side) at angles -60 to 60 degrees from horizontal
      const legAngles = [-1.0, -0.5, 0.3, 0.8];
      const legColors = ['#fbbf24', '#f59e0b', '#fbbf24', '#f59e0b'];
      for (let i = 0; i < 4; i++) {
        const la = legAngles[i];
        const lupper = rigAddBone(`L${i+1}.Upper`, thx, Math.PI + la, u*0.8, legColors[i], 0, (i - 1.5) * u*0.3);
        const llower = rigAddBone(`L${i+1}.Lower`, lupper, Math.PI + la, u*0.9, legColors[i]);
        const ltip   = rigAddBone(`L${i+1}.Tip`,   llower, Math.PI + la, u*0.5, legColors[i]);
        rigAddIKChain(`L${i+1} IK`, [lupper, llower, ltip], legColors[i]);

        const rupper = rigAddBone(`R${i+1}.Upper`, thx, la, u*0.8, legColors[i], 0, (i - 1.5) * u*0.3);
        const rlower = rigAddBone(`R${i+1}.Lower`, rupper, la, u*0.9, legColors[i]);
        const rtip   = rigAddBone(`R${i+1}.Tip`,   rlower, la, u*0.5, legColors[i]);
        rigAddIKChain(`R${i+1} IK`, [rupper, rlower, rtip], legColors[i]);
      }

    } else if (type === 'snake') {
      // Long spine chain
      let prev = null;
      const segments = 8;
      for (let i = 0; i < segments; i++) {
        const name = i === 0 ? 'Head' : (i === segments-1 ? 'Tail.Tip' : `Spine.${i}`);
        const color = i === 0 ? COLORS.head : (i < 3 ? COLORS.spine : COLORS.tail);
        const len = i === 0 ? u*0.8 : (i === segments-1 ? u*0.4 : u*0.7);
        const id2 = rigAddBone(name, prev, 0, len, color, i === 0 ? cx - u*3 : 0, 0);
        if (i < segments - 1) {
          if (i === 0) {
            // head → snout
            rigAddBone('Snout', id2, 0.3, u*0.5, COLORS.jaw);
          }
        }
        prev = id2;
      }
      // Add full spine IK chain
      const spineIds = Object.values(state.rig.bones).filter(b => b.name !== 'Snout').map(b => b.id);
      rigAddIKChain('Spine IK', spineIds, '#c4b5fd');

    } else if (type === 'fish') {
      const body   = rigAddBone('Body',       null,           0, u*1.2,     COLORS.body, cx-u*0.5, cy);
      const tail1  = rigAddBone('Tail.Root',  body,           0, u*0.8,     COLORS.tail);
      const tail2  = rigAddBone('Tail.Mid',   tail1,          0, u*0.6,     COLORS.tail);
      const tail3  = rigAddBone('Tail.Fin',   tail2,          0, u*0.4,     COLORS.tail);
      const head   = rigAddBone('Head',       body,           Math.PI, u*0.9, COLORS.head);
      /*const jaw   =*/ rigAddBone('Jaw',        head,           0.4, u*0.4,    COLORS.jaw);
      // Fins
      const ldorsal = rigAddBone('Dorsal',   body,           UP, u*0.7,    COLORS.wing, 0, -u*0.2);
      const lpec   = rigAddBone('L.Pectoral',body,           Math.PI+H, u*0.6, COLORS.wing, 0, u*0.2);
      const rpec   = rigAddBone('R.Pectoral',body,           H, u*0.6,     COLORS.wing, 0, u*0.2);

      rigAddIKChain('Tail IK',  [tail1, tail2, tail3], '#fb7185');

    } else if (type === 'vehicle') {
      const chassis = rigAddBone('Chassis',  null,           0, u*2.0,     COLORS.body, cx-u, cy);
      const faxle   = rigAddBone('F.Axle',   chassis,        UP, u*0.4,    '#94a3b8', -u*0.5, 0);
      const baxle   = rigAddBone('B.Axle',   chassis,        UP, u*0.4,    '#94a3b8',  u*0.5, 0);
      /*const fwl   =*/ rigAddBone('F.Wheel.L',faxle,          0, u*0.3,     COLORS.leg, 0, 0);
      /*const fwr   =*/ rigAddBone('F.Wheel.R',faxle,          Math.PI, u*0.3, COLORS.leg);
      /*const bwl   =*/ rigAddBone('B.Wheel.L',baxle,          0, u*0.3,     COLORS.leg);
      /*const bwr   =*/ rigAddBone('B.Wheel.R',baxle,          Math.PI, u*0.3, COLORS.leg);
      // Turret / Gun
      const turret  = rigAddBone('Turret',   chassis,        UP*0.5, u*0.4, COLORS.spine, 0, -u*0.4);
      const gun     = rigAddBone('Gun',       turret,         0, u*1.2,     COLORS.head);
      // Suspension (each wheel has a spring bone)
      rigAddIKChain('F.Suspension', [faxle], '#94a3b8');
      rigAddIKChain('B.Suspension', [baxle], '#94a3b8');
    }

    // Save rest pose
    rigSaveRestPose();
    renderRigBoneList();
    renderRigChainList();
    renderRigBoneProps();
    renderRigOverlay();
    showToast('Applied ' + type + ' rig preset');
  }

  function rigAddIKChain(name, boneIds, color) {
    const chainColors = ['#fbbf24', '#6ee7b7', '#67e8f9', '#fb7185', '#a78bfa', '#f9a8d4', '#86efac'];
    const id = 'chain_' + (++state.rig.chainCounter);
    // Compute default target as tip of last bone in chain
    const lastId = boneIds[boneIds.length - 1];
    const tip = lastId ? rigGetBoneWorldTip(lastId) : { x: 100, y: 100 };
    state.rig.ikChains.push({
      id, name,
      boneIds: boneIds,
      target: { x: tip.x, y: tip.y },
      enabled: true,
      color: color || chainColors[state.rig.chainCounter % chainColors.length]
    });
    return id;
  }

  // ── Mouse Handlers ────────────────────────────────────────────

  function initRigMouseHandlers() {
    const overlay = document.getElementById('rigOverlay');
    if (!overlay) return;

    function screenToFrame(e) {
      const fw = state.sheetNaturalW / state.columns;
      const fh = state.sheetNaturalH / state.rows;
      const col = (state.currentFrame - 1) % state.columns;
      const row = Math.floor((state.currentFrame - 1) / state.columns);
      const cc = document.getElementById('canvasContent');
      if (!cc) return { x: 0, y: 0 };
      const rect = cc.getBoundingClientRect();
      const ss = document.getElementById('spriteSheet');
      const ssR = ss ? ss.getBoundingClientRect() : null;
      const ssOffX = ssR ? ssR.left - rect.left : 0;
      const ssOffY = ssR ? ssR.top  - rect.top  : 0;
      // Use actual rendered display scale
      const scale = ssR ? ssR.width / state.sheetNaturalW : (state.zoom / 100);
      const frameOriginSX = ssOffX + col * fw * scale;
      const frameOriginSY = ssOffY + row  * fh * scale;
      // relative to cc
      const rx = e.clientX - rect.left;
      const ry = e.clientY - rect.top;
      return {
        x: (rx - frameOriginSX) / scale,
        y: (ry - frameOriginSY) / scale
      };
    }

    function findBoneAtPoint(fx, fy, radius) {
      radius = radius || (10 / (state.zoom / 100));
      let closest = null, closestDist = Infinity;
      Object.values(state.rig.bones).forEach(bone => {
        const w = rigGetBoneWorldTransform(bone.id);
        // Check root joint
        const dx = fx - w.x, dy = fy - w.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < radius && d < closestDist) {
          closestDist = d;
          closest = { boneId: bone.id, part: 'root' };
        }
        // Check tip
        const tx = w.x + Math.cos(w.angle) * bone.length;
        const ty = w.y + Math.sin(w.angle) * bone.length;
        const dx2 = fx - tx, dy2 = fy - ty;
        const d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
        if (d2 < radius && d2 < closestDist) {
          closestDist = d2;
          closest = { boneId: bone.id, part: 'tip' };
        }
      });
      return closest;
    }

    function findIKTargetAtPoint(fx, fy, radius) {
      radius = radius || (12 / (state.zoom / 100));
      for (const chain of state.rig.ikChains) {
        if (!chain.enabled) continue;
        const dx = fx - chain.target.x;
        const dy = fy - chain.target.y;
        if (Math.sqrt(dx * dx + dy * dy) < radius) return chain.id;
      }
      return null;
    }

    overlay.addEventListener('mousemove', e => {
      if (state.currentView !== 'rig') return;
      const fp = screenToFrame(e);
      state.rig._cursorX = e.clientX - document.getElementById('canvasContent').getBoundingClientRect().left;
      state.rig._cursorY = e.clientY - document.getElementById('canvasContent').getBoundingClientRect().top;

      if (state.rig.rigDragging) {
        const dt = state.rig.rigDragType;

        if (dt === 'ik_target') {
          const chain = state.rig.ikChains.find(c => c.id === state.rig.draggedChainId);
          if (chain) {
            chain.target.x = fp.x;
            chain.target.y = fp.y;
            rigSolveFABRIK(chain);
            renderRigBoneList();
            renderRigBoneProps();
          }

        } else if (dt === 'rotate') {
          const bone = state.rig.bones[state.rig.selectedBoneId];
          if (!bone) return;
          const w = rigGetBoneWorldTransform(bone.id);
          const dx = fp.x - w.x;
          const dy = fp.y - w.y;
          const newWorldAngle = Math.atan2(dy, dx);
          if (!bone.parentId) {
            bone.localAngle = newWorldAngle;
          } else {
            const pw = rigGetBoneWorldTransform(bone.parentId);
            bone.localAngle = newWorldAngle - pw.angle;
          }
          renderRigBoneProps();

        } else if (dt === 'move') {
          const bone = state.rig.bones[state.rig.selectedBoneId];
          if (!bone || bone.parentId) return;
          bone.localX = fp.x;
          bone.localY = fp.y;
          renderRigBoneProps();
        }

        renderRigOverlay();
        return;
      }

      // Hover detection
      const hit = findBoneAtPoint(fp.x, fp.y);
      const prevHovered = state.rig.hoveredBoneId;
      state.rig.hoveredBoneId = hit ? hit.boneId : null;
      if (state.rig.hoveredBoneId !== prevHovered) renderRigOverlay();

      // Cursor style
      if (state.rig.mode === 'edit') {
        overlay.style.cursor = hit ? 'pointer' : 'crosshair';
      } else if (state.rig.mode === 'fk') {
        overlay.style.cursor = hit ? 'grab' : 'default';
      } else if (state.rig.mode === 'ik') {
        const ikHit = findIKTargetAtPoint(fp.x, fp.y);
        overlay.style.cursor = ikHit ? 'grab' : 'default';
      }
    });

    overlay.addEventListener('mousedown', e => {
      if (state.currentView !== 'rig') return;
      if (e.button !== 0) return;
      const fp = screenToFrame(e);

      if (state.rig.mode === 'edit') {
        const hit = findBoneAtPoint(fp.x, fp.y);
        if (hit) {
          rigSelectBone(hit.boneId);
          if (!hit.boneId || state.rig.bones[hit.boneId]?.parentId === null) {
            // Can drag root bones
            state.rig.rigDragging = true;
            state.rig.rigDragType = 'move';
            state.rig.selectedBoneId = hit.boneId;
          }
        } else {
          // Add root bone at click position
          if (!state.sheetLoaded) return;
          const id = rigAddBone('Root', null, 0, Math.min(60, (state.sheetNaturalW / state.columns) * 0.2), '#7c3aed', fp.x, fp.y);
          rigSelectBone(id);
          renderRigBoneList();
        }
      } else if (state.rig.mode === 'fk') {
        const hit = findBoneAtPoint(fp.x, fp.y);
        if (hit) {
          rigSelectBone(hit.boneId);
          state.rig.rigDragging = true;
          state.rig.rigDragType = 'rotate';
        }
      } else if (state.rig.mode === 'ik') {
        const chainId = findIKTargetAtPoint(fp.x, fp.y);
        if (chainId) {
          state.rig.rigDragging = true;
          state.rig.rigDragType = 'ik_target';
          state.rig.draggedChainId = chainId;
          state.rig.selectedChainId = chainId;
          renderRigChainList();
        }
      }
      e.preventDefault();
      e.stopPropagation();
    });

    overlay.addEventListener('mouseup', e => {
      state.rig.rigDragging = false;
      state.rig.rigDragType = null;
      overlay.style.cursor = 'default';
    });

    overlay.addEventListener('dblclick', e => {
      if (state.currentView !== 'rig' || state.rig.mode !== 'edit') return;
      const fp = screenToFrame(e);
      const hit = findBoneAtPoint(fp.x, fp.y);
      if (hit && hit.part === 'tip') {
        // Add child bone from this tip
        const parentId = hit.boneId;
        const parent = state.rig.bones[parentId];
        const pw = rigGetBoneWorldTransform(parentId);
        const childId = rigAddBone(
          'Bone', parentId,
          0, parent.length * 0.8,
          parent.color
        );
        rigSelectBone(childId);
        renderRigBoneList();
        renderRigOverlay();
        showToast('Child bone added. Drag to position.');
      }
    });

    overlay.addEventListener('contextmenu', e => {
      if (state.currentView !== 'rig') return;
      e.preventDefault();
      const fp = screenToFrame(e);
      const hit = findBoneAtPoint(fp.x, fp.y);
      if (hit) {
        if (confirm('Delete bone "' + state.rig.bones[hit.boneId]?.name + '" and its children?')) {
          rigDeleteBone(hit.boneId);
          renderRigBoneList();
          renderRigChainList();
          renderRigOverlay();
        }
      }
    });
  }

  // ── Main Init ─────────────────────────────────────────────────

  function initRigEditor() {
    // Mode buttons
    $$('.rig-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.rig.mode = btn.dataset.rigmode;
        $$('.rig-mode-btn').forEach(b => {
          const active = b.dataset.rigmode === state.rig.mode;
          b.style.background = active ? 'rgba(124,58,237,0.3)' : '#1e293b';
          b.style.borderColor = active ? '#7c3aed' : '#374151';
          b.style.color = active ? '#a78bfa' : '#64748b';
        });
        renderRigOverlay();
      });
    });

    // Show/hide toggle
    const showToggle = $('#rigShowBones');
    if (showToggle) {
      showToggle.addEventListener('change', () => {
        state.rig.showBones = showToggle.checked;
        const overlay = document.getElementById('rigOverlay');
        if (overlay) overlay.style.display = state.rig.showBones ? '' : 'none';
        renderRigOverlay();
      });
    }

    // Add root / child / delete buttons
    $('#rigAddRootBtn')?.addEventListener('click', () => {
      if (!state.sheetLoaded) { showToast('Load a sprite sheet first'); return; }
      const fw = state.sheetNaturalW / state.columns;
      const fh = state.sheetNaturalH / state.rows;
      const id = rigAddBone('Root', null, 0, Math.min(60, fw * 0.2), '#7c3aed', fw/2, fh/2);
      rigSelectBone(id);
      renderRigBoneList();
      renderRigOverlay();
    });

    $('#rigAddChildBtn')?.addEventListener('click', () => {
      const parentId = state.rig.selectedBoneId;
      if (!parentId) { showToast('Select a parent bone first'); return; }
      const parent = state.rig.bones[parentId];
      const childId = rigAddBone('Bone', parentId, 0, parent.length * 0.8, parent.color);
      rigSelectBone(childId);
      renderRigBoneList();
      renderRigOverlay();
    });

    $('#rigDeleteBoneBtn')?.addEventListener('click', () => {
      if (!state.rig.selectedBoneId) return;
      rigDeleteBone(state.rig.selectedBoneId);
      renderRigBoneList();
      renderRigChainList();
      renderRigOverlay();
    });

    // Add IK chain from selected bones
    $('#rigAddChainBtn')?.addEventListener('click', () => {
      if (!state.rig.selectedBoneId) { showToast('Select the start bone of the chain'); return; }
      // Collect chain: selected bone + all its children (linear)
      const chainIds = [];
      let cur = state.rig.selectedBoneId;
      while (cur) {
        chainIds.push(cur);
        const children = rigGetChildBones(cur);
        cur = children.length === 1 ? children[0].id : null;
      }
      if (chainIds.length < 2) { showToast('Chain needs 2+ bones. Select parent bone.'); return; }
      const name = state.rig.bones[chainIds[0]]?.name + ' IK';
      rigAddIKChain(name, chainIds, null);
      renderRigChainList();
      renderRigOverlay();
      showToast('IK chain created');
    });

    // Preset
    $('#rigPresetApplyBtn')?.addEventListener('click', () => {
      const type = document.getElementById('rigPresetSelect')?.value;
      if (!type) { showToast('Choose a preset first'); return; }
      if (!state.sheetLoaded) { showToast('Load a sprite sheet first'); return; }
      if (Object.keys(state.rig.bones).length > 0) {
        if (!confirm('This will replace the current rig. Continue?')) return;
      }
      rigApplyPreset(type);
    });

    // Pose capture / clear
    $('#rigCapturePoseBtn')?.addEventListener('click', () => {
      rigCapturePose();
    });

    $('#rigClearPoseBtn')?.addEventListener('click', () => {
      delete state.rig.poses[state.currentFrame];
      showToast('Pose cleared for frame ' + state.currentFrame);
    });

    $('#rigResetPoseBtn')?.addEventListener('click', () => {
      rigResetToRestPose();
      showToast('Reset to rest pose');
    });

    $('#rigClearAllBtn')?.addEventListener('click', () => {
      if (!confirm('Clear entire rig (all bones, chains, poses)?')) return;
      state.rig.bones = {};
      state.rig.ikChains = [];
      state.rig.poses = {};
      state.rig.selectedBoneId = null;
      state.rig.boneCounter = 0;
      state.rig.chainCounter = 0;
      renderRigBoneList();
      renderRigChainList();
      renderRigBoneProps();
      renderRigOverlay();
      showToast('Rig cleared');
    });

    // Create or reuse overlay canvas inside canvasContent (NOT spriteSheet, to avoid CSS transform inheritance)
    let overlay = document.getElementById('rigOverlay');
    const ccParent = document.getElementById('canvasContent');
    if (!overlay) {
      overlay = document.createElement('canvas');
      overlay.id = 'rigOverlay';
      overlay.style.cssText = 'position:absolute;top:0;left:0;pointer-events:auto;z-index:25;display:none;';
      if (ccParent) {
        ccParent.style.position = 'relative';
        ccParent.appendChild(overlay);
      }
    } else if (overlay.parentElement !== ccParent && ccParent) {
      // Move from wrong parent (e.g. spriteSheet) to canvasContent
      overlay.style.cssText = 'position:absolute;top:0;left:0;pointer-events:auto;z-index:25;display:none;';
      ccParent.style.position = 'relative';
      ccParent.appendChild(overlay);
    }

    initRigMouseHandlers();
    renderRigBoneList();
    renderRigChainList();
  }

})();
