const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 600;

const TILE_SIZE = 40;
const COLS = 20;
const ROWS = 15;
const MAX_PENALTIES = 3;
const GUARD_FOV = Math.PI / 3; // 60-degree vision cone

// Tile types:
// 0 = Corridor floor
// 1 = Wall
// 2 = Office floor
// 3 = Restricted area floor
// 4 = Door (standard)
// 5 = Security checkpoint
const LEVELS = {
  1: {
    name: "Security Wing",
    spawn: { x: 2, y: 7 },
    exit: { x: 18, y: 7 },
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,2,2,2,2,1,0,0,0,0,0,0,0,1,3,3,3,3,3,1],
      [1,2,2,2,2,4,0,0,0,5,0,0,0,4,3,3,3,3,3,1],
      [1,2,2,2,2,1,0,0,0,0,0,0,0,1,3,3,3,3,3,1],
      [1,1,4,1,1,1,0,0,1,1,1,0,0,1,1,1,4,1,1,1],
      [1,0,0,0,0,0,0,0,1,2,1,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,4,2,4,0,0,0,0,0,0,0,0,1],
      [1,0,0,5,0,0,0,0,1,2,1,0,0,0,5,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,1],
      [1,1,1,4,1,1,0,0,0,0,0,0,0,0,1,1,4,1,1,1],
      [1,2,2,2,2,1,0,0,0,0,0,0,0,0,1,3,3,3,3,1],
      [1,2,2,2,2,4,0,0,0,5,0,0,0,4,3,3,3,3,3,1],
      [1,2,2,2,2,1,0,0,0,0,0,0,0,1,3,3,3,3,3,1],
      [1,2,2,2,2,1,0,0,0,0,0,0,0,1,3,3,3,3,3,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    decorations: [
      { type: "desk", x: 1, y: 1 },
      { type: "desk", x: 3, y: 1 },
      { type: "plant", x: 4, y: 3 },
      { type: "desk", x: 1, y: 10 },
      { type: "desk", x: 3, y: 12 },
      { type: "plant", x: 1, y: 13 },
      { type: "terminal", x: 17, y: 1 },
      { type: "terminal", x: 17, y: 13 },
      { type: "terminal", x: 9, y: 6 }
    ],
    keycards: [
      { x: 2, y: 2, color: "#38bdf8", collected: false },
      { x: 16, y: 2, color: "#f59e0b", collected: false },
      { x: 16, y: 12, color: "#ef4444", collected: false }
    ],
    guards: [
      { path: [{ x: 6, y: 2 }, { x: 12, y: 2 }, { x: 12, y: 8 }, { x: 6, y: 8 }], speed: 75, detectionRadius: 80 },
      { path: [{ x: 6, y: 11 }, { x: 12, y: 11 }], speed: 80, detectionRadius: 75 }
    ]
  },
  2: {
    name: "Server Vault",
    spawn: { x: 2, y: 7 },
    exit: { x: 18, y: 7 },
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,3,3,3,1,0,0,0,0,0,0,0,0,0,0,1,2,2,2,1],
      [1,3,3,3,4,0,0,5,0,0,0,0,5,0,0,4,2,2,2,1],
      [1,3,3,3,1,0,0,0,0,0,0,0,0,0,0,1,2,2,2,1],
      [1,1,4,1,1,0,0,1,1,4,4,1,1,0,0,1,1,4,1,1],
      [1,0,0,0,0,0,0,1,3,3,3,3,1,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,1,3,3,3,3,1,0,0,0,0,0,0,1],
      [1,0,0,5,0,0,0,4,3,3,3,3,4,0,0,0,5,0,0,1],
      [1,0,0,0,0,0,0,1,3,3,3,3,1,0,0,0,0,0,0,1],
      [1,1,1,4,1,0,0,1,1,4,4,1,1,0,0,1,1,4,1,1],
      [1,2,2,2,1,0,0,0,0,0,0,0,0,0,0,1,3,3,3,1],
      [1,2,2,2,4,0,0,0,0,5,0,0,0,0,0,4,3,3,3,1],
      [1,2,2,2,1,0,0,0,0,0,0,0,0,0,0,1,3,3,3,1],
      [1,2,2,2,1,0,0,0,0,0,0,0,0,0,0,1,3,3,3,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    decorations: [
      { type: "terminal", x: 1, y: 1 },
      { type: "terminal", x: 9, y: 6 },
      { type: "terminal", x: 10, y: 6 },
      { type: "desk", x: 17, y: 1 },
      { type: "desk", x: 1, y: 11 },
      { type: "plant", x: 18, y: 3 },
      { type: "terminal", x: 17, y: 12 }
    ],
    keycards: [
      { x: 2, y: 2, color: "#38bdf8", collected: false },
      { x: 10, y: 6, color: "#f59e0b", collected: false },
      { x: 17, y: 2, color: "#a855f7", collected: false },
      { x: 17, y: 12, color: "#ef4444", collected: false }
    ],
    guards: [
      { path: [{ x: 5, y: 2 }, { x: 14, y: 2 }], speed: 95, detectionRadius: 90 },
      { path: [{ x: 5, y: 11 }, { x: 14, y: 11 }], speed: 95, detectionRadius: 90 },
      { path: [{ x: 5, y: 5 }, { x: 5, y: 8 }, { x: 14, y: 8 }, { x: 14, y: 5 }], speed: 90, detectionRadius: 85 },
      { path: [{ x: 14, y: 5 }, { x: 14, y: 8 }], speed: 85, detectionRadius: 80 }
    ],
    switches: [
      { x: 17, y: 3, type: "door", target: { x: 9, y: 4 }, activated: false },
      { x: 2, y: 3, type: "door", target: { x: 10, y: 9 }, activated: false },
      { x: 17, y: 11, type: "door", target: { x: 7, y: 7 }, activated: false },
      { x: 2, y: 12, type: "power", activated: false }
    ]
  },
  3: {
    name: "Executive Floor",
    spawn: { x: 2, y: 6 },
    exit: { x: 18, y: 6 },
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,2,2,2,2,2,1,0,0,0,0,0,0,1,3,3,3,3,3,1],
      [1,2,2,2,2,2,4,0,0,5,0,0,0,4,3,3,3,3,3,1],
      [1,2,2,2,2,2,1,0,0,0,0,0,0,1,3,3,3,3,3,1],
      [1,1,1,4,1,1,1,0,0,1,1,0,0,1,1,4,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1],
      [1,0,0,5,0,0,0,0,0,0,0,0,0,0,0,0,5,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,4,1,1,1,0,0,0,1,1,0,0,0,1,1,1,4,1,1],
      [1,3,3,3,3,1,0,0,0,1,1,0,0,0,1,2,2,2,2,1],
      [1,3,3,3,3,4,0,0,0,0,0,0,0,0,4,2,2,2,2,1],
      [1,3,3,3,3,1,0,0,5,0,0,5,0,0,1,2,2,2,2,1],
      [1,3,3,3,3,1,0,0,0,0,0,0,0,0,1,2,2,2,2,1],
      [1,3,3,3,3,1,0,0,0,0,0,0,0,0,1,2,2,2,2,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    decorations: [
      { type: "desk", x: 2, y: 1 },
      { type: "plant", x: 1, y: 3 },
      { type: "plant", x: 5, y: 1 },
      { type: "terminal", x: 16, y: 1 },
      { type: "terminal", x: 2, y: 11 },
      { type: "desk", x: 16, y: 10 },
      { type: "plant", x: 18, y: 13 }
    ],
    keycards: [
      { x: 3, y: 2, color: "#38bdf8", collected: false },
      { x: 17, y: 2, color: "#f59e0b", collected: false },
      { x: 3, y: 12, color: "#ef4444", collected: false }
    ],
    guards: [
      { path: [{ x: 7, y: 2 }, { x: 12, y: 2 }, { x: 12, y: 7 }, { x: 7, y: 7 }], speed: 90, detectionRadius: 85 },
      { path: [{ x: 6, y: 11 }, { x: 13, y: 11 }], speed: 90, detectionRadius: 85 }
    ],
    switches: [
      { x: 4, y: 2, type: "power", activated: false },
      { x: 17, y: 12, type: "door", target: { x: 15, y: 4 }, activated: false }
    ]
  }
};

