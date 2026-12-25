(() => {
  "use strict";

  // Board dimensions
  const COLS = 10;
  const ROWS = 20;
  const BLOCK = 32;

  // Constant comfortable fall speed (no difficulty increase over time)
  const FIXED_DROP_INTERVAL = 1400; // ms per row (0.5x speed)
  const SOFT_DROP_INTERVAL = 45;
  const LOCK_DELAY = 480;
  const MAX_LOCK_RESETS = 15;
  const DAS = 150; // ms before auto-shift starts
  const ARR = 40;  // ms between auto-shifts

  const STORAGE_KEY = "neon_endless_tetris_best_v1";
  const EASY_MODE_KEY = "neon_endless_tetris_easy_v1";

  // Tetromino definitions (4x4 rotation grids using standard SRS colors)
  const TETROMINOS = {
    I: {
      color: "#22f3ff",
      glow: "#00c8ff",
      shade: "#007c99",
      matrices: [
        [
          [0, 0, 0, 0],
          [1, 1, 1, 1],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 0, 1, 0],
          [0, 0, 1, 0],
          [0, 0, 1, 0],
          [0, 0, 1, 0],
        ],
        [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [1, 1, 1, 1],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 0, 0],
          [0, 1, 0, 0],
          [0, 1, 0, 0],
          [0, 1, 0, 0],
        ],
      ],
    },
    O: {
      color: "#ffd166",
      glow: "#ffbe0b",
      shade: "#a87600",
      matrices: [
        [
          [0, 1, 1, 0],
          [0, 1, 1, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 1, 0],
          [0, 1, 1, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 1, 0],
          [0, 1, 1, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 1, 0],
          [0, 1, 1, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
      ],
    },
    T: {
      color: "#c77dff",
      glow: "#9b5cff",
      shade: "#5f26b8",
      matrices: [
        [
          [0, 1, 0, 0],
          [1, 1, 1, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 0, 0],
          [0, 1, 1, 0],
          [0, 1, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 0, 0, 0],
          [1, 1, 1, 0],
          [0, 1, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 0, 0],
          [1, 1, 0, 0],
          [0, 1, 0, 0],
          [0, 0, 0, 0],
        ],
      ],
    },
    S: {
      color: "#4dff9e",
      glow: "#00e676",
      shade: "#008748",
      matrices: [
        [
          [0, 1, 1, 0],
          [1, 1, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 0, 0],
          [0, 1, 1, 0],
          [0, 0, 1, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 0, 0, 0],
          [0, 1, 1, 0],
          [1, 1, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [1, 0, 0, 0],
          [1, 1, 0, 0],
          [0, 1, 0, 0],
          [0, 0, 0, 0],
        ],
      ],
    },
    Z: {
      color: "#ff5c8a",
      glow: "#ff2a6d",
      shade: "#9c0d3c",
      matrices: [
        [
          [1, 1, 0, 0],
          [0, 1, 1, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 0, 1, 0],
          [0, 1, 1, 0],
          [0, 1, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 0, 0, 0],
          [1, 1, 0, 0],
          [0, 1, 1, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 0, 0],
          [1, 1, 0, 0],
          [1, 0, 0, 0],
          [0, 0, 0, 0],
        ],
      ],
    },
    J: {
      color: "#4da6ff",
      glow: "#2979ff",
      shade: "#114399",
      matrices: [
        [
          [1, 0, 0, 0],
          [1, 1, 1, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 1, 0],
          [0, 1, 0, 0],
          [0, 1, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 0, 0, 0],
          [1, 1, 1, 0],
          [0, 0, 1, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 0, 0],
          [0, 1, 0, 0],
          [1, 1, 0, 0],
          [0, 0, 0, 0],
        ],
      ],
    },
    L: {
      color: "#ff9f43",
      glow: "#ff7f00",
      shade: "#9e4d00",
      matrices: [
        [
          [0, 0, 1, 0],
          [1, 1, 1, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 0, 0],
          [0, 1, 0, 0],
          [0, 1, 1, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 0, 0, 0],
          [1, 1, 1, 0],
          [1, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [1, 1, 0, 0],
          [0, 1, 0, 0],
          [0, 1, 0, 0],
          [0, 0, 0, 0],
        ],
      ],
    },
  };

  const PIECE_TYPES = Object.keys(TETROMINOS);
  const EASY_PIECE_TYPES = PIECE_TYPES.filter((t) => t !== "S" && t !== "Z" && t !== "T");
  const RAINBOW_PALETTE = ["#22f3ff", "#ff3cac", "#ffd166", "#4dff9e", "#c77dff", "#ff9f43", "#ffffff"];

  // DOM elements
  const bgCanvas = document.getElementById("bgCanvas");
  const bgCtx = bgCanvas.getContext("2d");

  const boardCanvas = document.getElementById("boardCanvas");
  const ctx = boardCanvas.getContext("2d");

  const fxCanvas = document.getElementById("fxCanvas");
  const fxCtx = fxCanvas.getContext("2d");

  const nextCanvas = document.getElementById("nextCanvas");
  const nextCtx = nextCanvas.getContext("2d");

  const boardFrame = document.getElementById("boardFrame");
  const scoreEl = document.getElementById("scoreValue");
  const startBestEl = document.getElementById("startBestScore");
  const comboEl = document.getElementById("comboValue");
  const comboMeter = document.getElementById("comboMeter");

  const startOverlay = document.getElementById("startOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");

  const finalScoreEl = document.getElementById("finalScore");
  const finalBestEl = document.getElementById("finalBest");
  const finalLinesEl = document.getElementById("finalLines");
  const finalComboEl = document.getElementById("finalCombo");
  const newRecordBadge = document.getElementById("newRecordBadge");

  const startBtn = document.getElementById("startBtn");
  const retryBtn = document.getElementById("retryBtn");

  // Settings modal elements
  const settingsBtn = document.getElementById("settingsBtn");
  const settingsModal = document.getElementById("settingsModal");
  const closeSettingsX = document.getElementById("closeSettingsX");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const restartBtn = document.getElementById("restartBtn");
  const bgmBtn = document.getElementById("bgmBtn");
  const sfxBtn = document.getElementById("sfxBtn");
  const easyModeBtn = document.getElementById("easyModeBtn");
  const volumeSlider = document.getElementById("volumeSlider");
  const volumeText = document.getElementById("volumeText");

  // Mobile touch buttons
  const btnLeft = document.getElementById("btnLeft");
  const btnRight = document.getElementById("btnRight");
  const btnDown = document.getElementById("btnDown");
  const btnRotate = document.getElementById("btnRotate");
  const btnDrop = document.getElementById("btnDrop");

  const audio = new window.TetrisAudio();

  // FX offset so board coordinates map directly onto the larger fxCanvas
  const FX_OFFSET_X = (fxCanvas.width - boardCanvas.width) / 2;
  const FX_OFFSET_Y = (fxCanvas.height - boardCanvas.height) / 2;

  // Game state
  let board = createEmptyBoard();
  let bag = [];
  let nextQueue = [];
  let current = null;

  let score = 0;
  let bestScore = loadBestScore();
  let easyMode = loadEasyMode();
  let lines = 0;
  let combo = 0;
  let maxCombo = 0;
  let backToBack = false;

  let state = "ready"; // ready | playing | paused | gameover
  let pausedBySettings = false;
  let dropTimer = 0;
  let lockTimer = 0;
  let lockResets = 0;
  let isGrounded = false;
  let lastFrameTime = 0;

  // Input DAS/ARR (shared by keyboard and touch buttons)
  const keysHeld = new Set();
  const touchHeld = new Set();
  let moveDir = 0;
  let dasTimer = 0;
  let arrTimer = 0;

  // Visual effects state
  const particles = [];
  const shockwaves = [];
  const beams = [];
  const popups = [];
  let flashAlpha = 0;
  let flashColor = "#ffffff";
  let shakeMag = 0;
  let shakeTime = 0;
  let bgStars = [];

  function loadBestScore() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
    } catch {
      return 0;
    }
  }

  function saveBestScore(value) {
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // ignore storage errors
    }
  }

  function loadEasyMode() {
    try {
      return localStorage.getItem(EASY_MODE_KEY) === "1";
    } catch {
      return false;
    }
  }

  function saveEasyMode(enabled) {
    try {
      localStorage.setItem(EASY_MODE_KEY, enabled ? "1" : "0");
    } catch {
      // ignore storage errors
    }
  }

  function getActivePiecePool() {
    return easyMode ? EASY_PIECE_TYPES : PIECE_TYPES;
  }

  function updateEasyModeUI() {
    easyModeBtn.classList.toggle("active", easyMode);
    easyModeBtn.textContent = easyMode ? "ON" : "OFF";
  }

  function createEmptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  }

  function refillBag() {
    const fresh = [...getActivePiecePool()];
    for (let i = fresh.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
    }
    bag.push(...fresh);
  }

  function pullFromBag() {
    if (bag.length < 4) refillBag();
    return bag.shift();
  }

  function ensureNextQueue() {
    while (nextQueue.length < 4) {
      nextQueue.push(pullFromBag());
    }
  }

  function spawnPiece() {
    ensureNextQueue();
    const chosen = nextQueue.shift();
    ensureNextQueue();

    current = {
      type: chosen,
      rotation: 0,
      x: 3,
      y: chosen === "I" ? -1 : 0,
    };

    dropTimer = 0;
    lockTimer = 0;
    lockResets = 0;
    isGrounded = false;

    if (collides(current.x, current.y, current.rotation)) {
      triggerGameOver();
      return false;
    }
    drawNextPreview();
    return true;
  }

  function getMatrix(type = current.type, rotation = current.rotation) {
    return TETROMINOS[type].matrices[rotation];
  }

  function collides(px, py, rotation, type = current.type) {
    const mat = getMatrix(type, rotation);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (!mat[r][c]) continue;
        const bx = px + c;
        const by = py + r;
        if (bx < 0 || bx >= COLS || by >= ROWS) return true;
        if (by >= 0 && board[by][bx] !== null) return true;
      }
    }
    return false;
  }

  function getGhostY() {
    if (!current) return 0;
    let gy = current.y;
    while (!collides(current.x, gy + 1, current.rotation)) {
      gy++;
    }
    return gy;
  }

  function tryMove(dx, dy) {
    if (!current || state !== "playing") return false;
    const nx = current.x + dx;
    const ny = current.y + dy;
    if (!collides(nx, ny, current.rotation)) {
      current.x = nx;
      current.y = ny;
      if (dy > 0) dropTimer = 0;
      if (isGrounded && lockResets < MAX_LOCK_RESETS) {
        lockTimer = 0;
        lockResets++;
      }
      updateGroundedState();
      return true;
    }
    return false;
  }

  function tryRotate(dir) {
    if (!current || state !== "playing") return false;
    const newRot = (current.rotation + dir + 4) % 4;
    const kicks = current.type === "I"
      ? [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [-1, -1], [1, -1]]
      : [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [0, 1]];

    for (const [kx, ky] of kicks) {
      if (!collides(current.x + kx, current.y + ky, newRot)) {
        current.x += kx;
        current.y += ky;
        current.rotation = newRot;
        if (isGrounded && lockResets < MAX_LOCK_RESETS) {
          lockTimer = 0;
          lockResets++;
        }
        updateGroundedState();
        audio.playRotate();
        return true;
      }
    }
    return false;
  }

  function updateGroundedState() {
    if (!current) {
      isGrounded = false;
      return;
    }
    isGrounded = collides(current.x, current.y + 1, current.rotation);
    if (!isGrounded) lockTimer = 0;
  }

  function hardDrop() {
    if (!current || state !== "playing") return;
    let dist = 0;
    const startY = current.y;
    while (!collides(current.x, current.y + 1, current.rotation)) {
      current.y++;
      dist++;
    }
    if (dist > 0) {
      addScore(dist * 2);
      spawnDropTrail(current, startY, current.y);
    }
    audio.playHardDrop();
    addShake(3.2, 0.09);
    lockPiece();
  }

  function lockPiece() {
    if (!current) return;
    const mat = getMatrix();
    const spec = TETROMINOS[current.type];

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (!mat[r][c]) continue;
        const bx = current.x + c;
        const by = current.y + r;
        if (by < 0) {
          triggerGameOver();
          return;
        }
        board[by][bx] = {
          color: spec.color,
          glow: spec.glow,
          shade: spec.shade,
        };
      }
    }

    spawnLandingDust(current);

    const clearedRows = findClearedRows();
    if (clearedRows.length > 0) {
      combo += 1;
      if (combo > maxCombo) maxCombo = combo;
      lines += clearedRows.length;

      const isTetris = clearedRows.length === 4;
      const baseTable = [0, 100, 300, 500, 800];
      let earned = baseTable[clearedRows.length];

      const comboBonus = combo > 1 ? 50 * combo * (combo - 1) : 0;
      earned += comboBonus;

      if (isTetris && backToBack) {
        earned = Math.round(earned * 1.5);
      }
      backToBack = isTetris;

      addScore(earned);
      triggerLineClearFX(clearedRows, earned, combo, isTetris);
      audio.playLineClear(clearedRows.length, combo);
      removeRows(clearedRows);
      updateComboVisuals(true);
    } else {
      combo = 0;
      updateComboVisuals(false);
      audio.playLock();
    }

    updateHUD();
    spawnPiece();
  }

  function findClearedRows() {
    const full = [];
    for (let r = 0; r < ROWS; r++) {
      if (board[r].every((cell) => cell !== null)) {
        full.push(r);
      }
    }
    return full;
  }

  function removeRows(rowsToClear) {
    const clearSet = new Set(rowsToClear);
    const remaining = [];
    for (let r = 0; r < ROWS; r++) {
      if (!clearSet.has(r)) remaining.push(board[r]);
    }
    while (remaining.length < ROWS) {
      remaining.unshift(Array(COLS).fill(null));
    }
    board = remaining;
  }

  function addScore(amount) {
    score += amount;
    if (score > bestScore) {
      bestScore = score;
      saveBestScore(bestScore);
    }
  }

  // ============== FX SYSTEM ==============

  function addShake(magnitude, duration) {
    shakeMag = Math.max(shakeMag, magnitude);
    shakeTime = Math.max(shakeTime, duration);
  }

  function spawnDropTrail(piece, fromY, toY) {
    const mat = getMatrix(piece.type, piece.rotation);
    const color = TETROMINOS[piece.type].color;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (!mat[r][c]) continue;
        const px = FX_OFFSET_X + (piece.x + c + 0.5) * BLOCK;
        for (let i = 0; i < 2; i++) {
          const yProgress = Math.random();
          const py = FX_OFFSET_Y + (fromY + r + (toY - fromY) * yProgress + 0.5) * BLOCK;
          particles.push({
            x: px + (Math.random() - 0.5) * 16,
            y: py,
            vx: (Math.random() - 0.5) * 30,
            vy: -40 - Math.random() * 60,
            size: 2 + Math.random() * 2.5,
            color,
            alpha: 0.7,
            life: 0.22 + Math.random() * 0.16,
            maxLife: 0.38,
            gravity: 40,
            shape: "rect",
          });
        }
      }
    }
  }

  function spawnLandingDust(piece) {
    const mat = getMatrix(piece.type, piece.rotation);
    const color = TETROMINOS[piece.type].color;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (!mat[r][c]) continue;
        const bx = piece.x + c;
        const by = piece.y + r;
        const px = FX_OFFSET_X + (bx + 0.5) * BLOCK;
        const py = FX_OFFSET_Y + (by + 1) * BLOCK;
        for (let i = 0; i < 2; i++) {
          particles.push({
            x: px + (Math.random() - 0.5) * BLOCK * 0.8,
            y: py,
            vx: (Math.random() - 0.5) * 70,
            vy: -15 - Math.random() * 45,
            size: 2 + Math.random() * 2,
            color,
            alpha: 0.65,
            life: 0.25 + Math.random() * 0.15,
            maxLife: 0.4,
            gravity: 160,
            shape: "circle",
          });
        }
      }
    }
  }

  function triggerLineClearFX(clearedRows, earned, currentCombo, isTetris) {
    const avgRow = clearedRows.reduce((a, b) => a + b, 0) / clearedRows.length;
    const centerX = FX_OFFSET_X + boardCanvas.width / 2;
    const centerY = FX_OFFSET_Y + (avgRow + 0.5) * BLOCK;

    const intensity = Math.min(3.0, 0.85 + clearedRows.length * 0.28 + Math.max(0, currentCombo - 1) * 0.34);

    // Laser beams
    for (const row of clearedRows) {
      const rowColor = currentCombo >= 2 || isTetris
        ? RAINBOW_PALETTE[(row + currentCombo) % RAINBOW_PALETTE.length]
        : "#ffffff";
      beams.push({
        y: FX_OFFSET_Y + row * BLOCK,
        h: BLOCK,
        color: rowColor,
        life: 0.26 + Math.min(currentCombo, 5) * 0.03,
        maxLife: 0.26 + Math.min(currentCombo, 5) * 0.03,
      });

      // Burst particles
      for (let c = 0; c < COLS; c++) {
        const cell = board[row][c];
        const baseColor = cell ? cell.color : "#22f3ff";
        const px = FX_OFFSET_X + (c + 0.5) * BLOCK;
        const py = FX_OFFSET_Y + (row + 0.5) * BLOCK;

        const perBlock = Math.round((isTetris ? 12 : 7) + Math.min(currentCombo, 8) * 3);
        for (let i = 0; i < perBlock; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (110 + Math.random() * 290) * (0.85 + intensity * 0.22);
          const color = (currentCombo >= 2 || isTetris) && Math.random() < 0.55
            ? RAINBOW_PALETTE[Math.floor(Math.random() * RAINBOW_PALETTE.length)]
            : (Math.random() < 0.22 ? "#ffffff" : baseColor);

          const isStar = (currentCombo >= 2 || isTetris) && Math.random() < 0.35;
          particles.push({
            x: px + (Math.random() - 0.5) * 18,
            y: py + (Math.random() - 0.5) * 18,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60 - currentCombo * 12,
            size: isStar ? 5 + Math.random() * 5 : 2.5 + Math.random() * 4.5,
            color,
            alpha: 1,
            life: 0.52 + Math.random() * 0.55 + Math.min(currentCombo, 5) * 0.06,
            maxLife: 1.07 + Math.min(currentCombo, 5) * 0.06,
            gravity: isStar ? 160 : 420,
            shape: isStar ? "star" : (Math.random() < 0.5 ? "circle" : "rect"),
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 12,
          });
        }
      }
    }

    // Shockwave rings
    const ringCount = isTetris ? 3 : currentCombo >= 3 ? 3 : currentCombo >= 2 ? 2 : 1;
    for (let i = 0; i < ringCount; i++) {
      shockwaves.push({
        x: centerX,
        y: centerY,
        radius: 16 + i * 18,
        maxRadius: 150 + clearedRows.length * 40 + currentCombo * 48 + i * 35,
        lineWidth: 6 - i * 1.2 + Math.min(currentCombo, 4) * 0.8,
        color: isTetris || currentCombo >= 2
          ? RAINBOW_PALETTE[(currentCombo + i * 2) % RAINBOW_PALETTE.length]
          : "#22f3ff",
        life: 0.42 + i * 0.1 + Math.min(currentCombo, 5) * 0.04,
        maxLife: 0.42 + i * 0.1 + Math.min(currentCombo, 5) * 0.04,
      });
    }

    // Extra confetti fountain on combo >= 2 or Tetris
    if (currentCombo >= 2 || isTetris) {
      const extra = (isTetris ? 45 : 22) + Math.min(currentCombo, 10) * 14;
      for (let i = 0; i < extra; i++) {
        const angle = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        const speed = 200 + Math.random() * 340;
        particles.push({
          x: centerX + (Math.random() - 0.5) * boardCanvas.width * 0.85,
          y: centerY,
          vx: Math.cos(angle) * speed * (Math.random() < 0.5 ? 1 : -1) * 0.85,
          vy: Math.sin(angle) * speed - 40,
          size: 4 + Math.random() * 6,
          color: RAINBOW_PALETTE[Math.floor(Math.random() * RAINBOW_PALETTE.length)],
          alpha: 1,
          life: 0.75 + Math.random() * 0.6,
          maxLife: 1.35,
          gravity: 340,
          shape: Math.random() < 0.5 ? "star" : "spark",
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 14,
        });
      }
    }

    // Flash & shake
    flashAlpha = Math.min(0.55, 0.14 + clearedRows.length * 0.05 + Math.max(0, currentCombo - 1) * 0.07);
    flashColor = isTetris
      ? "#ffd166"
      : currentCombo >= 3
        ? "#ff3cac"
        : currentCombo >= 2
          ? "#22f3ff"
          : "#ffffff";

    addShake(
      Math.min(14, 3.2 + clearedRows.length * 1.6 + Math.max(0, currentCombo - 1) * 2.0),
      Math.min(0.4, 0.14 + clearedRows.length * 0.04 + Math.max(0, currentCombo - 1) * 0.04)
    );

    // Floating popups
    const labelMap = { 1: "SINGLE", 2: "DOUBLE", 3: "TRIPLE", 4: "TETRIS!" };
    popups.push({
      x: centerX,
      y: centerY - 10,
      text: labelMap[clearedRows.length] || "CLEAR!",
      sub: `+${earned.toLocaleString()}`,
      color: isTetris ? "#ffd166" : clearedRows.length >= 3 ? "#ff79d1" : "#6ef6ff",
      scale: isTetris ? 1.32 : 1 + clearedRows.length * 0.08,
      life: 1.05,
      maxLife: 1.05,
      vy: -56,
    });

    if (currentCombo >= 2) {
      popups.push({
        x: centerX,
        y: centerY - 52,
        text: `${currentCombo}x COMBO!`,
        sub: currentCombo >= 5 ? "UNSTOPPABLE!" : currentCombo >= 3 ? "AWESOME!" : "NICE CHAIN!",
        color: RAINBOW_PALETTE[currentCombo % RAINBOW_PALETTE.length],
        scale: Math.min(1.6, 1.1 + currentCombo * 0.08),
        life: 1.25,
        maxLife: 1.25,
        vy: -74,
      });
    }
  }

  function updateComboVisuals(pulsed) {
    comboEl.textContent = String(combo);
    comboMeter.classList.toggle("hidden", combo < 2);

    boardFrame.classList.remove("combo-1", "combo-2", "combo-3");
    if (combo >= 4) boardFrame.classList.add("combo-3");
    else if (combo >= 2) boardFrame.classList.add("combo-2");
    else if (combo === 1) boardFrame.classList.add("combo-1");

    if (pulsed && combo >= 2) {
      comboMeter.classList.remove("pulse");
      void comboMeter.offsetWidth;
      comboMeter.classList.add("pulse");
      setTimeout(() => comboMeter.classList.remove("pulse"), 180);
    }
  }

  function updateFX(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.vx *= 0.985;
      if (p.rot !== undefined) p.rot += p.vRot * dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      if (s.life <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      const progress = 1 - s.life / s.maxLife;
      const eased = 1 - Math.pow(1 - progress, 3);
      s.radius = 16 + (s.maxRadius - 16) * eased;
    }

    for (let i = beams.length - 1; i >= 0; i--) {
      beams[i].life -= dt;
      if (beams[i].life <= 0) beams.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const t = popups[i];
      t.life -= dt;
      if (t.life <= 0) {
        popups.splice(i, 1);
        continue;
      }
      t.y += t.vy * dt;
      t.vy *= 0.94;
    }

    if (flashAlpha > 0) {
      flashAlpha = Math.max(0, flashAlpha - dt * 1.4);
    }

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      const decay = shakeTime > 0 ? shakeMag * Math.min(1, shakeTime * 5) : 0;
      const sx = (Math.random() - 0.5) * 2 * decay;
      const sy = (Math.random() - 0.5) * 2 * decay;
      boardFrame.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
    } else {
      shakeMag = 0;
      boardFrame.style.transform = "";
    }
  }

  function drawStar(c, x, y, outerR, innerR, points = 4) {
    c.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
  }

  function renderFX() {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

    for (const b of beams) {
      const a = Math.max(0, b.life / b.maxLife);
      fxCtx.save();
      fxCtx.globalAlpha = a * 0.9;
      fxCtx.fillStyle = b.color;
      fxCtx.shadowColor = b.color;
      fxCtx.shadowBlur = 24;
      const stretch = (1 - a) * 60;
      fxCtx.fillRect(
        FX_OFFSET_X - stretch,
        b.y + b.h * (1 - a) * 0.25,
        boardCanvas.width + stretch * 2,
        Math.max(4, b.h * (0.4 + 0.6 * a))
      );
      fxCtx.restore();
    }

    for (const s of shockwaves) {
      const a = Math.max(0, s.life / s.maxLife);
      fxCtx.save();
      fxCtx.globalAlpha = a * 0.85;
      fxCtx.strokeStyle = s.color;
      fxCtx.lineWidth = Math.max(1, s.lineWidth * a);
      fxCtx.shadowColor = s.color;
      fxCtx.shadowBlur = 20;
      fxCtx.beginPath();
      fxCtx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      fxCtx.stroke();
      fxCtx.restore();
    }

    for (const p of particles) {
      fxCtx.save();
      fxCtx.globalAlpha = p.alpha;
      fxCtx.fillStyle = p.color;
      fxCtx.shadowColor = p.color;
      fxCtx.shadowBlur = 12;

      if (p.shape === "star") {
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot || 0);
        drawStar(fxCtx, 0, 0, p.size, p.size * 0.36, 4);
      } else if (p.shape === "spark") {
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot || 0);
        fxCtx.fillRect(-p.size * 1.1, -p.size * 0.28, p.size * 2.2, p.size * 0.56);
      } else if (p.shape === "rect") {
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot || 0);
        fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      } else {
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    }

    for (const t of popups) {
      const progress = 1 - t.life / t.maxLife;
      const popScale = progress < 0.14 ? 0.65 + (progress / 0.14) * 0.55 : 1.2 - Math.min(0.2, (progress - 0.14) * 0.5);
      const alpha = t.life < 0.32 ? t.life / 0.32 : 1;

      fxCtx.save();
      fxCtx.translate(t.x, t.y);
      fxCtx.scale(t.scale * popScale, t.scale * popScale);
      fxCtx.globalAlpha = Math.max(0, alpha);
      fxCtx.textAlign = "center";
      fxCtx.textBaseline = "middle";

      fxCtx.font = "900 24px Pretendard, 'Malgun Gothic', sans-serif";
      fxCtx.lineWidth = 5;
      fxCtx.strokeStyle = "rgba(6, 9, 25, 0.9)";
      fxCtx.strokeText(t.text, 0, 0);
      fxCtx.shadowColor = t.color;
      fxCtx.shadowBlur = 18;
      fxCtx.fillStyle = t.color;
      fxCtx.fillText(t.text, 0, 0);

      if (t.sub) {
        fxCtx.font = "800 13px Pretendard, 'Malgun Gothic', sans-serif";
        fxCtx.shadowBlur = 8;
        fxCtx.lineWidth = 4;
        fxCtx.strokeText(t.sub, 0, 21);
        fxCtx.fillStyle = "#ffffff";
        fxCtx.fillText(t.sub, 0, 21);
      }
      fxCtx.restore();
    }
  }

  // ============== BACKGROUND STARS ==============

  function initBgStars() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
    bgStars = Array.from({ length: 42 }, () => ({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      r: 0.9 + Math.random() * 2.1,
      vy: 8 + Math.random() * 20,
      color: RAINBOW_PALETTE[Math.floor(Math.random() * (RAINBOW_PALETTE.length - 1))],
      alpha: 0.14 + Math.random() * 0.34,
    }));
  }

  function renderBg(dt) {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    for (const s of bgStars) {
      s.y -= s.vy * dt;
      if (s.y < -10) {
        s.y = bgCanvas.height + 10;
        s.x = Math.random() * bgCanvas.width;
      }
      bgCtx.save();
      bgCtx.globalAlpha = s.alpha;
      bgCtx.fillStyle = s.color;
      bgCtx.beginPath();
      bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      bgCtx.fill();
      bgCtx.restore();
    }
  }

  // ============== BOARD RENDERING ==============

  function drawBlock(targetCtx, x, y, size, spec, alpha = 1) {
    targetCtx.save();
    targetCtx.globalAlpha = alpha;

    const px = x * size;
    const py = y * size;
    const pad = 1.5;
    const w = size - pad * 2;
    const r = 5;

    targetCtx.shadowColor = spec.glow;
    targetCtx.shadowBlur = 10;

    const grad = targetCtx.createLinearGradient(px, py, px + size, py + size);
    grad.addColorStop(0, spec.color);
    grad.addColorStop(1, spec.shade);
    targetCtx.fillStyle = grad;

    roundRect(targetCtx, px + pad, py + pad, w, w, r);
    targetCtx.fill();

    targetCtx.shadowBlur = 0;
    targetCtx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    targetCtx.lineWidth = 1.2;
    roundRect(targetCtx, px + pad + 1.5, py + pad + 1.5, w - 3, w - 3, r - 1);
    targetCtx.stroke();

    targetCtx.fillStyle = "rgba(255, 255, 255, 0.25)";
    roundRect(targetCtx, px + pad + 3, py + pad + 3, w - 6, Math.max(4, w * 0.26), 2.5);
    targetCtx.fill();

    targetCtx.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function renderBoard() {
    ctx.clearRect(0, 0, boardCanvas.width, boardCanvas.height);

    const bgGrad = ctx.createLinearGradient(0, 0, 0, boardCanvas.height);
    bgGrad.addColorStop(0, "#070b1e");
    bgGrad.addColorStop(1, "#040613");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, boardCanvas.width, boardCanvas.height);

    ctx.strokeStyle = "rgba(130, 170, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 1; x < COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * BLOCK + 0.5, 0);
      ctx.lineTo(x * BLOCK + 0.5, boardCanvas.height);
      ctx.stroke();
    }
    for (let y = 1; y < ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * BLOCK + 0.5);
      ctx.lineTo(boardCanvas.width, y * BLOCK + 0.5);
      ctx.stroke();
    }

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = board[r][c];
        if (cell) drawBlock(ctx, c, r, BLOCK, cell, 1);
      }
    }

    if (current && state !== "ready") {
      const mat = getMatrix();
      const spec = TETROMINOS[current.type];

      const gy = getGhostY();
      if (gy !== current.y) {
        ctx.save();
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            if (!mat[r][c]) continue;
            const bx = current.x + c;
            const by = gy + r;
            if (by < 0) continue;
            const px = bx * BLOCK + 2;
            const py = by * BLOCK + 2;
            ctx.strokeStyle = spec.color;
            ctx.globalAlpha = 0.36;
            ctx.lineWidth = 2;
            roundRect(ctx, px, py, BLOCK - 4, BLOCK - 4, 5);
            ctx.stroke();
            ctx.fillStyle = spec.color;
            ctx.globalAlpha = 0.09;
            ctx.fill();
          }
        }
        ctx.restore();
      }

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (!mat[r][c]) continue;
          const by = current.y + r;
          if (by < 0) continue;
          drawBlock(ctx, current.x + c, by, BLOCK, spec, 1);
        }
      }
    }

    if (flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = flashColor;
      ctx.fillRect(0, 0, boardCanvas.width, boardCanvas.height);
      ctx.restore();
    }
  }

  function drawMiniPiece(targetCtx, type, centerX, centerY, size, alpha = 1) {
    if (!type) return;
    const mat = TETROMINOS[type].matrices[0];
    const spec = TETROMINOS[type];

    let minC = 4, maxC = -1, minR = 4, maxR = -1;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (mat[r][c]) {
          if (c < minC) minC = c;
          if (c > maxC) maxC = c;
          if (r < minR) minR = r;
          if (r > maxR) maxR = r;
        }
      }
    }
    const pieceW = (maxC - minC + 1) * size;
    const pieceH = (maxR - minR + 1) * size;
    const offsetX = centerX - pieceW / 2 - minC * size;
    const offsetY = centerY - pieceH / 2 - minR * size;

    targetCtx.save();
    targetCtx.translate(offsetX, offsetY);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (mat[r][c]) drawBlock(targetCtx, c, r, size, spec, alpha);
      }
    }
    targetCtx.restore();
  }

  function drawNextPreview() {
    nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    if (nextQueue[0]) {
      drawMiniPiece(nextCtx, nextQueue[0], nextCanvas.width / 2, 26, 13, 1);
    }
    if (nextQueue[1]) {
      drawMiniPiece(nextCtx, nextQueue[1], nextCanvas.width / 2, 68, 11, 0.72);
    }
  }

  function updateHUD() {
    scoreEl.textContent = score.toLocaleString();
    startBestEl.textContent = bestScore.toLocaleString();
    comboEl.textContent = String(combo);
  }

  // ============== GAME LIFECYCLE ==============

  function startNewGame() {
    board = createEmptyBoard();
    bag = [];
    nextQueue = [];

    score = 0;
    lines = 0;
    combo = 0;
    maxCombo = 0;
    backToBack = false;
    pausedBySettings = false;

    particles.length = 0;
    shockwaves.length = 0;
    beams.length = 0;
    popups.length = 0;
    flashAlpha = 0;
    shakeMag = 0;
    shakeTime = 0;
    boardFrame.style.transform = "";

    state = "playing";
    pauseBtn.disabled = false;
    pauseBtn.textContent = "일시정지";
    startOverlay.classList.add("hidden");
    gameOverOverlay.classList.add("hidden");
    settingsModal.classList.add("hidden");

    updateComboVisuals(false);
    updateHUD();
    spawnPiece();
    drawNextPreview();

    try {
      audio.resetBgm();
      audio.startBgm();
    } catch {
      // ignore audio init failures on restricted browsers
    }
  }

  function togglePause() {
    if (state === "playing") {
      state = "paused";
      pauseBtn.textContent = "계속하기";
      audio.stopBgm();
    } else if (state === "paused") {
      state = "playing";
      pausedBySettings = false;
      pauseBtn.textContent = "일시정지";
      lastFrameTime = performance.now();
      audio.startBgm();
    }
  }

  function openSettings() {
    audio.ensureContext();
    if (state === "playing") {
      state = "paused";
      pausedBySettings = true;
      pauseBtn.textContent = "계속하기";
      audio.stopBgm();
    }
    pauseBtn.disabled = state === "ready" || state === "gameover";
    settingsModal.classList.remove("hidden");
  }

  function closeSettings() {
    settingsModal.classList.add("hidden");
    if (pausedBySettings && state === "paused") {
      state = "playing";
      pausedBySettings = false;
      pauseBtn.textContent = "일시정지";
      lastFrameTime = performance.now();
      audio.startBgm();
    }
  }

  function triggerGameOver() {
    state = "gameover";
    pausedBySettings = false;
    pauseBtn.disabled = true;
    audio.stopBgm();
    audio.playGameOver();

    const isNewRecord = score > 0 && score >= bestScore;
    finalScoreEl.textContent = score.toLocaleString();
    finalBestEl.textContent = bestScore.toLocaleString();
    finalLinesEl.textContent = lines.toLocaleString();
    finalComboEl.textContent = String(maxCombo);
    startBestEl.textContent = bestScore.toLocaleString();
    newRecordBadge.classList.toggle("hidden", !isNewRecord);
    gameOverOverlay.classList.remove("hidden");
  }

  // ============== MAIN LOOP ==============

  function isSoftDropping() {
    return keysHeld.has("ArrowDown") || touchHeld.has("down");
  }

  function updateGame(dt) {
    if (state !== "playing" || !current) return;

    if (moveDir !== 0) {
      dasTimer += dt * 1000;
      if (dasTimer >= DAS) {
        arrTimer += dt * 1000;
        while (arrTimer >= ARR) {
          arrTimer -= ARR;
          if (tryMove(moveDir, 0)) audio.playMove();
        }
      }
    }

    const softDropping = isSoftDropping();
    const interval = softDropping ? SOFT_DROP_INTERVAL : FIXED_DROP_INTERVAL;

    dropTimer += dt * 1000;
    while (dropTimer >= interval) {
      dropTimer -= interval;
      if (tryMove(0, 1)) {
        if (softDropping) {
          addScore(1);
          updateHUD();
          audio.playSoftDrop();
        }
      } else {
        break;
      }
    }

    updateGroundedState();
    if (isGrounded) {
      lockTimer += dt * 1000;
      if (lockTimer >= LOCK_DELAY) lockPiece();
    }
  }

  function loop(now) {
    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    renderBg(dt);
    updateGame(dt);
    updateFX(dt);
    renderBoard();
    renderFX();

    requestAnimationFrame(loop);
  }

  // ============== INPUT HANDLING ==============

  function syncHorizontalDirection() {
    const left = keysHeld.has("ArrowLeft") || touchHeld.has("left");
    const right = keysHeld.has("ArrowRight") || touchHeld.has("right");
    if (left && !right) moveDir = -1;
    else if (right && !left) moveDir = 1;
    else moveDir = 0;
  }

  document.addEventListener("keydown", (e) => {
    const code = e.code;
    if (["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Space"].includes(code)) {
      e.preventDefault();
    }

    if (code === "Escape" && !settingsModal.classList.contains("hidden")) {
      closeSettings();
      return;
    }

    if (code === "KeyM" && !e.repeat) {
      toggleBgm();
      return;
    }

    if (code === "KeyP" && !e.repeat) {
      if (state === "playing" || state === "paused") {
        if (!settingsModal.classList.contains("hidden")) closeSettings();
        else togglePause();
      }
      return;
    }

    if (state === "ready" || state === "gameover") {
      if ((code === "Enter" || code === "Space") && !e.repeat) {
        startNewGame();
      }
      return;
    }

    if (state !== "playing") return;

    if (!keysHeld.has(code)) {
      keysHeld.add(code);

      if (code === "ArrowLeft") {
        moveDir = -1;
        dasTimer = 0;
        arrTimer = 0;
        if (tryMove(-1, 0)) audio.playMove();
      } else if (code === "ArrowRight") {
        moveDir = 1;
        dasTimer = 0;
        arrTimer = 0;
        if (tryMove(1, 0)) audio.playMove();
      } else if (code === "ArrowUp" || code === "KeyX") {
        tryRotate(1);
      } else if (code === "KeyZ") {
        tryRotate(-1);
      } else if (code === "Space") {
        hardDrop();
      }
    }
  });

  document.addEventListener("keyup", (e) => {
    keysHeld.delete(e.code);
    if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
      const prevDir = moveDir;
      syncHorizontalDirection();
      if (moveDir !== prevDir) {
        dasTimer = 0;
        arrTimer = 0;
      }
    }
  });

  // Mobile touch button binding (supports hold for left/right/down)
  function bindHoldButton(btn, keyName, onPress) {
    const start = (e) => {
      e.preventDefault();
      audio.ensureContext();
      btn.classList.add("pressed");
      if (state !== "playing") return;
      if (!touchHeld.has(keyName)) {
        touchHeld.add(keyName);
        if (onPress) onPress();
        syncHorizontalDirection();
        if (keyName === "left" || keyName === "right") {
          dasTimer = 0;
          arrTimer = 0;
        }
      }
    };

    const end = (e) => {
      if (e) e.preventDefault();
      btn.classList.remove("pressed");
      touchHeld.delete(keyName);
      if (keyName === "left" || keyName === "right") {
        const prevDir = moveDir;
        syncHorizontalDirection();
        if (moveDir !== prevDir) {
          dasTimer = 0;
          arrTimer = 0;
        }
      }
    };

    btn.addEventListener("pointerdown", start);
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointercancel", end);
    btn.addEventListener("pointerleave", end);
  }

  function bindTapButton(btn, onTap) {
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      audio.ensureContext();
      btn.classList.add("pressed");
      if (state === "playing") onTap();
    });
    const release = () => btn.classList.remove("pressed");
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("pointerleave", release);
  }

  bindHoldButton(btnLeft, "left", () => {
    if (tryMove(-1, 0)) audio.playMove();
  });
  bindHoldButton(btnRight, "right", () => {
    if (tryMove(1, 0)) audio.playMove();
  });
  bindHoldButton(btnDown, "down", () => {
    if (tryMove(0, 1)) {
      addScore(1);
      updateHUD();
      audio.playSoftDrop();
    }
  });
  bindTapButton(btnRotate, () => tryRotate(1));
  bindTapButton(btnDrop, () => hardDrop());

  // Direct touch/pointer gestures on the board canvas:
  // - Tap: rotate block
  // - Drag left/right: move block horizontally
  // - Drag down: soft drop fast
  const gesture = {
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    anchorX: 0,
    anchorY: 0,
    startTime: 0,
    dragged: false,
  };

  function getCellPixelSize() {
    const rect = boardCanvas.getBoundingClientRect();
    return rect.width > 0 ? rect.width / COLS : BLOCK;
  }

  boardCanvas.addEventListener("pointerdown", (e) => {
    if (state !== "playing") return;
    if (gesture.active) return;
    e.preventDefault();
    audio.ensureContext();
    gesture.active = true;
    gesture.pointerId = e.pointerId;
    gesture.startX = e.clientX;
    gesture.startY = e.clientY;
    gesture.anchorX = e.clientX;
    gesture.anchorY = e.clientY;
    gesture.startTime = performance.now();
    gesture.dragged = false;
    try {
      boardCanvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture is unavailable
    }
  });

  boardCanvas.addEventListener("pointermove", (e) => {
    if (!gesture.active || e.pointerId !== gesture.pointerId) return;
    if (state !== "playing") return;
    e.preventDefault();

    const cellPx = getCellPixelSize();
    const moveStepX = cellPx * 0.72;
    const moveStepY = cellPx * 0.62;

    const totalDx = e.clientX - gesture.startX;
    const totalDy = e.clientY - gesture.startY;
    if (Math.abs(totalDx) > 10 || Math.abs(totalDy) > 10) {
      gesture.dragged = true;
    }

    // Horizontal drag moves block left/right
    let dx = e.clientX - gesture.anchorX;
    while (Math.abs(dx) >= moveStepX) {
      const dir = dx > 0 ? 1 : -1;
      if (tryMove(dir, 0)) {
        audio.playMove();
      }
      gesture.anchorX += dir * moveStepX;
      dx = e.clientX - gesture.anchorX;
      gesture.dragged = true;
    }

    // Downward drag soft-drops block faster
    let dy = e.clientY - gesture.anchorY;
    if (dy < 0) {
      // Reset anchor when moving finger upward so next downward pull responds immediately
      gesture.anchorY = e.clientY;
    } else {
      while (dy >= moveStepY) {
        if (tryMove(0, 1)) {
          addScore(1);
          updateHUD();
          audio.playSoftDrop();
        }
        gesture.anchorY += moveStepY;
        dy = e.clientY - gesture.anchorY;
        gesture.dragged = true;
      }
    }
  });

  function endBoardGesture(e, isCancel) {
    if (!gesture.active || (e && e.pointerId !== gesture.pointerId)) return;
    const wasTap = !isCancel && !gesture.dragged && (performance.now() - gesture.startTime) < 320;
    gesture.active = false;
    gesture.pointerId = null;

    if (wasTap && state === "playing") {
      tryRotate(1);
    }
  }

  boardCanvas.addEventListener("pointerup", (e) => endBoardGesture(e, false));
  boardCanvas.addEventListener("pointercancel", (e) => endBoardGesture(e, true));

  window.addEventListener("blur", () => {
    keysHeld.clear();
    touchHeld.clear();
    moveDir = 0;
  });

  window.addEventListener("resize", initBgStars);

  // Audio controls
  function toggleBgm() {
    const next = !audio.bgmEnabled;
    audio.setBgmEnabled(next);
    bgmBtn.classList.toggle("active", next);
    bgmBtn.textContent = next ? "ON" : "OFF";
    if (next && state === "playing") audio.startBgm();
  }

  function toggleSfx() {
    const next = !audio.sfxEnabled;
    audio.setSfxEnabled(next);
    sfxBtn.classList.toggle("active", next);
    sfxBtn.textContent = next ? "ON" : "OFF";
  }

  bgmBtn.addEventListener("click", () => {
    audio.ensureContext();
    toggleBgm();
  });

  sfxBtn.addEventListener("click", () => {
    audio.ensureContext();
    toggleSfx();
  });

  easyModeBtn.addEventListener("click", () => {
    easyMode = !easyMode;
    saveEasyMode(easyMode);
    updateEasyModeUI();

    // Apply immediately to upcoming pieces
    bag = [];
    if (easyMode) {
      nextQueue = nextQueue.filter((t) => t !== "S" && t !== "Z" && t !== "T");
    }
    ensureNextQueue();
    drawNextPreview();
  });

  volumeSlider.addEventListener("input", (e) => {
    audio.ensureContext();
    const val = Number(e.target.value);
    audio.setVolume(val / 100);
    volumeText.textContent = `${val}%`;
  });

  // Buttons & Modal
  startBtn.addEventListener("click", startNewGame);
  retryBtn.addEventListener("click", startNewGame);
  settingsBtn.addEventListener("click", openSettings);
  closeSettingsX.addEventListener("click", closeSettings);
  closeSettingsBtn.addEventListener("click", closeSettings);
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) closeSettings();
  });
  pauseBtn.addEventListener("click", () => {
    pausedBySettings = false;
    togglePause();
  });
  restartBtn.addEventListener("click", startNewGame);

  // Init
  updateEasyModeUI();
  initBgStars();
  updateHUD();
  renderBoard();
  drawNextPreview();
  requestAnimationFrame(loop);
})();
