
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const start = document.getElementById("start");
const begin = document.getElementById("begin");

const W = 1280;
const H = 720;
let phase = "menu";
let time = 0;
let cinematicTime = 0;
let gameTime = 0;
let score = 0;
let nutellaScore = 0;
let distance = 0;
let lives = 3;
let won = false;
let shake = 0;
let flash = 0;
let key = {};

const stars = Array.from({ length: 100 }, (_, i) => ({
  x: (i * 137.7) % W,
  y: (i * 73.3) % 390,
  r: i % 9 === 0 ? 1.8 : .6,
  a: .2 + (i % 7) * .09
}));

const particles = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 193) % W,
  y: 150 + (i * 97) % 480,
  r: 1 + (i % 4),
  v: 18 + (i % 8) * 5
}));

const hero = { x: 170, y: 520, vy: 0, grounded: true, run: 0 };
const companion = { x: 220, y: 520, vy: 0, grounded: true, run: 0 };
let obstacles = [];
let echoes = [];
let nutellaJars = [];

function rand(a, b) { return a + Math.random() * (b - a); }

function resetGame() {
  score = 0;
  nutellaScore = 0;
  distance = 0;
  lives = 3;
  won = false;
  gameTime = 0;
  obstacles = [];
  echoes = [];
  nutellaJars = [];
  hero.x = 170; hero.y = 520; hero.vy = 0; hero.grounded = true;
  companion.x = 220; companion.y = 520; companion.vy = 0; companion.grounded = true;
  for (let i = 0; i < 7; i++) {
    echoes.push({ x: 600 + i * 250 + rand(-40, 40), y: rand(390, 520), collected: false, pulse: rand(0, 6) });
  }
  for (let i = 0; i < 5; i++) {
    nutellaJars.push({
      x: 820 + i * 430 + rand(-60, 60),
      y: rand(405, 500),
      collected: false,
      pulse: rand(0, 6)
    });
  }
  for (let i = 0; i < 8; i++) {
    obstacles.push({ x: 760 + i * 340 + rand(-70, 100), w: rand(34, 58), h: rand(55, 110), hit: false });
  }
}