const mainMenu = document.getElementById("main-menu");
const instructionsModal = document.getElementById("instructions-modal");
const startBtn = document.getElementById("start-btn");
const instructionsBtn = document.getElementById("instructions-btn");
const closeInstructionsBtn = document.getElementById("close-instructions-btn");
const pauseModal = document.getElementById("pause-modal");
const resumeBtn = document.getElementById("resume-btn");
const restartBtn = document.getElementById("restart-btn");
const menuBtn = document.getElementById("menu-btn");
const levelButtons = document.querySelectorAll(".level-btn");

let unlockedLevel = Math.max(1, Math.min(3, Number(localStorage.getItem("keycardHuntUnlockedLevel")) || 1));
let selectedLevel = 1;
let gameState = "MENU"; // "MENU" | "PLAYING" | "GAME_OVER" | "VICTORY"
let animationFrameId = null;
let lastTime = 0;
let inRestrictedZone = false;
let securityPenalties = 0;
let alarmFlash = 0;
let guardDetectCooldown = 0;
let securityDisabledTimer = 0;
let activeGuards = [];
let collectedKeycards = 0;
let totalKeycards = 0;
let score = 0;
let timeRemaining = 120;
let switchEnergy = 100;
let overrideUses = 1;
let resourceWarnCooldown = 0;
let screenFade = 1;
let particles = [];
let audioCtx = null;

function playSound(type) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === "keycard") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "alarm") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(320, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === "door") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.2);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === "switch") {
      osc.type = "square";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.setValueAtTime(640, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.16);
    }
  } catch (_) {
    // Ignore audio errors if blocked by browser policy
  }
}

function spawnParticles(x, y, color, count = 12) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 40 + Math.random() * 80;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.7,
      color
    });
  }
}
let notification = { text: "", timer: 0, color: "#10b981" };

const keys = {};

const player = {
  x: 0,
  y: 0,
  radius: 12,
  speed: 170,
  angle: 0,
  isMoving: false,
  animTime: 0
};

