const slider = document.getElementById("time");
const play = document.getElementById("play");
const fill = document.getElementById("reserve-fill");
const status = document.getElementById("observation");
const photosynthesis = document.getElementById("photosynthesis");
const photoState = document.getElementById("photosynthesis-state");
const lightButtons = document.querySelectorAll("[data-mode]");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const duration = 10000;
const progress = () => slider.valueAsNumber / 1000;

let switches = [{ time: 0, light: true }];
let frame = null;
let start = 0;

function lightAt(time) {
  for (let i = switches.length - 1; i > 0; i--) {
    if (switches[i].time <= time) return switches[i].light;
  }
  return switches[0].light;
}

function reserveAt(time) {
  // Relative Modellwerte. Umschalten ändert die Steigung, nie den aktuellen Vorrat.
  let reserve = 0.55;
  for (let i = 0; i < switches.length && switches[i].time < time; i++) {
    const change = switches[i];
    const end = Math.min(time, switches[i + 1]?.time ?? 1);
    const rate = change.light ? 0.33 : -0.38;
    reserve = Math.max(0, Math.min(1, reserve + (end - change.time) * rate));
  }
  return reserve;
}

function show() {
  const time = progress();
  const light = lightAt(time);
  const message = light
    ? "Im Licht baut die Blattzelle bei der Fotosynthese Zucker auf. Die Zellatmung läuft gleichzeitig weiter."
    : "Im Dunkeln ruht die lichtabhängige Fotosynthese. Die Zellatmung nutzt weiter Zucker aus dem Vorrat.";
  if (status.textContent !== message) {
    status.textContent = message;
    photoState.textContent = light ? "Läuft bei Licht" : "Lichtabhängige Fotosynthese ruht";
    photosynthesis.classList.toggle("inactive-process", !light);
    lightButtons.forEach((button) => button.setAttribute("aria-pressed", String((button.dataset.mode === "light") === light)));
  }
  fill.style.transform = `scaleX(${reserveAt(time)})`;
}

export function stoppeVersuch() {
  if (frame !== null) cancelAnimationFrame(frame);
  frame = null;
  play.textContent = motion.matches ? "Zeit weiterschalten" : (progress() === 1 ? "Noch einmal" : "Abspielen");
}

function update(now) {
  slider.value = Math.min(1000, (now - start) * 1000 / duration);
  show();
  if (progress() === 1) stoppeVersuch();
  else frame = requestAnimationFrame(update);
}

export function setzeLicht(light) {
  const time = progress();
  if (lightAt(time) === light) return;
  switches = switches.filter((change) => change.time < time);
  switches.push({ time, light });
  show();
}

export function setzeVersuchZurueck(light = lightAt(progress())) {
  switches = [{ time: 0, light }];
  slider.value = 0;
  stoppeVersuch();
  show();
}

play.addEventListener("click", () => {
  if (frame !== null) {
    stoppeVersuch();
    return;
  }
  if (progress() === 1) slider.value = 0;
  if (motion.matches) {
    slider.value = Math.min(1000, slider.valueAsNumber + 125);
    show();
    return;
  }
  start = performance.now() - duration * progress();
  play.textContent = "Pause";
  frame = requestAnimationFrame(update);
});
slider.addEventListener("input", () => {
  stoppeVersuch();
  show();
});
lightButtons.forEach((button) => button.addEventListener("click", () => setzeLicht(button.dataset.mode === "light")));
document.getElementById("reset-experiment").addEventListener("click", () => setzeVersuchZurueck());
motion.addEventListener("change", stoppeVersuch);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stoppeVersuch();
});
setzeVersuchZurueck(true);
