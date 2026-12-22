// Alltagsszenen (SVG) zu jedem Bestandteil und Erklärbilder für die Stolpersteine.
// Jede Szene: erkennbare Situation + Schild. viewBox 320 × 180.

const T = "#2a2236";
const schild = (x, y, text, w = text.length * 7.6 + 24) => `
  <g class="schild">
    <rect x="${x + w / 2 - 2}" y="${y + 26}" width="4" height="18" fill="#7a6a5c"/>
    <rect x="${x}" y="${y}" width="${w}" height="28" rx="6" fill="#fffdf8" stroke="${T}" stroke-width="2"/>
    <text x="${x + w / 2}" y="${y + 19}" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="700" font-size="13" fill="${T}">${text}</text>
  </g>`;
const svg = (inhalt, label) => `<svg viewBox="0 0 320 180" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${inhalt}</svg>`;
const boden = (farbe = "#e3d6cf", y = 150) => `<rect x="0" y="${y}" width="320" height="${180 - y}" fill="${farbe}"/>`;
const person = (x, y, farbe, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <circle cx="0" cy="-46" r="9" fill="#f0c7a8"/><path d="M-11 -34 h22 l3 30 h-28 z" fill="${farbe}"/>
  <rect x="-9" y="-5" width="7" height="22" fill="#3b3a4e"/><rect x="2" y="-5" width="7" height="22" fill="#3b3a4e"/></g>`;

export const szenen = {
  nucleus: () => svg(`
    <rect width="320" height="180" fill="#f4e9e4"/>${boden("#d8c3b4")}
    ${[0, 1].map((r) => `<g transform="translate(${18 + r * 128} 24)">
      <rect width="112" height="126" rx="4" fill="#8a5e45"/><rect x="6" y="6" width="100" height="114" fill="#6b4532"/>
      ${[0, 1, 2].map((z) => `<rect x="6" y="${42 + z * 38}" width="100" height="4" fill="#8a5e45"/>` +
        Array.from({ length: 9 }, (_, i) => {
          const f = ["#5a3d8a", "#d4567e", "#2f5aa0", "#e0a43a", "#4f8a3c", "#a94f6e", "#6c84c4", "#c0703f", "#7b5fb0"][(i + z * 3 + r * 2) % 9];
          const h = 26 + ((i * 7 + z * 5 + r) % 8);
          return `<rect x="${10 + i * 10.5}" y="${42 + z * 38 - h}" width="9" height="${h}" rx="1" fill="${f}"/>`;
        }).join("")).join("")}</g>`).join("")}
    <rect x="272" y="96" width="40" height="54" fill="#8a5e45"/><rect x="262" y="90" width="58" height="8" rx="2" fill="#6b4532"/>
    <path d="M266 88 l20 -6 l20 6 l-20 4 z" fill="#ffffff" stroke="#2f5aa0"/><path d="M272 87 h28 M274 85 h24" stroke="#2f5aa0" stroke-width="1"/>
    <path d="M296 90 v-34 h10" stroke="${T}" stroke-width="3" fill="none"/><path d="M300 56 h18 l-6 -12 h-6 z" fill="#e0a43a"/>
    ${schild(212, 8, "Bibliothek")}`, "Bibliothek mit Regalen voller Bücher und einem aufgeschlagenen Bauplan auf dem Lesetisch"),

  membrane: () => svg(`
    <rect width="320" height="180" fill="#e9eef6"/>${boden("#cfc6c0")}
    <rect x="96" y="20" width="224" height="130" fill="#c96f88"/><rect x="96" y="20" width="224" height="10" fill="#a95570"/>
    <rect x="168" y="62" width="58" height="88" rx="3" fill="#4a3048"/><rect x="174" y="68" width="46" height="82" fill="#6e4565"/>
    <circle cx="212" cy="110" r="3" fill="#e0a43a"/>
    <rect x="244" y="60" width="44" height="34" rx="2" fill="#f4e6c8"/><rect x="118" y="60" width="36" height="34" rx="2" fill="#f4e6c8"/>
    <path d="M150 150 v-34 M140 116 h20" stroke="#6b6b6b" stroke-width="3"/><path d="M150 120 q-20 6 -40 0" stroke="#c9a23a" stroke-width="3" fill="none"/>
    ${person(196, 133, "#2a2236", 1.05)}
    ${person(58, 133, "#2f5aa0")}${person(88, 133, "#4f8a3c", 0.95)}${person(24, 133, "#e0a43a", 0.9)}
    ${schild(236, 104, "Einlass", 72)}`, "Eingang eines Gebäudes mit Absperrung und Einlasskontrolle, davor wartende Menschen"),

  mitochondria: () => svg(`
    <rect width="320" height="180" fill="#eef1f7"/>${boden("#d3dcc4")}
    <path d="M30 150 q8 -70 -6 -104 h64 q-14 34 -6 104 z" fill="#c9ccd6"/><path d="M24 46 h64" stroke="#a9adb9" stroke-width="4"/>
    <path d="M52 40 q-16 -16 4 -24 q4 -14 22 -8 q18 -6 20 10 q12 8 -2 20" fill="#ffffff" opacity=".9"/>
    <rect x="96" y="92" width="78" height="58" fill="#b5866a"/><rect x="96" y="86" width="78" height="10" fill="#8f654e"/>
    <rect x="148" y="48" width="12" height="44" fill="#8f654e"/>
    ${[0, 1, 2].map((i) => `<rect x="${106 + i * 22}" y="104" width="14" height="16" fill="#f4e6c8"/>`).join("")}
    <path d="M210 150 l14 -86 l14 86 M214 120 h20 M218 96 h12" stroke="#4d4d5e" stroke-width="3" fill="none"/>
    <path d="M174 96 q20 -40 50 -32 q30 -8 70 34" stroke="${T}" stroke-width="1.5" fill="none"/>
    <path d="M270 150 v-34 l22 -18 l22 18 v34 z" fill="#d4567e"/><path d="M266 118 l26 -24 l26 24" stroke="#a03b5e" stroke-width="4" fill="none"/>
    <rect x="282" y="122" width="12" height="12" fill="#ffe08a"/><rect x="300" y="122" width="10" height="12" fill="#ffe08a"/>
    <circle cx="288" cy="128" r="16" fill="#ffe08a" opacity=".25"/>
    ${schild(96, 18, "Kraftwerk")}`, "Kraftwerk mit Kühlturm, Stromleitung führt zu einem Haus mit hellen Fenstern"),

  ribosomes: () => svg(`
    <rect width="320" height="180" fill="#f2ece4"/>${boden("#cdbba7")}
    <rect x="20" y="20" width="160" height="58" rx="4" fill="#d9c7ad"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${36 + i * 26}" cy="34" r="3" fill="#7a6a5c"/>`).join("")}
    <path d="M36 37 v22 M62 37 l0 18 l-6 6 M88 37 v26 M114 37 l-6 22 M140 37 v20" stroke="#4d4d5e" stroke-width="4" stroke-linecap="round"/>
    <rect x="20" y="96" width="290" height="12" fill="#a9733f"/><rect x="34" y="108" width="10" height="42" fill="#8a5e45"/><rect x="286" y="108" width="10" height="42" fill="#8a5e45"/>
    <rect x="206" y="64" width="66" height="32" fill="#ffffff" stroke="#2f5aa0"/>
    ${[0, 1, 2, 3].map((i) => `<circle cx="${218 + i * 14}" cy="80" r="5" fill="${["#d4567e", "#e0a43a", "#4f8a3c", "#2f5aa0"][i]}"/>`).join("")}
    <path d="M60 86 ${[0, 1, 2, 3, 4, 5, 6].map((i) => `L${78 + i * 18} ${86 + (i % 2) * 2}`).join(" ")}" stroke="#7a6a5c" stroke-width="2" fill="none"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${78 + i * 18}" cy="${86 + (i % 2) * 2}" r="7" fill="${["#d4567e", "#e0a43a", "#4f8a3c", "#2f5aa0", "#d4567e", "#e0a43a", "#4f8a3c"][i]}"/>`).join("")}
    <circle cx="60" cy="86" r="7" fill="none" stroke="#7a6a5c" stroke-width="2" stroke-dasharray="3 2"/>
    ${schild(212, 20, "Werkbank", 86)}`, "Werkbank, auf der farbige Perlen nach einer Anleitung zu einer Kette verbunden werden"),

  golgi: () => svg(`
    <rect width="320" height="180" fill="#eef0f4"/>${boden("#cfcbd4")}
    <rect x="24" y="30" width="170" height="120" rx="6" fill="#e0a43a"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${32 + (i % 4) * 40}" y="${38 + Math.floor(i / 4) * 36}" width="34" height="30" rx="3" fill="#f2c46a" stroke="#b9802a"/>
      <circle cx="${60 + (i % 4) * 40}" cy="${53 + Math.floor(i / 4) * 36}" r="2" fill="#7a5a20"/>`).join("")}
    <rect x="72" y="74" width="34" height="30" rx="3" fill="#5a4630"/><rect x="78" y="82" width="22" height="18" fill="#c98f5a"/><path d="M78 88 h22" stroke="#8a5e45"/>
    <rect x="214" y="112" width="34" height="38" fill="#c98f5a"/><path d="M214 124 h34 M231 112 v38" stroke="#8a5e45"/>
    <rect x="254" y="122" width="28" height="28" fill="#d9a774"/><path d="M254 132 h28" stroke="#8a5e45"/>
    <rect x="232" y="88" width="26" height="24" fill="#d9a774"/>
    <rect x="220" y="117" width="14" height="8" fill="#ffffff"/><rect x="258" y="126" width="12" height="6" fill="#ffffff"/>
    <path d="M286 104 h22 l-6 -6 M308 104 l-6 6" stroke="#2f5aa0" stroke-width="3" fill="none"/>
    ${schild(200, 20, "Packstation", 100)}`, "Packstation mit vielen Fächern, daneben beschriftete Pakete, die verschickt werden"),

  er: () => svg(`
    <rect width="320" height="180" fill="#edf1f6"/>${boden("#cbd0d8")}
    <rect x="10" y="74" width="56" height="76" fill="#9fb4dc"/><rect x="18" y="86" width="40" height="22" fill="#e9eef8"/>
    <rect x="254" y="74" width="56" height="76" fill="#9fb4dc"/><rect x="262" y="86" width="40" height="22" fill="#e9eef8"/>
    <rect x="66" y="112" width="188" height="14" rx="7" fill="#3b3a4e"/>
    ${Array.from({ length: 10 }, (_, i) => `<circle cx="${74 + i * 19.5}" cy="119" r="5" fill="#8b8aa0"/>`).join("")}
    <path d="M86 126 v24 M234 126 v24" stroke="#3b3a4e" stroke-width="5"/>
    ${[0, 1, 2].map((i) => `<rect x="${86 + i * 56}" y="${88}" width="30" height="24" fill="#c98f5a"/><path d="M${86 + i * 56} 98 h30" stroke="#8a5e45"/>`).join("")}
    <path d="M150 64 h40 l-8 -7 M190 64 l-8 7" stroke="#2f5aa0" stroke-width="3" fill="none"/>
    ${schild(108, 14, "Förderband", 100)}`, "Förderband zwischen zwei Stationen, auf dem Kisten weitertransportiert werden"),

  plasma: () => svg(`
    <rect width="320" height="180" fill="#f2eef0"/>${boden("#c9b7a8", 160)}
    <rect x="40" y="30" width="240" height="130" rx="8" fill="#b9dcec" stroke="#5a7d92" stroke-width="4"/>
    <rect x="44" y="34" width="232" height="16" fill="#e8f4fa"/>
    <path d="M44 50 q30 -6 58 0 t58 0 t58 0 t58 0" stroke="#7fb3cc" stroke-width="2" fill="none"/>
    <path d="M44 148 q60 -14 116 -2 q60 -12 116 2 v8 h-232 z" fill="#d9c08f"/>
    <path d="M80 148 q-6 -30 6 -56 M86 148 q10 -26 2 -50 M250 148 q-8 -36 8 -60" stroke="#4f8a3c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="170" cy="144" rx="18" ry="8" fill="#9a8b7a"/><ellipse cx="200" cy="146" rx="10" ry="5" fill="#b0a08c"/>
    <path d="M136 96 q14 -12 28 0 q-14 12 -28 0 z M164 96 l10 -8 v16 z" fill="#e0a43a"/><circle cx="142" cy="94" r="1.6" fill="${T}"/>
    ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${214 + i * 6}" cy="${110 - i * 14}" r="${2 + i * 0.4}" fill="none" stroke="#ffffff" stroke-width="1.5"/>`).join("")}
    ${schild(116, 6, "Aquarium", 88)}`, "Aquarium voller Wasser, in dem Pflanzen, Steine und ein Fisch liegen"),

  wall: () => svg(`
    <rect width="320" height="180" fill="#e8f0f2"/>
    <path d="M0 70 q80 -24 170 -8 v88 h-170 z" fill="#8a6a4a"/><path d="M0 70 q80 -24 170 -8" stroke="#4f8a3c" stroke-width="10" fill="none"/>
    <path d="M40 54 v-24 M40 34 q-12 -6 -16 -18 M40 34 q12 -6 18 -16" stroke="#4f8a3c" stroke-width="4" fill="none"/><circle cx="40" cy="26" r="10" fill="#6fae58"/>
    ${boden("#cdbfae", 150)}
    ${Array.from({ length: 6 }, (_, r) => Array.from({ length: 4 }, (_, c) => `<rect x="${170 + c * 30 + (r % 2 ? 15 : 0)}" y="${62 + r * 15}" width="28" height="13" fill="${(r + c) % 3 ? "#b4583e" : "#c66a4c"}"/>`).join("")).join("")}
    <rect x="168" y="58" width="122" height="6" fill="#9c9c9c"/>
    <path d="M150 104 h14 l-6 -6 M164 104 l-6 6" stroke="${T}" stroke-width="3" fill="none"/>
    ${schild(212, 14, "Stützmauer", 96)}`, "Gemauerte Stützmauer, die einen Erdhang mit Garten abstützt"),

  chloroplasts: () => svg(`
    <rect width="320" height="180" fill="#e6f0fa"/>${boden("#bfd6a8")}
    <circle cx="276" cy="36" r="18" fill="#f2c04a"/>
    ${Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `<path d="M${276 + Math.cos(a) * 24} ${36 + Math.sin(a) * 24} L${276 + Math.cos(a) * 32} ${36 + Math.sin(a) * 32}" stroke="#f2c04a" stroke-width="3" stroke-linecap="round"/>`; }).join("")}
    <path d="M60 150 v-54 h170 v54 z" fill="#f2e8dc"/><path d="M40 98 l105 -58 l105 58 z" fill="#a94f4f"/>
    <g transform="translate(150 58) skewX(-28)">
      ${Array.from({ length: 8 }, (_, i) => `<rect x="${(i % 4) * 22}" y="${Math.floor(i / 4) * 16}" width="20" height="14" fill="#25405f" stroke="#9fb4dc" stroke-width="1"/>`).join("")}</g>
    <path d="M250 50 l-60 20 M244 62 l-40 14" stroke="#f2c04a" stroke-width="2" stroke-dasharray="4 4"/>
    <rect x="96" y="112" width="26" height="38" fill="#7a5a40"/><rect x="152" y="110" width="40" height="24" fill="#cfe2f2" stroke="#7a6a5c" stroke-width="2"/>
    ${schild(16, 14, "Solaranlage", 100)}`, "Haus mit Solarmodulen auf dem Dach, die Sonne scheint darauf"),

  vacuole: () => svg(`
    <rect width="320" height="180" fill="#eef4f6"/>${boden("#bfd6a8")}
    <rect x="60" y="34" width="100" height="116" rx="12" fill="#5e8cb8"/><rect x="60" y="34" width="100" height="14" rx="7" fill="#4a75a0"/>
    <rect x="70" y="60" width="16" height="84" rx="4" fill="#e8f2fa"/><rect x="72" y="88" width="12" height="54" rx="3" fill="#7fc0e8"/>
    ${[0, 1, 2].map((i) => `<path d="M60 ${70 + i * 30} h100" stroke="#4a75a0" stroke-width="3"/>`).join("")}
    <path d="M160 130 h18 v8" stroke="#7a7a7a" stroke-width="6" fill="none"/><path d="M172 124 h12" stroke="#d4567e" stroke-width="5"/>
    <path d="M178 140 q2 6 0 10" stroke="#7fc0e8" stroke-width="3"/>
    <path d="M200 150 q20 -40 60 -10 q30 -30 50 10" fill="#6fae58"/>
    <path d="M248 150 v-30 M248 124 q-10 -14 -20 -12 M248 128 q12 -16 24 -12" stroke="#4f8a3c" stroke-width="3" fill="none"/>
    ${schild(186, 22, "Wassertank", 96)}`, "Großer Wassertank mit Füllstandsanzeige und Wasserhahn neben einem Garten"),

  lysosomes: () => svg(`
    <rect width="320" height="180" fill="#f0f2ee"/>${boden("#c8c3bb")}
    ${[["#2f5aa0", "Papier"], ["#e0a43a", "Metall"], ["#4f8a3c", "Glas"], ["#d4567e", "Kunststoff"]].map(([f], i) => `
      <g transform="translate(${30 + i * 66} 82)"><rect width="54" height="68" rx="4" fill="${f}"/><rect x="-4" y="-8" width="62" height="10" rx="3" fill="${f}" opacity=".8"/>
      <path d="M20 30 l7 -12 l7 12 z M18 40 h18" stroke="#ffffff" stroke-width="2.5" fill="none"/></g>`).join("")}
    <rect x="44" y="48" width="18" height="14" fill="#e9eef8" stroke="#2f5aa0" transform="rotate(-10 53 55)"/>
    <rect x="118" y="44" width="10" height="20" rx="3" fill="#c9ccd6" transform="rotate(20 123 54)"/>
    <rect x="180" y="40" width="12" height="24" rx="4" fill="#9fd1b0" opacity=".9"/>
    <path d="M248 46 q8 -6 16 0 v16 h-16 z" fill="#f2a0b8"/>
    <path d="M56 36 v-6 M123 32 v-6 M186 30 v-6 M256 34 v-6" stroke="#7a6a5c" stroke-width="2" stroke-dasharray="3 3"/>
    ${schild(110, 6, "Wertstoffhof", 104)}`, "Wertstoffhof mit Tonnen für Papier, Metall, Glas und Kunststoff, Abfälle werden sortiert")
};

// Erklärbilder für die Stolpersteine (viewBox 280 × 120)
const klein = (inhalt, label) => `<svg viewBox="0 0 280 120" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${inhalt}</svg>`;
const txt = (x, y, s, size = 12, w = 600, f = T) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Figtree, sans-serif" font-size="${size}" font-weight="${w}" fill="${f}">${s}</text>`;
const mito = (x, y) => `<g transform="translate(${x} ${y})"><ellipse rx="30" ry="15" fill="#dc7a62"/><path d="M-22 0 q4 -10 8 0 t8 0 t8 0 t8 0 t8 0" stroke="#b04a46" stroke-width="3" fill="none"/></g>`;

