import { teile, reihenfolge, filter as filterListe, passt, findeAufgaben, artAufgaben, stolpersteine } from "./daten.js";
import { szenen, erklaerbilder } from "./szenen.js";

const $ = (id) => document.getElementById(id);
const schmal = matchMedia("(max-width: 900px)");
const reduziert = matchMedia("(prefers-reduced-motion: reduce)");
const scrollArt = () => (reduziert.matches ? "auto" : "smooth");

let art = "plant";
let auswahl = null;
let filterWert = "all";
let modell = null;

// ---------- Modell ----------
// Ohne WebGL gar nicht erst starten: Die Namensliste ersetzt dann das Antippen im Modell.
const hatWebGL = (() => {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
})();
if (hatWebGL) try {
  const { baueModell } = await import("./modell.js");
  modell = baueModell($("modell"), {
    onPick: (id) => waehle(id, true),
    namen: Object.fromEntries(Object.entries(teile).map(([k, t]) => [k, t.name])),
    etikett: $("etikett"), fuehrung: $("fuehrung")
  });
} catch (e) {
  console.error(e);
}
if (!modell) { $("kein3d").hidden = false; document.querySelector(".held").classList.add("ohne3d"); }

// ---------- Hervorheben ----------
const sel = $("filter");
for (const [wert, text] of filterListe) sel.add(new Option(text, wert));
sel.addEventListener("change", () => {
  filterWert = sel.value;
  if (filterWert === "plant" && art !== "plant") setzeArt("plant");
  if (filterWert === "animal" && art !== "animal") setzeArt("animal");
  aktualisiere();
});

// ---------- Zellart ----------
document.querySelectorAll("[data-art]").forEach((b) => b.addEventListener("click", () => setzeArt(b.dataset.art)));
function setzeArt(neu) {
  art = neu;
  document.querySelectorAll("[data-art]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.art === art)));
  modell?.setArt(art);
  if (auswahl && !reihenfolge[art].includes(auswahl)) auswahl = null;
  if ((filterWert === "plant" && art === "animal") || (filterWert === "animal" && art === "plant")) { filterWert = "all"; sel.value = "all"; }
  baueTeileliste();
  aktualisiere();
}

// ---------- Teileliste ----------
function baueTeileliste() {
  const box = $("teile");
  box.replaceChildren();
  for (const id of reihenfolge[art]) {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.teil = id;
    b.textContent = teile[id].short ? "Retikulum (ER)" : teile[id].name;
    if (teile[id].short) b.setAttribute("aria-label", teile[id].name);
    b.addEventListener("click", () => waehle(id, false));
    box.append(b);
  }
  $("liste-zahl").textContent = `(${reihenfolge[art].length})`;
}

// ---------- Auswahl ----------
function waehle(id, ausModell) {
  if (aufgabe.aktiv) { pruefeFinden(id); }
  auswahl = id;
  // Während der Übung und ohne Modell bleibt die Liste offen, damit der Fokus nicht verloren geht
  if (!aufgabe.aktiv && modell) $("liste").open = false;
  aktualisiere();
}

const gruppenText = { both: "In Tier- und Pflanzenzelle", plant: "Nur in der Pflanzenzelle", animal: "Nur in der Tierzelle" };
function aktualisiere() {
  const set = filterWert === "all" ? null : new Set(reihenfolge[art].filter((id) => passt(id, filterWert)));
  modell?.setFilter(set);
  modell?.setAuswahl(auswahl);
  document.querySelectorAll("#teile [data-teil]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.teil === auswahl));
    b.classList.toggle("gedaempft", !!set && !set.has(b.dataset.teil));
  });
  const t = auswahl && teile[auswahl];
  $("anleitung").hidden = !!t || aufgabe.aktiv;
  $("detail").hidden = !t;
  if (!t) return;
  $("d-gruppe").textContent = t.gruppe || gruppenText[t.group];
  $("d-name").textContent = t.name;
  $("d-rolle").textContent = t.role;
  $("d-bild").innerHTML = szenen[auswahl]();
  $("d-vergleich").textContent = t.example;
  $("d-grenze").textContent = t.limit;
}


// ---------- Übung: Bestandteil finden (im Modell) ----------
// Gezählt wird beim ersten Antwortversuch einer Aufgabe; als richtig zählt nur ein Treffer im ersten Versuch.
const aufgabe = { aktiv: false, i: 0, geloest: false, versuche: 0, falsch: new Set() };
let punkte = 0, gestellt = 0;
const imVersuch = (n) => (n <= 1 ? "" : ` – im ${["", "", "zweiten", "dritten"][n] || n + "."} Versuch`);
const zaehle = () => { $("ue-punkte").textContent = `${punkte} / ${gestellt}`; };
const mischen = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
let findeReihe = mischen(findeAufgaben), artReihe = mischen(artAufgaben);

