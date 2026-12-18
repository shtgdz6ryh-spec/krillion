const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("scoreDisplay");
const highScoreDisplay = document.getElementById("highScoreDisplay");
const menuOverlay = document.getElementById("menuOverlay");
const menuTitle = document.getElementById("menuTitle");
const menuSubtitle = document.getElementById("menuSubtitle");
const startBtn = document.getElementById("startBtn");
const blankBtn = document.getElementById("blankBtn");

function resizeCanvas() {
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Load saved high score
let highScore = localStorage.getItem("krillionHighScore") || 0;
highScoreDisplay.textContent = highScore;

let player, plankton, predators, score;
let isPlaying = false;
const mouse = { x: canvas.width / 2, y: canvas.height / 2 };

window.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

function initGame() {
  player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 10,
    speed: 0.08,
    color: "#ff6b6b"
  };
  plankton = [];
  predators = [];
  score = 0;
  scoreDisplay.textContent = score;

  for (let i = 0; i < 45; i++) spawnPlankton();
  for (let i = 0; i < 5; i++) spawnPredator();
}

function spawnPlankton() {
  plankton.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: 4
  });
}

function spawnPredator() {
  predators.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: 32,
    vx: (Math.random() - 0.5) * 4.5,
    vy: (Math.random() - 0.5) * 4.5
  });
}

function endGame() {
  isPlaying = false;
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("krillionHighScore", highScore);
    highScoreDisplay.textContent = highScore;
  }
  menuTitle.textContent = "GAME OVER";
  menuSubtitle.textContent = `You scored ${score} points! Can you beat your best of ${highScore}?`;
  startBtn.textContent = "Play Again";
  menuOverlay.style.display = "flex";
}

function update() {
  if (!isPlaying) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Move player
  player.x += (mouse.x - player.x) * player.speed;
  player.y += (mouse.y - player.y) * player.speed;

  // Draw player
  ctx.fillStyle = player.color;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.size, 0, Math.PI * 2);
  ctx.fill();

  // Plankton
  ctx.fillStyle = "#4ecdc4";
  plankton.forEach((food, index) => {
    ctx.beginPath();
    ctx.arc(food.x, food.y, food.size, 0, Math.PI * 2);
    ctx.fill();

    const dist = Math.hypot(player.x - food.x, player.y - food.y);
    if (dist < player.size + food.size) {
      plankton.splice(index, 1);
      player.size += 0.25;
      score += 10;
      scoreDisplay.textContent = score;
      spawnPlankton();
    }
  });

  // Predators
  ctx.fillStyle = "#ff2e63";
  predators.forEach((enemy) => {
    enemy.x += enemy.vx;
    enemy.y += enemy.vy;

    if (enemy.x < 0 || enemy.x > canvas.width) enemy.vx *= -1;
    if (enemy.y < 0 || enemy.y > canvas.height) enemy.vy *= -1;

    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, enemy.size, 0, Math.PI * 2);
    ctx.fill();

    const dist = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    if (dist < player.size + enemy.size) {
      endGame();
    }
  });

  requestAnimationFrame(update);
}

startBtn.addEventListener("click", () => {
  initGame();
  menuOverlay.style.display = "none";
  isPlaying = true;
  update();
});

// Only run if NOT already inside the about:blank iframe
if (window.self === window.top) {
  let launched = false;

  function launchGameInBlankTab() {
    if (launched) return;
    const win = window.open("about:blank", "_blank");
    
    // If Chrome blocked the automatic popup, wait for a single click
    if (!win) return;

    launched = true;
    win.document.title = "New Tab";
    win.document.body.style.margin = "0";
    win.document.body.style.overflow = "hidden";

    const iframe = win.document.createElement("iframe");
    iframe.style.width = "100vw";
    iframe.style.height = "100vh";
    iframe.style.border = "none";
    iframe.src = window.location.href;

    win.document.body.appendChild(iframe);
  }

  // 1. Try automatically as soon as the page loads (works if popups are allowed)
  window.addEventListener("load", launchGameInBlankTab);

  // 2. Fallback: if Chrome blocked the auto-popup, open cleanly on first click
  document.addEventListener("click", launchGameInBlankTab, { once: true });
}