function initPlayer() {
  const level = LEVELS[selectedLevel];
  const spawn = level.spawn;
  player.x = spawn.x * TILE_SIZE + TILE_SIZE / 2;
  player.y = spawn.y * TILE_SIZE + TILE_SIZE / 2;
  player.angle = 0;
  player.isMoving = false;
  player.animTime = 0;
  inRestrictedZone = false;
  securityPenalties = 0;
  alarmFlash = 0;
  guardDetectCooldown = 0;
  securityDisabledTimer = 0;
  if (level.switches) {
    level.switches.forEach((sw) => {
      sw.activated = false;
      if (sw.type === "door" && sw.target) {
        level.map[sw.target.y][sw.target.x] = 1; // Sealed until switch activated
      }
    });
  }
  activeGuards = level.guards.map((g) => ({
    ...g,
    x: g.path[0].x * TILE_SIZE + TILE_SIZE / 2,
    y: g.path[0].y * TILE_SIZE + TILE_SIZE / 2,
    angle: 0,
    targetIndex: 1 % g.path.length,
    alerted: false
  }));
  level.keycards.forEach((k) => (k.collected = false));
  collectedKeycards = 0;
  totalKeycards = level.keycards.length;
  score = 0;
  timeRemaining = selectedLevel === 1 ? 120 : selectedLevel === 2 ? 150 : 180;
  switchEnergy = selectedLevel === 2 ? 100 : 150;
  overrideUses = selectedLevel === 2 ? 1 : 2;
  resourceWarnCooldown = 0;
  screenFade = 1;
  particles = [];
  notification = { text: "", timer: 0, color: "#10b981" };
}

function updateLevelButtonsUI() {
  levelButtons.forEach((btn) => {
    const lvl = Number(btn.dataset.level);
    const isLocked = lvl > unlockedLevel;
    btn.classList.toggle("locked", isLocked);
    btn.disabled = isLocked;
  });
}

updateLevelButtonsUI();

levelButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const lvl = Number(btn.dataset.level);
    if (lvl > unlockedLevel) return;
    levelButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedLevel = lvl;
  });
});

startBtn.addEventListener("click", () => {
  if (selectedLevel > unlockedLevel) {
    selectedLevel = 1;
  }
  gameState = "PLAYING";
  mainMenu.classList.add("hidden");
  initPlayer();
  lastTime = performance.now();
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(gameLoop);
});

function updateGuards(dt) {
  if (guardDetectCooldown > 0) {
    guardDetectCooldown = Math.max(0, guardDetectCooldown - dt);
  }

  activeGuards.forEach((guard) => {
    const target = guard.path[guard.targetIndex];
    const tx = target.x * TILE_SIZE + TILE_SIZE / 2;
    const ty = target.y * TILE_SIZE + TILE_SIZE / 2;

    const dx = tx - guard.x;
    const dy = ty - guard.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 4) {
      guard.targetIndex = (guard.targetIndex + 1) % guard.path.length;
    } else {
      guard.angle = Math.atan2(dy, dx);
      guard.x += (dx / dist) * guard.speed * dt;
      guard.y += (dy / dist) * guard.speed * dt;
    }

    if (securityDisabledTimer > 0) {
      guard.alerted = false;
    } else {
      const playerDx = player.x - guard.x;
      const playerDy = player.y - guard.y;
      const playerDist = Math.hypot(playerDx, playerDy);
      const angleToPlayer = Math.atan2(playerDy, playerDx);
      let angleDiff = angleToPlayer - guard.angle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

      guard.alerted = playerDist < guard.detectionRadius && Math.abs(angleDiff) <= GUARD_FOV / 2;
    }

    if (guard.alerted && guardDetectCooldown === 0) {
      securityPenalties++;
      score = Math.max(0, score - 100);
      guardDetectCooldown = 2.0;
      alarmFlash = 1;
      playSound("alarm");
      notification = {
        text: `DETECTED BY GUARD! PENALTY #${securityPenalties}`,
        timer: 2.2,
        color: "#ef4444"
      };
    }
  });
}

