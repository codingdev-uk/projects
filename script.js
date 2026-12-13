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

updateBuild();
