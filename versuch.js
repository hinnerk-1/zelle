"use strict";

// Versuch „Licht aus“: Blattzelle im Präparat-Stil. Chloroplast und
// Mitochondrium fast räumlich gezeichnet, Zucker als Teilchenstrom,
// Licht als echte Quelle mit Schein. Die Zeitleiste ist ohne Animation bedienbar.

function timeline(draw, duration) {
  const play = document.getElementById("play");
  const time = document.getElementById("time");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let start, frame;
  function paint(value) { time.value = value; draw(Number(time.value) / 1000); }
  function stop() {
    cancelAnimationFrame(frame); frame = null;
    play.textContent = reduced.matches ? "Schritt weiter" : "Abspielen";
    if (+time.value === 1000) play.textContent = "Noch einmal";
  }
  function advance(now) {
    const value = Math.min(1000, (now - start) * 1000 / duration);
    paint(value);
    if (value >= 1000) stop(); else frame = requestAnimationFrame(advance);
  }
  play.onclick = () => {
    if (frame) return stop();
    if (+time.value === 1000) paint(0);
    if (reduced.matches) { paint(+time.value + 125); stop(); return; }
    start = performance.now() - duration * time.value / 1000;
    play.textContent = "Pause";
    frame = requestAnimationFrame(advance);
  };
  time.oninput = () => { stop(); paint(time.value); };
  reduced.addEventListener("change", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  stop();
  return () => paint(time.value);
}

const experiment = document.getElementById("experiment");
const pen = experiment.getContext("2d");
const observation = document.getElementById("observation");
const modes = document.querySelectorAll("[data-mode]");
let dunkel = modes[1].getAttribute("aria-pressed") === "true";
const zeitNow = () => Number(document.getElementById("time").value) / 1000;

// Zuckervorrat als fortlaufender Verlauf: Wer umschaltet, behält den aktuellen Vorrat,
// erst danach steigt (Licht) oder sinkt (Dunkel) er. Die Schaltpunkte werden gemerkt,
// damit Zurückspulen und erneutes Abspielen denselben Verlauf zeigen.
const ZUCKER_START = 6, ZUCKER_MAX = 10, RATE_LICHT = 4, RATE_DUNKEL = -5; // Stück pro Versuchsdauer
let wechsel = [{ p: 0, dunkel }];
function dunkelBei(p) {
  let d = wechsel[0].dunkel;
  for (const w of wechsel) if (w.p <= p) d = w.dunkel;
  return d;
}
function zuckerBei(p) {
  let menge = ZUCKER_START;
  for (let i = 0; i < wechsel.length && wechsel[i].p < p; i++) {
    const bis = Math.min(p, i + 1 < wechsel.length ? wechsel[i + 1].p : 1);
    menge += (wechsel[i].dunkel ? RATE_DUNKEL : RATE_LICHT) * (bis - wechsel[i].p);
    menge = Math.max(0, Math.min(ZUCKER_MAX, menge));
  }
  return menge;
}
function knoepfeZeigen(d) {
  modes.forEach(mode => mode.setAttribute("aria-pressed", String((mode.dataset.mode === "1") === d)));
}

function explain(message) {
  if (observation.textContent !== message) observation.textContent = message;
  experiment.setAttribute("aria-label", message);
}

const refresh = timeline(progress => {
  const { width, height } = experiment.getBoundingClientRect();
  const ratio = Math.min(3, devicePixelRatio);
  if (experiment.width !== Math.round(width * ratio) || experiment.height !== Math.round(height * ratio)) {
    experiment.width = Math.round(width * ratio);
    experiment.height = Math.round(height * ratio);
  }
  // virtuelle Breite: am Handy kleiner, damit die Schrift lesbar bleibt
  const V = width < 520 ? 520 : 760;
  const s = width / V;
  pen.setTransform(ratio * s, 0, 0, ratio * s, 0, 0);
  zeichne(progress, V, height / s);
}, 8000);

modes.forEach(button => button.onclick = () => {
  const p = zeitNow();
  dunkel = button.dataset.mode === "1";
  // ab jetzt gilt die neue Beleuchtung; spätere, schon gemerkte Schaltpunkte entfallen
  wechsel = wechsel.filter(w => w.p < p);
  wechsel.push({ p, dunkel });
  knoepfeZeigen(dunkel);
  refresh();
});
document.getElementById("reset").onclick = () => {
  const time = document.getElementById("time");
  wechsel = [{ p: 0, dunkel }];
  time.value = 0; time.oninput();
};
new ResizeObserver(refresh).observe(experiment);
document.fonts?.ready.then(refresh);
refresh();

// ---------- Zeichenhilfen ----------
var SCHRIFT = "Figtree, system-ui, sans-serif";
function ellipse(x, y, rx, ry, rot = 0) { pen.beginPath(); pen.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }
function rund(x, y, w, h, r) { pen.beginPath(); pen.roundRect(x, y, w, h, r); }
function etikett(text, x, y, { gross = 15, hell = false, fett = 600 } = {}) {
  pen.font = `${fett} ${gross}px ${SCHRIFT}`;
  const w = pen.measureText(text).width + 20, h = gross + 14;
  rund(x - w / 2, y - h / 2, w, h, h / 2);
  pen.fillStyle = hell ? "rgba(40,36,64,.78)" : "rgba(255,252,251,.86)";
  pen.fill();
  pen.lineWidth = 1; pen.strokeStyle = hell ? "rgba(255,255,255,.22)" : "rgba(42,34,54,.16)"; pen.stroke();
  pen.fillStyle = hell ? "#f6f1ff" : "#2a2236";
  pen.textAlign = "center"; pen.textBaseline = "middle";
  pen.fillText(text, x, y + 1);
}
function sechseck(x, y, r, fuell, rand) {
  pen.beginPath();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; pen.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  pen.closePath();
  const g = pen.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, fuell[0]); g.addColorStop(1, fuell[1]);
  pen.fillStyle = g; pen.fill();
  pen.lineWidth = Math.max(1, r * 0.18); pen.strokeStyle = rand; pen.stroke();
}
function mix(a, b, t) { return a + (b - a) * t; }

