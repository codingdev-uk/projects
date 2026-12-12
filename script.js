const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreValue = document.getElementById("scoreValue");
const timeValue = document.getElementById("timeValue");
const livesValue = document.getElementById("livesValue");
const startOverlay = document.getElementById("startOverlay");
const endOverlay = document.getElementById("endOverlay");
const playButton = document.getElementById("playButton");
const againButton = document.getElementById("againButton");
const soundButton = document.getElementById("soundButton");
const soundIcon = document.getElementById("soundIcon");
const leftButton = document.getElementById("leftButton");
const rightButton = document.getElementById("rightButton");
const totalPointsValue = document.getElementById("totalPointsValue");
const progressStatus = document.getElementById("progressStatus");
const petShopButton = document.getElementById("petShopButton");
const petShopDialog = document.getElementById("petShopDialog");
const closePetShopButton = document.getElementById("closePetShopButton");
const petList = document.getElementById("petList");

const UPGRADE_MILESTONES = [
  { points: 1000, name: "Magnet" },
  { points: 2000, name: "Peanut Butter Gobby" },
  { points: 3000, name: "2× speed" },
  { points: 4000, name: "Mega Gobby" },
  { points: 5000, name: "Pet shop" }
];

const PETS = [
  { id: "common", name: "Common Gobby", points: 500, luck: 1.1, icon: "🍀", color: "#84a95b" },
  { id: "holographic", name: "Holographic Gobby", points: 1000, luck: 1.2, icon: "🌈", color: "#d16add" },
  { id: "liquid", name: "Liquid Gobby", points: 1500, luck: 1.3, icon: "💧", color: "#53a9d8" },
  { id: "cyberpunk", name: "Cyberpunk Gobby", points: 2000, luck: 1.4, icon: "⚡", color: "#b44de0" },
  { id: "bioluminescent", name: "Bioluminescent Gobby", points: 2500, luck: 1.5, icon: "✨", color: "#54d8a2" },
  { id: "solar-eclipse", name: "Solar Eclipse Gobby", points: 3000, luck: 1.6, icon: "🌘", color: "#f08c42" },
  { id: "graffiti", name: "Graffiti Gobby", points: 3500, luck: 1.7, icon: "🎨", color: "#f05c8d" },
  { id: "glitch", name: "Glitch Gobby", points: 4000, luck: 1.8, icon: "🌀", color: "#6d75ea" },
  { id: "crystal", name: "Crystal Gobby", points: 4500, luck: 1.9, icon: "💎", color: "#68c5df" },
  { id: "celestial", name: "Celestial Gobby", points: 5000, luck: 2, icon: "🌟", color: "#edc653" }
];

const savedPoints = Number(localStorage.getItem("gobbyGardenPoints"));
const progress = {
  points: Number.isFinite(savedPoints) ? Math.max(0, savedPoints) : 0,
  selectedPet: localStorage.getItem("gobbyGardenPet")
};
const petShopUnlocked = () => progress.points >= 5000;
const selectedPet = () => {
  const savedPet = PETS.find(pet => pet.id === progress.selectedPet);
  if (petShopUnlocked() && savedPet) return savedPet;
  return [...PETS].reverse().find(pet => progress.points >= pet.points) || PETS[0];
};
const luckMultiplier = () => {
  const pet = selectedPet();
  return progress.points >= pet.points ? pet.luck : 1;
};

const gobby = new Image();
gobby.src = "./gobby.svg";

const state = {
  running: false,
  score: 0,
  lives: progress.points >= 4000 ? 6 : 3,
  maxLives: progress.points >= 4000 ? 6 : 3,
  time: 45,
  lastTime: 0,
  spawnTimer: 0,
  elapsed: 0,
  muted: false,
  keys: {},
  items: [],
  particles: [],
  player: { x: 480, y: 452, width: 108, height: 92, speed: 430 }
};

let audioContext = null;

function beep(frequency, duration, volume = 0.05) {
  if (state.muted) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const cssWidth = rect.width;
  const cssHeight = rect.height;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssWidth * ratio);
  canvas.height = Math.round(cssHeight * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  canvas.gameWidth = cssWidth;
  canvas.gameHeight = cssHeight;
}