window.addEventListener("keydown", e => {
  key[e.code] = true;
  if (["ArrowUp", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  if ((e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") && phase === "game") jump();
  if (e.code === "Enter" && (phase === "cinematic" || phase === "menu")) beginJourney();
  if (e.code === "Enter" && (won || lives <= 0)) resetAndPlay();
});
window.addEventListener("keyup", e => key[e.code] = false);

canvas.addEventListener("pointerdown", () => {
  if (phase === "game") jump();
});
begin.addEventListener("click", beginJourney);

function beginJourney() {
  if (phase === "menu") {
    phase = "cinematic";
    cinematicTime = 0;
    start.classList.add("hidden");
  }
}

function resetAndPlay() {
  resetGame();
  phase = "game";
}

function jump() {
  if (hero.grounded) {
    hero.vy = -13;
    hero.grounded = false;
  }
  if (companion.grounded) {
    companion.vy = -11.5;
    companion.grounded = false;
  }
}

function update(dt) {
  time += dt;
  if (phase === "cinematic") {
    cinematicTime += dt;
    if (cinematicTime > 9.2) resetAndPlay();
  }
  if (phase !== "game") return;

  gameTime += dt;
  const speed = 190 + Math.min(gameTime * 8, 150);
  distance += speed * dt;

  if (key.ArrowLeft || key.KeyA) hero.x -= 220 * dt;
  if (key.ArrowRight || key.KeyD) hero.x += 220 * dt;
  hero.x = Math.max(70, Math.min(470, hero.x));

  hero.vy += 31 * dt;
  hero.y += hero.vy;
  if (hero.y >= 520) { hero.y = 520; hero.vy = 0; hero.grounded = true; }
  companion.vy += 31 * dt;
  companion.y += companion.vy;
  if (companion.y >= 520) { companion.y = 520; companion.vy = 0; companion.grounded = true; }

  hero.run += dt * 9;
  companion.run += dt * 8.4;
  const worldX = distance;

  for (const o of obstacles) {
    const ox = o.x - worldX;
    if (!o.hit && ox > -80 && ox < 110 && hero.y + 55 > 520 - o.h && hero.x + 28 > ox && hero.x - 28 < ox + o.w) {
      o.hit = true;
      lives--;
      shake = 12;
      flash = .7;
      if (lives <= 0) phase = "end";
    }
  }

  for (const e of echoes) {
    e.pulse += dt * 3;
    if (!e.collected) {
      const ex = e.x - worldX;
      if (Math.hypot(hero.x - ex, hero.y - e.y) < 55) {
        e.collected = true;
        score++;
        flash = .25;
      }
    }
  }

  for (const jar of nutellaJars) {
    jar.pulse += dt * 3;
    if (!jar.collected) {
      const jarX = jar.x - worldX;
      if (Math.hypot(hero.x - jarX, hero.y - jar.y) < 52) {
        jar.collected = true;
        nutellaScore++;
        lives = Math.min(3, lives + 1);
        flash = .45;
      }
    }
  }

  if (worldX > 2800) won = true;
  if (won) phase = "end";
  shake *= .82;
  flash *= .88;
}

function lerp(a, b, t) { return a + (b - a) * t; }

function drawSky() {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, "#090d18");
  gradient.addColorStop(.48, "#1a2635");
  gradient.addColorStop(.78, "#4b4a42");
  gradient.addColorStop(1, "#15191e");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalAlpha = .8;
  stars.forEach(s => {
    ctx.globalAlpha = s.a + Math.sin(time * 1.5 + s.x) * .12;
    ctx.fillStyle = "#dfeaff";
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  ctx.fillStyle = "rgba(224,211,174,.18)";
  ctx.beginPath();
  ctx.arc(950, 210, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(244,232,198,.8)";
  ctx.beginPath();
  ctx.arc(950, 210, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(90,99,103,.12)";
  ctx.beginPath();
  ctx.arc(932, 198, 12, 0, Math.PI * 2);
  ctx.arc(970, 224, 8, 0, Math.PI * 2);
  ctx.fill();

  drawMountain(0, 390, 520, "#111823", .12);
  drawMountain(150, 420, 440, "#1a222e", .08);
  drawMountain(580, 410, 560, "#252a31", .04);
  drawMountain(950, 430, 470, "#171e26", .12);

  ctx.fillStyle = "rgba(215,203,169,.12)";
  ctx.fillRect(0, 525, W, 195);
}

function drawMountain(base, y, width, color, offset) {
  const shift = ((-distance * offset) % width);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(base + shift - width, H);
  ctx.lineTo(base + shift - width, y);
  ctx.lineTo(base + shift - width * .5, y - width * .28);
  ctx.lineTo(base + shift, y);
  ctx.lineTo(base + shift + width * .5, y - width * .38);
  ctx.lineTo(base + shift + width, y);
  ctx.lineTo(base + shift + width, H);
  ctx.closePath();
  ctx.fill();
}

function drawGround() {
  ctx.fillStyle = "#17181a";
  ctx.fillRect(0, 575, W, 145);
  ctx.fillStyle = "#252529";
  ctx.fillRect(0, 575, W, 7);
  ctx.fillStyle = "rgba(205,190,149,.12)";
  for (let i = 0; i < 18; i++) {
    const x = ((i * 100 - distance * .55) % 1800) - 100;
    ctx.fillRect(x, 600 + (i % 3) * 28, 55 + i % 4 * 18, 2);
  }
  ctx.fillStyle = "rgba(0,0,0,.18)";
  ctx.fillRect(0, 630, W, 90);
}

function drawPerson(p, color, companionFlag) {
  ctx.save();
  ctx.translate(p.x, p.y);
  const bob = p.grounded ? Math.sin(p.run) * 3 : 0;
  ctx.translate(0, bob);

  ctx.globalAlpha = .22;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 62, 33, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "#101216";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  const step = p.grounded ? Math.sin(p.run) * 9 : 0;
  ctx.beginPath(); ctx.moveTo(-9, 36); ctx.lineTo(-11 - step, 60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, 36); ctx.lineTo(13 + step, 60); ctx.stroke();

  ctx.fillStyle = companionFlag ? "#5d5362" : "#6f4e3d";
  ctx.beginPath();
  ctx.moveTo(-20, -8);
  ctx.quadraticCurveTo(-25, 18, -14, 40);
  ctx.lineTo(14, 40);
  ctx.quadraticCurveTo(25, 18, 20, -8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#17191d";
  ctx.beginPath();
  ctx.arc(0, -20, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#bf9b7e";
  ctx.beginPath();
  ctx.arc(3, -17, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#17191d";
  ctx.beginPath();
  ctx.arc(-2, -25, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEcho(e) {
  if (e.collected) return;
  const x = e.x - distance;
  if (x < -60 || x > W + 60) return;
  ctx.save();
  ctx.translate(x, e.y);
  const pulse = 1 + Math.sin(e.pulse) * .12;
  ctx.scale(pulse, pulse);
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = "rgba(120,200,215,.15)";
  ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#bfe8e7";
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.bezierCurveTo(16, -10, 14, 10, 0, 20);
  ctx.bezierCurveTo(-14, 10, -16, -10, 0, -18);
  ctx.fill();
  ctx.restore();
}

function drawNutellaJar(jar) {
  if (jar.collected) return;
  const x = jar.x - distance;
  if (x < -60 || x > W + 60) return;

  ctx.save();
  ctx.translate(x, jar.y);
  const pulse = 1 + Math.sin(jar.pulse) * .1;
  ctx.scale(pulse, pulse);

  ctx.fillStyle = "rgba(223,199,123,.12)";
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#20120d";
  ctx.beginPath();
  ctx.roundRect(-18, -28, 36, 56, 7);
  ctx.fill();
  ctx.fillStyle = "#4a2417";
  ctx.beginPath();
  ctx.roundRect(-15, -20, 30, 40, 5);
  ctx.fill();
  ctx.fillStyle = "#ece9dc";
  ctx.fillRect(-15, -8, 30, 17);
  ctx.fillStyle = "#d51224";
  ctx.fillRect(-15, -6, 30, 13);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 7px Arial";
  ctx.fillText("nutella", 0, 1);

  ctx.fillStyle = "#111";
  ctx.fillRect(-13, -34, 26, 8);
  ctx.fillStyle = "#e9dfb7";
  ctx.fillRect(-10, -32, 20, 2);
  ctx.restore();
}

function drawObstacle(o) {
  const x = o.x - distance;
  if (x < -100 || x > W + 100) return;
  ctx.save();
  ctx.translate(x, 520);
  ctx.fillStyle = "#17191d";
  ctx.beginPath();
  ctx.moveTo(-o.w * .5, 0);
  ctx.lineTo(-o.w * .35, -o.h * .75);
  ctx.lineTo(0, -o.h);
  ctx.lineTo(o.w * .38, -o.h * .62);
  ctx.lineTo(o.w * .5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(200,185,145,.12)";
  ctx.beginPath();
  ctx.moveTo(-o.w * .1, -o.h);
  ctx.lineTo(o.w * .12, -o.h * .7);
  ctx.lineTo(o.w * .06, -5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCinematic() {
  drawSky();
  ctx.fillStyle = "rgba(0,0,0,.18)";
  ctx.fillRect(0, 0, W, H);
  drawGround();

  const t = cinematicTime;
  const pan = Math.min(t / 3.5, 1) * 260;
  ctx.save();
  ctx.translate(pan, 0);
  drawPerson({ ...hero, x: 210, y: 520, run: t * 8, grounded: true }, "#7b5a43", false);
  drawPerson({ ...companion, x: 270, y: 520, run: t * 7.6, grounded: true }, "#5d5362", true);
  ctx.restore();

  ctx.fillStyle = "#f4efdF";
  ctx.textAlign = "center";
  ctx.font = "28px Georgia";
  let caption = "";
  if (t < 3) caption = "Before the world forgot us...";
  else if (t < 6) caption = "We carried each other's light.";
  else caption = "Now, the road waits.";
  ctx.globalAlpha = t < .8 ? t / .8 : t > 8.5 ? (9.2 - t) / .7 : 1;
  ctx.fillText(caption, W / 2, 150);
  ctx.globalAlpha = 1;

  ctx.fillStyle = "rgba(223,199,123,.8)";
  ctx.fillRect(W * .06, H - 55, W * .88 * Math.min(t / 9.2, 1), 2);
}

function drawGame() {
  ctx.save();
  if (shake > .5) ctx.translate(rand(-shake, shake), rand(-shake, shake));
  drawSky();
  drawGround();
  echoes.forEach(drawEcho);
  nutellaJars.forEach(drawNutellaJar);
  obstacles.forEach(drawObstacle);
  drawPerson(hero, "#7b5a43", false);
  drawPerson(companion, "#5d5362", true);

  particles.forEach(p => {
    const x = (p.x - distance * .08 + time * p.v) % (W + 100);
    ctx.globalAlpha = .18;
    ctx.fillStyle = "#e9dfb7";
    ctx.beginPath(); ctx.arc((x + W + 100) % (W + 100), p.y, p.r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();

  ctx.fillStyle = "rgba(8,10,14,.72)";
  ctx.fillRect(38, 34, 230, 74);
  ctx.strokeStyle = "rgba(223,199,123,.45)";
  ctx.strokeRect(38, 34, 230, 74);
  ctx.fillStyle = "#dfc77b";
  ctx.font = "10px Arial";
  ctx.letterSpacing = "2px";
  ctx.fillText("MEMORIES", 58, 58);
  ctx.fillStyle = "#f7f4eb";
  ctx.font = "28px Georgia";
  ctx.fillText(String(score).padStart(2, "0"), 58, 91);
  ctx.fillStyle = "#dfc77b";
  ctx.font = "12px Arial";
  ctx.fillText("NUTELLA " + String(nutellaScore).padStart(2, "0"), 138, 64);
  ctx.fillText("×  " + "◆".repeat(Math.max(0, lives)), 180, 88);

  ctx.fillStyle = "rgba(223,199,123,.8)";
  ctx.fillRect(300, 54, 720, 2);
  ctx.fillStyle = "#dfc77b";
  ctx.beginPath();
  ctx.arc(300 + 720 * Math.min(distance / 2800, 1), 55, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(247,244,235,.55)";
  ctx.textAlign = "right";
  ctx.font = "11px Arial";
  ctx.fillText("SPACE / ↑ / TAP TO JUMP", W - 44, 54);
  ctx.textAlign = "left";

  if (flash > .02) {
    ctx.fillStyle = `rgba(255,248,220,${flash * .35})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function drawEnd() {
  drawGame();
  ctx.fillStyle = "rgba(5,7,12,.82)";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#dfc77b";
  ctx.font = "12px Arial";
  ctx.fillText(won ? "THE JOURNEY IS COMPLETE" : "THE ECHO FADES", W / 2, 270);
  ctx.fillStyle = "#f7f4eb";
  ctx.font = "58px Georgia";
  ctx.fillText(won ? "We found the light." : "Try once more.", W / 2, 340);
  ctx.fillStyle = "rgba(247,244,235,.7)";
  ctx.font = "16px Georgia";
  ctx.fillText(`${score} memories · ${nutellaScore} Nutella jars collected`, W / 2, 390);
  ctx.fillStyle = "#dfc77b";
  ctx.font = "11px Arial";
  ctx.fillText("PRESS ENTER TO WALK AGAIN", W / 2, 460);
  ctx.textAlign = "left";
}

function drawMenuBackground() {
  drawSky();
  ctx.fillStyle = "rgba(4,6,10,.18)";
  ctx.fillRect(0, 0, W, H);
  drawGround();
  drawPerson({ x: 520, y: 520, run: time * 1.2, grounded: true }, "#7b5a43", false);
  drawPerson({ x: 610, y: 520, run: time * 1.1, grounded: true }, "#5d5362", true);
  particles.forEach(p => {
    ctx.globalAlpha = .18;
    ctx.fillStyle = "#e9dfb7";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function loop() {
  const dt = Math.min(.033, (performance.now() - (loop.last || performance.now())) / 1000);
  loop.last = performance.now();
  update(dt);
  if (phase === "menu") drawMenuBackground();
  else if (phase === "cinematic") drawCinematic();
  else if (phase === "game") drawGame();
  else drawEnd();
  requestAnimationFrame(loop);
}

resetGame();
loop();
