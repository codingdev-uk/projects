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
const shopModal = document.getElementById("shopModal");
const closeShopButton = document.getElementById("closeShopButton");
const pointsValue = document.getElementById("pointsValue");
const shopPointsValue = document.getElementById("shopPointsValue");
const skinsGrid = document.getElementById("skinsGrid");
const wallpapersGrid = document.getElementById("wallpapersGrid");

const skins = [
  { id: "classic", name: "Classic Gobby", cost: 100, luck: 1.1, filter: "" },
  { id: "golden", name: "Golden Gobby", cost: 250, luck: 1.3, filter: "preview-golden" },
  { id: "rainbow", name: "Rainbow Gobby", cost: 600, luck: 1.6, filter: "preview-rainbow" },
  { id: "ninja", name: "Ninja Gobby", cost: 1500, luck: 2.0, filter: "preview-ninja" },
  { id: "zombie", name: "Zombie Gobby", cost: 3500, luck: 2.5, filter: "preview-zombie" },
  { id: "cyber", name: "Cyber Gobby", cost: 8000, luck: 3.1, filter: "preview-cyber" },
  { id: "lava", name: "Lava Gobby", cost: 20000, luck: 3.8, filter: "preview-lava" },
  { id: "galaxy", name: "Galaxy Gobby", cost: 50000, luck: 4.6, filter: "preview-galaxy" },
  { id: "diamond", name: "Diamond Gobby", cost: 125000, luck: 5.5, filter: "preview-diamond" },
  { id: "void", name: "Void God Gobby", cost: 300000, luck: 7.0, filter: "preview-void" }
];

const wallpapers = [
  { id: "monogram", name: "Gobby Monogram", description: "Pastel silhouette pattern", cost: 500 },
  { id: "cyber", name: "Neon Cyber Grid", description: "Holographic cyber grid", cost: 1200 },
  { id: "comic", name: "Comic Strip Gobby", description: "Retro pop-art panels", cost: 2500 },
  { id: "cosmic", name: "Cosmic Nebula", description: "Deep-space constellations", cost: 5000 },
  { id: "gold", name: "24K Gold Vault", description: "Metallic crown & diamond vault", cost: 10000 }
];

const collection = {
  points: Number(localStorage.getItem("gobbyPoints") || 0),
  ownedSkins: JSON.parse(localStorage.getItem("gobbyOwnedSkins") || "[]"),
  ownedWallpapers: JSON.parse(localStorage.getItem("gobbyOwnedWallpapers") || "[]"),
  selectedSkin: localStorage.getItem("gobbySelectedSkin") || "",
  selectedWallpaper: localStorage.getItem("gobbySelectedWallpaper") || ""
};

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

