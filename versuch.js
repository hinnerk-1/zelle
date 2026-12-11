"use strict";

// Die Zeitleiste ist auch ohne laufende Animation vollständig bedienbar.
function timeline(draw, duration) {
  const play = document.getElementById("play");
  const time = document.getElementById("time");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let start;
  let frame;
  function paint(value) {
    time.value = value;
    draw(Number(time.value) / 1000);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = null;
    play.textContent = reduced.matches ? "Schritt weiter" : "Abspielen";
    if (+time.value === 1000) play.textContent = "Noch einmal";
  }
  function advance(now) {
    const value = Math.min(1000, (now - start) * 1000 / duration);
    paint(value);
    if (value >= 1000) stop();
    else frame = requestAnimationFrame(advance);
  }
  play.onclick = () => {
    if (frame) return stop();
    if (+time.value === 1000) paint(0);
    if (reduced.matches) {
      paint(+time.value + 125);
      stop();
      return;
    }
    start = performance.now() - duration * time.value / 1000;
    play.textContent = "Pause";
    frame = requestAnimationFrame(advance);
  };
  time.oninput = () => {
    stop();
    paint(time.value);
  };
  reduced.addEventListener("change", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  stop();
  return () => paint(time.value);
}

const experiment = document.getElementById("experiment");
const pen = experiment.getContext("2d");
const observation = document.getElementById("observation");
const modes = document.querySelectorAll("[data-mode]");
let alternate = modes[1].getAttribute("aria-pressed") === "true";

function caption(text, x, y, color, size = 14) {
  pen.fillStyle = color;
  pen.font = "600 " + size + "px Figtree, system-ui";
  pen.textAlign = "center";
  pen.fillText(text, x, y);
}

function dot(x, y, radius, color) {
  pen.beginPath();
  pen.arc(x, y, radius, 0, Math.PI * 2);
  pen.fillStyle = color;
  pen.fill();
}

function explain(message) {
  if (observation.textContent !== message) observation.textContent = message;
  experiment.setAttribute("aria-label", message);
}

const refresh = timeline(progress => {
  const {width, height} = experiment.getBoundingClientRect();
  const ratio = Math.min(3, devicePixelRatio);
  if (experiment.width !== Math.round(width * ratio) || experiment.height !== Math.round(height * ratio)) {
    experiment.width = Math.round(width * ratio);
    experiment.height = Math.round(height * ratio);
  }
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  drawTrial(progress, width, height);
}, 8000);

modes.forEach(button => button.onclick = () => {
  alternate = button.dataset.mode === "1";
  modes.forEach(mode => mode.setAttribute("aria-pressed", String(mode === button)));
  refresh();
});
document.getElementById("reset").onclick = () => {
  const time = document.getElementById("time");
  time.value = 0;
  time.oninput();
};
new ResizeObserver(refresh).observe(experiment);
refresh();

function drawTrial(progress, width, height) {
  const dark = alternate;
  const ink = dark ? "#f5f6ef" : "#2a2236";
  const size = width < 500 ? 11 : 15;
  const radius = Math.min(width * .102, height * .19);
  const y = height * .47;
  const source = width * .16;
  const store = width * .50;
  const power = width * .84;
  const sky = pen.createLinearGradient(0, 0, width, height);
  sky.addColorStop(0, dark ? "#232038" : "#fdf3e6");
  sky.addColorStop(1, dark ? "#2c2d52" : "#f3dde6");
  pen.fillStyle = sky;
  pen.fillRect(0, 0, width, height);
  const lightY = height * .14;
  dot(source, lightY, 14, dark ? "#f6f7df" : "#efb340");
  if (dark) dot(source + 6, lightY - 5, 12, "#232038");
  else {
    for (let i = 0; i < 4; i++) {
      const phase = (progress * 5 + i / 4) % 1;
      dot(source, lightY + 15 + phase * (y - radius * .7 - lightY - 15), 3, "#dd9418");
    }
  }
  caption(dark ? "Dunkelheit" : "Licht", store, lightY + 5, ink, size + 2);
  // Die Punkte stehen für Stoffflüsse, ihre Anzahl ist keine Mengenangabe.
  function flow(from, to, color) {
    for (let i = 0; i < 3; i++) {
      const phase = (progress * 3 + i / 3) % 1;
      dot(from + phase * (to - from), y, 4, color);
    }
  }
  if (!dark) flow(source + radius, store - radius * .75, "#387548");
  flow(store + radius * .75, power - radius, dark ? "#f6d596" : "#97512e");
  pen.save();
  pen.translate(source, y);
  pen.scale(radius / 50, radius / 50);
  pen.beginPath();
  pen.ellipse(0, 0, 49, 31, 0, 0, Math.PI * 2);
  pen.fillStyle = dark ? "#526d67" : "#6aa653";
  pen.fill();
  for (let i = -1; i <= 1; i++) {
    for (let row = -2; row <= 2; row++) {
      pen.fillStyle = dark ? "#314b47" : "#2d6a32";
      pen.fillRect(i * 24 - 9, row * 6, 18, 4);
    }
  }
  pen.restore();
  for (let i = 0; i < 7; i++) {
    const angle = i * Math.PI / 3;
    const ring = i === 6 ? 0 : radius * .46;
    dot(store + Math.cos(angle) * ring, y + Math.sin(angle) * ring, radius * .19, i % 2 ? "#c78843" : "#e6af60");
  }
  pen.save();
  pen.translate(power, y);
  pen.scale(radius / 50, radius / 50);
  pen.beginPath();
  pen.ellipse(0, 0, 49, 28, -.16, 0, Math.PI * 2);
  pen.fillStyle = "#dc7a62";
  pen.fill();
  pen.beginPath();
  for (let x = -36; x < 36; x++) pen.lineTo(x, -x * .15 + 13 * Math.sin(x / 4));
  pen.lineWidth = 4;
  pen.strokeStyle = "#a03f3f";
  pen.stroke();
  pen.restore();
  const rise = (progress * 4) % 1;
  caption("ATP ↑", power, y - radius * .7 - 5 - rise * 18, ink, size + 1);
  caption("Chloroplast", source, height * .76, ink, size);
  caption("Zuckervorrat", store, height * .76, ink, size);
  caption("Mitochondrium", power, height * .76, ink, size);
  caption(dark ? "Fotosynthese ruht" : "Fotosynthese läuft", width * .24, height * .92, ink, size);
  caption("Zellatmung läuft", width * .76, height * .92, ink, size);
  explain(dark ? "Ohne Licht ruht die Fotosynthese. Die Zelle nutzt gespeicherten Zucker und gewinnt weiter ATP."
    : "Im Licht laufen beide Vorgänge. Der Chloroplast baut Zucker auf und die Zelle nutzt einen Teil davon für die Zellatmung.");
}
