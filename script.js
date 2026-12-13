const terminals = [...document.querySelectorAll(".terminal")];
const wireLayer = document.getElementById("wireLayer");
const workspace = document.getElementById("workspace");
const statusText = document.getElementById("statusText");
const statusbar = document.querySelector(".statusbar");
const motor = document.getElementById("motor");
const motorState = document.getElementById("motorState");
const runButton = document.getElementById("runButton");
const hint = document.getElementById("workspaceHint");
const wires = [];
let selectedTerminal = null;
let simulationRunning = false;

function terminalPosition(name) {
  const terminal = document.querySelector(`[data-terminal="${name}"]`);
  const terminalRect = terminal.getBoundingClientRect();
  const workspaceRect = workspace.getBoundingClientRect();
  return {
    x: terminalRect.left + terminalRect.width / 2 - workspaceRect.left,
    y: terminalRect.top + terminalRect.height / 2 - workspaceRect.top
  };
}

function drawWires() {
  const width = workspace.clientWidth;
  const height = workspace.clientHeight;
  wireLayer.setAttribute("viewBox", `0 0 ${width} ${height}`);
  wireLayer.replaceChildren();

  wires.forEach(([from, to]) => {
    const start = terminalPosition(from);
    const end = terminalPosition(to);
    const bend = Math.max(28, Math.abs(end.x - start.x) * .28);
    const direction = end.x >= start.x ? 1 : -1;
    const path = `M ${start.x} ${start.y} C ${start.x + bend * direction} ${start.y}, ${end.x - bend * direction} ${end.y}, ${end.x} ${end.y}`;
    const positive = from.endsWith("+") || to.endsWith("+");

    const wire = document.createElementNS("http://www.w3.org/2000/svg", "path");
    wire.setAttribute("d", path);
    wire.setAttribute("class", `wire ${positive ? "positive-wire" : "negative-wire"}`);
    wireLayer.appendChild(wire);
    const core = document.createElementNS("http://www.w3.org/2000/svg", "path");
    core.setAttribute("d", path);
    core.setAttribute("class", "wire-core");
    wireLayer.appendChild(core);
  });
}

function circuitIsComplete() {
  const pairs = wires.map(pair => new Set(pair));
  const connected = (a, b) => pairs.some(pair => pair.has(a) && pair.has(b));
  return connected("battery+", "motor+") && connected("battery-", "motor-");
}

function updateCircuitStatus() {
  const complete = circuitIsComplete();
  const powered = complete && simulationRunning;
  statusbar.classList.toggle("powered", powered);
  motor.classList.toggle("running", powered);
  motorState.textContent = powered ? "Running · 9 V" : complete ? "Ready to run" : "Unpowered";
  runButton.innerHTML = simulationRunning ? "Ⅱ &nbsp; Pause simulation" : "<span aria-hidden=\"true\">▶</span> Run simulation";

  if (powered) {
    statusText.textContent = "Circuit complete — the motor is spinning!";
    hint.textContent = "Motor powered · 9 V DC";
  } else if (complete) {
    statusText.textContent = "Circuit complete — run the simulation to power the motor.";
    hint.textContent = "Connections complete · ready to simulate";
  } else {
    const remainingWires = 2 - wires.length;
    statusText.textContent = wires.length
      ? `Circuit is open — ${remainingWires} more wire${remainingWires === 1 ? "" : "s"} needed.`
      : "Circuit is open — connect all four terminals to power the motor.";
    hint.textContent = selectedTerminal
      ? `Selected ${terminalLabel(selectedTerminal)} — choose a free terminal.`
      : "Select a terminal, then select another to add a wire.";
  }
}

function terminalLabel(name) {
  return ({ "battery+": "battery +", "battery-": "battery −", "motor+": "motor M+", "motor-": "motor M−" })[name];
}

function selectTerminal(terminal) {
  const name = terminal.dataset.terminal;
  if (wires.some(pair => pair.includes(name))) {
    statusText.textContent = `${terminalLabel(name)} already has a wire. Clear wires to reconnect it.`;
    return;
  }

  if (!selectedTerminal) {
    selectedTerminal = name;
    terminal.classList.add("selected");
    updateCircuitStatus();
    return;
  }

  if (selectedTerminal === name) {
    selectedTerminal = null;
    terminal.classList.remove("selected");
    updateCircuitStatus();
    return;
  }

  if (selectedTerminal.startsWith("battery") === name.startsWith("battery")) {
    statusText.textContent = "Connect a battery terminal to a motor terminal.";
    return;
  }

  wires.push([selectedTerminal, name]);
  selectedTerminal = null;
  terminals.forEach(item => item.classList.remove("selected"));
  drawWires();
  updateCircuitStatus();
}

terminals.forEach(terminal => terminal.addEventListener("click", () => selectTerminal(terminal)));
document.getElementById("clearButton").addEventListener("click", () => {
  wires.length = 0;
  selectedTerminal = null;
  terminals.forEach(terminal => terminal.classList.remove("selected"));
  drawWires();
  updateCircuitStatus();
});
runButton.addEventListener("click", () => {
  if (!circuitIsComplete()) {
    statusText.textContent = "Finish both connections first: battery + to M+, and battery − to M−.";
    return;
  }
  simulationRunning = !simulationRunning;
  updateCircuitStatus();
});

function enableDragging(part) {
  const handle = part.querySelector(".part-heading");
  let drag = null;
  handle.addEventListener("pointerdown", event => {
    if (event.target.closest("button")) return;
    const bounds = part.getBoundingClientRect();
    const area = workspace.getBoundingClientRect();
    drag = { startX: event.clientX, startY: event.clientY, left: bounds.left - area.left, top: bounds.top - area.top };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener("pointermove", event => {
    if (!drag) return;
    const maxLeft = workspace.clientWidth - part.offsetWidth;
    const maxTop = workspace.clientHeight - part.offsetHeight;
    const left = Math.max(8, Math.min(maxLeft - 8, drag.left + event.clientX - drag.startX));
    const top = Math.max(46, Math.min(maxTop - 8, drag.top + event.clientY - drag.startY));
    part.style.left = `${left}px`;
    part.style.top = `${top}px`;
    drawWires();
  });
  const stopDragging = () => { drag = null; };
  handle.addEventListener("pointerup", stopDragging);
  handle.addEventListener("pointercancel", stopDragging);
}

document.querySelectorAll(".part").forEach(enableDragging);
window.addEventListener("resize", drawWires);
drawWires();
updateCircuitStatus();
