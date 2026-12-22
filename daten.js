// Fachinhalte der Zelle: Bestandteile, Übungen, Stolpersteine.
// group: both | plant | animal; tags: energy | plan | transport

export const teile = {
  nucleus: { name: "Zellkern", group: "both", tags: ["plan"],
    role: "Im Zellkern liegt der größte Teil der DNA. Ihre Informationen werden unter anderem für die Herstellung von Proteinen gebraucht.",
    analogy: "Bibliothek", example: "Wie in einer Bibliothek liegen hier Baupläne, die man nachlesen und abschreiben kann.",
    limit: "Der Zellkern verwahrt Erbinformation und beteiligt sich an ihrer Nutzung. Er denkt und entscheidet nicht wie ein Gehirn." },
  membrane: { name: "Zellmembran", group: "both", tags: ["transport", "boundary"],
    role: "Die Zellmembran grenzt das Zellinnere ab und regelt, welche Stoffe hinein- oder hinausgelangen.",
    analogy: "Tür mit Einlasskontrolle", example: "Wie am Einlass kommen nur bestimmte Stoffe durch bestimmte Durchgänge.",
    limit: "Die Membran hat viele verschiedene Durchgänge. Manche kleinen Stoffe gelangen auch direkt hindurch." },
  mitochondria: { name: "Mitochondrien", group: "both", tags: ["energy"],
    role: "Mitochondrien stellen bei der Zellatmung ATP her. ATP liefert nutzbare Energie für viele Vorgänge in der Zelle.",
    analogy: "Kraftwerk", example: "Wie ein Kraftwerk machen sie Energie für andere Aufgaben verfügbar.",
    limit: "Zellen erzeugen dabei keinen Strom. Sie übertragen Energie aus Zucker auf ATP." },
  ribosomes: { name: "Ribosomen", group: "both", tags: ["plan"],
    role: "Ribosomen setzen nach einer Abschrift der DNA-Information Aminosäuren zu Proteinen zusammen. Sie liegen frei im Zellplasma oder sitzen am rauen ER.",
    analogy: "Werkbank", example: "Wie an einer Werkbank werden Teile nach Anleitung in fester Reihenfolge verbunden.",
    limit: "Ribosomen arbeiten mit einzelnen Molekülen. Niemand bedient sie." },
  golgi: { name: "Golgi-Apparat", group: "both", tags: ["transport"],
    role: "Der Golgi-Apparat verändert und sortiert bestimmte Stoffe und verpackt sie in kleine Transportbläschen.",
    analogy: "Packstation", example: "Wie in einer Packstation werden Pakete sortiert und an verschiedene Ziele geschickt.",
    limit: "Der Golgi-Apparat verpackt nicht nur, er verändert manche Stoffe auch chemisch." },
  er: { name: "Endoplasmatisches Retikulum", short: "ER", group: "both", tags: ["plan", "transport"],
    role: "Das ER ist ein Netz aus Membranen. Am rauen ER entstehen bestimmte Proteine, das glatte ER stellt unter anderem Fette her.",
    analogy: "Förderband", example: "Wie auf einem Förderband wandern Stoffe zwischen verschiedenen Stationen.",
    limit: "Das ER transportiert nicht nur. Dort entstehen und verändern sich auch Stoffe." },
  plasma: { name: "Zellplasma", group: "both", tags: ["transport"],
    role: "Im wässrigen Inneren der Zelle liegen die Zellbestandteile. Dort laufen zahlreiche chemische Reaktionen ab.",
    analogy: "Gefülltes Becken", example: "Wie im Aquarium umgibt Flüssigkeit alles, was darin liegt.",
    limit: "Zellplasma ist dichter als Wasser und voller gelöster Stoffe und feiner Fasern." },
  wall: { name: "Zellwand", group: "plant", tags: ["boundary"],
    role: "Die Zellwand liegt außen um die Zellmembran und gibt der Pflanzenzelle Stabilität und Form.",
    analogy: "Stützmauer", example: "Wie eine Stützmauer hält sie die Form auch unter Druck.",
    limit: "Die Zellwand ist durchlässig. Den Stoffaustausch regelt die Membran darunter." },
  chloroplasts: { name: "Chloroplasten", group: "plant", gruppe: "In fotosynthetisch aktiven Pflanzenzellen", tags: ["energy"],
    role: "In Chloroplasten nutzt die Zelle Lichtenergie, um bei der Fotosynthese Zucker aufzubauen. So wird Lichtenergie in chemisch gebundene Energie überführt.",
    analogy: "Solaranlage", example: "Wie eine Solaranlage nutzen sie Licht als Energiequelle.",
    limit: "Chloroplasten bauen Zucker auf. Solarzellen erzeugen elektrischen Strom." },
  vacuole: { name: "Zentralvakuole", group: "plant", tags: [],
    role: "Die Zentralvakuole speichert Wasser und gelöste Stoffe und baut auch Zellmaterial ab. Die Wasserfüllung trägt zum Turgor bei, der die Zelle stützt.",
    analogy: "Wassertank", example: "Wie ein Tank speichert sie Flüssigkeit, bis sie gebraucht wird.",
    limit: "Ein Tank stützt nichts. In die Vakuole strömt Wasser ein. Sie drückt über die Zellmembran gegen die Zellwand, und die feste Wand hält dagegen. So bleibt die Zelle prall." },
  lysosomes: { name: "Lysosomen", group: "animal", tags: [],
    role: "Lysosomen zerlegen Stoffe und alte Zellbestandteile. Die Zelle kann viele Bausteine wiederverwenden.",
    analogy: "Wertstoffhof", example: "Wie auf dem Wertstoffhof wird Altes zerlegt, damit die Materialien wieder nutzbar werden.",
    limit: "In Pflanzenzellen übernimmt die Vakuole ähnliche Abbauaufgaben." }
};

