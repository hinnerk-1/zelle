import { teile, reihenfolge, filter as filterListe, passt, findeAufgaben, artAufgaben, stolpersteine,
  praepBezug, detaillernen, transport, turgor } from "./daten.js";
import { zellpositionen, bildePunkte, markierePunkte } from "./modell.js";
import { szenen, erklaerbilder } from "./szenen.js";
import { setzeVersuchZurueck, stoppeVersuch } from "./versuch.js";

const $ = (id) => document.getElementById(id);
const stationen = [
  ["aufbau", "Aufbau", "Was steckt in einer Zelle?", "Tippe einen Punkt im Schnittpräparat an oder wähle den Bestandteil nach Namen.", "model"],
  ["vergleich", "Vergleich", "Was haben Pflanzen- und Tierzellen gemeinsam?", "Wechsle den Zelltyp und vergleiche die markierten Bestandteile.", "model"],
  ["versuch", "Lichtversuch", "Was macht eine Blattzelle im Dunkeln?", "Schalte das Licht um und beobachte Fotosynthese, Zellatmung und Zuckervorrat.", "energy"],
  ["transport", "Vesikeltransport", "Wie gelangt ein Protein an seinen Bestimmungsort?", "Verfolge seinen Weg vom rauen ER über den Golgi-Apparat.", "transport"],
  ["vakuole", "Vakuole und Turgor", "Was passiert, wenn eine Pflanzenzelle Wasser verliert?", "Vergleiche die pralle Zelle links mit der plasmolysierten Zelle rechts.", "vacuole"],
  ["uebung", "Üben", "Kannst du die Zellen und ihre Bestandteile zuordnen?", "", "practice"]
];
const stationFor = (id) => Math.max(0, stationen.findIndex(([key]) => key === id));
const lernweg = $("lesson-nav");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const startWithMisconceptions = location.hash === "#stolpersteine";
let station = stationFor(startWithMisconceptions ? "uebung" : location.hash.slice(1));
let detail = null;
let art = "plant";
let auswahl = "nucleus";
let filterWert = "both";
let punkteAn = true;
let vonAufgabe = false;
let rueckZellansicht = null;

const focusAndScroll = (target) => {
  target.focus({ preventScroll: true });
  const behavior = motion.matches ? "instant" : "smooth";
  if (target === $("question")) window.scrollTo({ top: 0, behavior });
  else target.scrollIntoView({ block: "nearest", behavior });
};
const setOptions = (select, optionen) => select.replaceChildren(...optionen.map(([key, name]) => new Option(name, key)));
const druckzustand = (button, aktiv) => button.setAttribute("aria-pressed", String(aktiv));

function zeigeAnsicht(ansicht, frage, untertitel) {
  for (const suffix of ["model", "detail", "energy", "transport", "vacuole", "practice"]) {
    $(`view-${suffix}`).hidden = suffix !== ansicht;
  }
  $("question").textContent = frage;
  $("subtitle").textContent = untertitel;
  $("subtitle").hidden = !untertitel;
  $("prev-lesson").hidden = station === 0 || ansicht === "detail";
  $("next-lesson").hidden = $("bottom-next").hidden = station === stationen.length - 1 || ansicht === "detail";
  $("review-back").hidden = !(vonAufgabe && ansicht === "model");
  $("return-model").hidden = !rueckZellansicht;
  const next = stationen[station + 1];
  if (next) {
    const bezeichnung = `Weiter: ${next[1]} ›`;
    $("next-label").textContent = $("bottom-next").textContent = bezeichnung;
    $("next-lesson").setAttribute("aria-label", bezeichnung);
  }
}

function zeigeStation() {
  const [, , frage, text, ansicht] = stationen[station];
  detail = null;
  zeigeAnsicht(ansicht, frage, text);
  [...lernweg.children].forEach((el, index) => {
    if (station === index) el.setAttribute("aria-current", "step");
    else el.removeAttribute("aria-current");
  });
  if (ansicht === "model") zeigeZelle();
}

