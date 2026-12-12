
const parts = [
  { name: "Motherboard", icon: "motherboard" },
  { name: "CPU", icon: "cpu" },
  { name: "RAM", icon: "ram" },
  { name: "Power Supply", icon: "psu" },
  { name: "Graphics Card", icon: "gpu" },
  { name: "Screen", icon: "monitor" },
  { name: "Screen Cable", icon: "cable" }
];

let installed = [];

// SVG DRAWINGS

function drawing(type) {
  const drawings = {

    motherboard: `
      <svg viewBox="0 0 100 70">
        <rect x="8" y="5" width="84" height="60" rx="4"
          fill="#176b48" stroke="#51d99b" stroke-width="2"/>
        <rect x="35" y="18" width="30" height="28"
          fill="#202d3d" stroke="#b5c8d8" stroke-width="2"/>
        <rect x="13" y="12" width="12" height="9" fill="#d6b45b"/>
        <rect x="73" y="12" width="12" height="9" fill="#d6b45b"/>
        <path d="M20 25 H35 M65 30 H83 M20 50 H35 M65 45 H82"
          stroke="#a9dbba" stroke-width="2"/>
        <circle cx="20" cy="55" r="3" fill="#d6b45b"/>
        <circle cx="80" cy="55" r="3" fill="#d6b45b"/>
      </svg>`,

    cpu: `
      <svg viewBox="0 0 100 70">
        <rect x="27" y="8" width="46" height="54" rx="4"
          fill="#a5aeb9" stroke="#e4e9ef" stroke-width="2"/>
        <rect x="35" y="17" width="30" height="36"
          fill="#293a50" stroke="#7ba7d8" stroke-width="2"/>
        <path d="M20 15 H27 M20 27 H27 M20 39 H27 M20 51 H27
          M73 15 H80 M73 27 H80 M73 39 H80 M73 51 H80"
          stroke="#d6b45b" stroke-width="3"/>
        <text x="50" y="38" fill="white" font-size="10"
          text-anchor="middle">CPU</text>
      </svg>`,

    ram: `
      <svg viewBox="0 0 100 70">
        <rect x="5" y="23" width="90" height="25" rx="3"
          fill="#24724c" stroke="#6ce5a2" stroke-width="2"/>
        <g fill="#b7c5d0">
          <rect x="13" y="28" width="13" height="14"/>
          <rect x="31" y="28" width="13" height="14"/>
          <rect x="49" y="28" width="13" height="14"/>
          <rect x="67" y="28" width="13" height="14"/>
        </g>
        <path d="M13 48 V54 M23 48 V54 M33 48 V54
          M43 48 V54 M53 48 V54 M63 48 V54 M73 48 V54 M83 48 V54"
          stroke="#d6b45b" stroke-width="2"/>
      </svg>`,

    psu: `
      <svg viewBox="0 0 100 70">
        <rect x="10" y="8" width="80" height="54" rx="5"
          fill="#465466" stroke="#aab9ca" stroke-width="2"/>
        <circle cx="48" cy="35" r="19"
          fill="#202d3d" stroke="#9aabba" stroke-width="2"/>
        <circle cx="48" cy="35" r="4" fill="#9aabba"/>
        <path d="M48 31 Q30 17 35 32 Q39 38 48 35
          Q64 18 61 35 Q58 42 48 35
          Q47 55 39 47 Q35 39 48 35"
          fill="#8799ad"/>
        <rect x="73" y="17" width="10" height="6" fill="#d6b45b"/>
        <rect x="73" y="29" width="10" height="6" fill="#d6b45b"/>
        <rect x="73" y="41" width="10" height="6" fill="#d6b45b"/>
      </svg>`,

    gpu: `
      <svg viewBox="0 0 100 70">
        <rect x="5" y="13" width="90" height="43" rx="4"
          fill="#34445a" stroke="#8297b2" stroke-width="2"/>
        <circle cx="35" cy="34" r="14"
          fill="#1a2230" stroke="#9cb0c5" stroke-width="2"/>
        <circle cx="35" cy="34" r="4" fill="#9cb0c5"/>
        <circle cx="70" cy="34" r="14"
          fill="#1a2230" stroke="#9cb0c5" stroke-width="2"/>
        <circle cx="70" cy="34" r="4" fill="#9cb0c5"/>
        <path d="M12 56 V63 H23 V56" stroke="#d6b45b"
          stroke-width="3" fill="none"/>
      </svg>`,

    monitor: `
      <svg viewBox="0 0 100 70">
        <rect x="8" y="5" width="84" height="48" rx="5"
          fill="#35465c" stroke="#9eafc4" stroke-width="2"/>
        <rect x="14" y="11" width="72" height="36" rx="2"
          fill="#152b3d"/>
        <path d="M50 53 V62 M35 63 H65"
          stroke="#aab9ca" stroke-width="4" stroke-linecap="round"/>
      </svg>`,

    cable: `
      <svg viewBox="0 0 100 70">
        <path d="M15 22 C15 58 80 58 80 22"
          stroke="#b6c4d4" stroke-width="6" fill="none"/>
        <rect x="5" y="12" width="20" height="20" rx="3"
          fill="#8496aa" stroke="#d9e2eb" stroke-width="2"/>
        <rect x="75" y="12" width="20" height="20" rx="3"
          fill="#8496aa" stroke="#d9e2eb" stroke-width="2"/>
        <rect x="11" y="7" width="8" height="7" fill="#d6b45b"/>
        <rect x="81" y="7" width="8" height="7" fill="#d6b45b"/>
      </svg>`
  };

  return drawings[type];
}