function zeigeFinden() {
  const f = findeReihe[aufgabe.i % findeReihe.length];
  artAktiv = false;
  aufgabe.aktiv = true; aufgabe.geloest = false; aufgabe.versuche = 0; aufgabe.falsch = new Set();
  modell?.setUebung(true);
  auswahl = null; filterWert = "all"; sel.value = "all";
  if (art !== f.cell) setzeArt(f.cell); else aktualisiere();
  $("aufgabe").hidden = false;
  $("tafel").classList.add("uebt");
  $("a-stand").textContent = `${(aufgabe.i % findeReihe.length) + 1} von ${findeReihe.length}`;
  $("a-frage").textContent = f.prompt + (f.cell === "plant" ? " (Pflanzenzelle)" : " (Tierzelle)");
  $("a-rueck").textContent = "";
  $("a-rueck").className = "a-rueck";
  $("a-weiter").hidden = true;
  $("ue-frage").textContent = "Die Aufgabe steht oben neben der Zelle.";
  $("ue-optionen").replaceChildren();
  $("ue-rueck").textContent = "";
  $("ue-rueck").className = "ue-rueck";
  $("ue-weiter").hidden = true;
  $("liste-titel").textContent = "Antwort aus der Liste";
  $("liste").open = !modell;
  $("a-frage").focus({ preventScroll: true });
}
function pruefeFinden(id) {
  if (aufgabe.geloest) return;
  const f = findeReihe[aufgabe.i % findeReihe.length];
  const rueck = $("a-rueck");
  if (art !== f.cell) {
    rueck.textContent = `Wechsle zur ${f.cell === "plant" ? "Pflanzenzelle" : "Tierzelle"}.`;
    rueck.className = "a-rueck";
    return;
  }
  if (aufgabe.falsch.has(id)) {
    rueck.textContent = `Das ist ${artikel(id)}. Tipp: ${f.hint}`;
    rueck.className = "a-rueck falsch";
    return;
  }
  if (aufgabe.versuche === 0) gestellt++;
  aufgabe.versuche++;
  if (id === f.answer) {
    aufgabe.geloest = true;
    modell?.setUebung(false);
    if (aufgabe.versuche === 1) punkte++;
    zaehle();
    rueck.textContent = `Richtig${imVersuch(aufgabe.versuche)}: ${teile[id].name}.`;
    rueck.className = "a-rueck richtig";
    $("a-weiter").hidden = false;
    $("a-weiter").focus({ preventScroll: true });
  } else {
    aufgabe.falsch.add(id);
    zaehle();
    rueck.textContent = `Das ist ${artikel(id)}. Tipp: ${f.hint}`;
    rueck.className = "a-rueck falsch";
  }
}
const artikel = (id) => ({ membrane: "die Zellmembran", wall: "die Zellwand", plasma: "das Zellplasma", nucleus: "der Zellkern", er: "das ER", golgi: "der Golgi-Apparat", vacuole: "die Zentralvakuole", ribosomes: "ein Ribosom", mitochondria: "ein Mitochondrium", chloroplasts: "ein Chloroplast", lysosomes: "ein Lysosom" })[id];

function verlasseFinden() {
  aufgabe.aktiv = false;
  modell?.setUebung(false);
  $("aufgabe").hidden = true;
  $("tafel").classList.remove("uebt");
  $("liste-titel").textContent = "Bestandteile";
  aktualisiere();
}
function beendeFinden() {
  verlasseFinden();
  document.querySelectorAll("[data-uebung]").forEach((b) => b.setAttribute("aria-pressed", "false"));
  $("ue-frage").textContent = "Wähle eine Übung.";
}
$("a-weiter").addEventListener("click", () => { aufgabe.i++; zeigeFinden(); });
$("a-ende").addEventListener("click", () => {
  beendeFinden();
  $("uebung").scrollIntoView({ behavior: scrollArt(), block: "start" });
  document.querySelector('[data-uebung="finden"]')?.focus({ preventScroll: true });
});