function drawGuards() {
  activeGuards.forEach((guard) => {
    ctx.save();

    // Directional vision cone (hidden/dimmed when sensors disabled)
    if (securityDisabledTimer <= 0) {
      ctx.fillStyle = guard.alerted
        ? "rgba(239, 68, 68, 0.28)"
        : "rgba(245, 158, 11, 0.14)";
      ctx.strokeStyle = guard.alerted
        ? "rgba(239, 68, 68, 0.65)"
        : "rgba(245, 158, 11, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(guard.x, guard.y);
      ctx.arc(
        guard.x,
        guard.y,
        guard.detectionRadius,
        guard.angle - GUARD_FOV / 2,
        guard.angle + GUARD_FOV / 2
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Guard body
    ctx.translate(guard.x, guard.y);
    ctx.rotate(guard.angle);

    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = guard.alerted ? "#ef4444" : "#f59e0b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Guard visor
    ctx.fillStyle = guard.alerted ? "#ef4444" : "#fbbf24";
    ctx.fillRect(4, -5, 6, 10);

    ctx.restore();

    // Guard alert "!" indicator
    if (guard.alerted) {
      ctx.save();
      ctx.fillStyle = "#ef4444";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", guard.x, guard.y - 18);
      ctx.restore();
    }
  });
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

function drawParticles() {
  particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

instructionsBtn.addEventListener("click", () => {
  instructionsModal.classList.remove("hidden");
});

closeInstructionsBtn.addEventListener("click", () => {
  instructionsModal.classList.add("hidden");
});

function togglePause() {
  if (gameState === "PLAYING") {
    gameState = "PAUSED";
    pauseModal.classList.remove("hidden");
  } else if (gameState === "PAUSED") {
    gameState = "PLAYING";
    pauseModal.classList.add("hidden");
    lastTime = performance.now();
    animationFrameId = requestAnimationFrame(gameLoop);
  }
}

resumeBtn.addEventListener("click", togglePause);

restartBtn.addEventListener("click", () => {
  pauseModal.classList.add("hidden");
  gameState = "PLAYING";
  initPlayer();
  lastTime = performance.now();
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(gameLoop);
});

menuBtn.addEventListener("click", () => {
  pauseModal.classList.add("hidden");
  gameState = "MENU";
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  mainMenu.classList.remove("hidden");
});

window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === "Escape" && (gameState === "PLAYING" || gameState === "GAME_OVER" || gameState === "VICTORY" || gameState === "PAUSED")) {
    gameState = "MENU";
    pauseModal.classList.add("hidden");
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    mainMenu.classList.remove("hidden");
  }
  if (e.key.toLowerCase() === "p" && (gameState === "PLAYING" || gameState === "PAUSED")) {
    togglePause();
  }
  if (e.key.toLowerCase() === "r" && (gameState === "GAME_OVER" || gameState === "VICTORY")) {
    gameState = "PLAYING";
    initPlayer();
    lastTime = performance.now();
    animationFrameId = requestAnimationFrame(gameLoop);
  }
  if (e.key.toLowerCase() === "n" && gameState === "VICTORY" && selectedLevel < 3) {
    selectedLevel++;
    gameState = "PLAYING";
    initPlayer();
    lastTime = performance.now();
    animationFrameId = requestAnimationFrame(gameLoop);
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

function drawTile(col, row, type) {
  const x = col * TILE_SIZE;
  const y = row * TILE_SIZE;

  if (type === 0) {
    // Security corridor floor
    ctx.fillStyle = (col + row) % 2 === 0 ? "#161b24" : "#191f2a";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
  } else if (type === 1) {
    // Wall
    ctx.fillStyle = "#262f3d";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = "#334155";
    ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    ctx.strokeStyle = "#0f172a";
    ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
  } else if (type === 2) {
    // Office room floor (slate carpet)
    ctx.fillStyle = (col + row) % 2 === 0 ? "#1e293b" : "#212d40";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
    ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
  } else if (type === 3) {
    // Restricted area floor
    ctx.fillStyle = "#241418";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.strokeStyle = "rgba(239, 68, 68, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + TILE_SIZE);
    ctx.lineTo(x + TILE_SIZE, y);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(239, 68, 68, 0.15)";
    ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
  } else if (type === 4) {
    // Security door
    ctx.fillStyle = "#161b24";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = "#0f766e";
    ctx.fillRect(x + 4, y + 14, TILE_SIZE - 8, 12);
    ctx.strokeStyle = "#2dd4bf";
    ctx.strokeRect(x + 4, y + 14, TILE_SIZE - 8, 12);
  } else if (type === 5) {
    // Security checkpoint
    ctx.fillStyle = "#191f2a";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 5, y + 5, TILE_SIZE - 10, TILE_SIZE - 10);
    ctx.lineWidth = 1;
    ctx.fillStyle = "rgba(245, 158, 11, 0.15)";
    ctx.fillRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12);
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDecoration(dec) {
  const x = dec.x * TILE_SIZE;
  const y = dec.y * TILE_SIZE;

  if (dec.type === "desk") {
    ctx.fillStyle = "#475569";
    ctx.fillRect(x + 6, y + 10, TILE_SIZE - 12, 18);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x + 14, y + 13, 12, 7);
  } else if (dec.type === "plant") {
    ctx.fillStyle = "#78350f";
    ctx.beginPath();
    ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#10b981";
    ctx.beginPath();
    ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (dec.type === "terminal") {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);
    ctx.strokeStyle = "#10b981";
    ctx.strokeRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);
    ctx.fillStyle = "#10b981";
    ctx.fillRect(x + 13, y + 13, 14, 8);
  }
}

function renderFacility() {
  const level = LEVELS[selectedLevel];
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      drawTile(col, row, level.map[row][col]);
    }
  }

  level.decorations.forEach(drawDecoration);
  drawSwitches(level.switches || []);
  drawExit(level.exit);
  drawKeycards(level.keycards);
  drawGuards();
  drawPlayer();
  drawParticles();
  renderHUD(level);
  if (selectedLevel === 1) {
    renderGuidedTip();
  }

  // Screen fade-in transition
  if (screenFade > 0) {
    ctx.fillStyle = `rgba(9, 11, 16, ${screenFade})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Flashing red alarm vignette when in restricted zone
  if (alarmFlash > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(239, 68, 68, ${alarmFlash * 0.65})`;
    ctx.lineWidth = 14;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  // Collection notification toast
  if (resourceWarnCooldown > 0) {
    resourceWarnCooldown = Math.max(0, resourceWarnCooldown - dt);
  }

  // Switch interaction with resource cap
  if (level.switches) {
    level.switches.forEach((sw) => {
      if (sw.activated) return;
      const sx = sw.x * TILE_SIZE + TILE_SIZE / 2;
      const sy = sw.y * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(player.x - sx, player.y - sy) < player.radius + 12) {
        if (sw.type === "door" && sw.target) {
          if (switchEnergy < 50) {
            if (resourceWarnCooldown === 0) {
              resourceWarnCooldown = 2.0;
              notification = {
                text: "INSUFFICIENT SWITCH ENERGY!",
                timer: 2.0,
                color: "#ef4444"
              };
            }
            return;
          }
          switchEnergy -= 50;
          sw.activated = true;
          level.map[sw.target.y][sw.target.x] = 4; // Unlock security door
          playSound("switch");
          spawnParticles(sx, sy, "#38bdf8", 14);
          notification = {
            text: "ACCESS PANEL ACTIVATED (-50 ENERGY)",
            timer: 2.4,
            color: "#38bdf8"
          };
        } else if (sw.type === "power") {
          if (overrideUses <= 0) {
            if (resourceWarnCooldown === 0) {
              resourceWarnCooldown = 2.0;
              notification = {
                text: "NO SECURITY OVERRIDES REMAINING!",
                timer: 2.0,
                color: "#ef4444"
              };
            }
            return;
          }
          overrideUses -= 1;
          sw.activated = true;
          securityDisabledTimer = 6.0;
          playSound("switch");
          spawnParticles(sx, sy, "#a855f7", 14);
          notification = {
            text: "POWER OVERRIDE: SENSORS DISABLED (6s)",
            timer: 2.4,
            color: "#a855f7"
          };
        }
      }
    });
  }

  if (securityDisabledTimer > 0) {
    securityDisabledTimer = Math.max(0, securityDisabledTimer - dt);
  }

  if (notification.timer > 0) {
    const alpha = Math.min(1, notification.timer / 0.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(9, 11, 16, 0.9)";
    ctx.fillRect(canvas.width / 2 - 150, 52, 300, 32);
    ctx.strokeStyle = notification.color;
    ctx.strokeRect(canvas.width / 2 - 150, 52, 300, 32);
    ctx.fillStyle = notification.color;
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(notification.text, canvas.width / 2, 73);
    ctx.restore();
  }
}

function renderHUD(level) {
  ctx.save();
  ctx.fillStyle = "rgba(9, 11, 16, 0.88)";
  ctx.fillRect(0, 0, canvas.width, 40);
  ctx.strokeStyle = inRestrictedZone ? "#ef4444" : "rgba(16, 185, 129, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.lineTo(canvas.width, 40);
  ctx.stroke();

  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "left";

  // Current level
  ctx.fillStyle = "#10b981";
  ctx.fillText(`SECTOR 0${selectedLevel}: ${level.name.toUpperCase()}`, 14, 25);

  // Keycards collected
  ctx.fillStyle = "#fbbf24";
  ctx.fillText(`KEYCARDS: ${collectedKeycards}/${totalKeycards}`, 225, 25);

  // Score
  ctx.fillStyle = "#38bdf8";
  ctx.fillText(`SCORE: ${score}`, 345, 25);

  // Countdown Timer
  const mins = String(Math.floor(timeRemaining / 60)).padStart(2, "0");
  const secs = String(Math.floor(timeRemaining % 60)).padStart(2, "0");
  ctx.fillStyle = timeRemaining <= 20 ? "#ef4444" : "#e5e7eb";
  ctx.fillText(`TIME: ${mins}:${secs}`, 445, 25);

  // Security alert level
  const alertLevel =
    securityPenalties >= 2 || inRestrictedZone
      ? "CRITICAL"
      : securityPenalties === 1
      ? "ELEVATED"
      : "LOW";
  ctx.fillStyle =
    alertLevel === "CRITICAL" ? "#ef4444" : alertLevel === "ELEVATED" ? "#f59e0b" : "#10b981";
  ctx.fillText(`ALERT: ${alertLevel} (${securityPenalties}/${MAX_PENALTIES})`, 540, 25);

  // Mission status
  const status =
    collectedKeycards === totalKeycards ? "EXTRACT" : "INFILTRATE";
  ctx.textAlign = "right";
  ctx.fillStyle = collectedKeycards === totalKeycards ? "#34d399" : "#9ca3af";
  ctx.fillText(`STATUS: ${status}`, canvas.width - 14, 25);

  // Resource counter for levels with switches (Level 2+)
  if (selectedLevel >= 2) {
    ctx.fillStyle = "rgba(9, 11, 16, 0.85)";
    ctx.fillRect(0, canvas.height - 28, canvas.width, 28);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - 28);
    ctx.lineTo(canvas.width, canvas.height - 28);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = switchEnergy > 0 ? "#38bdf8" : "#ef4444";
    ctx.fillText(`SWITCH ENERGY: ${switchEnergy}`, 14, canvas.height - 10);

    ctx.fillStyle = overrideUses > 0 ? "#c084fc" : "#ef4444";
    ctx.fillText(`SECURITY OVERRIDES: ${overrideUses}`, 185, canvas.height - 10);
  }

  ctx.restore();
}

