

const parts = [
  {name:"Motherboard", icon:"🟩"},
  {name:"CPU", icon:"🧠"},
  {name:"RAM", icon:"📟"},
  {name:"Power Supply", icon:"🔋"},
  {name:"Graphics Card", icon:"🎮"},
  {name:"Screen", icon:"🖥️"},
  {name:"Screen Cable", icon:"🔌"}
];

let installed = [];

function toggleObjective() {
  document.getElementById("objective")
    .classList.toggle("show");
}

function renderItems() {
  const container = document.getElementById("items");
  container.innerHTML = "";

  parts.forEach(part => {
    if (!installed.includes(part.name)) {
      const btn = document.createElement("button");
      btn.className = "item";
      btn.innerHTML =
        `<span>${part.icon} ${part.name}</span><span>+</span>`;
      btn.onclick = () => installPart(part);
      container.appendChild(btn);
    }
  });

  if (installed.length === parts.length) {
    container.innerHTML =
      "<p style='color:#52e6a1'>All parts installed! ✓</p>";
  }
}

function installPart(part) {
  if (installed.includes(part.name)) return;

  installed.push(part.name);

  const slot = document.querySelector(
    `.slot[data-part="${part.name}"]`
  );

  slot.classList.add("filled");
  slot.innerHTML =
    `<strong>${part.icon}</strong>${part.name}<br>✓ Installed`;

  document.getElementById("message").textContent =
    part.name + " installed successfully!";

  updateProgress();
  renderItems();

  if (installed.length === parts.length) {
    document.getElementById("screen").classList.add("green");

    document.getElementById("screenText").innerHTML =
      "✓ COMPUTER FIXED<br>SYSTEM ONLINE";

    document.getElementById("message").textContent =
      "🎉 Objective completed! The computer is working again!";
  }
}

function updateProgress() {
  const count = installed.length;

  document.getElementById("progressText").textContent =
    `${count} / 7 components installed`;

  document.getElementById("bar").style.width =
    (count / 7 * 100) + "%";
}

renderItems();
  