export const reihenfolge = {
  animal: ["membrane", "plasma", "nucleus", "er", "ribosomes", "golgi", "mitochondria", "lysosomes"],
  plant: ["wall", "membrane", "plasma", "nucleus", "er", "ribosomes", "golgi", "mitochondria", "chloroplasts", "vacuole"]
};

export const filter = [
  ["all", "Alle Bestandteile"],
  ["both", "Gemeinsame Bestandteile"],
  ["difference", "Unterschiede"],
  ["energy", "Energie"],
  ["plan", "Erbinformation"],
  ["transport", "Transport"],
  ["boundary", "Zellgrenze"]
];

export function passt(id, wert) {
  if (wert === "all") return true;
  const t = teile[id];
  if (wert === "difference") return t.group !== "both";
  return t.group === wert || t.tags.includes(wert);
}

// Aufgaben zum Antippen im Modell
export const findeAufgaben = [
  { prompt: "Finde den Bestandteil, in dem Fotosynthese abläuft.", answer: "chloroplasts", cell: "plant", hint: "Suche die grünen Körper mit den gestapelten Scheibchen." },
  { prompt: "Finde die dünne Schicht, die den Stoffaustausch an der Zellgrenze regelt.", answer: "membrane", cell: "plant", hint: "Sie liegt direkt unter der dicken Zellwand." },
  { prompt: "Finde einen Bestandteil, der bei der Zellatmung ATP bereitstellt.", answer: "mitochondria", cell: "animal", hint: "Suche die länglichen, rötlichen Körper mit Falten im Inneren." },
  { prompt: "Finde den Ort, an dem der größte Teil der DNA liegt.", answer: "nucleus", cell: "animal", hint: "Er ist der größte runde Körper, violett gefärbt." },
  { prompt: "Finde den Bestandteil, der Stoffe sortiert und in Bläschen verpackt.", answer: "golgi", cell: "animal", hint: "Suche gebogene, übereinanderliegende Säckchen mit kleinen Bläschen." },
  { prompt: "Finde den großen Speicher für Wasser und gelöste Stoffe.", answer: "vacuole", cell: "plant", hint: "Er ist hellblau und füllt einen großen Teil der Pflanzenzelle." },
  { prompt: "Finde die Hülle, die der Pflanzenzelle Form und Halt gibt.", answer: "wall", cell: "plant", hint: "Sie liegt ganz außen und ist dicker als die Membran." },
  { prompt: "Finde einen Bestandteil, der alte Zellteile zerlegt.", answer: "lysosomes", cell: "animal", hint: "Suche kleine, kugelige Bläschen mit dunklem Inhalt." },
  { prompt: "Finde das Membrannetz, das sich an den Zellkern anschließt.", answer: "er", cell: "animal", hint: "Es legt sich in Bögen um den Zellkern und ist blau gefärbt." }
];