function worldScale() {
  return Math.max(0.62, Math.min(canvas.gameWidth / 960, canvas.gameHeight / 540));
}

function startGame() {
  state.running = true;
  state.score = 0;
  state.maxLives = progress.points >= 4000 ? 6 : 3;
  state.lives = state.maxLives;
  state.time = 45;
  state.elapsed = 0;
  state.spawnTimer = 0;
  state.items = [];
  state.particles = [];
  state.player.x = canvas.gameWidth / 2;
  state.player.y = canvas.gameHeight - 92;
  state.lastTime = performance.now();
  startOverlay.classList.add("hidden");
  endOverlay.classList.add("hidden");
  updateHud();
  requestAnimationFrame(loop);
  beep(440, 0.12);
}

function updateHud() {
  scoreValue.textContent = state.score;
  timeValue.textContent = Math.ceil(state.time);
  livesValue.textContent = "♥ ".repeat(state.lives).trim() || "—";
  livesValue.setAttribute("aria-label", `${state.lives} hearts`);
  updateProgression();
}

function updateProgression() {
  totalPointsValue.textContent = progress.points.toLocaleString();
  petShopButton.disabled = !petShopUnlocked();
  petShopButton.textContent = petShopUnlocked()
    ? "Open pet shop"
    : `Pet shop — unlock at ${(5000).toLocaleString()}`;

  const unlocked = UPGRADE_MILESTONES.filter(milestone => progress.points >= milestone.points);
  const next = UPGRADE_MILESTONES.find(milestone => progress.points < milestone.points);
  const earned = unlocked.map(milestone => milestone.name);
  const pet = selectedPet();
  if (progress.points >= pet.points) earned.push(`${pet.name} (${luckMultiplier().toFixed(1)}× luck)`);
  progressStatus.textContent = `${earned.length ? `Unlocked: ${earned.join(" · ")}. ` : ""}${next ? `Next: ${next.name} at ${next.points.toLocaleString()} points.` : "All upgrades unlocked!"}`;

  if (progress.points >= 4000 && state.maxLives < 6) {
    state.maxLives = 6;
    if (state.running) state.lives = 6;
  }
}

function renderPetShop() {
  petList.replaceChildren();
  for (const pet of PETS) {
    const unlocked = progress.points >= pet.points;
    const button = document.createElement("button");
    button.className = "pet-card";
    button.type = "button";
    button.disabled = !unlocked;
    button.setAttribute("aria-pressed", String(selectedPet().id === pet.id));

    const name = document.createElement("strong");
    name.textContent = `${pet.icon} ${pet.name}`;
    const details = document.createElement("span");
    details.textContent = unlocked
      ? `${pet.luck.toFixed(1)}× luck${selectedPet().id === pet.id ? " · Selected" : ""}`
      : `Unlock at ${pet.points.toLocaleString()} points`;
    button.append(name, details);

    button.addEventListener("click", () => {
      if (!petShopUnlocked() || progress.points < pet.points) return;
      progress.selectedPet = pet.id;
      localStorage.setItem("gobbyGardenPet", pet.id);
      renderPetShop();
      updateProgression();
    });
    petList.append(button);
  }
}

function spawnItem() {
  const width = canvas.gameWidth;
  const badChance = (0.28 + Math.min(state.elapsed / 180, 0.15)) / luckMultiplier();
  const bad = Math.random() < badChance;
  const size = bad ? 42 : 32;
  state.items.push({
    x: 40 + Math.random() * (width - 80),
    y: -50,
    size,
    speed: (115 + Math.random() * 125) * (1 + state.elapsed / 110),
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 2,
    bad
  });
}

function burst(x, y, color) {
  for (let i = 0; i < 12; i++) {
    state.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 180,
      vy: (Math.random() - 0.8) * 180,
      life: 0.55,
      color
    });
  }
}

