const parts = [...document.querySelectorAll(".part[data-part]")];
const progressText = document.getElementById("progressText");
const statusbar = document.getElementById("statusbar");
const statusText = document.getElementById("statusText");
const hint = document.getElementById("workspaceHint");
const reveal = document.getElementById("gobbyReveal");
const resetButtons = [document.getElementById("resetButton"), document.getElementById("revealReset")];
const connectedParts = new Set();
const totalParts = parts.length;
const canvas = document.getElementById("gobbyCanvas");
const context = canvas.getContext("2d");
const gameOverlay = document.getElementById("gameOverlay");
const gameOverlayText = document.getElementById("gameOverlayText");
const gameStart = document.getElementById("gameStart");
const gameScore = document.getElementById("gameScore");
const gameStatus = document.getElementById("gameStatus");
const groundY = 166;
const player = { x: 78, y: groundY - 44, width: 42, height: 44, velocityY: 0 };
let obstacles = [];
let gameActive = false;
let animationFrame = 0;
let lastFrameTime = 0;
let spawnTimer = 0;
let score = 0;
let floorOffset = 0;
let wasComplete = false;

function drawCat(x, y) {
  context.save();
  context.translate(x, y);
  context.fillStyle = "#f4f3e8";
  context.strokeStyle = "#cad9d3";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(11, 30);
  context.bezierCurveTo(-3, 27, 1, 13, 9, 20);
  context.stroke();
  context.beginPath();
  context.ellipse(22, 33, 15, 10, 0, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.beginPath();
  context.moveTo(11, 13);
  context.lineTo(12, 1);
  context.lineTo(21, 8);
  context.lineTo(30, 1);
  context.lineTo(34, 14);
  context.arc(22, 17, 13, 0, Math.PI, true);
  context.closePath();
  context.fill();
  context.stroke();
  context.fillStyle = "#e9b9bd";
  context.beginPath();
  context.moveTo(14, 8);
  context.lineTo(14, 4);
  context.lineTo(19, 9);
  context.moveTo(27, 9);
  context.lineTo(31, 4);
  context.lineTo(32, 9);
  context.fill();
  context.fillStyle = "#80bd92";
  context.beginPath();
  context.ellipse(18, 17, 2, 3, 0, 0, Math.PI * 2);
  context.ellipse(27, 17, 2, 3, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#27333a";
  context.beginPath();
  context.arc(18, 17, 1, 0, Math.PI * 2);
  context.arc(27, 17, 1, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawYarn(obstacle) {
  context.save();
  context.translate(obstacle.x, obstacle.y);
  context.fillStyle = "#e68c91";
  context.strokeStyle = "#f4b4ac";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, 0, obstacle.radius, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.moveTo(-obstacle.radius * 0.7, -obstacle.radius * 0.3);
  context.bezierCurveTo(0, -obstacle.radius, obstacle.radius * 0.7, -obstacle.radius * 0.25, obstacle.radius * 0.5, obstacle.radius * 0.7);
  context.moveTo(-obstacle.radius * 0.8, obstacle.radius * 0.35);
  context.bezierCurveTo(-obstacle.radius * 0.2, -obstacle.radius * 0.1, obstacle.radius * 0.4, -obstacle.radius * 0.3, obstacle.radius * 0.8, -obstacle.radius * 0.55);
  context.stroke();
  context.restore();
}

function drawGame() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#172a31";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#39505a";
  for (let x = 25; x < canvas.width; x += 71) {
    context.fillRect(x, 32 + (x % 3) * 13, 2, 2);
  }
  context.fillStyle = "#80e4b7";
  context.fillRect(0, groundY, canvas.width, 2);
  context.fillStyle = "#49665d";
  for (let x = -floorOffset; x < canvas.width; x += 26) {
    context.fillRect(x, groundY + 9, 12, 2);
  }
  drawCat(player.x, player.y);
  obstacles.forEach(drawYarn);
}

function resetGame() {
  gameActive = false;
  if (animationFrame) cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  lastFrameTime = 0;
  spawnTimer = 0.9;
  score = 0;
  floorOffset = 0;
  obstacles = [];
  player.y = groundY - player.height;
  player.velocityY = 0;
  gameScore.textContent = "Score: 0";
  gameStatus.textContent = "Jump to dodge the yarn!";
  gameOverlayText.textContent = "Ready to play?";
  gameStart.textContent = "Start game";
  gameOverlay.classList.remove("hidden");
  drawGame();
}

function finishGame() {
  gameActive = false;
  gameOverlayText.textContent = `Game over! Score: ${Math.floor(score)}`;
  gameStart.textContent = "Play again";
  gameStatus.textContent = "Gobby bumped a yarn ball!";
  gameOverlay.classList.remove("hidden");
}

function overlapsPlayer(obstacle) {
  const radius = obstacle.radius * 0.78;
  return player.x + 37 > obstacle.x - radius
    && player.x + 5 < obstacle.x + radius
    && player.y + player.height - 3 > obstacle.y - radius
    && player.y + 7 < obstacle.y + radius;
}

function gameLoop(time) {
  if (!gameActive) return;
  const delta = lastFrameTime ? Math.min((time - lastFrameTime) / 1000, 0.035) : 0;
  lastFrameTime = time;
  score += delta * 10;
  const speed = 230 + Math.min(score * 2, 210);
  spawnTimer -= delta;
  if (spawnTimer <= 0) {
    const radius = 12 + Math.random() * 5;
    obstacles.push({ x: canvas.width + radius, y: groundY - radius, radius });
    spawnTimer = Math.max(0.7, 1.35 - score / 180) + Math.random() * 0.45;
  }

  player.velocityY += 1450 * delta;
  player.y = Math.min(groundY - player.height, player.y + player.velocityY * delta);
  if (player.y >= groundY - player.height) player.velocityY = 0;
  obstacles.forEach(obstacle => { obstacle.x -= speed * delta; });
  obstacles = obstacles.filter(obstacle => obstacle.x + obstacle.radius > 0);
  floorOffset = (floorOffset + speed * delta) % 26;
  gameScore.textContent = `Score: ${Math.floor(score)}`;
  drawGame();

  if (obstacles.some(overlapsPlayer)) {
    finishGame();
    return;
  }
  animationFrame = requestAnimationFrame(gameLoop);
}

function startGame() {
  resetGame();
  gameActive = true;
  gameOverlay.classList.add("hidden");
  gameStatus.textContent = "Gobby is running!";
  canvas.focus();
  animationFrame = requestAnimationFrame(gameLoop);
}

function jump() {
  if (gameActive && player.y >= groundY - player.height - 1) {
    player.velocityY = -555;
  }
}

function updateBuild() {
  const complete = connectedParts.size === totalParts;
  progressText.textContent = `${connectedParts.size} of ${totalParts} connected`;
  statusbar.classList.toggle("complete", complete);
  reveal.classList.toggle("visible", complete);
  reveal.setAttribute("aria-hidden", String(!complete));

  if (complete) {
    statusText.textContent = "Build complete — Gobby's computer is ready!";
    hint.textContent = "All parts connected · computer assembled";
  } else {
    statusText.textContent = connectedParts.size
      ? `${totalParts - connectedParts.size} part${totalParts - connectedParts.size === 1 ? "" : "s"} still need connecting.`
      : "Computer not built yet — connect all five parts.";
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

  if (!complete && wasComplete) resetGame();
  wasComplete = complete;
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

gameStart.addEventListener("click", startGame);
canvas.addEventListener("pointerdown", () => {
  if (gameActive) {
    canvas.focus();
    jump();
  }
});
document.addEventListener("keydown", event => {
  if (gameActive && reveal.classList.contains("visible") && (event.code === "Space" || event.code === "ArrowUp")) {
    event.preventDefault();
    jump();
  }
});

updateBuild();
resetGame();
