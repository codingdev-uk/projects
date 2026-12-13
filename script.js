const parts = [...document.querySelectorAll(".part[data-part]")];
const slots = [...document.querySelectorAll(".board-slot[data-slot]")];
const progressText = document.getElementById("progressText");
const statusbar = document.getElementById("statusbar");
const statusText = document.getElementById("statusText");
const hint = document.getElementById("workspaceHint");
const reveal = document.getElementById("gobbyReveal");
const resetButtons = [document.getElementById("resetButton"), document.getElementById("revealReset")];
const connectedParts = new Set();
const totalParts = parts.length;

function updateBuild() {
  const complete = connectedParts.size === totalParts;
  progressText.textContent = `${connectedParts.size} of ${totalParts} connected`;
  statusbar.classList.toggle("complete", complete);
  reveal.classList.toggle("visible", complete);
  reveal.setAttribute("aria-hidden", String(!complete));

  if (complete) {
    statusText.textContent = "Build complete — Gobby's computer is ready! Play the Gobby game.";
    hint.textContent = "All parts connected · computer assembled";
  } else {
    statusText.textContent = connectedParts.size
      ? `${totalParts - connectedParts.size} part${totalParts - connectedParts.size === 1 ? "" : "s"} still need connecting.`
      : `Computer not built yet — connect all ${totalParts} parts.`;
    hint.textContent = connectedParts.size
      ? `${connectedParts.size} of ${totalParts} parts connected · keep building!`
      : "Connect each part to the computer to start the build.";
  }

  parts.forEach(part => {
    const name = part.dataset.part;
    const connected = connectedParts.has(name);
    const button = part.querySelector(".connect-button");
    const state = part.querySelector(".part-status");
    button.textContent = connected ? "Disconnect" : "Connect part";
    button.setAttribute("aria-pressed", String(connected));
    state.textContent = connected ? "Connected" : "Not connected";
    part.classList.toggle("connected", connected);
    document.querySelector(`[data-slot="${name}"]`).classList.toggle("connected", connected);
    const check = document.querySelector(`[data-check="${name}"]`);
    check.textContent = connected ? "✓" : "○";
    check.classList.toggle("done", connected);
  });

  window.dispatchEvent(new CustomEvent("build:complete", { detail: { complete } }));
}

parts.forEach(part => {
  part.querySelector(".connect-button").addEventListener("click", () => {
    const name = part.dataset.part;
    if (connectedParts.has(name)) connectedParts.delete(name);
    else connectedParts.add(name);
    updateBuild();
  });
});

resetButtons.forEach(button => button.addEventListener("click", () => {
  connectedParts.clear();
  updateBuild();
}));

const gamePanel = document.getElementById("gamePanel");
const gameCard = document.querySelector(".reveal-card");
const gameCanvas = document.getElementById("gameCanvas");
const gameContext = gameCanvas.getContext("2d");
const gameScore = document.getElementById("gameScore");
const gameOverMessage = document.getElementById("gameOverMessage");
const playGameButton = document.getElementById("playGameButton");
const restartGameButton = document.getElementById("restartGameButton");
const jumpButton = document.getElementById("jumpButton");
const backToGobbyButton = document.getElementById("backToGobbyButton");
let buildComplete = false;
let gameRunning = false;
let animationFrame = 0;
let previousFrame = 0;
let elapsed = 0;
let playerY = 0;
let playerVelocity = 0;
let grounded = true;
let obstacles = [];
let nextObstacle = 1;
let score = 0;

function setCanvasSize() {
  gameCanvas.width = Math.max(320, gameCanvas.clientWidth);
  gameCanvas.height = 190;
}

function drawGear(x, y, radius, rotation) {
  gameContext.save();
  gameContext.translate(x, y);
  gameContext.rotate(rotation);
  gameContext.beginPath();
  for (let tooth = 0; tooth < 16; tooth++) {
    const angle = tooth * Math.PI / 8;
    const outer = tooth % 2 === 0 ? radius : radius * 0.78;
    const px = Math.cos(angle) * outer;
    const py = Math.sin(angle) * outer;
    if (tooth === 0) gameContext.moveTo(px, py);
    else gameContext.lineTo(px, py);
  }
  gameContext.closePath();
  gameContext.fillStyle = "#e6bb62";
  gameContext.fill();
  gameContext.beginPath();
  gameContext.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
  gameContext.fillStyle = "#23313b";
  gameContext.fill();
  gameContext.restore();
}