function loop(now) {
  if (!state.running) return;
  const dt = Math.min((now - state.lastTime) / 1000, 0.033);
  state.lastTime = now;
  state.elapsed += dt;
  state.time -= dt;

  const scale = worldScale();
  const playerWidth = state.player.width * scale;
  const playerHeight = state.player.height * scale;

  const direction =
    (state.keys.ArrowRight || state.keys.KeyD ? 1 : 0) -
    (state.keys.ArrowLeft || state.keys.KeyA ? 1 : 0);
  const speedMultiplier = progress.points >= 3000 ? 2 : 1;
  state.player.x += direction * state.player.speed * speedMultiplier * dt;
  state.player.x = Math.max(playerWidth / 2 + 10, Math.min(canvas.gameWidth - playerWidth / 2 - 10, state.player.x));

  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnItem();
    state.spawnTimer = Math.max(0.32, 0.76 - state.elapsed * 0.006) * (0.75 + Math.random() * 0.5);
  }

  for (let i = state.items.length - 1; i >= 0; i--) {
    const item = state.items[i];
    item.y += item.speed * dt;
    item.rotation += item.spin * dt;

    if (!item.bad && progress.points >= 1000) {
      const magnetDx = state.player.x - item.x;
      const magnetDy = state.player.y - item.y;
      const magnetRange = 190 * scale;
      if (Math.hypot(magnetDx, magnetDy) < magnetRange) {
        item.x += magnetDx * 1.8 * dt;
        item.y += magnetDy * 1.8 * dt;
      }
    }

    const dx = item.x - state.player.x;
    const dy = item.y - state.player.y;
    const collision = Math.abs(dx) < playerWidth * 0.43 + item.size &&
      Math.abs(dy) < playerHeight * 0.38 + item.size * 0.6;

    if (collision) {
      if (item.bad) {
        state.lives--;
        burst(item.x, item.y, "#b9b3a7");
        beep(150, 0.18, 0.07);
        canvas.animate([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }], { duration: 220 });
      } else {
        state.score += 10;
        progress.points += 10;
        localStorage.setItem("gobbyGardenPoints", String(progress.points));
        burst(item.x, item.y, "#84a95b");
        beep(620 + Math.min(state.score, 300), 0.08, 0.04);
      }
      state.items.splice(i, 1);
      updateHud();
      if (state.lives <= 0) {
        endGame();
        return;
      }
    } else if (item.y > canvas.gameHeight + 60) {
      state.items.splice(i, 1);
    }
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const particle = state.particles[i];
    particle.vy += 300 * dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
    if (particle.life <= 0) state.particles.splice(i, 1);
  }

  updateHud();
  draw();

  if (state.time <= 0) {
    endGame();
    return;
  }
  requestAnimationFrame(loop);
}

function drawBackground() {
  const w = canvas.gameWidth;
  const h = canvas.gameHeight;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#eaf3ce");
  sky.addColorStop(1, "#cddda7");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#aabd79";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.66);
  ctx.quadraticCurveTo(w * 0.2, h * 0.54, w * 0.38, h * 0.68);
  ctx.quadraticCurveTo(w * 0.58, h * 0.5, w * 0.78, h * 0.67);
  ctx.quadraticCurveTo(w * 0.9, h * 0.58, w, h * 0.64);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#bcca8d";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.76);
  ctx.quadraticCurveTo(w * 0.28, h * 0.68, w * 0.5, h * 0.78);
  ctx.quadraticCurveTo(w * 0.76, h * 0.67, w, h * 0.75);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(109, 133, 72, .18)";
  ctx.lineWidth = 2;
  for (let i = -h; i < w + h; i += 38) {
    ctx.beginPath();
    ctx.moveTo(i, h);
    ctx.lineTo(i + h * 0.34, h * 0.62);
    ctx.stroke();
  }
}

