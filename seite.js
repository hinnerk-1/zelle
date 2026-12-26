import { teile, reihenfolge, filter as filterListe, passt, sachaussagen,
  praepBezug, detaillernen, transport, turgor } from "./daten.js";
import { zellpositionen, bildePunkte, markierePunkte } from "./modell.js";
import { szenen, erklaerbilder } from "./szenen.js";
import { setzeVersuchZurueck, stoppeVersuch } from "./versuch.js";

const $ = (id) => document.getElementById(id);
const stationen = [
  ["aufbau", "Aufbau", "Was steckt in einer Zelle?", "Jeder Bestandteil lässt sich im Schnittpräparat antippen oder nach Namen auswählen.", "model"],
  ["vergleich", "Vergleich", "Was haben Pflanzen- und Tierzellen gemeinsam?", "Gemeinsame Bestandteile sind in beiden Zelltypen markiert.", "model"],
  ["versuch", "Lichtversuch", "Was macht eine Blattzelle im Dunkeln?", "Fotosynthese, Zellatmung und Zuckervorrat bei Licht und im Dunkeln.", "energy"],
  ["transport", "Vesikeltransport", "Wie gelangt ein Protein an seinen Bestimmungsort?", "Sein Weg führt vom rauen ER über den Golgi-Apparat.", "transport"],
  ["vakuole", "Vakuole und Turgor", "Was passiert, wenn eine Pflanzenzelle Wasser verliert?", "Links die pralle Zelle, rechts die plasmolysierte Zelle.", "vacuole"],
  ["ueberblick", "Größe und Form", "Wie groß und wie verschieden sind Zellen?", "Der Größenvergleich und was die Präparate über Zellen zeigen.", "overview"]
];
// Frühere Adressen „#uebung“ und „#stolpersteine“ führen zum Überblick.
const alteAdressen = { uebung: "ueberblick", stolpersteine: "ueberblick" };
const stationFor = (id) => Math.max(0, stationen.findIndex(([key]) => key === (alteAdressen[id] ?? id)));
const lernweg = $("lesson-nav");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let station = stationFor(location.hash.slice(1));
let detail = null;
let art = "plant";
let auswahl = "nucleus";
let filterWert = "both";
let punkteAn = true;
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
  for (const suffix of ["model", "detail", "energy", "transport", "vacuole", "overview"]) {
    $(`view-${suffix}`).hidden = suffix !== ansicht;
  }
  $("question").textContent = frage;
  $("subtitle").textContent = untertitel;
  $("subtitle").hidden = !untertitel;
  $("prev-lesson").hidden = $("next-lesson").hidden = $("bottom-next").hidden = ansicht === "detail";
  $("prev-lesson").disabled = station === 0;
  $("learn").dataset.pos = `${station + 1}/${stationen.length}`;
  $("learn").textContent = `Lernweg · ${station + 1}/${stationen.length}`;
  $("return-model").hidden = !rueckZellansicht;
  const next = stationen[station + 1];
  const bezeichnung = next ? `Weiter: ${next[1]} ›` : "Ende des Modells";
  $("next-lesson").disabled = $("bottom-next").disabled = !next;
  $("next-lesson").textContent = next ? "Weiter ›" : "Ende";
  $("bottom-next").textContent = bezeichnung;
  $("next-lesson").setAttribute("aria-label", bezeichnung);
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