function renderGuidedTip() {
  let tip = "TIP: Use WASD or Arrow Keys to move. Collect all 3 glowing keycards.";
  if (collectedKeycards === 1) {
    tip = "TIP: Stay out of guards' amber vision cones to avoid detection.";
  } else if (collectedKeycards === 2) {
    tip = "TIP: Red-striped areas are restricted zones—entering triggers an alarm!";
  } else if (collectedKeycards === totalKeycards) {
    tip = "TIP: All 3 keycards secured! Head to the glowing green EXIT door.";
  }

  ctx.save();
  ctx.fillStyle = "rgba(9, 11, 16, 0.85)";
  ctx.fillRect(0, canvas.height - 30, canvas.width, 30);
  ctx.strokeStyle = "rgba(16, 185, 129, 0.35)";
  ctx.beginPath();
  ctx.moveTo(0, canvas.height - 30);
  ctx.lineTo(canvas.width, canvas.height - 30);
  ctx.stroke();

  ctx.fillStyle = "#d1d5db";
  ctx.font = "12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(tip, canvas.width / 2, canvas.height - 11);
  ctx.restore();
}

function drawSwitches(switches) {
  switches.forEach((sw) => {
    const x = sw.x * TILE_SIZE;
    const y = sw.y * TILE_SIZE;
    ctx.save();
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x + 10, y + 10, TILE_SIZE - 20, TILE_SIZE - 20);
    ctx.strokeStyle = sw.activated ? "#10b981" : sw.type === "power" ? "#a855f7" : "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 10, y + 10, TILE_SIZE - 20, TILE_SIZE - 20);

    ctx.fillStyle = sw.activated ? "#10b981" : sw.type === "power" ? "#c084fc" : "#38bdf8";
    ctx.beginPath();
    ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function drawKeycards(keycards) {
  const t = performance.now() * 0.004;
  keycards.forEach((card, idx) => {
    if (card.collected) return;
    const cx = card.x * TILE_SIZE + TILE_SIZE / 2;
    const bob = Math.sin(t + idx * 1.3) * 3;
    const cy = card.y * TILE_SIZE + TILE_SIZE / 2 + bob;
    const pulse = 0.35 + Math.sin(t * 1.5 + idx) * 0.2;

    ctx.save();

    // Pulsing outer glow ring
    ctx.strokeStyle = card.color;
    ctx.globalAlpha = pulse;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, card.y * TILE_SIZE + TILE_SIZE / 2, 13 + Math.sin(t + idx) * 2, 0, Math.PI * 2);
    ctx.stroke();

    // Keycard body with glow
    ctx.globalAlpha = 1;
    ctx.fillStyle = card.color;
    ctx.shadowColor = card.color;
    ctx.shadowBlur = 12;
    ctx.fillRect(cx - 9, cy - 6, 18, 12);

    // Magnetic stripe & chip detail
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(cx - 9, cy - 3, 18, 3);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(cx - 6, cy + 2, 4, 3);

    ctx.restore();
  });
}

function isCollidingWithWall(nx, ny, radius) {
  const level = LEVELS[selectedLevel];
  const map = level.map;
  const left = Math.floor((nx - radius) / TILE_SIZE);
  const right = Math.floor((nx + radius) / TILE_SIZE);
  const top = Math.floor((ny - radius) / TILE_SIZE);
  const bottom = Math.floor((ny + radius) / TILE_SIZE);

  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) {
      if (row < 0 || row >= ROWS || col < 0 || col >= COLS || map[row][col] === 1) {
        return true;
      }
    }
  }

  // Environmental objects (desks, plants, terminals) collision
  for (const dec of level.decorations) {
    const dx = dec.x * TILE_SIZE + TILE_SIZE / 2;
    const dy = dec.y * TILE_SIZE + TILE_SIZE / 2;
    if (Math.hypot(nx - dx, ny - dy) < radius + 11) {
      return true;
    }
  }

  return false;
}