function geheZu(id, { fromTask = false, backToCell = null, focus = true, push = true } = {}) {
  const neu = stationFor(id);
  if (station !== neu) {
    stoppeVersuch();
    if (finden.aktiv) beendeFinden();
  }
  station = neu;
  vonAufgabe = fromTask;
  rueckZellansicht = backToCell;
  const hash = "#" + stationen[neu][0];
  if (push && location.hash !== hash) history.pushState(null, "", hash);
  zeigeStation();
  setLernweg(false);
  if (focus) focusAndScroll($("question"));
}

function setLernweg(offen) {
  lernweg.hidden = !offen;
  $("learn").setAttribute("aria-expanded", String(offen));
}

stationen.forEach(([id, name]) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  button.addEventListener("click", () => geheZu(id));
  lernweg.append(button);
});
$("learn").addEventListener("click", () => setLernweg(lernweg.hidden));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !lernweg.hidden && !$("limits-dialog").open) {
    setLernweg(false);
    $("learn").focus();
  }
});
$("limits").addEventListener("click", () => $("limits-dialog").showModal());
$("return-model").addEventListener("click", () => geheZu(rueckZellansicht));
$("prev-lesson").addEventListener("click", () => geheZu(stationen[station - 1][0]));
for (const id of ["next-lesson", "bottom-next"]) {
  $(id).addEventListener("click", () => geheZu(stationen[station + 1][0]));
}
window.addEventListener("hashchange", () => geheZu(location.hash.slice(1) === "stolpersteine" ? "uebung" : location.hash.slice(1), { push: false }));

// Zelltyp, Bildpunkte und die dazugehörige Namensauswahl.
const zellbeschriftungen = {
  plant: "Schnittpräparat · Fotosynthetisch aktive Pflanzenzelle",
  animal: "Schnittpräparat · Beispiel einer Tierzelle"
};
const gruppen = { both: "In beiden Zelltypen", plant: "Im Pflanzenzellmodell", animal: "Im Tierzellmodell" };
const funktion = {
  er: ["transport", "Vesikeltransport verfolgen"],
  ribosomes: ["transport", "Proteinherstellung am ER ansehen"],
  golgi: ["transport", "Vesikeltransport verfolgen"],
  vacuole: ["vakuole", "Vakuole und Turgor vergleichen"]
};
const vergleich = {
  all: ["Beide Zelltypen im Überblick", "Die beiden Beispiele unterscheiden sich in Form und Ausstattung. Wechsle zwischen den Präparaten, um dieselbe Struktur wiederzufinden."],
  both: ["Gemeinsame Bestandteile", "Beide Modelle zeigen eine Zellmembran, Zellplasma, Zellkern, ER, Ribosomen, Golgi-Apparat und Mitochondrien."],
  difference: ["Unterschiede der Beispiele", "Die Pflanzenzelle zeigt Zellwand, Chloroplasten und Zentralvakuole. Das Tierzellmodell zeigt Lysosomen. In Pflanzenzellen übernimmt die Vakuole ähnliche Abbauaufgaben."],
  energy: ["Energie", "Beide Zellen haben Mitochondrien für die Zellatmung. Die grüne Pflanzenzelle hat zusätzlich Chloroplasten für die Fotosynthese.", "Erkläre, wofür die Zelle Mitochondrien und Chloroplasten braucht."],
  transport: ["Transport", "ER und Golgi-Apparat sind am Transport bestimmter Stoffe beteiligt. An der Zellgrenze regelt die Membran den Stoffaustausch."],
  boundary: ["Zellgrenze", "Beide Zelltypen besitzen eine Zellmembran. Zusätzlich umgibt eine stützende Zellwand die Pflanzenzelle.", "Finde die Membran in beiden Präparaten. Wo liegt bei der Pflanze die Zellwand?"],
  plan: ["Erbinformation", "Im Zellkern liegt der größte Teil der DNA. Ribosomen bauen Proteine nach einer RNA-Abschrift. Ein Teil der Proteine entsteht an Ribosomen des rauen ER."]
};
let gebauteZelle = null;

