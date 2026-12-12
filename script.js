const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');

const GROUND_Y = 205;
let score = 0;
let highScore = Number(localStorage.getItem('gubbyHighScore')) || 0;
let gameSpeed = 5;
let frameCount = 0;
let isGameOver = false;
let isStarted = false;

highScoreEl.textContent = highScore;

// Gubby (the fluffy white cat)
const gubby = {
  x: 70,
  y: GROUND_Y - 40,
  width: 44,
  height: 40,
  vy: 0,
  gravity: 0.65,
  jumpForce: -12,
  grounded: true
};

let obstacles = [];
let treats = [];

function drawGubby() {
  const { x, y, width, height } = gubby;

  // Tail
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + height - 10);
  const tailWag = Math.sin(frameCount * 0.2) * 5;
  ctx.quadraticCurveTo(x - 14, y + height - 25 + tailWag, x - 8, y + height - 36);
  ctx.stroke();

  // Fluffy Body
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(x, y + 8, width, height - 8, 16);
  ctx.fill();

  // Head
  ctx.beginPath();
  ctx.arc(x + width - 10, y + 12, 16, 0, Math.PI * 2);
  ctx.fill();

  // Left & Right Ears
  ctx.beginPath();
  ctx.moveTo(x + width - 22, y + 2);
  ctx.lineTo(x + width - 18, y - 10);
  ctx.lineTo(x + width - 10, y);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x + width - 10, y);
  ctx.lineTo(x + width - 2, y - 10);
  ctx.lineTo(x + width + 2, y + 3);
  ctx.fill();

  // Inner Pink Ears
  ctx.fillStyle = '#ffb6c1';
  ctx.beginPath();
  ctx.moveTo(x + width - 19, y + 1);
  ctx.lineTo(x + width - 17, y - 6);
  ctx.lineTo(x + width - 12, y);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#161b22';
  ctx.beginPath();
  ctx.arc(x + width - 12, y + 10, 2.3, 0, Math.PI * 2);
  ctx.arc(x + width - 2, y + 10, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Pink Nose & Blush
  ctx.fillStyle = '#ff8da1';
  ctx.beginPath();
  ctx.arc(x + width - 7, y + 14, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawGround() {
  ctx.fillStyle = '#2ea043';
  ctx.fillRect(0, GROUND_Y, canvas.width, 6);
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, GROUND_Y + 6, canvas.width, canvas.height - GROUND_Y - 6);
}

function drawObstacles() {
  obstacles.forEach((obs) => {
    // Yarn ball / cactus-style obstacle
    ctx.fillStyle = '#f85149';
    ctx.beginPath();
    ctx.arc(obs.x + obs.width / 2, obs.y + obs.height / 2, obs.width / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffa198';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(obs.x + obs.width / 2, obs.y + obs.height / 2, obs.width / 3, 0.2, 2.5);
    ctx.stroke();
  });
}

function drawTreats() {
  treats.forEach((treat) => {
    // Golden fish treat
    ctx.fillStyle = '#f2cc60';
    ctx.beginPath();
    ctx.ellipse(treat.x, treat.y, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fish tail
    ctx.beginPath();
    ctx.moveTo(treat.x - 8, treat.y);
    ctx.lineTo(treat.x - 15, treat.y - 5);
    ctx.lineTo(treat.x - 15, treat.y + 5);
    ctx.closePath();
    ctx.fill();
  });
}

function spawnEntities() {
  // Spawn obstacle every ~85-130 frames
  if (frameCount % Math.floor(105 - Math.min(gameSpeed * 3, 40)) === 0) {
    const size = 26 + Math.random() * 10;
    obstacles.push({
      x: canvas.width + 20,
      y: GROUND_Y - size,
      width: size,
      height: size
    });
  }

  // Spawn fish treats periodically
  if (frameCount % 75 === 0 && Math.random() > 0.3) {
    treats.push({
      x: canvas.width + 20,
      y: GROUND_Y - 55 - Math.random() * 45,
      radius: 10
    });
  }
}

function checkCollisions() {
  // Obstacle collision (slightly forgiving hitbox)
  for (const obs of obstacles) {
    if (
      gubby.x + 6 < obs.x + obs.width - 4 &&
      gubby.x + gubby.width - 6 > obs.x + 4 &&
      gubby.y + 6 < obs.y + obs.height - 4 &&
      gubby.y + gubby.height > obs.y + 4
    ) {
      endGame();
    }
  }

  // Fish treat collection
  treats = treats.filter((treat) => {
    const hit =
      gubby.x < treat.x + treat.radius &&
      gubby.x + gubby.width > treat.x - treat.radius &&
      gubby.y < treat.y + treat.radius &&
      gubby.y + gubby.height > treat.y - treat.radius;

    if (hit) {
      score += 50;
      scoreEl.textContent = score;
      return false;
    }
    return true;
  });
}

function endGame() {
  isGameOver = true;
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('gubbyHighScore', highScore);
    highScoreEl.textContent = highScore;
  }
}

function resetGame() {
  score = 0;
  gameSpeed = 5;
  frameCount = 0;
  obstacles = [];
  treats = [];
  gubby.y = GROUND_Y - gubby.height;
  gubby.vy = 0;
  gubby.grounded = true;
  isGameOver = false;
  isStarted = true;
  scoreEl.textContent = '0';
  loop();
}

function jump() {
  if (!isStarted || isGameOver) {
    resetGame();
    return;
  }
  if (gubby.grounded) {
    gubby.vy = gubby.jumpForce;
    gubby.grounded = false;
  }
}

function drawOverlay(title, subtitle) {
  ctx.fillStyle = 'rgba(13, 17, 23, 0.72)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#f0f6fc';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 10);

  ctx.fillStyle = '#8b949e';
  ctx.font = '15px sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 20);
}

function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGround();

  if (!isStarted) {
    drawGubby();
    drawOverlay('Help Gubby Collect Fish!', 'Press Space or Click to Start');
    return;
  }

  if (isGameOver) {
    drawObstacles();
    drawTreats();
    drawGubby();
    drawOverlay('Game Over!', `Final Score: ${score} — Press Space or Click to Play Again`);
    return;
  }

  frameCount++;

  // Update Gubby physics
  gubby.vy += gubby.gravity;
  gubby.y += gubby.vy;
  if (gubby.y >= GROUND_Y - gubby.height) {
    gubby.y = GROUND_Y - gubby.height;
    gubby.vy = 0;
    gubby.grounded = true;
  }

  // Move and clean up entities
  obstacles.forEach((obs) => (obs.x -= gameSpeed));
  obstacles = obstacles.filter((obs) => obs.x + obs.width > 0);

  treats.forEach((treat) => (treat.x -= gameSpeed));
  treats = treats.filter((treat) => treat.x + 20 > 0);

  spawnEntities();
  checkCollisions();

  // Increase score and speed gradually
  if (frameCount % 6 === 0) {
    score += 1;
    scoreEl.textContent = score;
  }
  gameSpeed += 0.0015;

  drawObstacles();
  drawTreats();
  drawGubby();

  requestAnimationFrame(loop);
}

// Input listeners
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault();
    jump();
  }
});

canvas.addEventListener('pointerdown', jump);

// Initial render
loop();