function updatePlayer(dt) {
  let dx = 0;
  let dy = 0;

  if (keys["w"] || keys["arrowup"]) dy -= 1;
  if (keys["s"] || keys["arrowdown"]) dy += 1;
  if (keys["a"] || keys["arrowleft"]) dx -= 1;
  if (keys["d"] || keys["arrowright"]) dx += 1;

  player.isMoving = dx !== 0 || dy !== 0;

  if (player.isMoving) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;

    player.angle = Math.atan2(dy, dx);

    const nextX = player.x + dx * player.speed * dt;
    if (!isCollidingWithWall(nextX, player.y, player.radius)) {
      player.x = nextX;
    }

    const nextY = player.y + dy * player.speed * dt;
    if (!isCollidingWithWall(player.x, nextY, player.radius)) {
      player.y = nextY;
    }
  }

  // Check tile-based triggers (doors & restricted boundaries)
  const level = LEVELS[selectedLevel];
  const col = Math.floor(player.x / TILE_SIZE);
  const row = Math.floor(player.y / TILE_SIZE);
  const currentTile = level.map[row] && level.map[row][col];

  const wasInRestricted = inRestrictedZone;
  inRestrictedZone = currentTile === 3;

  if (inRestrictedZone && !wasInRestricted) {
    securityPenalties++;
    score = Math.max(0, score - 100);
    playSound("alarm");
    notification = {
      text: `RESTRICTED ZONE! SECURITY PENALTY #${securityPenalties}`,
      timer: 2.2,
      color: "#ef4444"
    };
  }

  if (inRestrictedZone) {
    alarmFlash = 0.5 + Math.sin(performance.now() * 0.015) * 0.5;
  } else {
    alarmFlash = Math.max(0, alarmFlash - dt * 2);
  }

  // Auto-open door when player steps through
  if (currentTile === 4) {
    level.map[row][col] = 0;
    playSound("door");
    spawnParticles(col * TILE_SIZE + TILE_SIZE / 2, row * TILE_SIZE + TILE_SIZE / 2, "#2dd4bf", 8);
  }

  // Keycard pickup collision
  level.keycards.forEach((card) => {
    if (card.collected) return;
    const kx = card.x * TILE_SIZE + TILE_SIZE / 2;
    const ky = card.y * TILE_SIZE + TILE_SIZE / 2;
    if (Math.hypot(player.x - kx, player.y - ky) < player.radius + 10) {
      card.collected = true;
      collectedKeycards++;
      score += 250;
      playSound("keycard");
      spawnParticles(kx, ky, card.color, 16);
      notification = {
        text:
          collectedKeycards === totalKeycards
            ? "ALL KEYCARDS SECURED!"
            : `KEYCARD ACQUIRED (${collectedKeycards}/${totalKeycards})`,
        timer: 2.2,
        color: card.color
      };
    }
  });

  if (resourceWarnCooldown > 0) {
    resourceWarnCooldown = Math.max(0, resourceWarnCooldown - dt);
  }

  // Switch interaction with resource cap
  if (level.switches) {
    level.switches.forEach((sw) => {
      if (sw.activated) return;
      const sx = sw.x * TILE_SIZE + TILE_SIZE / 2;
      const sy = sw.y * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(player.x - sx, player.y - sy) < player.radius + 12) {
        if (sw.type === "door" && sw.target) {
          if (switchEnergy < 50) {
            if (resourceWarnCooldown === 0) {
              resourceWarnCooldown = 2.0;
              notification = {
                text: "INSUFFICIENT SWITCH ENERGY!",
                timer: 2.0,
                color: "#ef4444"
              };
            }
            return;
          }
          switchEnergy -= 50;
          sw.activated = true;
          level.map[sw.target.y][sw.target.x] = 4; // Unlock security door
          playSound("switch");
          spawnParticles(sx, sy, "#38bdf8", 14);
          notification = {
            text: "ACCESS PANEL ACTIVATED (-50 ENERGY)",
            timer: 2.4,
            color: "#38bdf8"
          };
        } else if (sw.type === "power") {
          if (overrideUses <= 0) {
            if (resourceWarnCooldown === 0) {
              resourceWarnCooldown = 2.0;
              notification = {
                text: "NO SECURITY OVERRIDES REMAINING!",
                timer: 2.0,
                color: "#ef4444"
              };
            }
            return;
          }
          overrideUses -= 1;
          sw.activated = true;
          securityDisabledTimer = 6.0;
          playSound("switch");
          spawnParticles(sx, sy, "#a855f7", 14);
          notification = {
            text: "POWER OVERRIDE: SENSORS DISABLED (6s)",
            timer: 2.4,
            color: "#a855f7"
          };
        }
      }
    });
  }

  if (securityDisabledTimer > 0) {
    securityDisabledTimer = Math.max(0, securityDisabledTimer - dt);
  }

  if (notification.timer > 0) {
    notification.timer = Math.max(0, notification.timer - dt);
  }

  player.animTime += dt;
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);

  // Idle breathing vs walking stride
  const idleScale = player.isMoving ? 1 : 1 + Math.sin(player.animTime * 4) * 0.04;
  const stride = player.isMoving ? Math.sin(player.animTime * 14) * 5 : 0;
  ctx.scale(idleScale, idleScale);

  // Shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.arc(0, 2, player.radius + 1, 0, Math.PI * 2);
  ctx.fill();

  // Animated feet (walking)
  ctx.fillStyle = "#1f2937";
  ctx.beginPath();
  ctx.arc(stride, -7, 4, 0, Math.PI * 2);
  ctx.arc(-stride, 7, 4, 0, Math.PI * 2);
  ctx.fill();

  // Operative shoulders / body
  ctx.fillStyle = "#0f172a";
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, player.radius - 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tactical visor facing forward (+X in local space)
  ctx.fillStyle = "#34d399";
  ctx.fillRect(4, -5, 6, 10);

  ctx.restore();
}