function baueZelle() {
  $("plant-image").hidden = art !== "plant";
  $("animal-image").hidden = art !== "animal";
  $("cell-caption").textContent = zellbeschriftungen[art];
  const liste = reihenfolge[art];
  const eintraege = liste.map((id) => ({ id, name: teile[id].name, xy: zellpositionen[art][id] }));
  bildePunkte($("cell-pins"), eintraege, waehleTeil);
  setOptions($("structure-select"), [["", "Bitte auswählen"], ...liste.map((id) => [id, teile[id].short ? `${teile[id].name} (ER)` : teile[id].name])]);
  gebauteZelle = art;
}

function zeigeZelle() {
  if (gebauteZelle !== art) baueZelle();
  const vergleicht = stationen[station][0] === "vergleich";
  const aufgabe = finden.aktiv;
  const verdeckt = aufgabe && !finden.geloest;
  const t = teile[auswahl];
  const filterAktiv = vergleicht && !aufgabe ? filterWert : "all";
  document.querySelectorAll("[data-art]").forEach((button) => druckzustand(button, button.dataset.art === art));
  $("cell-pins").hidden = !punkteAn && !verdeckt;
  $("show-points").disabled = verdeckt;
  druckzustand($("show-points"), punkteAn || verdeckt);
  $("filter-box").hidden = !vergleicht || aufgabe;
  $("compare-note").hidden = !vergleicht || aufgabe;
  $("filter").value = filterWert;
  $("structure-label").textContent = aufgabe ? "Antwort nach Namen wählen" : "Bestandteil auswählen";
  $("structure-select").value = auswahl ?? "";
  $("find-prompt").hidden = !aufgabe;
  document.body.classList.toggle("finding", aufgabe);
  $("cell-info").hidden = aufgabe || !t;
  $("open-detail").hidden = aufgabe || !(praepBezug[auswahl] || funktion[auswahl]);
  $("analogy").hidden = aufgabe || !t;
  $("membrane-line").toggleAttribute("hidden", art !== "plant" || auswahl !== "membrane");
  markierePunkte($("cell-pins"), { auswahl, passt: (id) => passt(id, filterAktiv), verdeckt });

  const [titel, text, lernfrage] = vergleich[filterWert];
  $("compare-task").textContent = lernfrage ?? "";
  $("compare-task").hidden = !lernfrage;
  $("compare-title").textContent = titel;
  $("compare-text").textContent = text;
  if (t) {
    $("cell-group").textContent = t.gruppe ?? gruppen[t.group];
    $("cell-name").textContent = t.name;
    $("cell-role").textContent = t.role;
    $("analogy-text").textContent = t.example;
    $("analogy-limit").textContent = t.limit;
    if (auswahl === "membrane" && art === "animal") {
      $("open-detail").textContent = "Zellgrenze der Pflanzenzelle ansehen";
    } else {
      $("open-detail").textContent = praepBezug[auswahl] ? "Detailpräparat öffnen" : funktion[auswahl]?.[1] ?? "";
    }
    if ($("analogy").open) $("analogy-image").innerHTML = szenen[auswahl]();
  }
}

function waehleTeil(id) {
  if (finden.aktiv) {
    if (!finden.geloest && id) pruefeFinden(id);
    return;
  }
  auswahl = id;
  zeigeZelle();
}