function drawItem(item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation);
  if (item.bad) {
    ctx.fillStyle = "#9da4a0";
    ctx.strokeStyle = "#6f7773";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-item.size * 0.45, -item.size * 0.6);
    ctx.lineTo(item.size * 0.45, -item.size * 0.6);
    ctx.lineTo(item.size * 0.22, item.size * 0.6);
    ctx.lineTo(-item.size * 0.22, item.size * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = "#f4eee2";
    ctx.strokeStyle = "#6f9b49";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -item.size);
    ctx.bezierCurveTo(item.size * 0.5, -item.size * 0.6, item.size * 0.52, item.size * 0.15, 0, item.size);
    ctx.bezierCurveTo(-item.size * 0.52, item.size * 0.15, -item.size * 0.5, -item.size * 0.6, 0, -item.size);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function draw() {
  drawBackground();

  state.items.forEach(drawItem);

  ctx.save();
  ctx.translate(state.player.x, state.player.y);
  const scale = state.player.width / 108;
  ctx.scale(scale, scale);
  if (progress.points >= 1000) {
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(82, 147, 214, .42)";
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.filter = progress.points >= 2000 ? "sepia(1) saturate(1.35) hue-rotate(350deg)" : "none";
  ctx.drawImage(gobby, -54, -46, 108, 92);
  ctx.filter = "none";
  if (progress.points >= selectedPet().points) {
    const pet = selectedPet();
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    if (pet.id === "holographic") {
      const rainbow = ctx.createLinearGradient(-56, -56, 56, 56);
      rainbow.addColorStop(0, "#ff4f81");
      rainbow.addColorStop(0.2, "#ffb43f");
      rainbow.addColorStop(0.4, "#ffe65b");
      rainbow.addColorStop(0.6, "#51d98b");
      rainbow.addColorStop(0.8, "#4eb8ff");
      rainbow.addColorStop(1, "#bd6bff");
      ctx.strokeStyle = rainbow;
    } else {
      ctx.strokeStyle = pet.color;
    }
    ctx.shadowColor = pet.color;
    ctx.shadowBlur = 12;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    ctx.font = "24px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(pet.icon, 0, -53);
  }
  ctx.restore();

  state.particles.forEach(particle => {
    ctx.globalAlpha = Math.max(0, particle.life * 2);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function endGame() {
  state.running = false;
  const best = Math.max(state.score, Number(localStorage.getItem("gobbyGardenBest") || 0));
  localStorage.setItem("gobbyGardenBest", best);
  document.getElementById("finalScore").textContent = state.score;
  document.getElementById("bestScore").textContent = `Best: ${best}`;
  document.getElementById("endEyebrow").textContent = state.score >= 100 ? "Amazing harvest!" : "Nice collecting!";
  document.getElementById("endTitle").textContent = state.score >= 100 ? "Gobby is delighted" : "Gobby is proud";
  endOverlay.classList.remove("hidden");
  beep(880, 0.16);
  setTimeout(() => beep(660, 0.18), 130);
}

window.addEventListener("resize", () => {
  resizeCanvas();
  state.player.x = Math.min(state.player.x, canvas.gameWidth - state.player.width / 2);
  if (!state.running) draw();
});

window.addEventListener("keydown", event => {
  if (["ArrowLeft", "ArrowRight", "KeyA", "KeyD", "Space"].includes(event.code)) event.preventDefault();
  if (event.code === "Space" && !state.running) startGame();
  state.keys[event.code] = true;
});

window.addEventListener("keyup", event => {
  state.keys[event.code] = false;
});

function holdDirection(code, active) {
  state.keys[code] = active;
}

leftButton.addEventListener("pointerdown", () => holdDirection("ArrowLeft", true));
leftButton.addEventListener("pointerup", () => holdDirection("ArrowLeft", false));
leftButton.addEventListener("pointerleave", () => holdDirection("ArrowLeft", false));
rightButton.addEventListener("pointerdown", () => holdDirection("ArrowRight", true));
rightButton.addEventListener("pointerup", () => holdDirection("ArrowRight", false));
rightButton.addEventListener("pointerleave", () => holdDirection("ArrowRight", false));

playButton.addEventListener("click", startGame);
againButton.addEventListener("click", startGame);

soundButton.addEventListener("click", () => {
  state.muted = !state.muted;
  soundButton.setAttribute("aria-pressed", String(state.muted));
  soundIcon.textContent = state.muted ? "×" : "♪";
  soundButton.setAttribute("aria-label", state.muted ? "Unmute sound" : "Mute sound");
  if (!state.muted) beep(520, 0.1);
});

petShopButton.addEventListener("click", () => {
  if (!petShopUnlocked()) return;
  renderPetShop();
  petShopDialog.showModal();
});
closePetShopButton.addEventListener("click", () => petShopDialog.close());
petShopDialog.addEventListener("click", event => {
  if (event.target === petShopDialog) petShopDialog.close();
});

resizeCanvas();
updateHud();
draw();