function geheZu(id, { backToCell = null, focus = true, push = true } = {}) {
  const neu = stationFor(id);
  if (station !== neu) stoppeVersuch();
  station = neu;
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
window.addEventListener("hashchange", () => geheZu(location.hash.slice(1), { push: false }));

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
  all: ["Beide Zelltypen im Überblick", "Die beiden Beispiele unterscheiden sich in Form und Ausstattung. Dieselbe Struktur bleibt beim Wechsel zwischen den Präparaten ausgewählt."],
  both: ["Gemeinsame Bestandteile", "Beide Modelle zeigen eine Zellmembran, Zellplasma, Zellkern, ER, Ribosomen, Golgi-Apparat und Mitochondrien."],
  difference: ["Unterschiede der Beispiele", "Die Pflanzenzelle zeigt Zellwand, Chloroplasten und Zentralvakuole. Das Tierzellmodell zeigt Lysosomen. In Pflanzenzellen übernimmt die Vakuole ähnliche Abbauaufgaben."],
  energy: ["Energie", "Beide Zellen haben Mitochondrien für die Zellatmung. Die grüne Pflanzenzelle hat zusätzlich Chloroplasten für die Fotosynthese."],
  transport: ["Transport", "ER und Golgi-Apparat sind am Transport bestimmter Stoffe beteiligt. An der Zellgrenze regelt die Membran den Stoffaustausch."],
  boundary: ["Zellgrenze", "Beide Zelltypen besitzen eine Zellmembran. Zusätzlich umgibt eine stützende Zellwand die Pflanzenzelle von außen."],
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
  const t = teile[auswahl];
  const filterAktiv = vergleicht ? filterWert : "all";
  document.querySelectorAll("[data-art]").forEach((button) => druckzustand(button, button.dataset.art === art));
  $("cell-pins").hidden = !punkteAn;
  druckzustand($("show-points"), punkteAn);
  $("filter-box").hidden = !vergleicht;
  $("compare-note").hidden = !vergleicht;
  $("filter").value = filterWert;
  $("structure-select").value = auswahl ?? "";
  $("cell-info").hidden = !t;
  $("open-detail").hidden = !(praepBezug[auswahl] || funktion[auswahl]);
  $("analogy").hidden = !t;
  $("membrane-line").toggleAttribute("hidden", art !== "plant" || auswahl !== "membrane");
  markierePunkte($("cell-pins"), { auswahl, passt: (id) => passt(id, filterAktiv) });

  const [titel, text] = vergleich[filterWert];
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
  zeigeZelle();
}));
$("structure-select").addEventListener("change", () => {
  waehleTeil($("structure-select").value);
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

// Zu jeder Sachaussage der passende Zustand im Präparat.
const zeigepfade = {
  atmung: ["Zelle im Dunkeln zeigen", () => {
    setzeVersuchZurueck(false);
    geheZu("versuch");
  }],
  raum: ["Schnittpräparat zeigen", () => stelleVergleich("plant", "all", null, "aufbau")],
  mito: ["Mitochondrien der Pflanzenzelle zeigen", () => stelleVergleich("plant", "energy", "mitochondria")],
  wand: ["Zellwand und Zellmembran zeigen", () => {
    stelleVergleich("plant", "boundary", "membrane", "aufbau");
    zeigeDetail("boundary", "bilayer");
  }],
  kern: ["Zellkern im Detail zeigen", () => {
    stelleVergleich("animal", "plan", "nucleus", "aufbau");
    zeigeDetail("nucleus");
  }],
  formen: ["Beide Zelltypen im Vergleich zeigen", () => stelleVergleich("animal", "all", null)],
  form: ["Zellgrenze der Tierzelle zeigen", () => stelleVergleich("animal", "boundary", "membrane")]
};
function stelleVergleich(zelltyp, hervorhebung, teil, ziel = "vergleich") {
  art = zelltyp;
  filterWert = hervorhebung;
  auswahl = teil;
  punkteAn = true;
  geheZu(ziel);
}
$("facts-list").replaceChildren(...sachaussagen.map(({ ziel, bild, aussage, text }) => {
  const [beschriftung, zeigen] = zeigepfade[ziel];
  const li = document.createElement("li");
  li.innerHTML = `<strong>${aussage}</strong>${bild ? `<div class="explanation-image">${erklaerbilder[bild]()}</div>` : ""}<p>${text}</p>`;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet";
  button.textContent = `${beschriftung} ›`;
  button.addEventListener("click", zeigen);
  li.append(button);
  return li;
}));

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
    case "ueberblick":
      window.scrollTo(0, 0);
      break;
    default:
      art = "plant";
      auswahl = "nucleus";
      filterWert = "both";
      punkteAn = true;
      $("analogy").open = false;
      zeigeZelle();
  }
});
zeigeStation();