// Tier oder Pflanze?
export const artAufgaben = [
  { prompt: "Eine Zelle hat Chloroplasten und eine Zellwand.", answer: "plant", why: "Zellwand und Chloroplasten passen zur Pflanzenzelle, zum Beispiel aus einem grünen Blatt. Tierzellen haben beides nicht." },
  { prompt: "Eine Zelle hat Mitochondrien.", answer: "both", why: "Tier- und Pflanzenzellen betreiben Zellatmung und haben Mitochondrien." },
  { prompt: "Eine Zelle hat keine Zellwand und ist rundlich.", answer: "animal", why: "In unseren beiden Modellen passt die Zelle ohne Zellwand zum Tier. Ein Gerüst aus feinen Fasern gibt ihr Form und Halt. Auch Nachbarzellen beeinflussen ihre Form." },
  { prompt: "Eine Zelle hat eine große Zentralvakuole.", answer: "plant", why: "Die große Vakuole speichert Wasser und stützt die Pflanzenzelle." },
  { prompt: "Eine Zelle hat einen Zellkern, eine Membran und Ribosomen.", answer: "both", why: "Diese Bestandteile haben beide Zellarten." },
  { prompt: "In der Zelle zerlegen Lysosomen alte Zellteile.", answer: "animal", why: "Lysosomen zeigt das Tierzellmodell. In Pflanzen übernimmt die Vakuole ähnliche Aufgaben." }
];

// Stolpersteine: Behauptung, stimmt oder nicht, Erklärung, Bild-Schlüssel
export const stolpersteine = [
  { claim: "Pflanzen betreiben nur nachts Zellatmung.", stimmt: false, bild: "atmung",
    answer: "Mitochondrien stellen bei Licht und im Dunkeln ATP bereit. Bei Dunkelheit kommt die lichtabhängige Fotosynthese zum Erliegen." },
  { claim: "Zellen sind flach wie im Schulbuch.", stimmt: false, bild: "raum",
    answer: "Zellen haben eine Tiefe. Im Präparat siehst du die Schnittfläche und den darunterliegenden Teil der Zelle. Ein flaches Schema zeigt nur die Schnittebene." },
  { claim: "Auch Pflanzenzellen haben Mitochondrien.", stimmt: true, bild: "mito",
    answer: "Unsere grüne Blattzelle hat Chloroplasten und Mitochondrien. Auch Wurzelzellen ohne Chloroplasten benötigen ATP. Woher bekommen sie Zucker? Aus anderen Pflanzenteilen: Die Blätter bilden ihn, die Pflanze leitet ihn bis in die Wurzel." },
  { claim: "Pflanzenzellen haben eine Zellwand und eine Zellmembran.", stimmt: true, bild: "wand",
    answer: "Die Wand stützt, die Membran darunter regelt den Stoffaustausch. Im Detailpräparat kannst du beide Schichten unterscheiden." },
  { claim: "Der Zellkern ist das Gehirn der Zelle.", stimmt: false, bild: "kern",
    answer: "Der Zellkern speichert den größten Teil der DNA. Die Zelle nutzt daraus Informationen, etwa für den Bau von Proteinen an Ribosomen. Viele Zellbestandteile tragen gemeinsam zur Arbeit der Zelle bei." },
  { claim: "Alle Zellen sehen gleich aus.", stimmt: false, bild: "formen",
    answer: "Form und Ausstattung können zur Aufgabe der Zellen passen. Nervenzellen besitzen oft lange Fortsätze. Reife rote Blutkörperchen des Menschen sind scheibenförmig und kernlos. Auch Pflanzenzellen sehen je nach Gewebe verschieden aus." }
];

export const praepBezug = {
  wall: "boundary", membrane: "boundary", nucleus: "nucleus",
  chloroplasts: "chloroplast", mitochondria: "mitochondrion"
};

