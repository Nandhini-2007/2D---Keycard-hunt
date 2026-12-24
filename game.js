const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 600;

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
  renderGamePlaceholder();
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

function renderGamePlaceholder() {
  ctx.fillStyle = "#0d1117";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#10b981";
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`SECTOR 0${selectedLevel} LOADED`, canvas.width / 2, canvas.height / 2 - 12);

  ctx.fillStyle = "#9ca3af";
  ctx.font = "15px system-ui, sans-serif";
  ctx.fillText("Press ESC to return to Main Menu", canvas.width / 2, canvas.height / 2 + 20);
}