setOptions($("filter"), filterListe);
$("filter").addEventListener("change", () => {
  filterWert = $("filter").value;
  if (auswahl && !passt(auswahl, filterWert)) auswahl = null;
  punkteAn = true;
  zeigeZelle();
});
document.querySelectorAll("[data-art]").forEach((button) => button.addEventListener("click", () => {
  if (art === button.dataset.art) return;
  art = button.dataset.art;
  if (auswahl && !reihenfolge[art].includes(auswahl)) auswahl = null;
  if (finden.aktiv && !finden.geloest) $("find-feedback").textContent = "";
  zeigeZelle();
}));
$("structure-select").addEventListener("change", () => {
  waehleTeil($("structure-select").value);
  if (finden.aktiv) $("structure-select").value = auswahl ?? "";
});
$("show-points").addEventListener("click", () => {
  punkteAn = !punkteAn;
  zeigeZelle();
});
$("analogy").addEventListener("toggle", () => {
  if ($("analogy").open && auswahl) $("analogy-image").innerHTML = szenen[auswahl]();
});
$("open-detail").addEventListener("click", () => {
  const praeparat = praepBezug[auswahl];
  if (praeparat) {
    zeigeDetail(praeparat, auswahl === "membrane" ? "bilayer" : null);
  } else if (funktion[auswahl]) {
    const [ziel] = funktion[auswahl];
    if (ziel === "transport") zeigeTransport(auswahl === "golgi" ? 3 : 0);
    if (ziel === "vakuole") zeigeTurgor(0);
    geheZu(ziel, { backToCell: stationen[station][0] });
  }
});

// Detailpräparate verwenden dieselbe Ankerlogik wie das Gesamtbild.
function zeigeDetail(id, struktur = null) {
  detail = id;
  const d = detaillernen[id];
  zeigeAnsicht("detail", d.frage, d.untertitel);
  const image = $(`image-${d.bild}`);
  $("detail-plane").querySelectorAll("img").forEach((img) => { img.hidden = img !== image; });
  image.alt = d.alt;
  $("detail-caption").textContent = d.hinweis;
  $("open-atp").hidden = id !== "mitochondrion";
  $("parent-detail").hidden = id !== "atp-synthase";
  $("detail-link").hidden = !d.link;
  if (d.link) {
    $("detail-link").textContent = d.link[0];
    const basis = location.pathname.startsWith("/modelle/") ? "../" : "https://lernmodelle.igs-del-fit.de/modelle/";
    $("detail-link").href = `${basis}${d.link[1]}/`;
  }
  const punkte = d.punkte ?? [];
  $("detail-choice").hidden = !punkte.length;
  bildePunkte($("detail-pins"), punkte.map(([id, name, xy]) => ({ id, name, xy })), waehleDetailpunkt);
  setOptions($("detail-select"), punkte.map(([key, name]) => [key, name]));
  if (punkte.length) waehleDetailpunkt(struktur ?? punkte[0][0]);
  else {
    $("detail-name").textContent = "ATP-Synthase";
    $("detail-role").textContent = d.text;
  }
  focusAndScroll($("question"));
}
function waehleDetailpunkt(id) {
  const [, name, , text] = detaillernen[detail].punkte.find(([key]) => key === id);
  markierePunkte($("detail-pins"), { auswahl: id });
  $("detail-select").value = id;
  $("detail-name").textContent = name;
  $("detail-role").textContent = text;
}
$("detail-select").addEventListener("change", () => waehleDetailpunkt($("detail-select").value));
$("open-atp").addEventListener("click", () => zeigeDetail("atp-synthase"));
$("parent-detail").addEventListener("click", () => zeigeDetail("mitochondrion"));
$("close-detail").addEventListener("click", () => {
  zeigeStation();
  focusAndScroll($("question"));
  $("open-detail").focus({ preventScroll: true });
});

function bildschritte(name, schritte) {
  const select = $(`${name}-select`);
  const zurueck = $(`${name}-prev`);
  const weiter = $(`${name}-next`);
  setOptions(select, schritte.map(([titel], index) => [index, weiter ? `${index + 1}. ${titel}` : titel]));
  return function zeige(index) {
    const [titel, text, positionen] = schritte[index];
    select.value = index;
    $(`${name}-title`).textContent = titel;
    $(`${name}-body`).textContent = text;
    bildePunkte($(`${name}-markers`), positionen.map((xy) => ({ xy })));
    if (weiter) {
      zurueck.disabled = index === 0;
      weiter.disabled = index === schritte.length - 1;
    }
  };
}
const zeigeTransport = bildschritte("transport", transport);
const zeigeTurgor = bildschritte("vacuole", turgor);
$("transport-select").addEventListener("change", () => zeigeTransport($("transport-select").selectedIndex));
$("transport-prev").addEventListener("click", () => zeigeTransport($("transport-select").selectedIndex - 1));
$("transport-next").addEventListener("click", () => zeigeTransport($("transport-select").selectedIndex + 1));
$("vacuole-select").addEventListener("change", () => zeigeTurgor($("vacuole-select").selectedIndex));
zeigeTransport(0);
zeigeTurgor(0);