function drawGame() {
  const width = gameCanvas.width;
  const height = gameCanvas.height;
  const groundY = height - 27;
  gameContext.clearRect(0, 0, width, height);
  gameContext.fillStyle = "#172632";
  gameContext.fillRect(0, 0, width, height);
  gameContext.fillStyle = "#80e4b7";
  gameContext.globalAlpha = 0.55;
  for (let i = 0; i < 9; i++) {
    gameContext.fillRect((i * 83 + 24) % width, 25 + (i % 3) * 21, 2, 2);
  }
  gameContext.globalAlpha = 1;
  gameContext.strokeStyle = "#547765";
  gameContext.lineWidth = 2;
  gameContext.beginPath();
  gameContext.moveTo(0, groundY + 8);
  gameContext.lineTo(width, groundY + 8);
  gameContext.stroke();

  const playerX = 54;
  const playerHeight = 32;
  const playerTop = playerY || groundY - playerHeight;
  gameContext.fillStyle = "#f1f5ee";
  gameContext.beginPath();
  gameContext.ellipse(playerX + 16, playerTop + 18, 16, 13, 0, 0, Math.PI * 2);
  gameContext.fill();
  gameContext.beginPath();
  gameContext.moveTo(playerX + 3, playerTop + 12);
  gameContext.lineTo(playerX + 5, playerTop - 1);
  gameContext.lineTo(playerX + 14, playerTop + 7);
  gameContext.moveTo(playerX + 19, playerTop + 7);
  gameContext.lineTo(playerX + 28, playerTop - 1);
  gameContext.lineTo(playerX + 30, playerTop + 13);
  gameContext.fill();
  gameContext.fillStyle = "#e9b9bd";
  gameContext.beginPath();
  gameContext.moveTo(playerX + 7, playerTop + 7);
  gameContext.lineTo(playerX + 7, playerTop + 2);
  gameContext.lineTo(playerX + 11, playerTop + 7);
  gameContext.moveTo(playerX + 23, playerTop + 7);
  gameContext.lineTo(playerX + 27, playerTop + 2);
  gameContext.lineTo(playerX + 27, playerTop + 8);
  gameContext.fill();
  gameContext.fillStyle = "#27343a";
  gameContext.beginPath();
  gameContext.arc(playerX + 12, playerTop + 15, 1.6, 0, Math.PI * 2);
  gameContext.arc(playerX + 22, playerTop + 15, 1.6, 0, Math.PI * 2);
  gameContext.fill();
  gameContext.strokeStyle = "#dc969d";
  gameContext.lineWidth = 1.5;
  gameContext.beginPath();
  gameContext.arc(playerX + 17, playerTop + 20, 3, 0.2, Math.PI - 0.2);
  gameContext.stroke();
  gameContext.fillStyle = "#f1f5ee";
  gameContext.fillRect(playerX + 7, playerTop + 27, 8, 5);
  gameContext.fillRect(playerX + 19, playerTop + 27, 8, 5);

  obstacles.forEach(obstacle => {
    drawGear(obstacle.x + 14, groundY - 5, 14, obstacle.rotation);
  });
}

function finishGame() {
  gameRunning = false;
  cancelAnimationFrame(animationFrame);
  gameOverMessage.hidden = false;
  restartGameButton.hidden = false;
  jumpButton.disabled = true;
}

function runFrame(timestamp) {
  if (!gameRunning) return;
  const delta = Math.min((timestamp - (previousFrame || timestamp)) / 1000, 0.04);
  previousFrame = timestamp;
  elapsed += delta;
  const groundY = gameCanvas.height - 27;
  const playerHeight = 32;
  const speed = 230 + Math.min(elapsed * 8, 210);

  if (!grounded) {
    playerVelocity += 1250 * delta;
    playerY += playerVelocity * delta;
    if (playerY >= groundY - playerHeight) {
      playerY = groundY - playerHeight;
      playerVelocity = 0;
      grounded = true;
    }
  }

  nextObstacle -= delta;
  if (nextObstacle <= 0) {
    obstacles.push({ x: gameCanvas.width + 20, rotation: 0 });
    nextObstacle = 1.05 + Math.random() * 0.9;
  }
  obstacles.forEach(obstacle => {
    obstacle.x -= speed * delta;
    obstacle.rotation += delta * 3;
  });
  obstacles = obstacles.filter(obstacle => obstacle.x > -35);

  const playerTop = playerY || groundY - playerHeight;
  const hit = obstacles.some(obstacle =>
    54 + 29 > obstacle.x + 3 && 54 + 4 < obstacle.x + 25 &&
    playerTop + 29 > groundY - 22 && playerTop + 3 < groundY
  );
  score = Math.floor(elapsed * 10);
  gameScore.textContent = `Score: ${score}`;
  drawGame();
  if (hit) {
    finishGame();
    return;
  }
  animationFrame = requestAnimationFrame(runFrame);
}

function startGame() {
  if (!buildComplete) return;
  setCanvasSize();
  gameCard.classList.add("playing");
  gamePanel.hidden = false;
  gameOverMessage.hidden = true;
  restartGameButton.hidden = true;
  jumpButton.disabled = false;
  elapsed = 0;
  score = 0;
  obstacles = [];
  nextObstacle = 1;
  previousFrame = 0;
  playerY = gameCanvas.height - 27 - 32;
  playerVelocity = 0;
  grounded = true;
  gameScore.textContent = "Score: 0";
  gameRunning = true;
  drawGame();
  animationFrame = requestAnimationFrame(runFrame);
}

function closeGame() {
  gameRunning = false;
  cancelAnimationFrame(animationFrame);
  gamePanel.hidden = true;
  gameCard.classList.remove("playing");
  jumpButton.disabled = false;
}

function jump() {
  if (!gameRunning || !grounded) return;
  grounded = false;
  playerVelocity = -470;
}

playGameButton.addEventListener("click", startGame);
restartGameButton.addEventListener("click", startGame);
jumpButton.addEventListener("click", jump);
backToGobbyButton.addEventListener("click", closeGame);
window.addEventListener("resize", () => {
  if (gameRunning) {
    setCanvasSize();
    drawGame();
  }
});
window.addEventListener("keydown", event => {
  if (event.code === "Space" || event.code === "ArrowUp") {
    if (gameRunning) {
      event.preventDefault();
      jump();
    }
  }
});
window.addEventListener("build:complete", event => {
  buildComplete = event.detail.complete;
  if (!buildComplete) closeGame();
});

updateBuild();