// Teilchen entlang einer leicht gebogenen Bahn
function strom(von, nach, anzahl, phase, mal) {
  for (let i = 0; i < anzahl; i++) {
    const t = (phase + i / anzahl) % 1;
    const x = mix(von[0], nach[0], t);
    const y = mix(von[1], nach[1], t) - Math.sin(t * Math.PI) * 26;
    const a = Math.min(1, t * 6, (1 - t) * 6);
    mal(x, y, a, i);
  }
}

function chloroplast(x, y, rx, aktiv) {
  const ry = rx * 0.56, rot = -0.12;
  pen.save();
  pen.translate(x, y); pen.rotate(rot);
  // Schatten
  ellipse(4, ry * 0.32, rx * 1.02, ry * 0.9); pen.fillStyle = "rgba(60,30,60,.16)"; pen.fill();
  // Hülle mit räumlicher Schattierung
  ellipse(0, 0, rx, ry);
  let g = pen.createRadialGradient(-rx * 0.35, -ry * 0.45, rx * 0.1, 0, 0, rx);
  g.addColorStop(0, aktiv ? "#c9e7a3" : "#9aa894"); g.addColorStop(0.6, aktiv ? "#6fae55" : "#617260"); g.addColorStop(1, aktiv ? "#3f7d36" : "#3b4a3c");
  pen.fillStyle = g; pen.fill();
  pen.lineWidth = 3; pen.strokeStyle = aktiv ? "#2d6a32" : "#2e3a30"; pen.stroke();
  // Stroma (aufgeschnitten)
  ellipse(0, 0, rx * 0.86, ry * 0.8);
  g = pen.createRadialGradient(-rx * 0.2, -ry * 0.2, 2, 0, 0, rx * 0.9);
  g.addColorStop(0, aktiv ? "#e4f3c9" : "#a9b3a3"); g.addColorStop(1, aktiv ? "#b2d78a" : "#7e8a7a");
  pen.fillStyle = g; pen.fill();
  // Lamellen und Grana-Stapel mit Seitenfläche
  pen.lineWidth = 2; pen.strokeStyle = aktiv ? "#4f8a3c" : "#55614f";
  for (const yy of [-ry * 0.12, ry * 0.16]) { pen.beginPath(); pen.moveTo(-rx * 0.72, yy); pen.lineTo(rx * 0.72, yy); pen.stroke(); }
  const stapel = 5, sw = rx * 0.2, sh = ry * 0.1;
  for (let k = 0; k < stapel; k++) {
    const sx = -rx * 0.62 + k * rx * 0.31, sy = (k % 2 ? 0.08 : -0.05) * ry;
    for (let j = 0; j < 5; j++) {
      const yy = sy + ry * 0.3 - j * (sh + 2);
      rund(sx - sw / 2, yy - sh / 2 + 3, sw, sh, sh / 2); pen.fillStyle = aktiv ? "#1f4f25" : "#2f3a2f"; pen.fill();
      rund(sx - sw / 2, yy - sh / 2, sw, sh, sh / 2); pen.fillStyle = aktiv ? "#3f8a3f" : "#4a574a"; pen.fill();
    }
  }
  // Glanz
  ellipse(-rx * 0.38, -ry * 0.55, rx * 0.32, ry * 0.12, 0.08); pen.fillStyle = "rgba(255,255,255,.32)"; pen.fill();
  pen.restore();
}