// Beide Übungsformate behalten ihre Reihenfolge und Aufgabe beim Nachsehen.
const finden = { aktiv: false, index: 0, geloest: false };
let artIndex = 0;
let artGeloest = false;
const aktuelleSuche = () => findeAufgaben[finden.index % findeAufgaben.length];
const aktuelleZuordnung = () => artAufgaben[artIndex % artAufgaben.length];

function starteFinden() {
  const f = aktuelleSuche();
  finden.aktiv = true;
  finden.geloest = false;
  art = f.cell;
  auswahl = null;
  $("find-question").textContent = f.prompt;
  $("find-feedback").textContent = "";
  $("find-next").hidden = true;
  zeigeZelle();
  focusAndScroll($("find-question"));
}

function pruefeFinden(id) {
  const f = aktuelleSuche();
  if (f.cell !== art) {
    $("find-feedback").textContent = f.cell === "plant" ? "Untersuche für diese Aufgabe die Pflanzenzelle." : "Untersuche für diese Aufgabe die Tierzelle.";
    return;
  }
  if (id !== f.answer) {
    $("find-feedback").textContent = `Versuche es noch einmal. ${f.hint}`;
    return;
  }
  finden.geloest = true;
  auswahl = id;
  $("find-feedback").textContent = `Richtig. Du hast ${teile[id].name} gefunden. ${teile[id].role}`;
  $("find-next").hidden = false;
  zeigeZelle();
  $("find-next").focus({ preventScroll: true });
}

function beendeFinden() {
  if (finden.geloest) finden.index++;
  finden.aktiv = false;
  finden.geloest = false;
  document.body.classList.remove("finding");
}

$("start-find").addEventListener("click", () => {
  geheZu("aufbau", { focus: false });
  starteFinden();
});
$("find-next").addEventListener("click", () => {
  finden.index++;
  starteFinden();
});
$("find-end").addEventListener("click", () => {
  geheZu("uebung");
  $("start-find").focus({ preventScroll: true });
});

function zeigeZuordnung() {
  $("type-task").hidden = false;
  artGeloest = false;
  $("type-question").textContent = aktuelleZuordnung().prompt;
  $("type-feedback").textContent = "";
  $("type-next").hidden = true;
  document.querySelectorAll("[data-answer]").forEach((button) => {
    druckzustand(button, false);
    button.removeAttribute("aria-disabled");
  });
  focusAndScroll($("type-question"));
}
$("start-type").addEventListener("click", () => {
  if ($("type-task").hidden) zeigeZuordnung();
  else focusAndScroll($("type-question"));
});
document.querySelectorAll("[data-answer]").forEach((button) => button.addEventListener("click", () => {
  if (artGeloest) return;
  document.querySelectorAll("[data-answer]").forEach((option) => druckzustand(option, option === button));
  const f = aktuelleZuordnung();
  artGeloest = button.dataset.answer === f.answer;
  $("type-feedback").textContent = artGeloest ? `Richtig. ${f.why}` : "Überlege noch einmal. Im Vergleich kannst du beide Zelltypen ansehen.";
  $("type-next").hidden = !artGeloest;
  if (artGeloest) {
    document.querySelectorAll("[data-answer]").forEach((option) => option.setAttribute("aria-disabled", "true"));
    $("type-next").focus({ preventScroll: true });
  }
}));
$("type-next").addEventListener("click", () => {
  artIndex++;
  zeigeZuordnung();
});
$("review-type").addEventListener("click", () => {
  filterWert = "all";
  auswahl = null;
  geheZu("vergleich", { fromTask: true });
});
$("review-back").addEventListener("click", () => {
  geheZu("uebung", { focus: false });
  focusAndScroll($("type-question"));
});