// ---------- Übung: Tier oder Pflanze? ----------
let artAktiv = false, artI = 0, artGeloest = false, artVersuche = 0;
function zeigeArt() {
  const f = artReihe[artI % artReihe.length];
  artGeloest = false; artVersuche = 0;
  $("ue-frage").textContent = f.prompt + " Ist das eine Tierzelle, eine Pflanzenzelle oder passt beides?";
  const box = $("ue-optionen"); box.replaceChildren();
  for (const [wert, text] of [["animal", "Tierzelle"], ["plant", "Pflanzenzelle"], ["both", "Beide"]]) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = text;
    b.addEventListener("click", () => {
      if (artGeloest) return;
      if (b.classList.contains("falsch")) return;
      const ok = wert === f.answer;
      if (artVersuche === 0) gestellt++;
      artVersuche++;
      b.classList.add(ok ? "richtig" : "falsch");
      $("ue-rueck").textContent = ok ? `Richtig${imVersuch(artVersuche)}. ${f.why}` : "Noch nicht. Schau dir beide Zellen oben noch einmal an.";
      $("ue-rueck").className = "ue-rueck " + (ok ? "richtig" : "falsch");
      if (ok) { artGeloest = true; if (artVersuche === 1) punkte++; $("ue-weiter").hidden = false; }
      zaehle();
    });
    box.append(b);
  }
  $("ue-rueck").textContent = ""; $("ue-rueck").className = "ue-rueck"; $("ue-weiter").hidden = true;
}
$("ue-weiter").addEventListener("click", () => { artI++; zeigeArt(); $("ue-optionen").querySelector("button")?.focus(); });

document.querySelectorAll("[data-uebung]").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll("[data-uebung]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  if (b.dataset.uebung === "finden") {
    artAktiv = false;
    if (aufgabe.aktiv) {
      if (aufgabe.geloest) { aufgabe.i++; zeigeFinden(); }
      else { $("a-frage").focus({ preventScroll: true }); }
    } else {
      if (aufgabe.geloest || aufgabe.versuche > 0) aufgabe.i++;
      zeigeFinden();
    }
    document.querySelector(".held").scrollIntoView({ behavior: scrollArt(), block: "start" });
  } else {
    if (aufgabe.aktiv) verlasseFinden();
    if (artAktiv) {
      if (artGeloest) { artI++; zeigeArt(); }
    } else {
      if (artGeloest || artVersuche > 0) artI++;
      artAktiv = true;
      zeigeArt();
    }
  }
}));

// ---------- Stolpersteine: jede Karte stellt das Modell oder den Versuch passend ein ----------
const zumModell = () => document.querySelector(".held").scrollIntoView({ behavior: scrollArt(), block: "start" });
const stelle = (a, f, id) => {
  if (aufgabe.aktiv) beendeFinden();
  if (art !== a) setzeArt(a);
  filterWert = f; sel.value = f;
  auswahl = id || null;
  aktualisiere();
  zumModell();
};
const PRUEFEN = {
  atmung: () => { // Versuch „Licht aus“ von vorn
    $("versuch").scrollIntoView({ behavior: scrollArt(), block: "start" });
    document.querySelector('[data-mode="1"]').click();
    $("reset").click();
    if (!reduziert.matches) setTimeout(() => $("play").click(), 500);
  },
  raum: () => { stelle("plant", "all"); modell?.ansicht(1.1, 0.7); },                    // seitlich auf die Schnittfläche
  mito: () => stelle("plant", "energy", "mitochondria"),                                 // Chloroplasten und Mitochondrien nebeneinander
  wand: () => stelle("plant", "boundary", "membrane"),                                   // Wand und Membran liegen beide an der Grenze
  kern: () => stelle("animal", "plan", "nucleus"),                                       // der Kern arbeitet im Team: Bauplan
  formen: () => { stelle("animal", "all"); setTimeout(() => { if (!reduziert.matches) setzeArt("plant"); }, 1800); } // schon Tier und Pflanze unterscheiden sich
};
for (const s of stolpersteine) {
  const karte = document.createElement("article");
  karte.className = "stein";
  const id = "st-" + s.bild;
  karte.innerHTML = `<blockquote>„${s.claim}“</blockquote>
    <button type="button" aria-controls="${id}">Im Modell prüfen</button>
    <div class="aufgedeckt" id="${id}" hidden>${s.bild === "formen" ? `<div class="erklaerbild">${erklaerbilder[s.bild]()}</div>` : ""}<p>${s.answer}</p></div>`;
  karte.querySelector("button").addEventListener("click", () => {
    karte.querySelector(".aufgedeckt").hidden = false;
    PRUEFEN[s.bild]();
  });
  $("steine").append(karte);
}

baueTeileliste();
aktualisiere();
window.__zelle = { waehle, setzeArt, modell: () => modell };