function mitochondrium(x, y, rx, aktiv, puls) {
  const ry = rx * 0.5, rot = 0.1;
  pen.save();
  pen.translate(x, y); pen.rotate(rot);
  ellipse(4, ry * 0.32, rx * 1.02, ry * 0.9); pen.fillStyle = "rgba(60,30,60,.16)"; pen.fill();
  if (aktiv) {
    const glow = pen.createRadialGradient(0, 0, rx * 0.3, 0, 0, rx * 1.45);
    glow.addColorStop(0, `rgba(255,200,120,${0.22 + 0.12 * puls})`); glow.addColorStop(1, "rgba(255,200,120,0)");
    pen.fillStyle = glow; ellipse(0, 0, rx * 1.45, ry * 1.8); pen.fill();
  }
  ellipse(0, 0, rx, ry);
  let g = pen.createRadialGradient(-rx * 0.35, -ry * 0.45, rx * 0.1, 0, 0, rx);
  g.addColorStop(0, "#f7c2a8"); g.addColorStop(0.6, "#dc7a62"); g.addColorStop(1, "#a8483f");
  pen.fillStyle = g; pen.fill();
  pen.lineWidth = 3; pen.strokeStyle = "#8f3b3a"; pen.stroke();
  // Matrix
  ellipse(0, 0, rx * 0.86, ry * 0.76);
  g = pen.createRadialGradient(-rx * 0.2, -ry * 0.2, 2, 0, 0, rx * 0.9);
  g.addColorStop(0, "#fde3d3"); g.addColorStop(1, "#f2b39b");
  pen.fillStyle = g; pen.fill();
  // Cristae: gefaltete innere Membran
  pen.beginPath();
  const n = 7, w = rx * 1.6 / n;
  pen.moveTo(-rx * 0.8, 0);
  for (let i = 0; i < n; i++) {
    const x0 = -rx * 0.8 + i * w, oben = i % 2 === 0;
    const tiefe = ry * 0.62 * Math.sqrt(Math.max(0, 1 - ((x0 + w / 2) / rx) ** 2));
    pen.lineTo(x0 + w * 0.3, 0);
    pen.lineTo(x0 + w * 0.3, oben ? -tiefe : tiefe);
    pen.quadraticCurveTo(x0 + w * 0.5, (oben ? -tiefe : tiefe) * 1.15, x0 + w * 0.7, oben ? -tiefe : tiefe);
    pen.lineTo(x0 + w * 0.7, 0);
  }
  pen.lineTo(rx * 0.8, 0);
  pen.lineWidth = 5; pen.lineJoin = "round"; pen.strokeStyle = "#b04a46"; pen.stroke();
  ellipse(-rx * 0.38, -ry * 0.55, rx * 0.3, ry * 0.12, 0.06); pen.fillStyle = "rgba(255,255,255,.3)"; pen.fill();
  pen.restore();
}