export const detaillernen = {
  boundary: {
    frage: "Was liegt an der Grenze der Pflanzenzelle?",
    untertitel: "Die Zellwand liegt außen. Direkt darunter umschließt die Zellmembran das Zellplasma.",
    bild: "cell-boundary",
    alt: "Vergrößerter Ausschnitt mit faseriger Zellwand, Membran mit eingelagerten Proteinen und Zellplasma darunter",
    hinweis: "Die Zellmembran ist zur besseren Sichtbarkeit stark vergrößert.",
    punkte: [
      ["wall", "Faserige Zellwand", [48, 36], "Cellulosefasern geben der Wand Festigkeit. Die Zellwand stützt die Zelle und ist für Wasser und viele gelöste Stoffe durchlässig."],
      ["bilayer", "Phospholipid-Doppelschicht", [63.1, 70.7], "Zwei Lagen aus Phospholipiden bilden die Grundstruktur der Membran. Ihre wasserabweisenden Enden zeigen nach innen zueinander, die wasserfreundlichen Köpfe zum Wasser."],
      ["proteins", "Membranproteine", [38.5, 67], "Einige Proteine bilden Kanäle oder transportieren bestimmte Stoffe. Andere übertragen Signale oder verankern Zellstrukturen."],
      ["plasma", "Zellplasma", [23.5, 76.4], "Unterhalb der Membran liegt hier das wässrige Zellinnere. Darin befinden sich gelöste Stoffe und Zellbestandteile."]
    ]
  },
  nucleus: {
    frage: "Wie ist die Erbinformation im Zellkern untergebracht?",
    untertitel: "Untersuche die Hülle und den Innenraum des Zellkerns.",
    bild: "nucleus",
    alt: "Aufgeschnittener Zellkern mit doppelter Hülle, Poren, fädigem Chromatin und rundem Nukleolus",
    hinweis: "Die blauen Membranen außen gehen in das endoplasmatische Retikulum über.",
    link: ["DNA- und Epigenetikmodell", "dna-epigenetik-3d"],
    punkte: [
      ["envelope", "Kernhülle", [57, 69.9], "Zwei Membranen grenzen das Innere des Zellkerns vom Zellplasma ab. Im Zellkern wird der größte Teil der Erbinformation gespeichert und genutzt."],
      ["pores", "Kernporen", [38.7, 22.2], "Durch Kernporen gelangen bestimmte Stoffe hinein und hinaus, etwa RNA-Abschriften von Genen für die Proteinherstellung."],
      ["chromatin", "Chromatin", [62.5, 30], "DNA und die Proteine, mit denen sie verpackt ist, bilden das Chromatin. Die Zelle kann Abschnitte der DNA für ihre Arbeit ablesen."],
      ["nucleolus", "Nukleolus (Kernkörperchen)", [48.2, 46.5], "Hier entstehen Bestandteile von Ribosomen. Sie werden ins Zellplasma transportiert und wirken dort an der Proteinherstellung mit."]
    ]
  },
  chloroplast: {
    frage: "Wo nutzt die Zelle Licht für die Fotosynthese?",
    untertitel: "Die grünen Membranstapel liegen im Inneren des Chloroplasten.",
    bild: "chloroplast",
    alt: "Angeschnittener Chloroplast mit doppelter Hülle, gestapelten Thylakoiden und Stroma",
    hinweis: "Dieses Präparat zeigt einen Chloroplasten aus einer fotosynthetisch aktiven Pflanzenzelle.",
    punkte: [
      ["envelope", "Hüllmembranen", [48, 22.3], "Zwei Membranen umgeben den Chloroplasten und grenzen sein Inneres vom Zellplasma ab."],
      ["grana", "Grana", [67, 59.9], "Ein Granum ist ein Stapel aus mehreren Thylakoiden. Im Bild sind mehrere solcher Stapel sichtbar."],
      ["thylakoids", "Thylakoide", [44.8, 67], "Thylakoide sind flache Membransäckchen. In ihrer Membran sitzt Chlorophyll und nimmt Lichtenergie auf."],
      ["stroma", "Stroma", [75, 66.2], "In dieser Flüssigkeit zwischen den Thylakoiden wird Kohlenstoff aus Kohlenstoffdioxid genutzt, um Zuckerbausteine aufzubauen."]
    ]
  },
  mitochondrion: {
    frage: "Warum ist die innere Membran gefaltet?",
    untertitel: "Verfolge die Hüllen des Mitochondriums bis in den Innenraum.",
    bild: "mitochondrion",
    alt: "Aufgeschnittenes Mitochondrium mit glatter Außenmembran und gefalteter innerer Membran um die Matrix",
    hinweis: "Pflanzen- und Tierzellen nutzen Mitochondrien für die Zellatmung.",
    punkte: [
      ["outer", "Äußere Membran", [78.6, 59.4], "Die äußere Membran umgibt das Mitochondrium. Sie trennt es vom restlichen Zellplasma."],
      ["inner", "Innere Membran", [43, 68], "In dieser Membran arbeiten Proteine der Atmungskette und die ATP-Synthase. Sie ermöglichen die Bereitstellung von ATP."],
      ["cristae", "Cristae", [59.3, 28.7], "Cristae sind Einstülpungen der inneren Membran. Durch die Falten hat die Membran auf engem Raum eine größere Oberfläche."],
      ["matrix", "Matrix", [59, 40.1], "In diesem Innenraum laufen Teilschritte der Zellatmung ab. Dabei entstehen unter anderem Stoffe, die Elektronen an die Atmungskette abgeben."]
    ]
  },
  "atp-synthase": {
    frage: "Wie stellt die ATP-Synthase ATP her?",
    untertitel: "Ein vergrößerter Blick auf ein Protein in der inneren Mitochondrienmembran.",
    bild: "atp-synthase",
    alt: "Stilisierte ATP-Synthase mit Rotorring in der Membran, seitlichem Stator und großem Enzymkopf",
    hinweis: "Das Präparat zeigt den Aufbau. Die Halbkanäle sind im Bild nicht aufgelöst.",
    link: ["ATP-Synthase-Modell", "atp-synthese-3d"],
    text: "Protonen gelangen über zwei versetzte Halbkanäle an der Kontaktstelle zwischen Stator und Rotorring auf die andere Seite der Membran. Die Kopplung an den Protonentransport treibt den Rotor an. Im Enzymkopf entsteht ATP aus ADP und Phosphat."
  }
};

