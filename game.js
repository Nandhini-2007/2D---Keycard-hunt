const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 600;

const TILE_SIZE = 40;
const COLS = 20;
const ROWS = 15;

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
    ]
  },
  2: {
    name: "Server Vault",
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
    ]
  },
  3: {
    name: "Executive Floor",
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
    ]
  }
};

const mainMenu = document.getElementById("main-menu");
const instructionsModal = document.getElementById("instructions-modal");
const startBtn = document.getElementById("start-btn");
const instructionsBtn = document.getElementById("instructions-btn");
const closeInstructionsBtn = document.getElementById("close-instructions-btn");
const levelButtons = document.querySelectorAll(".level-btn");

let selectedLevel = 1;
let gameState = "MENU"; // "MENU" | "PLAYING"

levelButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    levelButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedLevel = Number(btn.dataset.level);
  });
});

startBtn.addEventListener("click", () => {
  gameState = "PLAYING";
  mainMenu.classList.add("hidden");
  renderFacility();
});

instructionsBtn.addEventListener("click", () => {
  instructionsModal.classList.remove("hidden");
});

closeInstructionsBtn.addEventListener("click", () => {
  instructionsModal.classList.add("hidden");
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && gameState === "PLAYING") {
    gameState = "MENU";
    mainMenu.classList.remove("hidden");
  }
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

  // Subtle HUD header
  ctx.fillStyle = "rgba(9, 11, 16, 0.78)";
  ctx.fillRect(10, 10, 260, 30);
  ctx.strokeStyle = "rgba(16, 185, 129, 0.4)";
  ctx.strokeRect(10, 10, 260, 30);

  ctx.fillStyle = "#10b981";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`SECTOR 0${selectedLevel}: ${level.name.toUpperCase()}`, 20, 29);
}
