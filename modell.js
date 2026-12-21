// Prozentangaben beziehen sich auf das vollständige, unbeschnittene Bild.
export const zellpositionen = {
  plant: {
    wall: [62, 82.4], membrane: [80.4, 48], plasma: [56.4, 16.3],
    nucleus: [34.5, 47.6], er: [43.7, 51.3], ribosomes: [29.3, 60.9],
    golgi: [34.1, 69.5], mitochondria: [70.6, 25.8],
    chloroplasts: [23.8, 39], vacuole: [58, 45.7]
  },
  animal: {
    membrane: [78.1, 29.8], plasma: [72.8, 47.7],
    nucleus: [50.8, 42.8], er: [64.3, 46.7], ribosomes: [54.1, 61],
    golgi: [40, 67.7], mitochondria: [37.6, 26.4], lysosomes: [61.6, 20.5]
  }
};

export function bildePunkte(layer, eintraege, onPick) {
  const fragment = document.createDocumentFragment();
  eintraege.forEach(({ id, name, xy }, index) => {
    const punkt = document.createElement(onPick ? "button" : "span");
    punkt.className = onPick ? "pin" : "marker";
    punkt.style.setProperty("--x", `${xy[0]}%`);
    punkt.style.setProperty("--y", `${xy[1]}%`);
    if (onPick) {
      punkt.type = "button";
      punkt.dataset.pin = id;
      punkt.dataset.name = name;
      punkt.dataset.index = index + 1;
      punkt.setAttribute("aria-label", name);
      punkt.setAttribute("aria-pressed", "false");
      const label = document.createElement("span");
      label.className = "pin-label";
      label.textContent = name;
      label.setAttribute("aria-hidden", "true");
      punkt.append(label);
      punkt.addEventListener("click", () => onPick(id));
    }
    fragment.append(punkt);
  });
  layer.replaceChildren(fragment);
}

export function markierePunkte(layer, { auswahl = null, passt = () => true, verdeckt = false } = {}) {
  for (const punkt of layer.querySelectorAll("button")) {
    const gewaehlt = punkt.dataset.pin === auswahl;
    punkt.classList.toggle("deemphasized", !gewaehlt && !passt(punkt.dataset.pin));
    punkt.setAttribute("aria-pressed", String(gewaehlt));
    punkt.setAttribute("aria-label", verdeckt ? `Bildpunkt ${punkt.dataset.index}` : punkt.dataset.name);
  }
  layer.classList.toggle("unbeschriftet", verdeckt);
}