// NAVIGATION

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.add("hidden");
  });

  document.getElementById(pageId).classList.remove("hidden");
}

function showHome() {
  showPage("home");
}

function showObjectives() {
  showPage("objectives");
}

function startObjective() {
  showPage("workshop");
  renderItems();
}

// INVENTORY

function renderItems() {
  const container = document.getElementById("items");
  container.innerHTML = "";

  parts.forEach(part => {
    if (installed.includes(part.name)) return;

    const button = document.createElement("button");
    button.className = "item";

    button.innerHTML = `
      ${drawing(part.icon)}
      <span>${part.name}</span>
    `;

    button.onclick = () => installPart(part);
    container.appendChild(button);
  });

  if (installed.length === parts.length) {
    container.innerHTML =
      "<p style='color:#52e6a1'>All components installed!</p>";
  }
}

// INSTALL COMPONENTS

function installPart(part) {
  if (installed.includes(part.name)) return;

  installed.push(part.name);

  const slot = document.querySelector(
    `.slot[data-part="${part.name}"]`
  );

  slot.classList.add("filled");

  slot.innerHTML = `
    ${drawing(part.icon)}
    <span>${part.name}</span>
    <strong>Installed ✓</strong>
  `;

  document.getElementById("message").textContent =
    part.name + " installed successfully!";

  updateProgress();
  renderItems();

  if (installed.length === parts.length) {
    completeObjective();
  }
}

// PROGRESS

function updateProgress() {
  const count = installed.length;

  document.getElementById("progressText").textContent =
    `${count} / 7 components installed`;

  document.getElementById("bar").style.width =
    (count / 7 * 100) + "%";
}

// OBJECTIVE COMPLETED

function completeObjective() {
  document.getElementById("screen").classList.add("green");

  document.getElementById("screenText").innerHTML =
    "✓ COMPUTER FIXED<br>SYSTEM ONLINE";

  document.getElementById("message").textContent =
    "Computer successfully repaired!";

  // Wait before showing the loading screen
  setTimeout(() => {
    showPage("loading");

    // Loading animation, then return to website
    setTimeout(() => {
      showHome();
    }, 3000);

  }, 1200);
}

// INITIAL PAGE

showHome();