// ---------- Szene ----------
function zeichne(p, W, H) {
  const nacht = dunkelBei(p);
  if (nacht !== dunkel) { dunkel = nacht; knoepfeZeigen(dunkel); }
  const schmal = W < 600;
  // Präparat-Grund
  let g = pen.createRadialGradient(W * 0.12, H * 0.1, 10, W * 0.5, H * 0.5, W * 0.85);
  if (nacht) { g.addColorStop(0, "#3a3560"); g.addColorStop(1, "#1d1a30"); }
  else { g.addColorStop(0, "#fffaf0"); g.addColorStop(0.45, "#f8e9ee"); g.addColorStop(1, "#ecd5df"); }
  pen.fillStyle = g; pen.fillRect(0, 0, W, H);

  // Blattzelle: Zellwand und Membran als Rahmen
  const m = 14, top = H * 0.2;
  rund(m, top, W - 2 * m, H - top - m, 28);
  pen.fillStyle = nacht ? "rgba(120,110,160,.16)" : "rgba(244,205,216,.55)"; pen.fill();
  pen.lineWidth = 10; pen.strokeStyle = nacht ? "#55527a" : "#cfcb98"; pen.stroke();
  rund(m + 7, top + 7, W - 2 * m - 14, H - top - m - 14, 22);
  pen.lineWidth = 3; pen.strokeStyle = nacht ? "#8a6f9c" : "#c04a76"; pen.stroke();

  const cy = top + (H - top - m) * 0.5;
  const rxC = schmal ? 66 : 92, rxM = schmal ? 56 : 80;
  const C = [schmal ? W * 0.21 : W * 0.2, cy + 6];
  const Z = [W * 0.5, cy + 14];
  const M = [schmal ? W * 0.79 : W * 0.8, cy + 6];

  // Lichtquelle mit Schein
  const L = [schmal ? 42 : 56, schmal ? 36 : 44];
  if (!nacht) {
    pen.save();
    const kegel = pen.createLinearGradient(L[0], L[1], C[0], C[1]);
    kegel.addColorStop(0, "rgba(255,226,140,.55)"); kegel.addColorStop(1, "rgba(255,226,140,0.05)");
    pen.beginPath(); pen.moveTo(L[0] - 10, L[1] + 10); pen.lineTo(C[0] - rxC * 0.95, C[1]); pen.lineTo(C[0] + rxC * 0.9, C[1] - rxC * 0.35); pen.lineTo(L[0] + 14, L[1] - 4); pen.closePath();
    pen.fillStyle = kegel; pen.fill();
    const schein = pen.createRadialGradient(L[0], L[1], 4, L[0], L[1], 110);
    schein.addColorStop(0, "rgba(255,236,170,.95)"); schein.addColorStop(0.35, "rgba(255,214,120,.45)"); schein.addColorStop(1, "rgba(255,214,120,0)");
    pen.fillStyle = schein; pen.fillRect(L[0] - 120, L[1] - 120, 240, 240);
    pen.beginPath(); pen.arc(L[0], L[1], 20, 0, Math.PI * 2);
    const kern = pen.createRadialGradient(L[0] - 5, L[1] - 6, 2, L[0], L[1], 20);
    kern.addColorStop(0, "#fffbe6"); kern.addColorStop(1, "#f5c044"); pen.fillStyle = kern; pen.fill();
    // Lichtteilchen zum Chloroplasten
    strom([L[0] + 12, L[1] + 12], [C[0] - 10, C[1] - rxC * 0.4], 6, p * 6, (x, y, a) => {
      pen.beginPath(); pen.arc(x, y + 26 * 0.6, 4, 0, Math.PI * 2); pen.fillStyle = `rgba(255,200,70,${a})`; pen.fill();
    });
    pen.restore();
  } else {
    pen.beginPath(); pen.arc(L[0], L[1], 18, 0, Math.PI * 2); pen.fillStyle = "#ece6c8"; pen.fill();
    pen.beginPath(); pen.arc(L[0] + 8, L[1] - 6, 16, 0, Math.PI * 2); pen.fillStyle = "#2d2a4a"; pen.fill();
  }
  etikett(nacht ? "Licht aus" : "Licht", L[0] + (schmal ? 76 : 92), L[1], { gross: schmal ? 16 : 14, hell: nacht });

  // Zuckervorrat: wächst im Licht, schrumpft im Dunkeln – ohne Sprung beim Umschalten
  const menge = Math.round(zuckerBei(p));
  const r = schmal ? 13 : 14;
  const plaetze = [[0, 0], [1, 0], [-1, 0], [0.5, -0.87], [-0.5, -0.87], [0.5, 0.87], [-0.5, 0.87], [1.5, -0.87], [-1.5, 0.87], [1.5, 0.87]];
  for (let i = 0; i < menge; i++) {
    const [a, b] = plaetze[i];
    sechseck(Z[0] + a * r * 1.9, Z[1] + b * r * 1.9, r, ["#fbe3a6", "#e0a43a"], "#b9802a");
  }

  // Teilchenstrom Zucker: Chloroplast → Vorrat nur im Licht, Vorrat → Mitochondrium immer
  if (!nacht) {
    strom([C[0] + rxC * 0.85, C[1] - 6], [Z[0] - r * 3, Z[1] - 4], 5, p * 4, (x, y, a) => {
      pen.globalAlpha = a; sechseck(x, y, 6, ["#fbe3a6", "#e0a43a"], "#b9802a"); pen.globalAlpha = 1;
    });
  }
  strom([Z[0] + r * 3, Z[1] - 4], [M[0] - rxM * 0.9, M[1] - 4], 5, p * 4, (x, y, a) => {
    pen.globalAlpha = a; sechseck(x, y, 6, ["#fbe3a6", "#e0a43a"], "#b9802a"); pen.globalAlpha = 1;
  });

  chloroplast(C[0], C[1], rxC, !nacht);
  const puls = 0.5 + 0.5 * Math.sin(p * Math.PI * 16);
  mitochondrium(M[0], M[1], rxM, true, puls);

  // ATP steigt auf
  for (let i = 0; i < 4; i++) {
    const t = (p * 4 + i / 4) % 1;
    const x = M[0] + (i - 1.5) * 22, y = M[1] - rxM * 0.45 - t * (M[1] - rxM * 0.45 - top - 22);
    const a = Math.min(1, t * 5, (1 - t) * 4);
    pen.globalAlpha = a;
    const glow = pen.createRadialGradient(x, y, 1, x, y, 12);
    glow.addColorStop(0, "#fff6c8"); glow.addColorStop(1, "rgba(255,200,80,0)");
    pen.fillStyle = glow; pen.beginPath(); pen.arc(x, y, 12, 0, Math.PI * 2); pen.fill();
    pen.beginPath(); pen.arc(x, y, 4.5, 0, Math.PI * 2); pen.fillStyle = "#f0a830"; pen.fill();
    pen.globalAlpha = 1;
  }
  etikett("ATP für die Zelle", M[0], top - (schmal ? 4 : 26) + (schmal ? -18 : 0), { gross: schmal ? 16 : 14, hell: nacht });

  // Beschriftung unter den Organellen und Zustand
  const unten = H - m - 22;
  const gs = schmal ? 16 : 14;
  etikett("Chloroplast", C[0], C[1] + rxC * 0.56 + 26, { gross: gs });
  etikett("Zucker", Z[0], Z[1] + r * 3 + 16, { gross: gs });
  etikett("Mitochondrium", M[0], M[1] + rxM * 0.5 + 26, { gross: gs });
  etikett(nacht ? "Fotosynthese ruht" : "Fotosynthese läuft", C[0], unten, { gross: gs, fett: 700, hell: nacht });
  etikett("Zellatmung läuft", M[0], unten, { gross: gs, fett: 700, hell: nacht });

  explain(nacht ? "Ohne Licht ruht die Fotosynthese. Die Zelle nutzt gespeicherten Zucker und gewinnt weiter ATP."
    : "Im Licht laufen beide Vorgänge. Der Chloroplast baut Zucker auf, die Zelle nutzt einen Teil davon für die Zellatmung.");
}