function gameLoop(timestamp) {
  if (gameState !== "PLAYING") return;
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  timeRemaining = Math.max(0, timeRemaining - dt);
  if (screenFade > 0) screenFade = Math.max(0, screenFade - dt * 2.5);
  updateParticles(dt);
  updatePlayer(dt);
  updateGuards(dt);
  renderFacility();

  if (securityPenalties >= MAX_PENALTIES || timeRemaining <= 0 || isResourceSoftLocked()) {
    gameState = "GAME_OVER";
    renderGameOver();
    return;
  }

  const exit = LEVELS[selectedLevel].exit;
  const ex = exit.x * TILE_SIZE + TILE_SIZE / 2;
  const ey = exit.y * TILE_SIZE + TILE_SIZE / 2;
  if (Math.hypot(player.x - ex, player.y - ey) < player.radius + 14) {
    if (collectedKeycards === totalKeycards) {
      const speedBonus = Math.floor(timeRemaining) * 10;
      score += speedBonus;
      if (securityPenalties === 0) {
        score += 500; // Stealth bonus
      }
      if (selectedLevel >= unlockedLevel && unlockedLevel < 3) {
        unlockedLevel = selectedLevel + 1;
        localStorage.setItem("keycardHuntUnlockedLevel", String(unlockedLevel));
        updateLevelButtonsUI();
      }
      gameState = "VICTORY";
      renderVictory();
      return;
    } else if (resourceWarnCooldown === 0) {
      resourceWarnCooldown = 2.0;
      notification = {
        text: `EXIT LOCKED: COLLECT ALL KEYCARDS (${collectedKeycards}/${totalKeycards})`,
        timer: 2.0,
        color: "#ef4444"
      };
    }
  }

  animationFrameId = requestAnimationFrame(gameLoop);
}

function drawExit(exit) {
  const x = exit.x * TILE_SIZE;
  const y = exit.y * TILE_SIZE;
  const unlocked = collectedKeycards === totalKeycards;

  ctx.save();
  ctx.fillStyle = unlocked ? "rgba(16, 185, 129, 0.22)" : "rgba(239, 68, 68, 0.14)";
  ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
  ctx.strokeStyle = unlocked ? "#10b981" : "#ef4444";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);

  ctx.fillStyle = unlocked ? "#34d399" : "#f87171";
  ctx.font = "bold 10px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("EXIT", x + TILE_SIZE / 2, y + TILE_SIZE / 2 + 4);
  ctx.restore();
}

