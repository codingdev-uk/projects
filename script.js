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
const shopButton = document.getElementById("shopButton");
const settingsButton = document.getElementById("settingsButton");
const shopOverlay = document.getElementById("shopOverlay");
const settingsOverlay = document.getElementById("settingsOverlay");
const skinGrid = document.getElementById("skinGrid");
const wallpaperGrid = document.getElementById("wallpaperGrid");
const pointsValue = document.getElementById("pointsValue");

const skins = [
  { id: "classic", name: "Classic Gobby", price: 100, luck: 1.1, filter: "none", glow: "#f2a47d" },
  { id: "golden", name: "Golden Gobby", price: 250, luck: 1.3, filter: "sepia(1) saturate(3) brightness(1.05)", glow: "#f2c94c" },
  { id: "rainbow", name: "Rainbow Gobby", price: 600, luck: 1.6, filter: "hue-rotate(125deg) saturate(2)", glow: "#cc83f2" },
  { id: "ninja", name: "Ninja Gobby", price: 1500, luck: 2, filter: "grayscale(.7) brightness(.65) contrast(1.25)", glow: "#586579" },
  { id: "zombie", name: "Zombie Gobby", price: 3500, luck: 2.5, filter: "hue-rotate(65deg) saturate(1.7)", glow: "#83c66a" },
  { id: "cyber", name: "Cyber Gobby", price: 8000, luck: 3.1, filter: "hue-rotate(175deg) saturate(2.2)", glow: "#56e9ef" },
  { id: "lava", name: "Lava Gobby", price: 20000, luck: 3.8, filter: "hue-rotate(320deg) saturate(2.4) brightness(1.15)", glow: "#ff603d" },
  { id: "galaxy", name: "Galaxy Gobby", price: 50000, luck: 4.6, filter: "hue-rotate(230deg) saturate(2)", glow: "#9b7bff" },
  { id: "diamond", name: "Diamond Gobby", price: 125000, luck: 5.5, filter: "hue-rotate(160deg) brightness(1.35) saturate(.8)", glow: "#9df4f3" },
  { id: "void", name: "Void God Gobby", price: 300000, luck: 7, filter: "grayscale(1) brightness(.32) contrast(1.5)", glow: "#a36cff" }
];

const wallpapers = [
  { id: "monogram", name: "Gobby Monogram" },
  { id: "cyber-grid", name: "Neon Cyber Grid" },
  { id: "comic-strip", name: "Comic Strip Gobby" },
  { id: "nebula", name: "Cosmic Nebula" },
  { id: "gold-vault", name: "24K Gold Vault" }
];

const progressKey = "gobbyGardenProgress";
const savedProgress = JSON.parse(localStorage.getItem(progressKey) || "{}") || {};
const validSkinIds = new Set(skins.map(skin => skin.id));
const progress = {
  points: Number.isSafeInteger(savedProgress.points) && savedProgress.points >= 0 ? savedProgress.points : 0,
  ownedSkins: Array.isArray(savedProgress.ownedSkins)
    ? [...new Set(savedProgress.ownedSkins.filter(id => validSkinIds.has(id)))]
    : [],
  selectedSkin: savedProgress.selectedSkin === "starter" || validSkinIds.has(savedProgress.selectedSkin)
    ? savedProgress.selectedSkin
    : "starter",
  wallpaper: wallpapers.some(wallpaper => wallpaper.id === savedProgress.wallpaper) ? savedProgress.wallpaper : "monogram"
};
if (progress.selectedSkin !== "starter" && !progress.ownedSkins.includes(progress.selectedSkin)) progress.selectedSkin = "starter";

const gobby = new Image();
gobby.src = "./gobby.svg";

const state = {
  running: false,
  score: 0,
  lives: 3,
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
  state.lives = 3;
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
  setMenuAvailability();
  updateHud();
  requestAnimationFrame(loop);
  beep(440, 0.12);
}

function saveProgress() {
  localStorage.setItem(progressKey, JSON.stringify(progress));
}

function currentSkin() {
  return skins.find(skin => skin.id === progress.selectedSkin) || { luck: 1, filter: "none", glow: "transparent" };
}

function setMenuAvailability() {
  shopButton.disabled = state.running;
  settingsButton.disabled = state.running;
}