export const transport = [
  ["Protein entsteht am rauen ER", "Ein Ribosom an der Oberfläche des rauen ER stellt ein Protein für diesen Transportweg her.", [[26.2, 27.1]]],
  ["Im ER weiterverarbeiten", "Das Protein gelangt schon bei der Herstellung in den Innenraum des ER oder in seine Membran. Im ER faltet es sich und kann chemisch verändert werden.", [[26.8, 44.6]]],
  ["Im Vesikel zum Golgi-Apparat", "Ein Transportvesikel schnürt sich vom ER ab. Es übernimmt das Protein und verschmilzt mit der Eingangsseite des Golgi-Apparats.", [[58.1, 35.4], [58.8, 54]]],
  ["Im Golgi-Apparat sortieren", "Der Golgi-Apparat verändert bestimmte Proteine weiter und sortiert sie nach ihrem Bestimmungsort.", [[75.2, 47]]],
  ["Zum Bestimmungsort bringen", "Weitere Vesikel bringen das Protein zum Ziel, etwa zur Zellmembran. Dorthin gelieferte Proteine können Teil der Membran werden oder nach außen abgegeben werden. Das Bild endet beim Vesikel.", [[88.8, 46.3]]]
];

export const turgor = [
  ["Zentralvakuole", "Bei Wasserverlust schrumpft die Vakuole. Sie speichert Wasser und gelöste Stoffe und übernimmt auch Abbauaufgaben.", [[29.2, 46], [78.6, 48.4]]],
  ["Protoplast", "Der Protoplast ist der lebende Zellinhalt mitsamt der dünnen rosa Zellmembran. Bei der Plasmolyse zieht er sich an mehreren Stellen von der Zellwand zurück. Vergleiche den Bereich am rechten Rand.", [[43.5, 49.6], [86.6, 51]]],
  ["Zellwand", "Die Zellwand behält weitgehend ihre Form. In der prallen Zelle drückt der Zellinhalt gegen die Wand. Dieser Innendruck heißt Turgor und stützt Zellen und Gewebe.", [[40.8, 69.9], [89.3, 70.8]]],
  ["Außenlösung", "Die Lösung um die Zelle herum heißt Außenlösung. Die Zellwand lässt Wasser und Salz durch. Deshalb füllt die Außenlösung bei der Plasmolyse auch den Raum zwischen Zellwand und abgelöster Zellmembran.", [[67, 29.5]]]
];