// Zu jeder Fehlvorstellung ein gezielter Rücksprung zum Präparat.
const pruefpfade = {
  atmung: ["Licht aus im Versuch", () => {
    setzeVersuchZurueck(false);
    geheZu("versuch");
  }],
  raum: ["Schnittpräparat ansehen", () => stelleVergleich("plant", "all", null, "aufbau")],
  mito: ["Mitochondrien in der Pflanzenzelle finden", () => stelleVergleich("plant", "energy", "mitochondria")],
  wand: ["Zellwand und Zellmembran ansehen", () => {
    stelleVergleich("plant", "boundary", "membrane", "aufbau");
    zeigeDetail("boundary", "bilayer");
  }],
  kern: ["Zellkern im Detail ansehen", () => {
    stelleVergleich("animal", "plan", "nucleus", "aufbau");
    zeigeDetail("nucleus");
  }],
  formen: ["Pflanzen- und Tierzelle vergleichen", () => stelleVergleich("animal", "all", null)]
};
function stelleVergleich(zelltyp, hervorhebung, teil, ziel = "vergleich") {
  art = zelltyp;
  filterWert = hervorhebung;
  auswahl = teil;
  punkteAn = true;
  geheZu(ziel);
}
// Karten wie bei Knie, Lunge und Auge: erst entscheiden, dann folgt die Erklärung.
let karte = 0;
const antworten = new Map();
function zeigeKarte(index) {
  karte = index;
  const stein = stolpersteine[karte];
  const antwort = antworten.get(karte);
  const beantwortet = antwort !== undefined;
  $("claim-count").textContent = `Karte ${karte + 1} von ${stolpersteine.length}`;
  $("claim").textContent = `„${stein.claim}“`;
  document.querySelectorAll("[data-claim]").forEach((button) => druckzustand(button, button.dataset.claim === String(antwort)));
  $("claim-feedback").textContent = beantwortet ? `${antwort === stein.stimmt ? "Richtig." : "Überlege noch einmal."} ${stein.answer}` : "";
  $("claim-image").innerHTML = beantwortet && ["raum", "formen"].includes(stein.bild) ? erklaerbilder[stein.bild]() : "";
  $("claim-check").hidden = !beantwortet;
  $("claim-check").textContent = pruefpfade[stein.bild][0];
  $("claim-prev").disabled = karte === 0;
  $("claim-next").disabled = karte === stolpersteine.length - 1;
}
document.querySelectorAll("[data-claim]").forEach((button) => button.addEventListener("click", () => {
  antworten.set(karte, button.dataset.claim === "true");
  zeigeKarte(karte);
}));
$("claim-check").addEventListener("click", () => pruefpfade[stolpersteine[karte].bild][1]());
for (const [id, schritt] of [["claim-prev", -1], ["claim-next", 1]]) {
  $(id).addEventListener("click", () => {
    zeigeKarte(karte + schritt);
    $("claim").focus({ preventScroll: true });
  });
}
zeigeKarte(0);

$("reset-view").addEventListener("click", () => {
  if (detail) {
    zeigeDetail(detail);
    return;
  }
  switch (stationen[station][0]) {
    case "versuch":
      setzeVersuchZurueck(true);
      break;
    case "transport":
      zeigeTransport(0);
      break;
    case "vakuole":
      zeigeTurgor(0);
      break;
    case "uebung":
      finden.index = artIndex = 0;
      $("type-task").hidden = true;
      $("size-study").open = false;
      antworten.clear();
      zeigeKarte(0);
      break;
    default:
      if (finden.aktiv) {
        starteFinden();
        break;
      }
      art = "plant";
      auswahl = "nucleus";
      filterWert = "both";
      punkteAn = true;
      $("analogy").open = false;
      zeigeZelle();
  }
});
zeigeStation();
if (startWithMisconceptions) $("stolpersteine").scrollIntoView();