function renderShop() {
  pointsValue.textContent = progress.points.toLocaleString();
  skinGrid.innerHTML = skins.map(skin => {
    const owned = progress.ownedSkins.includes(skin.id);
    const equipped = progress.selectedSkin === skin.id;
    const action = equipped ? "Equipped" : owned ? "Equip" : `${skin.price.toLocaleString()} points`;
    return `
      <article class="skin-card${equipped ? " equipped" : ""}">
        <div class="skin-preview"><img src="./gobby.svg" alt="" style="filter:${skin.filter};--skin-glow:${skin.glow}"></div>
        <h3>${skin.name}</h3>
        <p>${skin.luck.toFixed(1)}× luck</p>
        <button class="shop-action" type="button" data-skin-id="${skin.id}" ${equipped ? "disabled" : ""}>
          ${owned ? action : `Unlock · ${action}`}
        </button>
      </article>`;
  }).join("");
}

function renderWallpapers() {
  wallpaperGrid.innerHTML = wallpapers.map(wallpaper => `
    <button class="wallpaper-option${progress.wallpaper === wallpaper.id ? " selected" : ""}" type="button" data-wallpaper-id="${wallpaper.id}" aria-pressed="${progress.wallpaper === wallpaper.id}">
      <span class="wallpaper-swatch" data-wallpaper="${wallpaper.id}" aria-hidden="true"></span>
      <span>${wallpaper.name}</span>
    </button>`).join("");
}

function openPanel(panel) {
  shopOverlay.classList.add("hidden");
  settingsOverlay.classList.add("hidden");
  panel.classList.remove("hidden");
}

function closePanels() {
  shopOverlay.classList.add("hidden");
  settingsOverlay.classList.add("hidden");
}

function updateHud() {
  scoreValue.textContent = state.score;
  timeValue.textContent = Math.ceil(state.time);
  livesValue.textContent = "♥ ".repeat(state.lives).trim() || "—";
  livesValue.setAttribute("aria-label", `${state.lives} hearts`);
}

function spawnItem() {
  const width = canvas.gameWidth;
  const bad = Math.random() < 0.28 + Math.min(state.elapsed / 180, 0.15);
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
  state.player.x += direction * state.player.speed * dt;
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
        state.score += Math.round(10 * currentSkin().luck);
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
  const skin = currentSkin();
  ctx.filter = skin.filter;
  ctx.shadowColor = skin.glow;
  ctx.shadowBlur = 12;
  ctx.drawImage(gobby, -54, -46, 108, 92);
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
  if (!state.running) return;
  state.running = false;
  progress.points += state.score;
  saveProgress();
  setMenuAvailability();
  const best = Math.max(state.score, Number(localStorage.getItem("gobbyGardenBest") || 0));
  localStorage.setItem("gobbyGardenBest", best);
  document.getElementById("finalScore").textContent = state.score;
  document.getElementById("pointsEarned").textContent = `Points saved: ${state.score.toLocaleString()}`;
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

shopButton.addEventListener("click", () => {
  renderShop();
  openPanel(shopOverlay);
});

settingsButton.addEventListener("click", () => {
  renderWallpapers();
  openPanel(settingsOverlay);
});

skinGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-skin-id]");
  if (!button) return;
  const skin = skins.find(item => item.id === button.dataset.skinId);
  if (!skin) return;

  if (progress.ownedSkins.includes(skin.id)) {
    progress.selectedSkin = skin.id;
  } else if (progress.points >= skin.price) {
    progress.points -= skin.price;
    progress.ownedSkins.push(skin.id);
    progress.selectedSkin = skin.id;
  } else {
    button.textContent = "Not enough points";
    return;
  }
  saveProgress();
  renderShop();
});

wallpaperGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-wallpaper-id]");
  if (!button) return;
  const wallpaper = wallpapers.find(item => item.id === button.dataset.wallpaperId);
  if (!wallpaper) return;
  progress.wallpaper = wallpaper.id;
  document.body.dataset.wallpaper = wallpaper.id;
  saveProgress();
  renderWallpapers();
});

document.querySelectorAll("[data-close-panel]").forEach(button => button.addEventListener("click", closePanels));
document.querySelectorAll(".feature-overlay").forEach(panel => {
  panel.addEventListener("click", event => {
    if (event.target === panel) closePanels();
  });
});
window.addEventListener("keydown", event => {
  if (event.key === "Escape") closePanels();
});

document.body.dataset.wallpaper = progress.wallpaper;
setMenuAvailability();
resizeCanvas();
draw();