function isResourceSoftLocked() {
  if (selectedLevel < 2 || collectedKeycards >= totalKeycards) return false;
  const level = LEVELS[selectedLevel];
  if (!level.switches) return false;
  const hasUnactivatedDoorSwitch = level.switches.some((sw) => sw.type === "door" && !sw.activated);
  return hasUnactivatedDoorSwitch && switchEnergy < 50;
}

function renderVictory() {
  ctx.fillStyle = "rgba(9, 11, 16, 0.88)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#10b981";
  ctx.font = "bold 34px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`SECTOR 0${selectedLevel} COMPLETE!`, canvas.width / 2, canvas.height / 2 - 48);

  const mins = String(Math.floor(timeRemaining / 60)).padStart(2, "0");
  const secs = String(Math.floor(timeRemaining % 60)).padStart(2, "0");

  ctx.fillStyle = "#e5e7eb";
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillText(`Final Score: ${score}   |   Time Left: ${mins}:${secs}   |   Penalties: ${securityPenalties}`, canvas.width / 2, canvas.height / 2 - 4);

  if (securityPenalties === 0) {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText("STEALTH BONUS: +500 (Zero Security Violations!)", canvas.width / 2, canvas.height / 2 + 26);
  }

  ctx.fillStyle = "#34d399";
  ctx.font = "bold 14px system-ui, sans-serif";
  const nextPrompt = selectedLevel < 3 ? "Press N for Next Sector  |  " : "";
  ctx.fillText(`${nextPrompt}Press R to Replay  |  Press ESC for Main Menu`, canvas.width / 2, canvas.height / 2 + 68);
}

function renderGameOver() {
  ctx.fillStyle = "rgba(9, 11, 16, 0.85)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ef4444";
  ctx.font = "bold 36px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MISSION FAILED", canvas.width / 2, canvas.height / 2 - 24);

  ctx.fillStyle = "#d1d5db";
  ctx.font = "16px system-ui, sans-serif";
  const failReason =
    timeRemaining <= 0
      ? "Time expired! Facility lockdown initiated."
      : isResourceSoftLocked()
      ? "Critical switch energy exhausted! Objectives cannot be completed."
      : "Excessive security violations triggered a facility lockdown.";
  ctx.fillText(failReason, canvas.width / 2, canvas.height / 2 + 12);

  ctx.fillStyle = "#10b981";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillText("Press R to Retry Sector  |  Press ESC for Main Menu", canvas.width / 2, canvas.height / 2 + 52);
}

function updateGuards(dt) {
  if (guardDetectCooldown > 0) {
    guardDetectCooldown = Math.max(0, guardDetectCooldown - dt);
  }

  activeGuards.forEach((guard) => {
    const target = guard.path[guard.targetIndex];
    const tx = target.x * TILE_SIZE + TILE_SIZE / 2;
    const ty = target.y * TILE_SIZE + TILE_SIZE / 2;

    const dx = tx - guard.x;
    const dy = ty - guard.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 4) {
      guard.targetIndex = (guard.targetIndex + 1) % guard.path.length;
    } else {
      guard.angle = Math.atan2(dy, dx);
      guard.x += (dx / dist) * guard.speed * dt;
      guard.y += (dy / dist) * guard.speed * dt;
    }

    if (securityDisabledTimer > 0) {
      guard.alerted = false;
    } else {
      const playerDx = player.x - guard.x;
      const playerDy = player.y - guard.y;
      const playerDist = Math.hypot(playerDx, playerDy);
      const angleToPlayer = Math.atan2(playerDy, playerDx);
      let angleDiff = angleToPlayer - guard.angle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

      guard.alerted = playerDist < guard.detectionRadius && Math.abs(angleDiff) <= GUARD_FOV / 2;
    }

    if (guard.alerted && guardDetectCooldown === 0) {
      securityPenalties++;
      score = Math.max(0, score - 100);
      guardDetectCooldown = 2.0;
      alarmFlash = 1;
      playSound("alarm");
      notification = {
        text: `DETECTED BY GUARD! PENALTY #${securityPenalties}`,
        timer: 2.2,
        color: "#ef4444"
      };
    }
  });
}

function drawGuards() {
  activeGuards.forEach((guard) => {
    ctx.save();

    // Directional vision cone (hidden/dimmed when sensors disabled)
    if (securityDisabledTimer <= 0) {
      ctx.fillStyle = guard.alerted
        ? "rgba(239, 68, 68, 0.28)"
        : "rgba(245, 158, 11, 0.14)";
      ctx.strokeStyle = guard.alerted
        ? "rgba(239, 68, 68, 0.65)"
        : "rgba(245, 158, 11, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(guard.x, guard.y);
      ctx.arc(
        guard.x,
        guard.y,
        guard.detectionRadius,
        guard.angle - GUARD_FOV / 2,
        guard.angle + GUARD_FOV / 2
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Guard body
    ctx.translate(guard.x, guard.y);
    ctx.rotate(guard.angle);

    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = guard.alerted ? "#ef4444" : "#f59e0b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Guard visor
    ctx.fillStyle = guard.alerted ? "#ef4444" : "#fbbf24";
    ctx.fillRect(4, -5, 6, 10);

    ctx.restore();

    // Guard alert "!" indicator
    if (guard.alerted) {
      ctx.save();
      ctx.fillStyle = "#ef4444";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", guard.x, guard.y - 18);
      ctx.restore();
    }
  });
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

function drawParticles() {
  particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}