export const erklaerbilder = {
  atmung: () => klein(`
    <rect width="140" height="120" fill="#fbf0d8"/><rect x="140" width="140" height="120" fill="#27304a"/>
    <circle cx="36" cy="28" r="12" fill="#f2c04a"/><path d="M244 18 a12 12 0 1 0 10 20 a10 10 0 1 1 -10 -20" fill="#f4ecd0"/>
    ${mito(70, 64)}${mito(210, 64)}
    ${txt(70, 104, "Zellatmung läuft")}${txt(210, 104, "Zellatmung läuft", 12, 600, "#f4ecd0")}`, "Bei Tag und bei Nacht arbeitet das Mitochondrium"),
  raum: () => klein(`
    <rect width="280" height="120" fill="#f7eef1"/>
    <ellipse cx="70" cy="62" rx="48" ry="34" fill="#f2c4d2" stroke="#b8456f" stroke-width="3"/><ellipse cx="70" cy="56" rx="48" ry="14" fill="#f8dde6" stroke="#b8456f" stroke-width="2"/>
    <circle cx="60" cy="58" r="9" fill="#8a66b8"/>
    <path d="M130 60 h22 l-6 -6 M152 60 l-6 6" stroke="${T}" stroke-width="3" fill="none"/>
    <ellipse cx="216" cy="60" rx="48" ry="16" fill="#f8dde6" stroke="#b8456f" stroke-width="3"/><circle cx="206" cy="60" r="7" fill="#8a66b8"/>
    ${txt(70, 112, "räumliche Zelle")}${txt(216, 112, "Schnitt im Buch")}`, "Eine räumliche Zelle und ihr flacher Schnitt"),
  mito: () => klein(`
    <rect width="280" height="120" fill="#f1f5ec"/>
    <rect x="70" y="14" width="140" height="86" rx="10" fill="#e9f1dc" stroke="#a7a463" stroke-width="5"/>
    <rect x="78" y="22" width="124" height="70" rx="6" fill="none" stroke="#b8456f" stroke-width="2"/>
    <ellipse cx="112" cy="44" rx="20" ry="9" fill="#5f9c49"/><ellipse cx="170" cy="72" rx="20" ry="9" fill="#5f9c49"/>
    ${mito(160, 40)}${mito(112, 72)}
    ${txt(140, 114, "Blattzelle: Chloroplasten und Mitochondrien")}`, "Grüne Blattzelle mit Chloroplasten und Mitochondrien"),
  wand: () => klein(`
    <rect width="280" height="120" fill="#f7f2ec"/>
    <rect x="24" y="20" width="232" height="18" fill="#cfcb98"/><rect x="24" y="40" width="232" height="6" fill="#d9789a"/><rect x="24" y="46" width="232" height="44" fill="#f8dde6"/>
    ${txt(140, 33, "Zellwand: stützt", 12, 700)}${txt(140, 79, "Zellmembran: regelt den Stoffaustausch", 11.5, 700)}
    <path d="M54 10 v48 M226 60 v-48" stroke="#2f5aa0" stroke-width="2.5"/><path d="M48 52 l6 8 l6 -8 M220 18 l6 -8 l6 8" stroke="#2f5aa0" stroke-width="2.5" fill="none"/>`, "Zellwand außen, Zellmembran darunter, Stoffaustausch durch beide Schichten"),
  kern: () => klein(`
    <rect width="280" height="120" fill="#f5f0f8"/>
    <circle cx="70" cy="56" r="40" fill="#8a66b8"/><path d="M50 40 q10 10 0 20 q-10 10 0 20 M70 36 q10 10 0 20 q-10 10 0 20 M90 40 q10 10 0 20 q-10 10 0 20" stroke="#f4ecd0" stroke-width="3" fill="none"/>
    ${txt(70, 112, "verwahrt Baupläne (DNA)")}
    <path d="M190 60 q-6 -34 30 -34 q36 0 30 34 q-2 22 -30 24 q-28 -2 -30 -24 z" fill="#f2c4d2" stroke="#b8456f" stroke-width="2"/>
    <path d="M200 36 l40 44 M240 36 l-40 44" stroke="#b03a3a" stroke-width="5" stroke-linecap="round"/>
    ${txt(220, 112, "denkt nicht")}`, "Zellkern mit DNA, durchgestrichenes Gehirn"),
  formen: () => klein(`
    <rect width="280" height="120" fill="#f7eef1"/>
    <circle cx="44" cy="54" r="14" fill="#8a66b8"/><path d="M58 54 h90 M148 54 l10 -10 M148 54 l10 10 M148 54 h12 M30 44 l-14 -12 M32 64 l-16 10" stroke="#b8456f" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="182" y="24" width="38" height="58" rx="4" fill="#e9f1dc" stroke="#a7a463" stroke-width="3"/><ellipse cx="201" cy="44" rx="8" ry="4" fill="#5f9c49"/><circle cx="196" cy="66" r="5" fill="#8a66b8"/>
    <ellipse cx="250" cy="54" rx="18" ry="16" fill="#d9504f"/><ellipse cx="250" cy="54" rx="8" ry="7" fill="#b03a3a"/>
    ${txt(86, 104, "Nervenzelle")}${txt(193, 104, "Blattzelle", 11)}${txt(251, 104, "Blutzelle", 11)}`, "Nervenzelle, Blattzelle und rotes Blutkörperchen sehen verschieden aus")
};