function formatPoints(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function saveCollection() {
  localStorage.setItem("gobbyPoints", String(collection.points));
  localStorage.setItem("gobbyOwnedSkins", JSON.stringify(collection.ownedSkins));
  localStorage.setItem("gobbyOwnedWallpapers", JSON.stringify(collection.ownedWallpapers));
  localStorage.setItem("gobbySelectedSkin", collection.selectedSkin);
  localStorage.setItem("gobbySelectedWallpaper", collection.selectedWallpaper);
  updatePoints();
  renderCollection();
}

function updatePoints() {
  pointsValue.textContent = formatPoints(collection.points);
  shopPointsValue.textContent = formatPoints(collection.points);
}

function selectedSkin() {
  return skins.find(skin => skin.id === collection.selectedSkin) || { id: "", luck: 1, filter: "" };
}

function renderCollection() {
  skinsGrid.innerHTML = skins.map(skin => {
    const owned = collection.ownedSkins.includes(skin.id);
    const selected = collection.selectedSkin === skin.id;
    const action = selected ? "Equipped" : owned ? "Equip" : `Buy · ${formatPoints(skin.cost)} pts`;
    const disabled = !owned && collection.points < skin.cost;
    return `
      <article class="shop-card ${selected ? "selected" : ""}">
        <div class="skin-preview ${skin.filter}">
          <img src="./gobby.svg" alt="${skin.name}">
        </div>
        <h3>${skin.name}</h3>
        <span class="luck-label">${skin.luck.toFixed(1)}x luck${!owned ? ` · ${formatPoints(skin.cost)} pts` : ""}</span>
        <button class="buy-button ${owned ? "owned" : ""} ${selected ? "selected" : ""}" type="button"
          data-skin="${skin.id}" ${disabled ? "disabled" : ""}>${action}</button>
      </article>`;
  }).join("");

  wallpapersGrid.innerHTML = wallpapers.map(wallpaper => {
    const owned = collection.ownedWallpapers.includes(wallpaper.id);
    const selected = collection.selectedWallpaper === wallpaper.id;
    const action = selected ? "Equipped" : owned ? "Equip" : `Buy · ${formatPoints(wallpaper.cost)} pts`;
    const disabled = !owned && collection.points < wallpaper.cost;
    return `
      <article class="shop-card ${selected ? "selected" : ""}">
        <div class="wallpaper-preview ${wallpaper.id}"></div>
        <h3>${wallpaper.name}</h3>
        <span class="wallpaper-description">${wallpaper.description}</span>
        <button class="buy-button ${owned ? "owned" : ""} ${selected ? "selected" : ""}" type="button"
          data-wallpaper="${wallpaper.id}" ${disabled ? "disabled" : ""}>${action}</button>
      </article>`;
  }).join("");
}

function openShop() {
  renderCollection();
  shopModal.classList.remove("hidden");
  closeShopButton.focus();
}

function closeShop() {
  shopModal.classList.add("hidden");
  shopButton.focus();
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
  updateHud();
  requestAnimationFrame(loop);
  beep(440, 0.12);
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
        const earned = Math.round(10 * selectedSkin().luck);
        state.score += earned;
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
  if (collection.selectedWallpaper) {
    ctx.save();
    ctx.globalAlpha = 0.92;
    if (collection.selectedWallpaper === "monogram") {
      ctx.fillStyle = "#efb9c8";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,.78)";
      for (let y = 20; y < h; y += 58) {
        for (let x = 20; x < w; x += 58) ctx.fillRect(x, y, 18, 18);
      }
    } else if (collection.selectedWallpaper === "cyber") {
      ctx.fillStyle = "#17152e";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(0,255,225,.42)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    } else if (collection.selectedWallpaper === "comic") {
      ctx.fillStyle = "#fff0ca";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#ef6d58";
      ctx.lineWidth = 8;
      for (let x = 0; x < w; x += 120) { ctx.strokeRect(x + 8, 8, 104, h - 16); }
    } else if (collection.selectedWallpaper === "cosmic") {
      const nebula = ctx.createLinearGradient(0, 0, w, h);
      nebula.addColorStop(0, "#17133f");
      nebula.addColorStop(.5, "#7d3fa7");
      nebula.addColorStop(1, "#183b72");
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,.8)";
      for (let i = 0; i < 80; i++) {
        ctx.beginPath();
        ctx.arc((i * 83) % w, (i * 47) % h, i % 7 === 0 ? 2 : 1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (collection.selectedWallpaper === "gold") {
      ctx.fillStyle = "#d7ad3d";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,225,112,.8)";
      ctx.lineWidth = 12;
      for (let x = -h; x < w + h; x += 42) {
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.lineTo(x + h, 0);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }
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
  const skinFilters = {
    golden: "sepia(1) saturate(2.2) hue-rotate(355deg) brightness(1.12)",
    rainbow: "saturate(2.2) hue-rotate(190deg) contrast(1.08)",
    ninja: "grayscale(.9) brightness(.72) contrast(1.25)",
    zombie: "hue-rotate(55deg) saturate(1.15) brightness(.86)",
    cyber: "hue-rotate(145deg) saturate(2.4) contrast(1.25)",
    lava: "sepia(.8) saturate(2.8) hue-rotate(315deg) brightness(.96)",
    galaxy: "hue-rotate(220deg) saturate(2) brightness(.95)",
    diamond: "hue-rotate(160deg) saturate(.7) brightness(1.22)",
    void: "hue-rotate(255deg) saturate(1.8) brightness(.58) contrast(1.5)"
  };
  ctx.filter = skinFilters[collection.selectedSkin] || "none";
  ctx.drawImage(gobby, -54, -46, 108, 92);
  ctx.filter = "none";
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
  collection.points += state.score;
  saveCollection();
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

shopButton.addEventListener("click", openShop);
closeShopButton.addEventListener("click", closeShop);
shopModal.addEventListener("click", event => {
  if (event.target === shopModal) closeShop();
});

document.querySelectorAll(".shop-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".shop-tab").forEach(item => {
      item.classList.toggle("active", item === tab);
      item.setAttribute("aria-selected", String(item === tab));
    });
    const showSkins = tab.dataset.tab === "skins";
    skinsGrid.classList.toggle("hidden", !showSkins);
    wallpapersGrid.classList.toggle("hidden", showSkins);
  });
});

skinsGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-skin]");
  if (!button) return;
  const skin = skins.find(item => item.id === button.dataset.skin);
  if (!skin) return;
  if (collection.ownedSkins.includes(skin.id)) {
    collection.selectedSkin = skin.id;
  } else if (collection.points >= skin.cost) {
    collection.points -= skin.cost;
    collection.ownedSkins.push(skin.id);
    collection.selectedSkin = skin.id;
  }
  saveCollection();
  beep(620, 0.08, 0.04);
});

wallpapersGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-wallpaper]");
  if (!button) return;
  const wallpaper = wallpapers.find(item => item.id === button.dataset.wallpaper);
  if (!wallpaper) return;
  if (collection.ownedWallpapers.includes(wallpaper.id)) {
    collection.selectedWallpaper = wallpaper.id;
  } else if (collection.points >= wallpaper.cost) {
    collection.points -= wallpaper.cost;
    collection.ownedWallpapers.push(wallpaper.id);
    collection.selectedWallpaper = wallpaper.id;
  }
  saveCollection();
  beep(620, 0.08, 0.04);
  if (!state.running) draw();
});

window.addEventListener("keydown", event => {
  if (event.code === "Escape" && !shopModal.classList.contains("hidden")) closeShop();
});

updatePoints();
renderCollection();

resizeCanvas();
draw();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
  });
}
